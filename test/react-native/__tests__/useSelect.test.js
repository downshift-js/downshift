import {Pressable, Text, View} from 'react-native'
import * as React from 'react'
import {
  act,
  fireEvent,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native'

import {useSelect} from '../../../dist/downshift.native.cjs.cjs'

const books = [
  {title: 'Harry Potter', author: 'J.K. Rowling'},
  {title: 'The Hobbit', author: 'J.R.R. Tolkien'},
  {title: 'Dune', author: 'Frank Herbert'},
]

function Select({toggleButtonProps, itemProps, ...props}) {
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
      <Pressable {...getToggleButtonProps(toggleButtonProps)}>
        <Text>{selectedItem ? selectedItem.title : 'Choose a book'}</Text>
        <Text aria-hidden>{isOpen ? '↑' : '↓'}</Text>
      </Pressable>
      <View {...getMenuProps()}>
        {isOpen
          ? books.map((item, index) => (
              <Pressable
                key={item.title}
                {...getItemProps({item, index, ...itemProps})}
              >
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
  const {calls} = console.error.mock
  // Clean up before the check, so that a failure stays in its own test.
  console.error.mockRestore()
  jest.useRealTimers()
  // Also catches downshift's error when a getter's ref is not applied.
  expect(calls).toEqual([])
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

test('calls the onPress handlers from the user before its own', async () => {
  const user = userEvent.setup()
  const calls = []
  await render(
    <Select
      toggleButtonProps={{onPress: () => calls.push('toggle onPress')}}
      itemProps={{onPress: () => calls.push('item onPress')}}
      onStateChange={({type}) => calls.push(type)}
    />,
  )

  await user.press(screen.getByRole('combobox'))
  await user.press(screen.getByText('Dune'))

  expect(calls).toEqual([
    'toggle onPress',
    useSelect.stateChangeTypes.ToggleButtonClick,
    'item onPress',
    useSelect.stateChangeTypes.ItemClick,
  ])
})

test('skips its own onPress when nativeEvent.preventDownshiftDefault is set', async () => {
  const user = userEvent.setup()
  const onStateChange = jest.fn()
  const onPress = jest.fn(event => {
    event.nativeEvent.preventDownshiftDefault = true
  })
  await render(
    <Select
      initialIsOpen
      toggleButtonProps={{onPress}}
      itemProps={{onPress}}
      onStateChange={onStateChange}
    />,
  )

  await user.press(screen.getByRole('combobox'))
  await user.press(screen.getByText('Dune'))

  expect(onPress).toHaveBeenCalledTimes(2)
  expect(onStateChange).not.toHaveBeenCalled()
  expect(screen.getAllByRole('option')).toHaveLength(books.length)
})

test('ignores presses on a disabled item', async () => {
  const user = userEvent.setup()
  const onPress = jest.fn()
  const onStateChange = jest.fn()
  await render(
    <Select
      initialIsOpen
      isItemDisabled={item => item.title === 'Dune'}
      itemProps={{onPress}}
      onStateChange={onStateChange}
    />,
  )
  const [harryPotter, , dune] = screen.getAllByRole('option')

  expect(harryPotter).toBeEnabled()
  expect(dune).toBeDisabled()

  await user.press(dune)

  expect(onPress).not.toHaveBeenCalled()
  expect(onStateChange).not.toHaveBeenCalled()
  expect(screen.getAllByRole('option')).toHaveLength(books.length)
})

test('does not need a document for getA11yStatusMessage', async () => {
  const user = userEvent.setup()
  const getA11yStatusMessage = jest.fn(() => 'status')
  await render(<Select getA11yStatusMessage={getA11yStatusMessage} />)

  await user.press(screen.getByRole('combobox'))
  // The status update is debounced by 200ms.
  await act(() => jest.advanceTimersByTime(200))
  await screen.unmount()

  // There is nowhere to announce the message.
  expect(getA11yStatusMessage).not.toHaveBeenCalled()
})

// Unlike useCombobox, the blur handler does not need a document.
test('closes the menu when the toggle button is blurred', async () => {
  const onBlur = jest.fn()
  const onStateChange = jest.fn()
  await render(
    <Select
      initialIsOpen
      toggleButtonProps={{onBlur}}
      onStateChange={onStateChange}
    />,
  )

  await fireEvent(screen.getByRole('combobox'), 'blur', {nativeEvent: {}})

  expect(onBlur).toHaveBeenCalledTimes(1)
  expect(onStateChange).toHaveBeenCalledTimes(1)
  expect(onStateChange).toHaveBeenCalledWith(
    expect.objectContaining({
      type: useSelect.stateChangeTypes.ToggleButtonBlur,
      isOpen: false,
    }),
  )
  expect(screen.getByRole('combobox')).toBeCollapsed()
})

// no-await-sync-events predates RNTL 14, where fireEvent is async.
/*
 eslint
  react/prop-types: 0,
  import/extensions: 0,
  import/no-unresolved: 0,
  testing-library/no-await-sync-events: 0
 */
