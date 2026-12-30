/*
 * Renders a component on the server, then hydrates the markup in a browser.
 *
 * Downshift checks for a `window` both when it loads and when it renders, so
 * the server half has to load and run without one. That rules out Jest's jsdom
 * environment, where `window` can't be removed. Instead, these tests run in the
 * node environment, and add a jsdom window before loading everything again for
 * the client half.
 */
import '@testing-library/jest-dom'
// React Testing Library would load its own copy of React, without a window.
// eslint-disable-next-line testing-library/no-dom-import
import {fireEvent, within} from '@testing-library/dom'
import {JSDOM} from 'jsdom'

export const books = ['Dune', 'Emma', 'Ulysses']
// The globals that React and downshift's dependencies read in a browser.
const browserGlobals = ['window', 'document', 'innerWidth', 'innerHeight']

let unmount

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {})
  jest.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  unmount?.()
  unmount = undefined
  browserGlobals.forEach(name => delete global[name])
  delete global.IS_REACT_ACT_ENVIRONMENT
  jest.restoreAllMocks()
})

/**
 * @param createComponent Receives React and downshift and returns a component,
 * because the server and the client each load their own copy of both.
 * @returns Queries for the hydrated page, and a click function.
 */
export function renderAndHydrate(createComponent) {
  const html = renderOnServer(createComponent)
  expectNoWarnings()

  const {window} = new JSDOM(`<div id="root">${html}</div>`)
  browserGlobals.forEach(name => {
    global[name] = window[name]
  })
  global.IS_REACT_ACT_ENVIRONMENT = true

  const container = window.document.getElementById('root')
  const serverElements = [...container.querySelectorAll('*')]
  const {React, downshift, hydrateRoot} = loadFresh(() => ({
    React: require('react'),
    hydrateRoot: require('react-dom/client').hydrateRoot,
    downshift: require('../../../../src'),
  }))
  const Component = createComponent(React, downshift)
  const onRecoverableError = jest.fn()

  React.act(() => {
    const root = hydrateRoot(container, <Component />, {onRecoverableError})
    unmount = () => React.act(() => root.unmount())
  })

  // On a mismatch React may throw the server elements away and start over.
  expect(onRecoverableError).not.toHaveBeenCalled()
  // Compare by identity: toEqual treats equal DOM nodes as the same.
  const elements = [...container.querySelectorAll('*')]
  expect(elements).toHaveLength(serverElements.length)
  expect(elements.every((el, i) => el === serverElements[i])).toBe(true)

  return {
    screen: within(window.document.body),
    click: element => React.act(() => void fireEvent.click(element)),
  }
}

function renderOnServer(createComponent) {
  expect(typeof window).toBe('undefined')

  const {React, downshift, renderToString} = loadFresh(() => ({
    React: require('react'),
    renderToString: require('react-dom/server').renderToString,
    downshift: require('../../../../src'),
  }))
  const Component = createComponent(React, downshift)

  return renderToString(<Component />)
}

function loadFresh(load) {
  let modules
  jest.isolateModules(() => {
    modules = load()
  })
  return modules
}

export function expectNoWarnings() {
  expect(console.error).not.toHaveBeenCalled()
  expect(console.warn).not.toHaveBeenCalled()
}
