import * as React from 'react'
import * as ReactDOMServer from 'react-dom/server'
import Downshift, {resetIdCounter, useSelect} from '../../../src'

// Before React 18 there is no useId, so the ids come from a counter.
jest.mock('react', () => {
  const {useId, ...react} = jest.requireActual('react')
  return react
})

function Select() {
  const {getLabelProps, getToggleButtonProps, getMenuProps} = useSelect({
    items: [],
  })

  return (
    <div>
      <label {...getLabelProps()}>Favorite book</label>
      <div {...getToggleButtonProps()} />
      <ul {...getMenuProps()} />
    </div>
  )
}

function Autocomplete() {
  return (
    <Downshift>
      {({getInputProps, getLabelProps}) => (
        <div>
          <label {...getLabelProps()}>Favorite book</label>
          <input {...getInputProps()} />
        </div>
      )}
    </Downshift>
  )
}

test.each([
  ['Downshift', Autocomplete],
  ['useSelect', Select],
])('resetIdCounter makes %s render the same ids again', (_name, Component) => {
  const render = () => ReactDOMServer.renderToString(<Component />)

  resetIdCounter()
  const firstRun = render()
  const runWithoutReset = render()
  resetIdCounter()
  const runWithReset = render()

  expect(firstRun).toContain('id="downshift-0-label"')
  expect(runWithoutReset).toContain('id="downshift-1-label"')
  expect(runWithReset).toBe(firstRun)
})
