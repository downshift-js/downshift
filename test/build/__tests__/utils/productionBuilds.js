/*
 * The code that users get in production. The other suites run the development
 * code: there, the stateChangeTypes are strings, and in production they are
 * numbers.
 */
import fs from 'fs'
import path from 'path'
import * as React from 'react'

const dist = path.join(__dirname, '../../../../dist')

export const productionBuilds = [
  ['CJS', loadCjs()],
  ['UMD', loadUmd()],
]

export const keepOpenOnItemClick =
  ({stateChangeTypes}) =>
  (_state, {type, changes}) =>
    type === stateChangeTypes.ItemClick ? {...changes, isOpen: true} : changes

// React is already loaded, so it stays in development mode, which Testing
// Library needs.
// Only the NODE_ENV checks that run while the file loads see 'production'. That
// covers the hooks, but the Downshift component also checks when it renders, so
// testing it here would run some of its development code.
function loadCjs() {
  const {NODE_ENV} = process.env
  process.env.NODE_ENV = 'production'

  try {
    return require(path.join(dist, 'downshift.cjs.cjs'))
  } finally {
    process.env.NODE_ENV = NODE_ENV
  }
}

// Runs the file as a <script> tag would: it reads the React global and adds the
// Downshift global.
function loadUmd() {
  window.React = React
  // eslint-disable-next-line no-eval
  window.eval(fs.readFileSync(path.join(dist, 'downshift.umd.min.js'), 'utf8'))

  return window.Downshift
}
