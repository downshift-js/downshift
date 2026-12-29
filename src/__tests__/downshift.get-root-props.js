import * as React from 'react'
import {render} from '@testing-library/react'
import Downshift from '../'

const MyDiv = ({innerRef, ...rest}) => <div ref={innerRef} {...rest} />

const MyDivWithForwardedRef = React.forwardRef((props, ref) => (
  <div ref={ref} {...props} />
))

// The ref of a class component is its instance, so it needs a refKey in every
// React version.
class MyClassDiv extends React.Component {
  render() {
    return <div {...this.props} />
  }
}

const oldError = console.error

beforeEach(() => {
  console.error = jest.fn()
})

afterEach(() => {
  console.error = oldError
})

test('no children provided renders nothing', () => {
  const MyComponent = () => <Downshift />
  expect(render(<MyComponent />).container).toBeEmptyDOMElement()
})

test('returning null renders nothing', () => {
  const MyComponent = () => <Downshift children={() => null} />
  expect(render(<MyComponent />).container).toBeEmptyDOMElement()
})

test('returning a composite component without calling getRootProps results in an error', () => {
  const MyComponent = () => <Downshift children={() => <MyDiv />} />
  expect(() => render(<MyComponent />)).toThrowErrorMatchingSnapshot()
})

test('returning a composite component and calling getRootProps without a refKey results in an error', () => {
  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => <MyClassDiv {...getRootProps()} />}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls[0][0]).toMatchSnapshot()
})

test('returning a DOM element and calling getRootProps with a refKey results in an error', () => {
  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => <div {...getRootProps({refKey: 'blah'})} />}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls[0][0]).toMatchSnapshot()
})

test('not applying the ref prop results in an error', () => {
  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => {
        const {onClick} = getRootProps()
        return <div onClick={onClick} />
      }}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls[0][0]).toMatchSnapshot()
})

test('renders fine when rendering a composite component and applying getRootProps properly', () => {
  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => (
        <MyDiv {...getRootProps({refKey: 'innerRef'})} />
      )}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls).toHaveLength(0)
})

test('returning a composite component and calling getRootProps without a refKey does not result in an error if suppressRefError is true', () => {
  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => (
        <MyClassDiv {...getRootProps({}, {suppressRefError: true})} />
      )}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls).toHaveLength(0)
})

test('returning a DOM element and calling getRootProps with a refKey does not result in an error if suppressRefError is true', () => {
  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => (
        <div {...getRootProps({refKey: 'blah'}, {suppressRefError: true})} />
      )}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls).toHaveLength(0)
})

test('not applying the ref prop results in an error does not result in an error if suppressRefError is true', () => {
  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => {
        const {onClick} = getRootProps({}, {suppressRefError: true})
        return <div onClick={onClick} />
      }}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls).toHaveLength(0)
})

test('renders fine when rendering a composite component and applying getRootProps properly even if suppressRefError is true', () => {
  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => (
        <MyDiv
          {...getRootProps({refKey: 'innerRef'}, {suppressRefError: true})}
        />
      )}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls).toHaveLength(0)
})

test('renders fine when rendering a composite component and suppressRefError prop is true', () => {
  const MyComponent = () => (
    <Downshift
      suppressRefError
      children={({getRootProps}) => <MyClassDiv {...getRootProps()} />}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls).toHaveLength(0)
})

test('renders fine when rendering a composite component that uses refs forwarding', () => {
  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => (
        <MyDivWithForwardedRef {...getRootProps()} />
      )}
    />
  )
  render(<MyComponent />)
  expect(console.error.mock.calls).toHaveLength(0)
})

// Before React 19, function components do not receive the ref.
if (Number.parseInt(React.version, 10) >= 19) {
  test('renders fine when rendering a composite component that takes ref as a prop', () => {
    const MyDivWithRefProp = ({ref, ...rest}) => <div ref={ref} {...rest} />
    const ref = jest.fn()
    const MyComponent = () => (
      <Downshift
        children={({getRootProps}) => (
          <MyDivWithRefProp {...getRootProps({ref})} />
        )}
      />
    )
    render(<MyComponent />)
    expect(console.error.mock.calls).toHaveLength(0)
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLDivElement))
  })
}

test('has access to element when a ref is passed to getRootProps', () => {
  const ref = {current: null}

  const MyComponent = () => (
    <Downshift
      children={({getRootProps}) => (
        <MyDivWithForwardedRef
          {...getRootProps({
            ref: e => {
              ref.current = e
            },
          })}
        />
      )}
    />
  )

  render(<MyComponent />)
  expect(ref.current).not.toBeNull()
  expect(ref.current).toBeInstanceOf(HTMLDivElement)
})
