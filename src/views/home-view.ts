import van from 'vanjs-core'

const { a, button, div, h1, p } = van.tags

export const HomeView = () => {
  const count = van.state(0)

  return div(
    { class: 'home' },
    h1({ class: 'home-title', 'data-testid': 'welcome-title' }, 'Welcome to TWD'),
    p(
      { class: 'lead' },
      'Test While Developing: in-browser testing for Vite apps, running inside a VanJS app.',
    ),
    p(
      'Get started by reading the ',
      a({ href: 'https://twd.dev/', target: '_blank', rel: 'noopener noreferrer' }, 'documentation'),
      '.',
    ),
    button(
      { class: 'button', 'data-testid': 'counter-button', onclick: () => ++count.val },
      'Count is ',
      count,
    ),
  )
}
