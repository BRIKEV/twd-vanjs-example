import van from 'vanjs-core'

export type Route = '/' | '/about' | '/todos'

const routes: readonly Route[] = ['/', '/about', '/todos']

const normalize = (pathname: string): Route =>
  (routes as readonly string[]).includes(pathname) ? (pathname as Route) : '/'

/** The current path. VanJS has no router, so this small one uses the History API. */
export const route = van.state<Route>(normalize(window.location.pathname))

/**
 * Increases on every navigation, even when the path does not change.
 * The app uses it to create the view again on each visit.
 */
export const navigation = van.state(0)

function show(next: Route) {
  route.val = next
  navigation.val += 1
}

/** Client-side navigation, used by the links in the header. */
export function navigate(to: Route) {
  if (window.location.pathname !== to) {
    window.history.pushState({}, '', to)
  }
  show(to)
}

// Back and forward buttons, and twd.visit(), which calls history.pushState
// and then dispatches a popstate event.
window.addEventListener('popstate', () => {
  show(normalize(window.location.pathname))
})
