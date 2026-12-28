const API_URL = 'http://localhost:3001/api'

export interface Todo {
  id: string
  title: string
  description: string
  date: string
  done?: boolean
}

export interface NewTodo {
  title: string
  description: string
  date: string
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(API_URL + path, init)
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  // DELETE answers 204 with no body.
  if (response.status === 204) {
    return undefined as T
  }
  return response.json() as Promise<T>
}

export const fetchTodos = () => request<Todo[]>('/todos')

export const createTodo = (todo: NewTodo) =>
  request<Todo>('/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(todo),
  })

export const deleteTodo = (id: string) =>
  request<void>(`/todos/${id}`, { method: 'DELETE' })

export const setTodoDone = (id: string, done: boolean) =>
  request<Todo>(`/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done }),
  })
