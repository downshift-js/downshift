/*
 * React Native Web renders to the DOM but its components fire onPress, so the
 * nativeweb build attaches onPress instead of onClick. The React Native tests
 * cannot run this build, so call the getters directly here.
 */
import {act, renderHook} from '@testing-library/react'

import {useCombobox} from '../../../dist/downshift.nativeweb.cjs.cjs'

test('useCombobox calls onPress from getItemProps and selects the item', () => {
  jest.spyOn(console, 'error')
  const onPress = jest.fn()
  const {result} = renderHook(() => {
    const combobox = useCombobox({items: ['Dune', 'Emma']})
    // There are no elements to apply the refs to.
    combobox.getInputProps({}, {suppressRefError: true})
    combobox.getMenuProps({}, {suppressRefError: true})
    return combobox
  })

  const itemProps = result.current.getItemProps({index: 1, onPress})
  act(() => {
    itemProps.onPress({})
  })

  expect(onPress).toHaveBeenCalledTimes(1)
  expect(result.current.selectedItem).toBe('Emma')
  expect(console.error).not.toHaveBeenCalled()
  console.error.mockRestore()
})

/*
 eslint
  import/extensions: 0,
  import/no-unresolved: 0
 */
