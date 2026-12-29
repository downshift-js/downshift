// Calls the getters directly, for the reason given in useCombobox.test.js.
import {act, renderHook} from '@testing-library/react'

import {useSelect} from '../../../dist/downshift.nativeweb.cjs.cjs'

function renderSelect() {
  return renderHook(() => {
    const select = useSelect({items: ['Dune', 'Emma']})
    // There are no elements to apply the refs to.
    select.getToggleButtonProps({}, {suppressRefError: true})
    select.getMenuProps({}, {suppressRefError: true})
    return select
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

test('calls onPress from getToggleButtonProps and opens the menu', () => {
  const onPress = jest.fn()
  const {result} = renderSelect()

  const toggleButtonProps = result.current.getToggleButtonProps(
    {onPress},
    {suppressRefError: true},
  )
  act(() => {
    toggleButtonProps.onPress({})
  })

  expect(onPress).toHaveBeenCalledTimes(1)
  expect(result.current.isOpen).toBe(true)
})

test('calls onPress from getItemProps and selects the item', () => {
  const onPress = jest.fn()
  const {result} = renderSelect()

  const itemProps = result.current.getItemProps({index: 1, onPress})
  act(() => {
    itemProps.onPress({})
  })

  expect(onPress).toHaveBeenCalledTimes(1)
  expect(result.current.selectedItem).toBe('Emma')
})

/*
 eslint
  import/extensions: 0,
  import/no-unresolved: 0
 */
