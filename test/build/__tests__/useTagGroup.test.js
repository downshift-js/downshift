import '@testing-library/jest-dom'
import * as React from 'react'
import {fireEvent, render, screen} from '@testing-library/react'
import {productionBuilds} from './utils/productionBuilds'

const books = ['Dune', 'Emma', 'Ulysses']

function TagGroup({useTagGroup, ...props}) {
  const {
    items,
    getTagGroupProps,
    getTagProps,
    getTagCellProps,
    getTagRemoveProps,
  } = useTagGroup({initialItems: books, ...props})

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

const keepTagOnRemoveClick =
  ({stateChangeTypes}) =>
  (state, {type, changes}) =>
    type === stateChangeTypes.TagRemoveClick ? state : changes

const getTags = () => screen.getAllByRole('row').map(tag => tag.textContent)

describe.each(productionBuilds)(
  '%s production build',
  (_name, {useTagGroup}) => {
    test('useTagGroup works', () => {
      render(<TagGroup useTagGroup={useTagGroup} />)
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

    test('useTagGroup has stateChangeTypes that work in stateReducer', () => {
      const types = Object.values(useTagGroup.stateChangeTypes)

      expect(types).toEqual(types.map(() => expect.any(Number)))
      expect(new Set(types).size).toBe(types.length)

      render(
        <TagGroup
          useTagGroup={useTagGroup}
          stateReducer={keepTagOnRemoveClick(useTagGroup)}
        />,
      )
      fireEvent.click(screen.getAllByRole('button')[0])

      expect(getTags()).toEqual(books)

      fireEvent.keyDown(screen.getByRole('row', {name: 'Dune'}), {
        key: 'Delete',
      })

      expect(getTags()).toEqual(['Emma', 'Ulysses'])
    })
  },
)

/*
 eslint
  react/prop-types: 0
 */
