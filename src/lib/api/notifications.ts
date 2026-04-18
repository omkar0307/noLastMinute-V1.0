import { supabase } from '../supabase'

export async function getNotifications() {
  const { data: { session } } = await supabase.auth.getSession()

  // Debug log
  console.log("SESSION (notifications):", session)

  if (!session || !session.access_token) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function markNotificationRead(id: string) {
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id)
  if (error) throw error
}
