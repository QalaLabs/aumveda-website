import fs from 'fs'
import path from 'path'

/**
 * Loads the canonical MySQL DDL generated from packages/db/prisma/schema.prisma.
 * Falls back to empty string if the SQL file is not present in the bundle.
 */
export function getMysqlSchemaDdl(): string {
  const candidates = [
    path.resolve(process.cwd(), 'packages/db/prisma/full_schema_mysql.sql'),
    path.resolve(process.cwd(), '../../packages/db/prisma/full_schema_mysql.sql'),
  ]
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, 'utf8')
    }
  }
  return ''
}

export const SCHEMA_DDL = getMysqlSchemaDdl()
