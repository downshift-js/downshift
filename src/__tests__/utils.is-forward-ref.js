import * as React from 'react'
import {isForwardRef} from '../utils.legacy'

const ForwardedDiv = React.forwardRef((props, ref) => (
  <div ref={ref} {...props} />
))
const PlainDiv = props => <div {...props} />

// React 19 elements use a different $$typeof than React 18 elements. Building
// one by hand lets this run against the React 18 that the tests install.
const asReact19Element = element => ({
  ...element,
  $$typeof: Symbol.for('react.transitional.element'),
})

test('isForwardRef is true for a React 18 forwardRef element', () => {
  expect(isForwardRef(<ForwardedDiv />)).toBe(true)
})

test('isForwardRef is true for a React 19 forwardRef element', () => {
  expect(isForwardRef(asReact19Element(<ForwardedDiv />))).toBe(true)
})

test('isForwardRef is false for other elements', () => {
  expect(isForwardRef(<div />)).toBe(false)
  expect(isForwardRef(<PlainDiv />)).toBe(false)
  expect(isForwardRef(asReact19Element(<PlainDiv />))).toBe(false)
  expect(isForwardRef(React.createElement(React.memo(ForwardedDiv)))).toBe(
    false,
  )
})
