import '@testing-library/jest-dom'
import * as React from 'react'
import {fireEvent, render, screen} from '@testing-library/react'
import {keepOpenOnItemClick, productionBuilds} from './utils/productionBuilds'

const books = ['Dune', 'Emma', 'Ulysses']

function Select({useSelect, ...props}) {
  const {
    isOpen,
    selectedItem,
    getLabelProps,
    getToggleButtonProps,
    getMenuProps,
    getItemProps,
  } = useSelect({items: books, ...props})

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

describe.each(productionBuilds)('%s production build', (_name, {useSelect}) => {
  test('useSelect works', () => {
    render(<Select useSelect={useSelect} />)
    const toggleButton = screen.getByRole('combobox', {name: 'Favorite book'})

    fireEvent.click(toggleButton)

    expect(toggleButton).toHaveAttribute('aria-expanded', 'true')

    fireEvent.click(screen.getByRole('option', {name: 'Emma'}))

    expect(toggleButton).toHaveTextContent('Emma')
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
  })

  test('useSelect has stateChangeTypes that work in stateReducer', () => {
    const types = Object.values(useSelect.stateChangeTypes)

    expect(types).toEqual(types.map(() => expect.any(Number)))
    expect(new Set(types).size).toBe(types.length)

    render(
      <Select
        useSelect={useSelect}
        initialIsOpen
        stateReducer={keepOpenOnItemClick(useSelect)}
      />,
    )
    fireEvent.click(screen.getByRole('option', {name: 'Emma'}))

    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })
})

/*
 eslint
  react/prop-types: 0
 */
