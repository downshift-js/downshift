import * as React from 'react'
import * as ReactDOMServer from 'react-dom/server'
import Downshift, {resetIdCounter, useTagGroup} from '../../../src'

test('does not throw an error when server rendering', () => {
  expect(() => {
    ReactDOMServer.renderToString(
      <Downshift id="my-autocomplete-component">
        {({getInputProps, getLabelProps}) => (
          <div>
            <label {...getLabelProps({htmlFor: 'my-autocomplete-input'})} />
            <input {...getInputProps({id: 'my-autocomplete-input'})} />
          </div>
        )}
      </Downshift>,
    )
  }).not.toThrow()
})

if (!('useId' in React)) {
  test('resets idCounter', () => {
    const getRenderedString = () => {
      resetIdCounter()
      return ReactDOMServer.renderToString(
        <Downshift id="my-autocomplete-component">
          {({getInputProps, getLabelProps}) => (
            <div>
              <label {...getLabelProps()} />
              <input {...getInputProps()} />
            </div>
          )}
        </Downshift>,
      )
    }

    const firstRun = getRenderedString()
    const secondRun = getRenderedString()

    expect(firstRun).toBe(secondRun)
  })
}

test('does not throw an error when server rendering useTagGroup', () => {
  function TagGroup() {
    const {
      getTagGroupProps,
      getTagProps,
      getTagCellProps,
      getTagRemoveProps,
      items,
    } = useTagGroup({initialItems: ['Black', 'Red']})

    return (
      <div {...getTagGroupProps({'aria-label': 'colors'})}>
        {items.map((item, index) => (
          <span key={item} {...getTagProps({index})}>
            <span {...getTagCellProps()}>
              {item}
              <button {...getTagRemoveProps({index, 'aria-label': 'remove'})}>
                x
              </button>
            </span>
          </span>
        ))}
      </div>
    )
  }

  let html = ''

  expect(() => {
    html = ReactDOMServer.renderToString(<TagGroup />)
  }).not.toThrow()
  // The active tag is in the tab order before the page hydrates.
  expect(html).toContain('tabindex="0"')
})

/* eslint jsx-a11y/label-has-for:0 */
