import van from 'vanjs-core'

const { div, h1 } = van.tags

export const AboutView = () => div({ class: 'about' }, h1('This is an about page'))
