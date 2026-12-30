/*
 * React Native Web renders to the DOM but its components fire onPress, so the
 * nativeweb build attaches onPress instead of onClick. The React Native tests
 * cannot run this build, so call the getters directly here.
 */
import {act, renderHook} from '@testing-library/react'

import {useCombobox} from '../../../dist/downshift.nativeweb.cjs.cjs'

function renderCombobox() {
  return renderHook(() => {
    const combobox = useCombobox({items: ['Dune', 'Emma']})
    // There are no elements to apply the refs to.
    combobox.getInputProps({}, {suppressRefError: true})
    combobox.getMenuProps({}, {suppressRefError: true})
    return combobox
  })
}

beforeEach(() => {
  jest.spyOn(console, 'error')
})

afterEach(() => {
  const {calls} = console.error.mock
  // Clean up before the check, so that a failure stays in its own test.
  console.error.mockRestore()
  expect(calls).toEqual([])
})

test('calls onPress from getItemProps and selects the item', () => {
  const onPress = jest.fn()
  const {result} = renderCombobox()

  const itemProps = result.current.getItemProps({index: 1, onPress})
  act(() => {
    itemProps.onPress({})
  })

  expect(onPress).toHaveBeenCalledTimes(1)
  expect(result.current.selectedItem).toBe('Emma')
})

test('calls onPress from getToggleButtonProps and opens the menu', () => {
  const onPress = jest.fn()
  const {result} = renderCombobox()

  const toggleButtonProps = result.current.getToggleButtonProps({onPress})
  act(() => {
    toggleButtonProps.onPress({})
  })

  expect(onPress).toHaveBeenCalledTimes(1)
  expect(result.current.isOpen).toBe(true)
})

test('calls onChange from getInputProps and reads nativeEvent.text', () => {
  const onChange = jest.fn()
  const {result} = renderCombobox()

  const inputProps = result.current.getInputProps(
    {onChange},
    {suppressRefError: true},
  )
  act(() => {
    inputProps.onChange({nativeEvent: {text: 'du'}})
  })

  expect(onChange).toHaveBeenCalledTimes(1)
  expect(result.current.inputValue).toBe('du')
})

/*
 eslint
  import/extensions: 0,
  import/no-unresolved: 0
 */
