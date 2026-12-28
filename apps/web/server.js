const fs = require('fs')
const path = require('path')
const { createServer } = require('http')
const { parse } = require('url')

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eqIndex = line.indexOf('=')
    if (eqIndex <= 0) continue
    const key = line.slice(0, eqIndex).trim()
    let value = line.slice(eqIndex + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) {
      process.env[key] = value
    }
  }
}

// Load .env from apps/web/.env, monorepo root .env, or Hostinger persistent domain .env
loadEnvFile(path.join(__dirname, '.env.production'))
loadEnvFile(path.join(__dirname, '.env'))
loadEnvFile(path.join(__dirname, '../../.env.production'))
loadEnvFile(path.join(__dirname, '../../.env'))
loadEnvFile(path.join(__dirname, '../../../../../../.env'))
if (process.env.HOME) {
  loadEnvFile(path.join(process.env.HOME, 'domains/aumveda.co/.env'))
}

const dev = process.env.NODE_ENV !== 'production'
const standaloneDir = path.join(__dirname, '.next', 'standalone', 'apps', 'web')
const standaloneServer = path.join(standaloneDir, 'server.js')

function ensureSymlink(target, linkPath) {
  if (fs.existsSync(linkPath) || !fs.existsSync(target)) return
  try {
    fs.symlinkSync(target, linkPath, 'dir')
  } catch {
    // Ignore if already created by a concurrent worker or unsupported
  }
}

function replaceWithSymlinkIfDuplicate(duplicatePath, canonicalPath, label) {
  if (!fs.existsSync(duplicatePath)) return
  try {
    if (fs.realpathSync(duplicatePath) === fs.realpathSync(canonicalPath)) return
    fs.rmSync(duplicatePath, { recursive: true, force: true })
    fs.symlinkSync(canonicalPath, duplicatePath, 'dir')
  } catch (err) {
    console.warn(`Warning: failed to deduplicate standalone ${label}:`, err.message)
  }
}

function dedupeStandalonePackage(standaloneRoot, standalonePnpmDir, standaloneWebNodeModules, pkgPrefix, pkgName) {
  if (!fs.existsSync(standalonePnpmDir)) return
  const pnpmEntries = fs.readdirSync(standalonePnpmDir)
  const pnpmPkgDir = pnpmEntries.find((d) => d.startsWith(pkgPrefix))
  if (!pnpmPkgDir) return
  const canonicalPkgPath = path.join(standalonePnpmDir, pnpmPkgDir, 'node_modules', pkgName)
  if (!fs.existsSync(canonicalPkgPath)) return

  replaceWithSymlinkIfDuplicate(
    path.join(standaloneRoot, 'node_modules', pkgName),
    canonicalPkgPath,
    `root ${pkgName}`
  )
  replaceWithSymlinkIfDuplicate(
    path.join(standaloneWebNodeModules, pkgName),
    canonicalPkgPath,
    `web ${pkgName}`
  )

  // Also deduplicate peer-dependency copies inside .pnpm/*/node_modules/<pkgName>
  // (e.g. next-auth's peer copy of next/react/react-dom) when Hostinger hbuilds
  // dereferences symlinks into separate physical directories.
  for (const entry of pnpmEntries) {
    if (entry === pnpmPkgDir) continue
    replaceWithSymlinkIfDuplicate(
      path.join(standalonePnpmDir, entry, 'node_modules', pkgName),
      canonicalPkgPath,
      `${entry}/${pkgName}`
    )
  }
}

if (!dev && fs.existsSync(standaloneServer)) {
  ensureSymlink(path.join(__dirname, 'public'), path.join(standaloneDir, 'public'))
  ensureSymlink(path.join(__dirname, '.next', 'static'), path.join(standaloneDir, '.next', 'static'))
  const standaloneRoot = path.join(__dirname, '.next', 'standalone')
  const standalonePnpmDir = path.join(standaloneRoot, 'node_modules', '.pnpm')
  const standaloneWebNodeModules = path.join(standaloneDir, 'node_modules')
  // Hostinger hbuilds dereferences pnpm symlinks into duplicate directories, which
  // splits Next.js's AsyncLocalStorage (headers()/cookies() outside request scope).
  dedupeStandalonePackage(standaloneRoot, standalonePnpmDir, standaloneWebNodeModules, 'next@', 'next')
  dedupeStandalonePackage(standaloneRoot, standalonePnpmDir, standaloneWebNodeModules, 'react@', 'react')
  dedupeStandalonePackage(standaloneRoot, standalonePnpmDir, standaloneWebNodeModules, 'react-dom@', 'react-dom')
  const pnpmDir = path.join(__dirname, '../../node_modules/.pnpm')
  if (fs.existsSync(pnpmDir) && !fs.existsSync(path.join(standaloneDir, '.prisma'))) {
    const prismaPkg = fs.readdirSync(pnpmDir).find((d) => d.startsWith('@prisma+client'))
    if (prismaPkg) {
      ensureSymlink(
        path.join(pnpmDir, prismaPkg, 'node_modules', '.prisma'),
        path.join(standaloneDir, '.prisma')
      )
    }
  }
  require(standaloneServer)
} else {
  const next = require('next')
  const hostname = process.env.HOSTNAME || '0.0.0.0'
  const port = parseInt(process.env.PORT || '3000', 10)

  const app = next({ dev, hostname, port, dir: __dirname })
  const handle = app.getRequestHandler()

  app.prepare().then(() => {
    const server = createServer(async (req, res) => {
      try {
        const parsedUrl = parse(req.url, true)
        await handle(req, res, parsedUrl)
      } catch (err) {
        console.error('Error occurred handling', req.url, err)
        res.statusCode = 500
        res.end('internal server error')
      }
    })

    server.listen(port, hostname, () => {
      console.log(`> Aumveda ready on http://${hostname}:${port} [${dev ? 'development' : 'production'}]`)
    })

    // Graceful shutdown handling for Cloud Run container lifecycle
    const handleShutdown = (signal) => {
      console.log(`Received ${signal}, closing HTTP server gracefully...`)
      server.close(() => {
        console.log('HTTP server closed cleanly.')
        process.exit(0)
      })
      // Force shutdown after 10s if connections fail to close
      setTimeout(() => {
        console.error('Forced shutdown due to timeout.')
        process.exit(1)
      }, 10000)
    }

    process.on('SIGTERM', () => handleShutdown('SIGTERM'))
    process.on('SIGINT', () => handleShutdown('SIGINT'))
  })
}
