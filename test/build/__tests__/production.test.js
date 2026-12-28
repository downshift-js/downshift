/*
 * Runs the code that users get in production. The other suites run the
 * development code: there, the stateChangeTypes are strings, and in production
 * they are numbers.
 */
import fs from 'fs'
import path from 'path'
import '@testing-library/jest-dom'
import * as React from 'react'
import {fireEvent, render, screen} from '@testing-library/react'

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

const keepOpenOnItemClick =
  ({stateChangeTypes}) =>
  (_state, {type, changes}) =>
    type === stateChangeTypes.ItemClick ? {...changes, isOpen: true} : changes

describe.each([
  ['CJS', loadCjs()],
  ['UMD', loadUmd()],
])('%s production build', (_name, {useCombobox, useSelect}) => {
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

  test('useSelect works', () => {
    render(<Select useSelect={useSelect} />)
    const toggleButton = screen.getByRole('combobox', {name: 'Favorite book'})

    fireEvent.click(toggleButton)

    expect(toggleButton).toHaveAttribute('aria-expanded', 'true')

    fireEvent.click(screen.getByRole('option', {name: 'Emma'}))

    expect(toggleButton).toHaveTextContent('Emma')
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
  })

  test.each([
    ['useCombobox', useCombobox, Combobox],
    ['useSelect', useSelect, Select],
  ])('%s has stateChangeTypes that work in stateReducer', (name, hook, Ui) => {
    const types = Object.values(hook.stateChangeTypes)

    expect(types).toEqual(types.map(() => expect.any(Number)))
    expect(new Set(types).size).toBe(types.length)

    render(
      <Ui
        {...{[name]: hook}}
        initialIsOpen
        stateReducer={keepOpenOnItemClick(hook)}
      />,
    )
    fireEvent.click(screen.getByRole('option', {name: 'Emma'}))

    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })
})

// React is already loaded, so it stays in development mode, which Testing
// Library needs.
function loadCjs() {
  const {NODE_ENV} = process.env
  process.env.NODE_ENV = 'production'

  try {
    return require('../../../dist/downshift.cjs.cjs')
  } finally {
    process.env.NODE_ENV = NODE_ENV
  }
}

// Runs the file as a <script> tag would: it reads the React global and adds the
// Downshift global.
function loadUmd() {
  const file = path.join(__dirname, '../../../dist/downshift.umd.min.js')

  window.React = React
  // eslint-disable-next-line no-eval
  window.eval(fs.readFileSync(file, 'utf8'))

  return window.Downshift
}

/*
 eslint
  react/prop-types: 0,
  import/extensions: 0,
  import/no-unresolved: 0
 */
