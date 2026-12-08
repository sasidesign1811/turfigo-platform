import { createClient } from 'npm:@supabase/supabase-js@2'

// Turf-owner onboarding. Public endpoint (no sign-in yet), protected by the invite code.
//   { action: 'check',  code }                                   -> is this invite link still valid?
//   { action: 'signup', code, name, phone, email, password, businessName, city, notes }
//        -> creates the owner login in 'pending' status. Master must approve before the owner can use the app.
// The invite code is never stored, only its SHA-256 hash; a one-time link is consumed atomically in the database.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const BAD_LINK = 'This invite link is invalid or has expired. Ask Turfigo for a new one.'

async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  let b: any
  try { b = await req.json() } catch { return json({ error: 'Invalid request' }, 400) }
  const code = String(b.code ?? '').trim()
  if (!/^[a-f0-9]{40}$/i.test(code)) return json({ error: BAD_LINK }, 400)
  const hash = await sha256(code)

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

  if (b.action === 'check') {
    const { data } = await admin.from('owner_invites').select('label,uses,max_uses,expires_at,revoked').eq('code_hash', hash).maybeSingle()
    const ok = !!data && !data.revoked && (!data.expires_at || new Date(data.expires_at) > new Date()) && (data.max_uses === null || data.uses < data.max_uses)
    return ok ? json({ ok: true }) : json({ error: BAD_LINK }, 404)
  }

  if (b.action !== 'signup') return json({ error: 'Unknown action' }, 400)

  const name = String(b.name ?? '').trim().slice(0, 80)
  const email = String(b.email ?? '').trim().toLowerCase().slice(0, 120)
  const phone = String(b.phone ?? '').replace(/\D/g, '').slice(-10)
  const password = String(b.password ?? '')
  const businessName = String(b.businessName ?? '').trim().slice(0, 120)
  const city = String(b.city ?? '').trim().slice(0, 60)
  const notes = String(b.notes ?? '').trim().slice(0, 500)
  if (name.length < 2) return json({ error: 'Enter your full name' }, 400)
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Enter a valid email' }, 400)
  if (phone.length !== 10) return json({ error: 'Enter a valid 10-digit mobile number' }, 400)
  if (businessName.length < 2) return json({ error: 'Enter your business or turf name' }, 400)
  if (password.length < 10) return json({ error: 'Password must be at least 10 characters' }, 400)

  // Use up the invite first (atomic), then create the login. Give the invite back if anything fails.
  const used = await admin.rpc('consume_owner_invite', { p_hash: hash })
  const inviteId = used.data as string | null
  if (used.error || !inviteId) return json({ error: BAD_LINK }, 404)
  const giveBack = () => admin.rpc('release_owner_invite', { p_id: inviteId })

  const created = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
    app_metadata: { kind: 'owner' }, user_metadata: { full_name: name },
  })
  if (created.error || !created.data.user) {
    await giveBack()
    const taken = /already|registered|exists/i.test(created.error?.message ?? '')
    return json({ error: taken ? 'That email is already registered. Sign in instead.' : 'Could not create the account. Try again.' }, taken ? 409 : 400)
  }
  const ins = await admin.from('owner_profiles').insert({
    user_id: created.data.user.id, invite_id: inviteId, name, phone, email, business_name: businessName, city, notes, status: 'pending',
  })
  if (ins.error) {
    await admin.auth.admin.deleteUser(created.data.user.id)
    await giveBack()
    return json({ error: 'Could not save your application. Try again.' }, 400)
  }
  await admin.from('activity_log').insert({ actor: name, action: 'Owner applied', target: businessName, detail: city || null })
  return json({ ok: true })
})
