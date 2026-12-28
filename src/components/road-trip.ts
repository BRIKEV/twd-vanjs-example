import van, { type State } from 'vanjs-core'
import type { Todo } from '../api/todos'

const { div, h2, p, section, span, strong } = van.tags
const { circle, path, rect, svg } = van.tags('http://www.w3.org/2000/svg')

export type Stop = Omit<Todo, 'done'> & { done: State<boolean> }

const FIREWORKS = [
  { left: 22, top: 26, hue: 45, delay: 0 },
  { left: 48, top: 16, hue: 340, delay: 0.35 },
  { left: 72, top: 30, hue: 190, delay: 0.7 },
  { left: 35, top: 40, hue: 280, delay: 1.05 },
  { left: 61, top: 38, hue: 110, delay: 1.4 },
]

const Wheel = (x: number) =>
  svg(
    { class: 'trip-wheel', x: x - 13, y: 57, width: 26, height: 26, viewBox: '-13 -13 26 26' },
    circle({ r: 13, fill: '#212121' }),
    circle({ r: 7, fill: '#eceff1' }),
    path({ d: 'M-7 0H7M0-7V7', stroke: '#78909c', 'stroke-width': 2.5 }),
  )

const Van = () =>
  svg(
    { class: 'trip-van', viewBox: '0 0 150 86', 'aria-hidden': 'true' },
    path({ class: 'trip-beam', d: 'M140 50 L300 24 V92 L140 60Z' }),
    // Luggage on the roof
    rect({ x: 30, y: 3, width: 30, height: 11, rx: 2, fill: '#8d6e63' }),
    rect({ x: 63, y: 6, width: 22, height: 8, rx: 2, fill: '#ffca28' }),
    // White top, red body
    path({ d: 'M10 42 V24 Q10 14 20 14 H104 Q114 14 120 24 L130 42Z', fill: '#fff' }),
    path({ d: 'M10 40 H129 Q142 43 142 54 V66 Q142 71 137 71 H15 Q10 71 10 66Z', fill: '#f44336' }),
    rect({ x: 10, y: 40, width: 121, height: 4, fill: '#ffcdd2' }),
    path({ d: 'M97 38 V20 H105 Q111 20 114 25 L122 38Z', fill: '#80deea' }),
    rect({ x: 18, y: 20, width: 32, height: 18, rx: 3, fill: '#80deea' }),
    rect({ x: 56, y: 20, width: 34, height: 18, rx: 3, fill: '#80deea' }),
    path({ d: 'M94 44 V70', stroke: '#c62828', 'stroke-width': 2 }),
    circle({ cx: 138, cy: 54, r: 4.5, fill: '#fff59d' }),
    Wheel(38),
    Wheel(113),
  )

/**
 * A van that drives past one stop for every completed todo. The scene is created
 * once and only its bindings change, so CSS can animate everything from `--progress`.
 */
export const RoadTrip = (stops: State<Stop[]>) => {
  const total = van.derive(() => stops.val.length)
  const visited = van.derive(() => stops.val.filter((stop) => stop.done.val).length)
  const progress = van.derive(() => (total.val === 0 ? 0 : Math.round((visited.val / total.val) * 100)))
  const arrived = van.derive(() => progress.val === 100)

  // The visited stops go first, so the van is always next to the last one.
  const position = (stop: Stop) => {
    const route = [...stops.val.filter((item) => item.done.val), ...stops.val.filter((item) => !item.done.val)]
    return ((route.indexOf(stop) + 1) / route.length) * 100
  }

  // An image with a name, not text: the list below already shows every title.
  const Sign = (stop: Stop) =>
    div({
      class: () => (stop.done.val ? 'trip-sign visited' : 'trip-sign'),
      style: () => `--at: ${position(stop)}`,
      role: 'img',
      'aria-label': () => `${stop.title}: ${stop.done.val ? 'visited' : 'next on the road'}`,
      'data-title': stop.title,
    })

  return section(
    { class: 'trip', 'aria-label': 'Road trip', style: () => `--progress: ${progress.val}` },
    div(
      { class: 'trip-head' },
      h2('Road trip'),
      p(() =>
        total.val === 0 ? 'Create a todo to plan your first stop.' : `${visited.val} of ${total.val} stops visited`,
      ),
    ),
    div(
      {
        class: 'trip-scene',
        role: 'progressbar',
        'aria-label': 'Stops visited',
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': progress,
      },
      div({ class: 'trip-night' }),
      div({ class: 'trip-sun' }),
      div({ class: 'trip-hills trip-hills-far' }),
      div({ class: 'trip-hills trip-hills-near' }),
      div({ class: 'trip-road' }),
    ),
    () => div({ class: 'trip-signs' }, stops.val.map(Sign)),
    Van(),
    () =>
      arrived.val
        ? div(
            { class: 'trip-arrival' },
            div(
              { class: 'trip-sky', 'aria-hidden': 'true' },
              FIREWORKS.map(({ left, top, hue, delay }) =>
                span({ style: `left: ${left}%; top: ${top}%; --hue: ${hue}; animation-delay: ${delay}s` }),
              ),
            ),
            p({ role: 'status' }, strong('You made it!'), ' Every todo is done.'),
          )
        : span(),
  )
}
