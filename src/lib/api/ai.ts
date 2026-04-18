import { callApi } from '../api'

export async function sendMessage(message: string) {
  return callApi('ai-chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  })
}
