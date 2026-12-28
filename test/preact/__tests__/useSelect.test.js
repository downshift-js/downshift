// Tell Babel to transform JSX into preact.h() calls:
/** @jsx preact.h */
/*
eslint-disable
import/extensions,
import/no-unresolved
*/

// Runs against the Preact build, for the reason given in downshift.test.js.
import '@testing-library/jest-dom'
import * as preact from 'preact'
import {fireEvent, render, screen} from '@testing-library/preact'
import {useSelect} from 'downshift/preact'

const books = ['Dune', 'Emma', 'Ulysses']

function Select() {
  const {
    isOpen,
    selectedItem,
    getLabelProps,
    getToggleButtonProps,
    getMenuProps,
    getItemProps,
  } = useSelect({items: books})

  return (
    <div>
      <label {...getLabelProps()}>Favorite book</label>
      <div {...getToggleButtonProps()}>{selectedItem}</div>
      <ul {...getMenuProps()}>
        {(isOpen ? books : []).map((item, index) => (
          <li key={item} {...getItemProps({item, index})}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

test('useSelect works with preact', () => {
  render(<Select />)
  const toggleButton = screen.getByRole('combobox', {name: 'Favorite book'})

  fireEvent.click(toggleButton)

  expect(toggleButton).toHaveAttribute('aria-expanded', 'true')

  fireEvent.click(screen.getByRole('option', {name: 'Emma'}))

  expect(toggleButton).toHaveTextContent('Emma')
  expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
})
