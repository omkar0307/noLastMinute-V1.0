import { callApi } from '../api'

export async function updateTaskStatus(task_id: string, status: string = 'completed') {
  return callApi('update-task-status', {
    method: 'POST',
    body: JSON.stringify({ task_id, status }),
  })
}

export async function deleteTask(task_id: string) {
  return callApi('delete-task', {
    method: 'POST',
    body: JSON.stringify({ task_id }),
  })
}
