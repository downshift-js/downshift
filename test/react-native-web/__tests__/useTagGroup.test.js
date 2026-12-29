// Calls the getters directly, for the reason given in useCombobox.test.js.
import {act, renderHook} from '@testing-library/react'

import {useTagGroup} from '../../../dist/downshift.nativeweb.cjs.cjs'

beforeEach(() => {
  jest.spyOn(console, 'error')
})

afterEach(() => {
  const {calls} = console.error.mock
  // Clean up before the check, so that a failure stays in its own test.
  console.error.mockRestore()
  expect(calls).toEqual([])
})

test('calls onPress from getTagProps and makes the tag active', () => {
  const onPress = jest.fn()
  const {result} = renderHook(() =>
    useTagGroup({initialItems: ['Dune', 'Emma']}),
  )

  const tagProps = result.current.getTagProps({index: 1, onPress})
  act(() => {
    tagProps.onPress({})
  })

  expect(onPress).toHaveBeenCalledTimes(1)
  expect(result.current.activeIndex).toBe(1)
})

test('calls onPress from getTagRemoveProps and removes only that tag', () => {
  const onPress = jest.fn()
  const event = {stopPropagation: jest.fn()}
  const {result} = renderHook(() =>
    useTagGroup({initialItems: ['Dune', 'Emma']}),
  )

  const tagRemoveProps = result.current.getTagRemoveProps({index: 1, onPress})
  act(() => {
    tagRemoveProps.onPress(event)
  })

  expect(onPress).toHaveBeenCalledTimes(1)
  // The button is inside the tag, so the press must not reach the tag too.
  expect(event.stopPropagation).toHaveBeenCalledTimes(1)
  expect(result.current.items).toEqual(['Dune'])
})

/*
 eslint
  import/extensions: 0,
  import/no-unresolved: 0
 */
