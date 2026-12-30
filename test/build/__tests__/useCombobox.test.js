import '@testing-library/jest-dom'
import * as React from 'react'
import {fireEvent, render, screen} from '@testing-library/react'
import {keepOpenOnItemClick, productionBuilds} from './utils/productionBuilds'

const books = ['Dune', 'Emma', 'Ulysses']

function Combobox({useCombobox, ...props}) {
  const {isOpen, getLabelProps, getInputProps, getMenuProps, getItemProps} =
    useCombobox({items: books, ...props})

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

describe.each(productionBuilds)(
  '%s production build',
  (_name, {useCombobox}) => {
    test('useCombobox works', () => {
      render(<Combobox useCombobox={useCombobox} />)
      const input = screen.getByRole('combobox', {name: 'Favorite book'})

      fireEvent.change(input, {target: {value: 'em'}})

      expect(input).toHaveValue('em')
      expect(input).toHaveAttribute('aria-expanded', 'true')

      fireEvent.click(screen.getByRole('option', {name: 'Emma'}))

      expect(input).toHaveValue('Emma')
      expect(input).toHaveAttribute('aria-expanded', 'false')
    })

    test('useCombobox has stateChangeTypes that work in stateReducer', () => {
      const types = Object.values(useCombobox.stateChangeTypes)

      expect(types).toEqual(types.map(() => expect.any(Number)))
      expect(new Set(types).size).toBe(types.length)

      render(
        <Combobox
          useCombobox={useCombobox}
          initialIsOpen
          stateReducer={keepOpenOnItemClick(useCombobox)}
        />,
      )
      fireEvent.click(screen.getByRole('option', {name: 'Emma'}))

      expect(screen.getByRole('combobox')).toHaveAttribute(
        'aria-expanded',
        'true',
      )
    })
  },
)

/*
 eslint
  react/prop-types: 0
 */
