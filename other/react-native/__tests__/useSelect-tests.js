import {Pressable, Text, View} from 'react-native'
import * as React from 'react'
import {render, screen, userEvent} from '@testing-library/react-native'

import {useSelect} from '../../../dist/downshift.native.cjs.cjs'

const books = [
  {title: 'Harry Potter', author: 'J.K. Rowling'},
  {title: 'The Hobbit', author: 'J.R.R. Tolkien'},
  {title: 'Dune', author: 'Frank Herbert'},
]

function Select(props) {
  const {
    isOpen,
    selectedItem,
    getLabelProps,
    getToggleButtonProps,
    getMenuProps,
    getItemProps,
  } = useSelect({
    items: books,
    itemToString: item => (item ? item.title : ''),
    ...props,
  })

  return (
    <View>
      <Text {...getLabelProps()}>Favorite book</Text>
      <Pressable {...getToggleButtonProps()}>
        <Text>{selectedItem ? selectedItem.title : 'Choose a book'}</Text>
        <Text aria-hidden>{isOpen ? '↑' : '↓'}</Text>
      </Pressable>
      <View {...getMenuProps()}>
        {isOpen
          ? books.map((item, index) => (
              <Pressable key={item.title} {...getItemProps({item, index})}>
                <Text>{item.title}</Text>
                <Text>{item.author}</Text>
              </Pressable>
            ))
          : null}
      </View>
    </View>
  )
}

beforeEach(() => {
  // A press takes at least 130ms in React Native.
  jest.useFakeTimers()
  jest.spyOn(console, 'error')
})

afterEach(() => {
  // Also catches downshift's error when a getter's ref is not applied.
  expect(console.error).not.toHaveBeenCalled()
  console.error.mockRestore()
  jest.useRealTimers()
})

test('opens and closes the menu when pressing the toggle button', async () => {
  const user = userEvent.setup()
  await render(<Select />)
  const toggleButton = screen.getByRole('combobox')

  expect(toggleButton).toBeCollapsed()
  expect(screen.queryByRole('option')).not.toBeOnTheScreen()

  await user.press(toggleButton)

  expect(toggleButton).toBeExpanded()
  expect(screen.getAllByRole('option')).toHaveLength(books.length)

  await user.press(toggleButton)

  expect(toggleButton).toBeCollapsed()
  expect(screen.queryByRole('option')).not.toBeOnTheScreen()
})

test('selects an item when pressing it', async () => {
  const user = userEvent.setup()
  const onSelectedItemChange = jest.fn()
  await render(<Select onSelectedItemChange={onSelectedItemChange} />)

  await user.press(screen.getByRole('combobox'))
  await user.press(screen.getByText('Dune'))

  expect(onSelectedItemChange).toHaveBeenCalledTimes(1)
  expect(onSelectedItemChange).toHaveBeenCalledWith(
    expect.objectContaining({selectedItem: books[2]}),
  )
  expect(screen.getByRole('combobox')).toHaveTextContent('Dune↓')
  expect(screen.queryByRole('option')).not.toBeOnTheScreen()
})

test('marks the selected item when the menu opens again', async () => {
  const user = userEvent.setup()
  await render(<Select />)

  await user.press(screen.getByRole('combobox'))
  await user.press(screen.getByText('The Hobbit'))
  await user.press(screen.getByRole('combobox'))

  const [harryPotter, theHobbit, dune] = screen.getAllByRole('option')
  expect(harryPotter).not.toBeSelected()
  expect(theHobbit).toBeSelected()
  expect(dune).not.toBeSelected()
})

/*
 eslint
  react/prop-types: 0,
  import/extensions: 0,
  import/no-unresolved: 0
 */
