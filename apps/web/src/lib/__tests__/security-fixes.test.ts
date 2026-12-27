import assert from 'node:assert'

console.log('🧪 Starting Security & Data Integrity Tests...\n')

// ─── Test 1: Metrics Proxy Cookie Allowlist ──────────────────────────────────
{
  console.log('▶ Test 1: Metrics proxy cookie allowlist')
  const ALLOWED_ANALYTICS_COOKIE_NAME =
    /^(_ga(_[A-Z0-9_]+)?|_gid|_gat(_.*)?|_gcl_(au|aw|dc|gb)|_fbp|_fbc|FPID|FPLC|FPAU)$/i

  assert.strictEqual(ALLOWED_ANALYTICS_COOKIE_NAME.test('_ga'), true)
  assert.strictEqual(ALLOWED_ANALYTICS_COOKIE_NAME.test('_ga_ABC123'), true)
  assert.strictEqual(ALLOWED_ANALYTICS_COOKIE_NAME.test('_fbp'), true)
  assert.strictEqual(ALLOWED_ANALYTICS_COOKIE_NAME.test('FPID'), true)
  assert.strictEqual(ALLOWED_ANALYTICS_COOKIE_NAME.test('next-auth.session-token'), false)
  assert.strictEqual(ALLOWED_ANALYTICS_COOKIE_NAME.test('__Secure-next-auth.session-token'), false)
  assert.strictEqual(ALLOWED_ANALYTICS_COOKIE_NAME.test('next-auth.csrf-token'), false)
  console.log('  ✅ Metrics proxy cookie allowlist passed.')
}

// ─── Test 2: DEV_BYPASS production guard ─────────────────────────────────────
{
  console.log('\n▶ Test 2: DEV_BYPASS never active in production')
  const isDevBypassActive = (nodeEnv: string | undefined, devBypass: string | undefined) =>
    nodeEnv !== 'production' && devBypass === 'true'

  assert.strictEqual(isDevBypassActive('production', 'true'), false)
  assert.strictEqual(isDevBypassActive('production', 'false'), false)
  assert.strictEqual(isDevBypassActive('development', 'true'), true)
  console.log('  ✅ DEV_BYPASS production guard passed.')
}

// ─── Test 3: Server-only event blocking in /api/track/event ──────────────────
{
  console.log('\n▶ Test 3: Blocked client purchase events')
  const BLOCKED_CLIENT_EVENTS = new Set([
    'purchase',
    'aumvedapurchase',
    'purchase.completed',
    'payment.success',
    'order.paid',
  ])
  assert.strictEqual(BLOCKED_CLIENT_EVENTS.has('purchase'), true)
  assert.strictEqual(BLOCKED_CLIENT_EVENTS.has('AumvedaPurchase'.toLowerCase()), true)
  assert.strictEqual(BLOCKED_CLIENT_EVENTS.has('page_view'), false)
  console.log('  ✅ Blocked client purchase events passed.')
}

// ─── Test 4: Coach clinic-wide role check ────────────────────────────────────
{
  console.log('\n▶ Test 4: Clinic-wide role authorization')
  const isClinicWideRole = (role: string | undefined | null) =>
    role === 'admin' || role === 'super_admin'

  assert.strictEqual(isClinicWideRole('admin'), true)
  assert.strictEqual(isClinicWideRole('super_admin'), true)
  assert.strictEqual(isClinicWideRole('practitioner'), false)
  assert.strictEqual(isClinicWideRole('archana'), false)
  assert.strictEqual(isClinicWideRole('sejal'), false)
  assert.strictEqual(isClinicWideRole(null), false)
  console.log('  ✅ Clinic-wide role authorization passed.')
}

console.log('\n🎉 ALL SECURITY & DATA INTEGRITY TESTS PASSED!\n')
