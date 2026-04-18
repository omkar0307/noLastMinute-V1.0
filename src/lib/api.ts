import { supabase } from './supabase'

const BASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL + '/functions/v1/'
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function callApi(endpoint: string, options?: RequestInit) {
  const { data: { session } } = await supabase.auth.getSession()

  console.log("[API] Calling:", endpoint, "| Session:", session ? "YES" : "NO")

  if (!session || !session.access_token) {
    // Don't redirect here — let AuthProvider handle it.
    // Just throw so the calling component can show an error.
    throw new Error('Not authenticated — please sign in')
  }

  const res = await fetch(BASE_URL + endpoint, {
    method: options?.method || 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'apikey': ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: options?.body,
  })

  console.log("[API] Response:", endpoint, "| Status:", res.status)

  if (res.status === 401) {
    console.error("[API] 401 Unauthorized for:", endpoint)
    // Don't use window.location.href — it causes full page reload and redirect loops
    throw new Error('Session expired — please sign in again')
  }

  if (!res.ok) {
    const text = await res.text()
    console.error("[API] Error response:", endpoint, res.status, text)
    throw new Error(`API error (${res.status}): ${text}`)
  }

  const json = await res.json()
  if (json.success === false) throw new Error(json.error || 'Request failed')
  return json.data !== undefined ? json.data : json
}
