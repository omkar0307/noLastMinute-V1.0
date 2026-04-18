import { callApi } from '../api'

export async function getDashboardData() {
  return callApi('get-dashboard-data')
}

export async function uploadAssignment(payload: {
  title: string
  subject: string
  deadline: string
  difficulty: number
  estimated_time: number
}) {
  return callApi('upload-assignment', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
