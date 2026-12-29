import {Pressable, Text, TextInput, View} from 'react-native'
import * as React from 'react'
import {
  act,
  fireEvent,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native'

import {useCombobox} from '../../../dist/downshift.native.cjs.cjs'

const books = [
  {title: 'Harry Potter', author: 'J.K. Rowling'},
  {title: 'The Hobbit', author: 'J.R.R. Tolkien'},
  {title: 'Dune', author: 'Frank Herbert'},
]

function Combobox({
  onInputValueChange,
  inputProps,
  toggleButtonProps,
  itemProps,
  ...props
}) {
  const [items, setItems] = React.useState(books)
  const {
    isOpen,
    getLabelProps,
    getToggleButtonProps,
    getInputProps,
    getMenuProps,
    getItemProps,
  } = useCombobox({
    items,
    itemToString: item => (item ? item.title : ''),
    onInputValueChange: changes => {
      setItems(
        books.filter(book =>
          book.title.toLowerCase().includes(changes.inputValue.toLowerCase()),
        ),
      )
      onInputValueChange?.(changes)
    },
    ...props,
  })

  return (
    <View>
      <Text {...getLabelProps()}>Favorite book</Text>
      <TextInput
        {...getInputProps({placeholder: 'Choose a book', ...inputProps})}
      />
      <Pressable
        {...getToggleButtonProps({
          'aria-label': 'toggle menu',
          ...toggleButtonProps,
        })}
      >
        <Text aria-hidden>{isOpen ? '↑' : '↓'}</Text>
      </Pressable>
      <View {...getMenuProps()}>
        {isOpen
          ? items.map((item, index) => (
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

const getInput = () => screen.getByPlaceholderText('Choose a book')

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
  await render(<Combobox />)
  const toggleButton = screen.getByLabelText('toggle menu')

  expect(screen.queryByRole('option')).not.toBeOnTheScreen()

  await user.press(toggleButton)

  expect(screen.getAllByRole('option')).toHaveLength(books.length)
  expect(getInput()).toBeExpanded()

  await user.press(toggleButton)

  expect(screen.queryByRole('option')).not.toBeOnTheScreen()
  expect(getInput()).toBeCollapsed()
})

test('filters the items while typing', async () => {
  const user = userEvent.setup()
  const onInputValueChange = jest.fn()
  await render(<Combobox onInputValueChange={onInputValueChange} />)

  await user.type(getInput(), 'ha', {skipBlur: true})

  expect(getInput()).toHaveDisplayValue('ha')
  expect(screen.getByRole('option')).toHaveTextContent(
    'Harry PotterJ.K. Rowling',
  )
  // TextInput fires both onChange and onChangeText for every character, and
  // both dispatch the same change, so the handler runs once per character.
  expect(onInputValueChange).toHaveBeenCalledTimes(2)
  expect(onInputValueChange).toHaveBeenLastCalledWith(
    expect.objectContaining({inputValue: 'ha'}),
  )
})

test('reads the value from nativeEvent.text on change', async () => {
  await render(<Combobox />)

  await fireEvent(getInput(), 'change', {nativeEvent: {text: 'du'}})

  expect(getInput()).toHaveDisplayValue('du')
  expect(screen.getByRole('option')).toHaveTextContent('DuneFrank Herbert')
})

test('reads the value from onChangeText', async () => {
  await render(<Combobox />)

  await fireEvent.changeText(getInput(), 'du')

  expect(getInput()).toHaveDisplayValue('du')
  expect(screen.getByRole('option')).toHaveTextContent('DuneFrank Herbert')
})

test('ignores changes to a disabled input', async () => {
  const onInputValueChange = jest.fn()
  await render(
    <Combobox
      inputProps={{disabled: true}}
      onInputValueChange={onInputValueChange}
    />,
  )

  await fireEvent(getInput(), 'change', {nativeEvent: {text: 'du'}})
  await fireEvent.changeText(getInput(), 'du')

  expect(onInputValueChange).not.toHaveBeenCalled()
  expect(getInput()).toHaveDisplayValue('')
})

test('selects an item when pressing it', async () => {
  const user = userEvent.setup()
  const onSelectedItemChange = jest.fn()
  await render(<Combobox onSelectedItemChange={onSelectedItemChange} />)

  await user.press(screen.getByLabelText('toggle menu'))
  await user.press(screen.getByText('The Hobbit'))

  expect(onSelectedItemChange).toHaveBeenCalledTimes(1)
  expect(onSelectedItemChange).toHaveBeenCalledWith(
    expect.objectContaining({selectedItem: books[1]}),
  )
  expect(getInput()).toHaveDisplayValue('The Hobbit')
  expect(screen.queryByRole('option')).not.toBeOnTheScreen()
})

test('calls the onPress handlers from the user before its own', async () => {
  const user = userEvent.setup()
  const calls = []
  await render(
    <Combobox
      toggleButtonProps={{onPress: () => calls.push('toggle onPress')}}
      itemProps={{onPress: () => calls.push('item onPress')}}
      onStateChange={({type}) => calls.push(type)}
    />,
  )

  await user.press(screen.getByLabelText('toggle menu'))
  await user.press(screen.getByText('Dune'))

  expect(calls).toEqual([
    'toggle onPress',
    useCombobox.stateChangeTypes.ToggleButtonClick,
    'item onPress',
    useCombobox.stateChangeTypes.ItemClick,
  ])
})

test('skips its own onPress when nativeEvent.preventDownshiftDefault is set', async () => {
  const user = userEvent.setup()
  const onStateChange = jest.fn()
  const onPress = jest.fn(event => {
    event.nativeEvent.preventDownshiftDefault = true
  })
  await render(
    <Combobox
      initialIsOpen
      toggleButtonProps={{onPress}}
      itemProps={{onPress}}
      onStateChange={onStateChange}
    />,
  )

  await user.press(screen.getByLabelText('toggle menu'))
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
    <Combobox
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
  await render(<Combobox getA11yStatusMessage={getA11yStatusMessage} />)

  await user.press(screen.getByLabelText('toggle menu'))
  // The status update is debounced by 200ms.
  await act(() => jest.advanceTimersByTime(200))
  await screen.unmount()

  // There is nowhere to announce the message.
  expect(getA11yStatusMessage).not.toHaveBeenCalled()
})

// A limitation, not a requirement: useSelect does close its menu on blur here.
test('does not close the menu on blur, because there is no document', async () => {
  const onBlur = jest.fn()
  const onStateChange = jest.fn()
  await render(
    <Combobox
      initialIsOpen
      inputProps={{onBlur}}
      onStateChange={onStateChange}
    />,
  )

  await fireEvent(getInput(), 'blur', {nativeEvent: {}})

  expect(onBlur).toHaveBeenCalledTimes(1)
  expect(onStateChange).not.toHaveBeenCalled()
  expect(getInput()).toBeExpanded()
})

// no-await-sync-events predates RNTL 14, where fireEvent is async.
/*
 eslint
  react/prop-types: 0,
  import/extensions: 0,
  import/no-unresolved: 0,
  testing-library/no-await-sync-events: 0
 */
