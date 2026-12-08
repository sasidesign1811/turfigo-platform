import { createClient } from 'npm:@supabase/supabase-js@2'

// Player sign-in. DEMO MODE: the OTP is a fixed code (secret DEMO_OTP, default 123456) because no SMS provider is connected.
// Before launch: connect an SMS provider (Supabase Auth > Phone) and replace this function with supabase.auth.signInWithOtp.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

async function derivePassword(secret: string, digits: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('player:' + digits))
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  let body: { phone?: string; otp?: string; name?: string }
  try { body = await req.json() } catch { return json({ error: 'Invalid request' }, 400) }

  const digits = String(body.phone ?? '').replace(/\D/g, '').slice(-10)
  if (digits.length !== 10) return json({ error: 'Enter a valid 10-digit mobile number' }, 400)
  if (String(body.otp ?? '') !== (Deno.env.get('DEMO_OTP') ?? '123456')) return json({ error: 'Incorrect OTP' }, 401)

  const url = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
  const email = `p${digits}@players.turfigo.app`
  const password = await derivePassword(serviceKey, digits)

  const created = await admin.auth.admin.createUser({
    email, password, email_confirm: true, app_metadata: { kind: 'player' }, user_metadata: { phone: digits },
  })
  if (created.error && !/already|registered|exists/i.test(created.error.message)) return json({ error: 'Could not create account' }, 500)

  const anon = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false } })
  const { data, error } = await anon.auth.signInWithPassword({ email, password })
  if (error || !data.session) return json({ error: 'Sign-in failed' }, 500)

  const phone = `+91 ${digits}`
  const name = String(body.name ?? '').trim().slice(0, 60)
  const { data: existing } = await admin.from('customer_profiles').select('name').eq('user_id', data.user.id).maybeSingle()
  if (!existing) await admin.from('customer_profiles').insert({ user_id: data.user.id, phone, name: name || 'Player' })
  else if (name) await admin.from('customer_profiles').update({ name }).eq('user_id', data.user.id)

  return json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token, phone })
})
