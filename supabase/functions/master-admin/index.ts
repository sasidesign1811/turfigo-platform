import { createClient } from 'npm:@supabase/supabase-js@2'

// Master team management. Only an active Master OWNER may call this (checked against master_users, not the client).
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const ROLES = ['owner', 'finance', 'support', 'onboarding']

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const url = Deno.env.get('SUPABASE_URL')!
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer /i, '')
  const { data: u } = await admin.auth.getUser(token)
  if (!u?.user) return json({ error: 'Not signed in' }, 401)
  const { data: me } = await admin.from('master_users').select('role,name,active').eq('user_id', u.user.id).maybeSingle()
  if (!me || !me.active || me.role !== 'owner') return json({ error: 'Only the Master owner can manage the team' }, 403)

  let b: any
  try { b = await req.json() } catch { return json({ error: 'Invalid request' }, 400) }

  if (b.action === 'add_staff') {
    const email = String(b.email ?? '').trim().toLowerCase()
    const name = String(b.name ?? '').trim().slice(0, 80)
    const password = String(b.password ?? '')
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !name) return json({ error: 'Enter a name and a valid email' }, 400)
    if (password.length < 10) return json({ error: 'Password must be at least 10 characters' }, 400)
    if (!ROLES.includes(b.role) || b.role === 'owner') return json({ error: 'Invalid role' }, 400)
    const created = await admin.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { kind: 'master' } })
    if (created.error) return json({ error: /already|registered|exists/i.test(created.error.message) ? 'That email is already registered' : created.error.message }, 400)
    const ins = await admin.from('master_users').insert({ user_id: created.data.user.id, name, email, role: b.role })
    if (ins.error) { await admin.auth.admin.deleteUser(created.data.user.id); return json({ error: ins.error.message }, 400) }
    await admin.from('activity_log').insert({ actor: me.name, action: 'Added team member', target: name, detail: b.role })
    return json({ ok: true })
  }

  if (b.action === 'reset_password') {
    const password = String(b.password ?? '')
    if (password.length < 10) return json({ error: 'Password must be at least 10 characters' }, 400)
    const { data: target } = await admin.from('master_users').select('name').eq('user_id', b.user_id).maybeSingle()
    if (!target) return json({ error: 'Team member not found' }, 404)
    const r = await admin.auth.admin.updateUserById(b.user_id, { password })
    if (r.error) return json({ error: r.error.message }, 400)
    await admin.from('activity_log').insert({ actor: me.name, action: 'Reset password', target: target.name })
    return json({ ok: true })
  }
  return json({ error: 'Unknown action' }, 400)
})
