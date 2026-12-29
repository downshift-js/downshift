import * as React from 'react'
import * as stateChangeTypes from '../stateChangeTypes'
import useCombobox from '..'
import {act, renderHook, renderUseCombobox, items} from './utils'

jest.mock('../../utils', () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const utils = jest.requireActual('../../utils')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const hooksUtils = jest.requireActual('../../../utils')

  return {
    ...utils,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    useGetterPropsCalledChecker: () => hooksUtils.noop,
  }
})

// We are using React 18.
jest.mock('react', () => {
  return {
    ...jest.requireActual('react'),
    useId() {
      return 'test-id'
    },
  }
})

beforeEach(jest.resetAllMocks)
afterAll(jest.restoreAllMocks)

describe('returnProps', () => {
  test('should have stateChangeTypes attached to hook', () => {
    expect(useCombobox).toHaveProperty('stateChangeTypes', stateChangeTypes)
  })

  describe('prop getters', () => {
    test('are returned as functions', () => {
      const {result} = renderUseCombobox()

      expect(result.current.getMenuProps).toBeInstanceOf(Function)
      expect(result.current.getItemProps).toBeInstanceOf(Function)
      expect(result.current.getLabelProps).toBeInstanceOf(Function)
      expect(result.current.getToggleButtonProps).toBeInstanceOf(Function)
      expect(result.current.getInputProps).toBeInstanceOf(Function)
    })
  })

  describe('actions', () => {
    test('openMenu opens the closed menu', () => {
      const {result} = renderUseCombobox({})

      act(() => {
        result.current.openMenu()
      })
      expect(result.current.isOpen).toBe(true)
    })

    test('openMenu does nothing to open menu', () => {
      const {result} = renderUseCombobox({initialIsOpen: true})

      act(() => {
        result.current.openMenu()
      })
      expect(result.current.isOpen).toBe(true)
    })

    test('closeMenu closes the open menu', () => {
      const {result} = renderUseCombobox({initialIsOpen: true})

      act(() => {
        result.current.closeMenu()
      })
      expect(result.current.isOpen).toBe(false)
    })

    test('closeMenu does nothing to closed menu', () => {
      const {result} = renderUseCombobox({})

      act(() => {
        result.current.closeMenu()
      })

      expect(result.current.isOpen).toBe(false)
    })

    test('toggleMenu opens closed menu', () => {
      const {result} = renderUseCombobox({})

      act(() => {
        result.current.toggleMenu()
      })

      expect(result.current.isOpen).toBe(true)
    })

    test('toggleMenu closes open menu', () => {
      const {result} = renderUseCombobox({initialIsOpen: true})

      act(() => {
        result.current.toggleMenu()
      })

      expect(result.current.isOpen).toBe(false)
    })

    test('setHighlightedIndex sets highlightedIndex', () => {
      const {result} = renderUseCombobox({initialIsOpen: true})

      act(() => {
        result.current.setHighlightedIndex(2)
      })

      expect(result.current.highlightedIndex).toBe(2)
    })

    test('setHighlightedIndex does not set highlightedIndex if item is disabled', () => {
      const highlightedIndex = 2
      const {result} = renderUseCombobox({
        initialIsOpen: true,
        isItemDisabled(_item, index) {
          return index === highlightedIndex
        },
      })

      act(() => {
        result.current.setHighlightedIndex(highlightedIndex)
      })

      expect(result.current.highlightedIndex).toBe(-1)
    })

    test('setInputValue sets inputValue', () => {
      const {result} = renderUseCombobox({})

      act(() => {
        result.current.setInputValue("I'm Batman!")
      })

      expect(result.current.inputValue).toBe("I'm Batman!")
    })

    test('selectItem sets selectedItem and inputValue', () => {
      const {result} = renderUseCombobox({})

      act(() => {
        result.current.selectItem(items[2])
      })

      expect(result.current.selectedItem).toBe(items[2])
      expect(result.current.inputValue).toBe(items[2])
    })

    test('selectItem with null clears inputvalue', () => {
      const {result} = renderUseCombobox({initialSelectedItem: items[2]})

      act(() => {
        result.current.selectItem(null)
      })

      expect(result.current.selectedItem).toBe(null)
      expect(result.current.inputValue).toBe('')
    })

    test('reset sets the state to default values', () => {
      const {result} = renderUseCombobox({})

      act(() => {
        result.current.openMenu()
        result.current.selectItem(items[2])
        result.current.setHighlightedIndex(3)
        result.current.setInputValue('bla-blu')
        result.current.reset()
      })

      expect(result.current.selectedItem).toBe(null)
      expect(result.current.highlightedIndex).toBe(-1)
      expect(result.current.inputValue).toBe('')
      expect(result.current.isOpen).toBe(false)
    })

    test('reset sets the state to default prop values passed by user', () => {
      const props = {
        defaultIsOpen: false,
        defaultHighlightedIndex: 3,
        defaultSelectedItem: items[2],
        defaultInputValue: 'my-default',
      }
      const {result} = renderUseCombobox(props)

      act(() => {
        result.current.openMenu()
        result.current.selectItem(items[4])
        result.current.setHighlightedIndex(1)
        result.current.setInputValue('something different')
        result.current.reset()
      })

      expect(result.current.selectedItem).toBe(props.defaultSelectedItem)
      expect(result.current.highlightedIndex).toBe(
        props.defaultHighlightedIndex,
      )
      expect(result.current.isOpen).toBe(props.defaultIsOpen)
      expect(result.current.inputValue).toBe(props.defaultInputValue)
    })

    test('reset does not set the defaultHighlightedIndex if item is disabled', () => {
      const props = {
        defaultIsOpen: false,
        defaultHighlightedIndex: 3,
        defaultSelectedItem: items[2],
        isItemDisabled(_item, index) {
          return index === 3
        },
      }
      const {result} = renderUseCombobox(props)

      act(() => {
        result.current.openMenu()
        result.current.selectItem(items[4])
        result.current.setHighlightedIndex(1)
        result.current.reset()
      })

      expect(result.current.selectedItem).toBe(props.defaultSelectedItem)
      expect(result.current.highlightedIndex).toBe(-1)
      expect(result.current.isOpen).toBe(props.defaultIsOpen)
    })

    test('reset sets the inputValue from defaultSelectedItem if defaultInputValue is not passed', () => {
      const onInputValueChange = jest.fn()
      const onStateChange = jest.fn()
      const {result} = renderUseCombobox({
        defaultSelectedItem: items[2],
        onInputValueChange,
        onStateChange,
      })

      expect(result.current.inputValue).toBe(items[2])

      act(() => {
        result.current.selectItem(items[4])
      })
      onInputValueChange.mockClear()
      onStateChange.mockClear()
      act(() => {
        result.current.reset()
      })

      expect(result.current.selectedItem).toBe(items[2])
      expect(result.current.inputValue).toBe(items[2])
      expect(onInputValueChange).toHaveBeenCalledTimes(1)
      expect(onInputValueChange).toHaveBeenCalledWith(
        expect.objectContaining({
          type: stateChangeTypes.FunctionReset,
          inputValue: items[2],
          selectedItem: items[2],
        }),
      )
      expect(onStateChange).toHaveBeenCalledTimes(1)
      expect(onStateChange).toHaveBeenCalledWith({
        type: stateChangeTypes.FunctionReset,
        inputValue: items[2],
        selectedItem: items[2],
      })
    })

    test('reset sets the inputValue from a falsy defaultSelectedItem', () => {
      const {result} = renderUseCombobox({
        items: [0, 1],
        defaultSelectedItem: 0,
        itemToString: item => String(item),
      })

      act(() => {
        result.current.selectItem(1)
      })
      act(() => {
        result.current.reset()
      })

      expect(result.current.selectedItem).toBe(0)
      expect(result.current.inputValue).toBe('0')
    })

    test('reset keeps an empty string passed as defaultInputValue', () => {
      const {result} = renderUseCombobox({
        defaultSelectedItem: items[2],
        defaultInputValue: '',
      })

      expect(result.current.inputValue).toBe('')

      act(() => {
        result.current.selectItem(items[4])
      })
      act(() => {
        result.current.reset()
      })

      expect(result.current.selectedItem).toBe(items[2])
      expect(result.current.inputValue).toBe('')
    })

    test('reset calls onInputValueChange with the derived value if inputValue is controlled', () => {
      const onInputValueChange = jest.fn()
      const {result} = renderUseCombobox({
        defaultSelectedItem: items[2],
        inputValue: 'controlled',
        onInputValueChange,
      })

      act(() => {
        result.current.reset()
      })

      expect(result.current.inputValue).toBe('controlled')
      expect(onInputValueChange).toHaveBeenCalledTimes(1)
      expect(onInputValueChange).toHaveBeenCalledWith(
        expect.objectContaining({inputValue: items[2]}),
      )
    })

    test('reset keeps inputValue in sync if selectedItem is controlled', () => {
      const {result} = renderHook(() => {
        const [selectedItem, setSelectedItem] = React.useState(items[4])

        return useCombobox({
          items,
          selectedItem,
          defaultSelectedItem: items[2],
          onSelectedItemChange: changes =>
            setSelectedItem(changes.selectedItem),
        })
      })

      expect(result.current.inputValue).toBe(items[4])

      act(() => {
        result.current.reset()
      })

      expect(result.current.selectedItem).toBe(items[2])
      expect(result.current.inputValue).toBe(items[2])
    })
  })

  describe('state and props', () => {
    test('highlightedIndex is returned', () => {
      const {result} = renderUseCombobox({highlightedIndex: 4})

      expect(result.current.highlightedIndex).toBe(4)
    })

    test('isOpen is returned', () => {
      const {result} = renderUseCombobox({isOpen: false})

      expect(result.current.isOpen).toBe(false)
    })

    test('selectedItem is returned', () => {
      const {result} = renderUseCombobox({selectedItem: items[1]})

      expect(result.current.selectedItem).toBe(items[1])
    })
  })
})
