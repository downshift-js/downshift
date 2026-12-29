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
import {useCombobox} from 'downshift/preact'

const books = ['Dune', 'Emma', 'Ulysses']

function Combobox() {
  const {isOpen, getLabelProps, getInputProps, getMenuProps, getItemProps} =
    useCombobox({items: books})

  return (
    <div>
      <label {...getLabelProps()}>Favorite book</label>
      <input {...getInputProps()} />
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

test('useCombobox works with preact', () => {
  render(<Combobox />)
  const input = screen.getByRole('combobox', {name: 'Favorite book'})

  fireEvent.input(input, {target: {value: 'em'}})

  expect(input).toHaveValue('em')
  expect(input).toHaveAttribute('aria-expanded', 'true')

  fireEvent.click(screen.getByRole('option', {name: 'Emma'}))

  expect(input).toHaveValue('Emma')
  expect(input).toHaveAttribute('aria-expanded', 'false')
})
