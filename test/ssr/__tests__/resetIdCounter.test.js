import * as React from 'react'
import * as ReactDOMServer from 'react-dom/server'
import Downshift, {resetIdCounter, useSelect, useTagGroup} from '../../../src'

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

function TagGroup() {
  const {getTagGroupProps, getTagProps, getTagCellProps, items} = useTagGroup({
    initialItems: ['Dune'],
  })

  return (
    <div {...getTagGroupProps({'aria-label': 'Favorite books'})}>
      {items.map((item, index) => (
        <div key={item} {...getTagProps({index})}>
          <span {...getTagCellProps()}>{item}</span>
        </div>
      ))}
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
  ['useTagGroup', TagGroup],
])('resetIdCounter makes %s render the same ids again', (_name, Component) => {
  const render = () => ReactDOMServer.renderToString(<Component />)

  resetIdCounter()
  const firstRun = render()
  const runWithoutReset = render()
  resetIdCounter()
  const runWithReset = render()

  expect(firstRun).toContain('id="downshift-0-')
  expect(runWithoutReset).toContain('id="downshift-1-')
  expect(runWithReset).toBe(firstRun)
})
