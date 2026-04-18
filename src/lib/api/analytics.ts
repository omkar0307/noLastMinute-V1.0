import { callApi } from '../api'

export async function getAnalytics() {
  return callApi('get-analytics')
}
