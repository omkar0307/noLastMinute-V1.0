import { callApi } from '../api'

export async function getCalendar() {
  return callApi('get-calendar')
}
