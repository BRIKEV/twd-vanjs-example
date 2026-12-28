import van from 'vanjs-core'
import { navigate, navigation, route, type Route } from './router'
import { HomeView } from './views/home-view'
import { AboutView } from './views/about-view'
import { TodosView } from './views/todos-view'

const { a, div, header, img, main, nav, span } = van.tags

const NavLink = (to: Route, label: string) =>
  a(
    {
      href: to,
      class: () => (route.val === to ? 'active' : ''),
      onclick: (event: MouseEvent) => {
        // Modified clicks keep the browser behavior (open in a new tab).
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        navigate(to)
      },
    },
    label,
  )

// A new view is created on every navigation, so each visit starts fresh:
// the counter is back to 0 and the todos are loaded again.
const CurrentView = () => {
  // Read so the view is created again on every navigation, even to the same path.
  navigation.val
  switch (route.val) {
    case '/about':
      return AboutView()
    case '/todos':
      return TodosView()
    default:
      return HomeView()
  }
}

export const App = () =>
  div(
    { class: 'page' },
    header(
      { class: 'header' },
      div(
        { class: 'header-inner' },
        div(
          { class: 'brand' },
          img({ src: '/logo.svg', alt: '', width: 36, height: 36 }),
          span('TWD VanJS Example'),
        ),
        nav({ class: 'nav' }, NavLink('/', 'Home'), NavLink('/about', 'About'), NavLink('/todos', 'Todos')),
      ),
    ),
    main({ class: 'main' }, CurrentView),
  )
