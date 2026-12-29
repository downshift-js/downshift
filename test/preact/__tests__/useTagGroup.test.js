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
import {useTagGroup} from 'downshift/preact'

const books = ['Dune', 'Emma', 'Ulysses']

function TagGroup() {
  const {
    items,
    getTagGroupProps,
    getTagProps,
    getTagCellProps,
    getTagRemoveProps,
  } = useTagGroup({initialItems: books})

  return (
    <div {...getTagGroupProps({'aria-label': 'Favorite books'})}>
      {items.map((item, index) => (
        <div key={item} {...getTagProps({index, 'aria-label': item})}>
          <span {...getTagCellProps()}>
            {item}
            <button {...getTagRemoveProps({index, 'aria-label': 'remove'})} />
          </span>
        </div>
      ))}
    </div>
  )
}

test('useTagGroup works with preact', () => {
  render(<TagGroup />)
  const getTags = () => screen.getAllByRole('row').map(tag => tag.textContent)
  const emma = screen.getByRole('row', {name: 'Emma'})

  fireEvent.click(emma)
  expect(emma).toHaveAttribute('tabindex', '0')

  emma.focus()
  fireEvent.keyDown(emma, {key: 'Delete'})

  expect(getTags()).toEqual(['Dune', 'Ulysses'])
  expect(screen.getByRole('row', {name: 'Ulysses'})).toHaveFocus()

  fireEvent.click(screen.getAllByRole('button')[0])

  expect(getTags()).toEqual(['Ulysses'])
})
