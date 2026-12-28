import van from 'vanjs-core'
import { RoadTrip, type Stop } from '../components/road-trip'
import {
  fetchTodos,
  createTodo,
  deleteTodo,
  setTodoDone,
} from '../api/todos'

const { button, div, form, h1, h2, h3, input, label, p, span, textarea } = van.tags

const TodoCard = (todo: Stop, onToggle: (todo: Stop) => void, onDelete: (id: string) => void) =>
  div(
    { class: () => (todo.done.val ? 'card todo-done' : 'card') },
    div(
      { class: 'todo-head' },
      button({
        type: 'button',
        role: 'checkbox',
        class: 'todo-check',
        'aria-checked': () => String(todo.done.val),
        'aria-label': `Complete ${todo.title}`,
        onclick: () => onToggle(todo),
      }),
      h3(todo.title),
      button({ class: 'button button-danger', onclick: () => onDelete(todo.id) }, 'Delete'),
    ),
    p({ class: 'todo-description' }, todo.description),
    p({ class: 'todo-date' }, 'Date: ', todo.date),
  )

export const TodosView = () => {
  const todos = van.state<Stop[]>([])
  const isLoading = van.state(true)
  const loadFailed = van.state(false)
  const updateError = van.state('')

  const title = van.state('')
  const description = van.state('')
  const date = van.state('')

  const loadTodos = async () => {
    isLoading.val = true
    loadFailed.val = false
    try {
      // `done` is a state of its own, so completing a todo updates only what shows it.
      todos.val = (await fetchTodos()).map((todo) => ({ ...todo, done: van.state(todo.done ?? false) }))
    } catch (error) {
      console.error('Failed to load todos:', error)
      loadFailed.val = true
    } finally {
      isLoading.val = false
    }
  }

  const onCreate = async (event: Event) => {
    event.preventDefault()
    if (!title.val || !description.val || !date.val) {
      return
    }

    try {
      await createTodo({
        title: title.val,
        description: description.val,
        date: date.val,
      })
      title.val = ''
      description.val = ''
      date.val = ''
      await loadTodos()
    } catch (error) {
      console.error('Failed to create todo:', error)
    }
  }

  const onToggle = async (todo: Stop) => {
    updateError.val = ''
    try {
      const updated = await setTodoDone(todo.id, !todo.done.val)
      todo.done.val = updated.done ?? false
    } catch (error) {
      console.error('Failed to update todo:', error)
      updateError.val = `Could not update "${todo.title}". Try again.`
    }
  }

  const onDelete = async (id: string) => {
    try {
      await deleteTodo(id)
      await loadTodos()
    } catch (error) {
      console.error('Failed to delete todo:', error)
    }
  }

  // The view is created each time the Todos page is shown, so this loads the list on every visit.
  loadTodos()

  const field = (
    id: string,
    text: string,
    control: HTMLElement,
  ) => div({ class: 'field' }, label({ for: id }, text), control)

  return div(
    { class: 'todos' },
    h1({ class: 'todos-title' }, 'My Todos'),
    RoadTrip(todos),
    () => (updateError.val ? p({ class: 'error', role: 'alert' }, updateError) : span()),
    div(
      { class: 'todos-grid' },
      div(
        { class: 'card' },
        h2('Create a New Todo'),
        form(
          { class: 'form', onsubmit: onCreate },
          field(
            'title',
            'Title',
            input({
              id: 'title',
              type: 'text',
              placeholder: 'Enter todo title',
              value: title,
              oninput: (event: Event) => {
                title.val = (event.target as HTMLInputElement).value
              },
            }),
          ),
          field(
            'description',
            'Description',
            textarea({
              id: 'description',
              placeholder: 'Enter todo description',
              rows: 3,
              value: description,
              oninput: (event: Event) => {
                description.val = (event.target as HTMLTextAreaElement).value
              },
            }),
          ),
          field(
            'date',
            'Date',
            input({
              id: 'date',
              type: 'date',
              value: date,
              oninput: (event: Event) => {
                date.val = (event.target as HTMLInputElement).value
              },
            }),
          ),
          button({ type: 'submit', class: 'button button-block' }, 'Create Todo'),
        ),
      ),
      div(
        { class: 'list' },
        h2('Todo Items'),
        () => {
          if (isLoading.val) {
            return div({ class: 'muted center' }, 'Loading todos...')
          }
          if (loadFailed.val) {
            return div({ class: 'card center' }, p({ class: 'muted' }, 'Could not load todos.'))
          }
          if (todos.val.length === 0) {
            return div(
              { class: 'card center' },
              p({ class: 'muted' }, 'No todos yet. Create one above!'),
            )
          }
          // A binding function returns one node, so the cards go in a wrapper.
          // The wrapper uses display: contents, so the cards stay direct flex items of .list.
          return div({ class: 'todo-items' }, todos.val.map((todo) => TodoCard(todo, onToggle, onDelete)))
        },
      ),
    ),
  )
}
