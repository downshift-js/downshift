import * as React from 'react'
import {canForwardRef} from '../utils.legacy'

const FunctionRoot = () => null
const ForwardRefRoot = React.forwardRef(() => null)
class ClassRoot extends React.Component {
  render() {
    return null
  }
}

// Built by hand, so that both shapes are tested on every React version.
const react19Element = type => ({type, props: {ref: () => {}}})
const react18Element = (type, refGetter) => ({
  type,
  props: Object.defineProperty({}, 'ref', {get: refGetter}),
})

test('canForwardRef is true for React 19 components that can use the ref', () => {
  expect(canForwardRef(react19Element(ForwardRefRoot))).toBe(true)
  expect(canForwardRef(react19Element(FunctionRoot))).toBe(true)
  expect(canForwardRef(react19Element(React.memo(ForwardRefRoot)))).toBe(true)
})

test('canForwardRef is true only for forwardRef in React 18, without reading props.ref', () => {
  const refGetter = jest.fn()

  expect(canForwardRef(react18Element(ForwardRefRoot, refGetter))).toBe(true)
  expect(canForwardRef(react18Element(FunctionRoot, refGetter))).toBe(false)
  expect(refGetter).not.toHaveBeenCalled()
})

test('canForwardRef is false for a class component', () => {
  expect(canForwardRef(react19Element(ClassRoot))).toBe(false)
})

test('canForwardRef is false for a function component without a ref', () => {
  expect(canForwardRef(<FunctionRoot />)).toBe(false)
})
