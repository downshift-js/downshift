import * as React from 'react'
import {noop} from '../../../utils'
import utils from '../../utils'
import useSelect from '..'
import * as stateChangeTypes from '../stateChangeTypes'
import {
  act,
  createEvent,
  fireEvent,
  screen,
  renderHook,
  renderUseSelect,
  renderSelect,
  getItemIndexByCharacter,
  clickOnToggleButton,
  getItems,
  getToggleButton,
  keyDownOnToggleButton,
  tab,
  items,
  defaultIds,
  mouseMoveItemAtIndex,
  mouseLeaveItemAtIndex,
  initialFocusAndOpenTestCases,
  initialNoFocusOrOpenTestCases,
} from './utils'

jest.mock('../../utils', () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const actualUtils = jest.requireActual('../../utils')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const hooksUtils = jest.requireActual('../../../utils')

  return {
    ...actualUtils,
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

test('holding Space does not reopen the menu after selecting an item', () => {
  renderSelect({initialIsOpen: true, initialHighlightedIndex: 0})
  const toggle = getToggleButton()
  fireEvent.keyDown(toggle, {key: ' ', repeat: false})
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  fireEvent.keyDown(toggle, {key: ' ', repeat: true})
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
})

test('holding Space does not immediately select an item after opening', () => {
  renderSelect({})
  const toggle = getToggleButton()
  fireEvent.keyDown(toggle, {key: ' ', repeat: false})
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  fireEvent.keyDown(toggle, {key: ' ', repeat: true})
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
})

test('repeated Space remains available in a typeahead query', () => {
  const onStateChange = jest.fn()
  renderSelect({initialIsOpen: true, initialInputValue: 'a', onStateChange})
  fireEvent.keyDown(getToggleButton(), {key: ' ', repeat: true})
  expect(onStateChange).toHaveBeenCalledWith(
    expect.objectContaining({inputValue: 'a '}),
  )
})

describe('getToggleButtonProps', () => {
  describe('hook props', () => {
    test('returns an object with some default props', () => {
      const {result} = renderUseSelect()
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(Object.keys(toggleButtonProps)).toEqual([
        'ref',
        'aria-activedescendant',
        'aria-controls',
        'aria-expanded',
        'aria-haspopup',
        'aria-labelledby',
        'id',
        'role',
        'tabIndex',
        'onBlur',
        'onClick',
        'onKeyDown',
      ])
    })

    test('assign default value to aria-labelledby', () => {
      const {result} = renderUseSelect()
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps['aria-labelledby']).toEqual(defaultIds.labelId)
    })

    test('assign custom value passed by user to aria-labelledby', () => {
      const props = {
        labelId: 'my-custom-label-id',
      }
      const {result} = renderUseSelect(props)
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps['aria-labelledby']).toEqual(props.labelId)
    })

    test('assign default value to id', () => {
      const {result} = renderUseSelect()
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps.id).toEqual(defaultIds.toggleButtonId)
    })

    test('assign custom value passed by user to id', () => {
      const props = {
        toggleButtonId: 'my-custom-toggle-button-id',
      }
      const {result} = renderUseSelect(props)
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps.id).toEqual(props.toggleButtonId)
    })

    test("assign 'listbox' to aria-haspopup", () => {
      const {result} = renderUseSelect()
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps['aria-haspopup']).toEqual('listbox')
    })

    test("assign 'false' value to aria-expanded when menu is closed", () => {
      const {result} = renderUseSelect({isOpen: false})
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps['aria-expanded']).toEqual(false)
    })

    test("assign 'true' value to aria-expanded when menu is open", () => {
      const {result} = renderUseSelect({isOpen: true})
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps['aria-expanded']).toEqual(true)
    })

    test('omit event handlers when disabled', () => {
      const {result} = renderUseSelect()
      const toggleButtonProps = result.current.getToggleButtonProps({
        disabled: true,
      })

      expect(toggleButtonProps.onClick).toBeUndefined()
      expect(toggleButtonProps.onKeyDown).toBeUndefined()
      expect(toggleButtonProps.disabled).toBe(true)
    })

    test('assigns the role of combobox, tabindex 0, aria-haspopup listbox and aria-controls pointing to the menu', () => {
      const {result} = renderUseSelect()
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps.role).toEqual('combobox')
      expect(toggleButtonProps.tabIndex).toEqual(0)
      expect(toggleButtonProps['aria-controls']).toEqual(defaultIds.menuId)
      expect(toggleButtonProps['aria-haspopup']).toEqual('listbox')
    })

    test('assign id of highlighted item to aria-activedescendant if item is highlighted and menu is open', () => {
      const {result} = renderUseSelect({highlightedIndex: 2, isOpen: true})
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps['aria-activedescendant']).toEqual(
        defaultIds.getItemId(2),
      )
    })

    test('do not assign aria-activedescendant if item is highlighted and menu is closed', () => {
      const {result} = renderUseSelect({highlightedIndex: 2})
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps['aria-activedescendant']).toEqual('')
    })

    test('do not assign aria-activedescendant if no item is highlighted', () => {
      const {result} = renderUseSelect()
      const toggleButtonProps = result.current.getToggleButtonProps()

      expect(toggleButtonProps['aria-activedescendant']).toEqual('')
    })

    test("do not assign 'aria-labelledby' if it has aria-label", () => {
      const ariaLabel = 'not so fast'
      const {result} = renderUseSelect()
      const menuProps = result.current.getToggleButtonProps({
        'aria-label': ariaLabel,
      })

      expect(menuProps['aria-labelledby']).toBeUndefined()
      expect(menuProps['aria-label']).toBe(ariaLabel)
    })
  })

  describe('user props', () => {
    test('are passed down', () => {
      const {result} = renderUseSelect()

      expect(result.current.getToggleButtonProps({foo: 'bar'})).toHaveProperty(
        'foo',
        'bar',
      )
    })

    test('event handler onClick is called along with downshift handler', () => {
      const userOnClick = jest.fn()
      const {result} = renderUseSelect()

      act(() => {
        const {onClick} = result.current.getToggleButtonProps({
          onClick: userOnClick,
        })

        onClick({})
      })

      expect(userOnClick).toHaveBeenCalledTimes(1)
      expect(result.current.isOpen).toBe(true)
    })

    test('event handler onKeyDown is called along with downshift handler', () => {
      const userOnKeyDown = jest.fn()
      const {result} = renderUseSelect()

      act(() => {
        const {onKeyDown} = result.current.getToggleButtonProps({
          onKeyDown: userOnKeyDown,
        })

        onKeyDown({key: 'ArrowDown', preventDefault: noop})
      })

      expect(userOnKeyDown).toHaveBeenCalledTimes(1)
      expect(result.current.isOpen).toBe(true)
    })

    test("event handler onClick is called without downshift handler if 'preventDownshiftDefault' is passed in user event", () => {
      const userOnClick = jest.fn(event => {
        event.preventDownshiftDefault = true
      })
      const {result} = renderUseSelect()

      act(() => {
        const {onClick} = result.current.getToggleButtonProps({
          onClick: userOnClick,
        })

        onClick({})
      })

      expect(userOnClick).toHaveBeenCalledTimes(1)
      expect(result.current.isOpen).toBe(false)
    })

    test("event handler onKeyDown is called without downshift handler if 'preventDownshiftDefault' is passed in user event", () => {
      const userOnKeyDown = jest.fn(event => {
        event.preventDownshiftDefault = true
      })
      const {result} = renderUseSelect()

      act(() => {
        const {onKeyDown} = result.current.getToggleButtonProps({
          onKeyDown: userOnKeyDown,
        })

        onKeyDown({
          key: 'ArrowDown',
          preventDefault: noop,
        })
      })

      expect(userOnKeyDown).toHaveBeenCalledTimes(1)
      expect(result.current.isOpen).toBe(false)
    })

    test('event handler onBlur is called along with downshift handler', () => {
      const userOnBlur = jest.fn()
      const {result} = renderUseSelect({initialIsOpen: true})

      act(() => {
        const {onBlur} = result.current.getToggleButtonProps({
          onBlur: userOnBlur,
        })

        onBlur({})
      })

      expect(userOnBlur).toHaveBeenCalledTimes(1)
      expect(result.current.isOpen).toBe(false)
    })

    test("event handler onBlur is called without downshift handler if 'preventDownshiftDefault' is passed in user event", () => {
      const userOnBlur = jest.fn(event => {
        event.preventDownshiftDefault = true
      })
      const {result} = renderUseSelect({initialIsOpen: true})

      act(() => {
        const {onBlur} = result.current.getToggleButtonProps({
          onBlur: userOnBlur,
        })

        onBlur({})
      })

      expect(userOnBlur).toHaveBeenCalledTimes(1)
      expect(result.current.isOpen).toBe(true)
    })
  })

  describe('initial focus', () => {
    test.each(initialFocusAndOpenTestCases)(
      'is grabbed when initialIsOpen: %s, defaultIsOpen: %s, props.isOpen: %s',
      (initialIsOpen, defaultIsOpen, isOpen) => {
        renderSelect({isOpen, defaultIsOpen, initialIsOpen})

        expect(getToggleButton()).toHaveFocus()
        expect(getItems()).toHaveLength(items.length)
      },
    )

    test.each(initialNoFocusOrOpenTestCases)(
      'is not grabbed when initialIsOpen: %s, defaultIsOpen: %s, props.isOpen: %s',
      (initialIsOpen, defaultIsOpen, isOpen) => {
        renderSelect({isOpen, defaultIsOpen, initialIsOpen})

        expect(getToggleButton()).not.toHaveFocus()
        expect(getItems()).toHaveLength(0)
      },
    )
  })

  describe('event handlers', () => {
    describe('on click', () => {
      test('opens the closed menu', async () => {
        const {user} = renderSelect()

        await clickOnToggleButton(user)

        expect(getItems()).toHaveLength(items.length)
      })

      test('closes the open menu', async () => {
        const {user} = renderSelect({
          initialIsOpen: true,
        })

        await clickOnToggleButton(user)

        expect(getItems()).toHaveLength(0)
      })

      test('opens and closes menu at consecutive clicks', async () => {
        const {user} = renderSelect()

        await clickOnToggleButton(user)

        expect(getItems()).toHaveLength(items.length)

        await clickOnToggleButton(user)

        expect(getItems()).toHaveLength(0)

        await clickOnToggleButton(user)

        expect(getItems()).toHaveLength(items.length)

        await clickOnToggleButton(user)

        expect(getItems()).toHaveLength(0)
      })

      test('opens the closed menu without any option highlighted', async () => {
        const {user} = renderSelect()

        await clickOnToggleButton(user)

        expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
      })

      test('opens the closed menu with selected option highlighted', async () => {
        const selectedIndex = 3
        const {user} = renderSelect({
          initialSelectedItem: items[selectedIndex],
        })
        getToggleButton()

        await clickOnToggleButton(user)

        expect(getToggleButton()).toHaveAttribute(
          'aria-activedescendant',
          defaultIds.getItemId(selectedIndex),
        )
      })

      test('opens the closed menu with a selected zero highlighted', async () => {
        const {user} = renderSelect({
          items: [10, 0, 11],
          initialSelectedItem: 0,
          itemToString: String,
        })

        await clickOnToggleButton(user)

        expect(getToggleButton()).toHaveAttribute(
          'aria-activedescendant',
          defaultIds.getItemId(1),
        )
      })

      test('opens the closed menu at initialHighlightedIndex, but on first click only', async () => {
        const initialHighlightedIndex = 3
        const {user} = renderSelect({
          initialHighlightedIndex,
        })
        const toggleButton = getToggleButton()

        await clickOnToggleButton(user)

        expect(toggleButton).toHaveAttribute(
          'aria-activedescendant',
          defaultIds.getItemId(initialHighlightedIndex),
        )

        await clickOnToggleButton(user)
        await clickOnToggleButton(user)

        expect(toggleButton).toHaveAttribute('aria-activedescendant', '')
      })

      test('opens the closed menu at defaultHighlightedIndex, on every click', async () => {
        const defaultHighlightedIndex = 3
        const {user} = renderSelect({
          defaultHighlightedIndex,
        })
        const toggleButton = getToggleButton()

        await clickOnToggleButton(user)

        expect(toggleButton).toHaveAttribute(
          'aria-activedescendant',
          defaultIds.getItemId(defaultHighlightedIndex),
        )

        await clickOnToggleButton(user)
        await clickOnToggleButton(user)

        expect(toggleButton).toHaveAttribute(
          'aria-activedescendant',
          defaultIds.getItemId(defaultHighlightedIndex),
        )
      })

      test('initialHighlightedIndex is ignored if item is disabled', async () => {
        const initialHighlightedIndex = 2
        const isItemDisabled = jest
          .fn()
          .mockImplementation(
            item => items.indexOf(item) === initialHighlightedIndex,
          )
        const {user} = renderSelect({
          initialHighlightedIndex,
          isItemDisabled,
        })

        await clickOnToggleButton(user)

        expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
        expect(isItemDisabled).toHaveBeenNthCalledWith(
          1,
          items[initialHighlightedIndex],
          initialHighlightedIndex,
        )
      })

      test('initialHighlightedIndex is ignored and defaultHighlightedIndex is chosen if enabled', async () => {
        const initialHighlightedIndex = 0
        const defaultHighlightedIndex = 2
        const {user} = renderSelect({
          initialHighlightedIndex,
          defaultHighlightedIndex,
          isItemDisabled(item) {
            return items.indexOf(item) === initialHighlightedIndex
          },
        })

        await clickOnToggleButton(user)

        expect(getToggleButton()).toHaveAttribute(
          'aria-activedescendant',
          defaultIds.getItemId(defaultHighlightedIndex),
        )
      })

      test('defaultHighlightedIndex is ignored if item is disabled', async () => {
        const defaultHighlightedIndex = 2
        const isItemDisabled = jest
          .fn()
          .mockImplementation(
            item => items.indexOf(item) === defaultHighlightedIndex,
          )
        const {user} = renderSelect({
          defaultHighlightedIndex,
          isItemDisabled,
        })

        await clickOnToggleButton(user)

        expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
        expect(isItemDisabled).toHaveBeenNthCalledWith(
          1,
          items[defaultHighlightedIndex],
          defaultHighlightedIndex,
        )
      })

      test('both defaultHighlightedIndex and initialHighlightedIndex are ignored if items are disabled', async () => {
        const initialHighlightedIndex = 0
        const defaultHighlightedIndex = 2
        const {user} = renderSelect({
          initialHighlightedIndex,
          defaultHighlightedIndex,
          isItemDisabled(item) {
            return [initialHighlightedIndex, defaultHighlightedIndex].includes(
              items.indexOf(item),
            )
          },
        })

        await clickOnToggleButton(user)

        expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
      })

      test('opens the closed menu at highlightedIndex from props, on every click', async () => {
        const highlightedIndex = 3
        const {user} = renderSelect({
          highlightedIndex,
        })
        const toggleButton = getToggleButton()

        await clickOnToggleButton(user)

        expect(toggleButton).toHaveAttribute(
          'aria-activedescendant',
          defaultIds.getItemId(highlightedIndex),
        )

        await clickOnToggleButton(user)
        await clickOnToggleButton(user)

        expect(toggleButton).toHaveAttribute(
          'aria-activedescendant',
          defaultIds.getItemId(highlightedIndex),
        )
      })

      test('opens the closed menu and keepns focus on the button', async () => {
        const {user} = renderSelect()
        getToggleButton()

        await clickOnToggleButton(user)

        expect(getToggleButton()).toHaveFocus()
      })

      test('closes the open menu and keeps focus on the toggle button', async () => {
        const {user} = renderSelect({
          initialIsOpen: true,
        })

        await clickOnToggleButton(user)

        expect(getToggleButton()).toHaveFocus()
      })
    })

    describe('on keydown', () => {
      describe('character key', () => {
        beforeEach(() => jest.useFakeTimers())
        afterEach(() => {
          act(() => jest.runAllTimers())
        })
        afterAll(jest.useRealTimers)

        test('should highlight the first item that starts with that key', async () => {
          const char = 'c'
          const expectedItemId = defaultIds.getItemId(
            getItemIndexByCharacter(char),
          )
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, char)

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('should search after a selected zero when the menu is closed', async () => {
          const {user} = renderSelect({
            items: [10, 0, 11],
            initialSelectedItem: 0,
            itemToString: String,
          })

          await keyDownOnToggleButton(user, '1')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(2),
          )
        })

        test('should highlight the second item that starts with that key after typing it twice', async () => {
          const char = 'c'
          const expectedItemId = defaultIds.getItemId(
            getItemIndexByCharacter(char, getItemIndexByCharacter(char) + 1),
          )

          const {user} = renderSelect()

          await keyDownOnToggleButton(user, char)
          act(() => jest.runOnlyPendingTimers())
          await keyDownOnToggleButton(user, char)

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('should highlight the first item again if the items are depleated', async () => {
          const char = 'b'
          const expectedItemId = defaultIds.getItemId(
            getItemIndexByCharacter(char),
          )
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, char)
          act(() => jest.runOnlyPendingTimers())
          await keyDownOnToggleButton(user, char)
          act(() => jest.runOnlyPendingTimers())
          await keyDownOnToggleButton(user, char)

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('should not highlight anything if no item starts with that key', async () => {
          const char = 'x'
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, char)

          expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
          expect(getItems()).toHaveLength(items.length)
        })

        test('should highlight the first item that starts with the keys typed in rapid succession', async () => {
          const chars = ['m', 'e']
          const expectedItemId = defaultIds.getItemId(
            getItemIndexByCharacter(chars.join('')),
          )
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, chars[0])
          act(() => jest.advanceTimersByTime(200))
          await keyDownOnToggleButton(user, chars[1])

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('should highlight the second item that starts with the keys typed in rapid succession, with first valid item initially highlighted', async () => {
          const chars = ['m', 'e']
          const firstValidItemIndex = getItemIndexByCharacter(chars.join(''))
          const expectedItemId = defaultIds.getItemId(
            getItemIndexByCharacter(chars.join(''), firstValidItemIndex + 1),
          )
          // Mendelevium is already highlighted before typing chars.
          const {user} = renderSelect({
            initialHighlightedIndex: firstValidItemIndex,
          })

          await keyDownOnToggleButton(user, chars[0])
          act(() => jest.advanceTimersByTime(200))
          await keyDownOnToggleButton(user, chars[1])

          // highlight should go on Meitnerium which is the second in the list.
          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('should highlight the first item that starts with the keys typed in rapid succession, with first valid item initially highlighted, but made invalid after third character', async () => {
          const chars = ['m', 'e', 'n']
          const firstValidItemIndex = getItemIndexByCharacter(chars.join(''))
          const expectedItemId = defaultIds.getItemId(firstValidItemIndex)
          // Mendelevium is already highlighted before typing chars.
          const {user} = renderSelect({
            initialHighlightedIndex: firstValidItemIndex,
          })

          await keyDownOnToggleButton(user, chars[0])
          act(() => jest.advanceTimersByTime(200))
          await keyDownOnToggleButton(user, chars[1])
          act(() => jest.advanceTimersByTime(200))
          // Meitnerium is highlighted right now, as we typed "me".
          await keyDownOnToggleButton(user, chars[2])
          act(() => jest.advanceTimersByTime(200))

          // now we go back to Mendelevium, since we also typed "n".
          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('should become first character after timeout passes', async () => {
          const chars = ['c', 'a', 'l']
          const expectedItemId = defaultIds.getItemId(
            getItemIndexByCharacter(chars[2]),
          )
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, chars[0])
          act(() => jest.advanceTimersByTime(200))
          await keyDownOnToggleButton(user, chars[1])
          act(() => jest.runAllTimers())
          await keyDownOnToggleButton(user, chars[2])
          act(() => jest.advanceTimersByTime(200))

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('should account space character as search query', async () => {
          const itemToSelectIndex = 3
          const itemsWithSpaces = ['1 2 3', '4 3 2', '2 1 3', '1 2 4']
          const itemToSelect = itemsWithSpaces[itemToSelectIndex]
          const expectedItemId = defaultIds.getItemId(itemToSelectIndex)
          const {user} = renderSelect({items: itemsWithSpaces})

          const toggleButton = getToggleButton()

          // should highlight "1 2 3" until we pass the last character, "4".
          for (let index = 0; index < itemToSelect.length; index++) {
            // eslint-disable-next-line no-await-in-loop
            await keyDownOnToggleButton(user, itemToSelect[index])

            act(() => jest.advanceTimersByTime(200))
          }

          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(itemsWithSpaces.length)
          expect(toggleButton).toHaveTextContent('Elements')
        })

        /* Here we just want to make sure the keys cleanup works. */
        test('should not go to the second option starting with the key if timeout did not pass', async () => {
          const char = 'l'
          const expectedItemId = defaultIds.getItemId(
            getItemIndexByCharacter(char),
          )
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, char)
          act(() => jest.advanceTimersByTime(200)) // wait some time but not enough to trigger debounce.
          await keyDownOnToggleButton(user, char)
          act(() => jest.advanceTimersByTime(200)) // wait some time but not enough to trigger debounce.
          await keyDownOnToggleButton(user, char)
          act(() => jest.advanceTimersByTime(200)) // wait some time but not enough to trigger debounce.
          await keyDownOnToggleButton(user, char)
          act(() => jest.advanceTimersByTime(200)) // wait some time but not enough to trigger debounce.

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('should not attempt update after unmount', async () => {
          const consoleErrorSpy = jest.spyOn(console, 'error')
          const char = 'c'
          const {user, unmount} = renderSelect({
            isOpen: true,
          })

          // Enter key twice to queue up debounced call
          await keyDownOnToggleButton(user, char)
          await keyDownOnToggleButton(user, char)
          unmount()
          jest.runAllTimers()

          expect(consoleErrorSpy).not.toHaveBeenCalled()
        })

        test('should skip disabled items', async () => {
          const char = 'c'
          const firstMatchIndex = getItemIndexByCharacter(char)
          const expectedItemId = defaultIds.getItemId(
            getItemIndexByCharacter(char, firstMatchIndex + 1),
          )
          const {user} = renderSelect({
            isItemDisabled(_item, index) {
              return index === firstMatchIndex
            },
          })

          await keyDownOnToggleButton(user, char)

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            expectedItemId,
          )
          expect(getItems()).toHaveLength(items.length)
        })
      })

      describe('arrow up', () => {
        test('it prevents the default event behavior', () => {
          renderSelect()
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {
            key: 'ArrowUp',
          })

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })

        test('it does not open or highlight anything if there are no options', async () => {
          const {user} = renderSelect({
            items: [],
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
          expect(getItems()).toHaveLength(0)
        })

        test('it does not highlight anything if there are no options', async () => {
          const {user} = renderSelect({
            items: [],
            isOpen: true,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
          expect(getItems()).toHaveLength(0)
        })

        test('it opens the closed menu with last option highlighted', async () => {
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('it skips disabled trailing options when opening the menu', async () => {
          const {user} = renderSelect({
            isItemDisabled(_item, index) {
              return index >= items.length - 2
            },
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 3),
          )
        })

        test('it opens the closed menu with selected option highlighted', async () => {
          const selectedIndex = 4
          const {user} = renderSelect({
            initialSelectedItem: items[selectedIndex],
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(selectedIndex),
          )
        })

        test('it opens the closed menu with a selected zero highlighted', async () => {
          const {user} = renderSelect({
            items: [10, 0, 11],
            initialSelectedItem: 0,
            itemToString: String,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(1),
          )
        })

        test('it opens the closed menu with a last option of zero highlighted', async () => {
          const {user} = renderSelect({
            items: [2, 1, 0],
            itemToString: String,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(2),
          )
        })

        test('it opens the closed menu at initialHighlightedIndex, but on first arrow up only', async () => {
          const initialHighlightedIndex = 2
          const {user} = renderSelect({
            initialHighlightedIndex,
          })

          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(initialHighlightedIndex),
          )

          await keyDownOnToggleButton(user, '{Escape}')
          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
        })

        test('it opens the closed menu at defaultHighlightedIndex, on every arrow up', async () => {
          const defaultHighlightedIndex = 3
          const {user} = renderSelect({
            defaultHighlightedIndex,
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(defaultHighlightedIndex),
          )

          await keyDownOnToggleButton(user, '{Escape}')
          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(defaultHighlightedIndex),
          )
        })

        test('initialHighlightedIndex is ignored if item is disabled', async () => {
          const initialHighlightedIndex = 2
          const isItemDisabled = jest
            .fn()
            .mockImplementation(
              item => items.indexOf(item) === initialHighlightedIndex,
            )
          const {user} = renderSelect({
            initialHighlightedIndex,
            isItemDisabled,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
          expect(isItemDisabled.mock.calls.slice(0, 2)).toMatchSnapshot()
        })

        test('initialHighlightedIndex is ignored and defaultHighlightedIndex is chosen if enabled', async () => {
          const initialHighlightedIndex = 0
          const defaultHighlightedIndex = 2
          const {user} = renderSelect({
            initialHighlightedIndex,
            defaultHighlightedIndex,
            isItemDisabled(item) {
              return items.indexOf(item) === initialHighlightedIndex
            },
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(defaultHighlightedIndex),
          )
        })

        test('defaultHighlightedIndex is ignored if item is disabled', async () => {
          const defaultHighlightedIndex = 2
          const isItemDisabled = jest
            .fn()
            .mockImplementation(
              item => items.indexOf(item) === defaultHighlightedIndex,
            )
          const {user} = renderSelect({
            defaultHighlightedIndex,
            isItemDisabled,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
          expect(isItemDisabled.mock.calls.slice(0, 3)).toMatchSnapshot()
        })

        test('both defaultHighlightedIndex and initialHighlightedIndex are ignored if items are disabled', async () => {
          const initialHighlightedIndex = 0
          const defaultHighlightedIndex = 2
          const {user} = renderSelect({
            initialHighlightedIndex,
            defaultHighlightedIndex,
            isItemDisabled(item) {
              return [
                initialHighlightedIndex,
                defaultHighlightedIndex,
              ].includes(items.indexOf(item))
            },
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
        })

        test('it opens the closed menu and keeps focus on the combobox', async () => {
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveFocus()
        })

        test('highlights last option number if none is highlighted', async () => {
          const {user} = renderSelect({
            isOpen: true,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
        })

        test('highlights the previous item', async () => {
          const initialHighlightedIndex = 2
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(initialHighlightedIndex - 1),
          )
        })

        test('will stop at first item', async () => {
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex: 0,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
        })

        test('with Alt it selects the item and closes the menu', async () => {
          const initialHighlightedIndex = 2
          const {user} = renderSelect({
            initialIsOpen: true,
            initialHighlightedIndex,
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{Alt>}{ArrowUp}{/Alt}')

          expect(getItems()).toHaveLength(0)
          expect(toggleButton).toHaveTextContent(items[initialHighlightedIndex])
        })

        test('with Alt it opens the menu without any additional change', async () => {
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, '{Alt>}{ArrowUp}{/Alt}')

          expect(getItems()).toHaveLength(items.length)
          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
        })

        test('with Alt selects highlighted item and resets to user defaults', async () => {
          const defaultHighlightedIndex = 2
          const {user} = renderSelect({
            defaultHighlightedIndex,
            defaultIsOpen: true,
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{Alt>}{ArrowUp}{/Alt}')

          expect(toggleButton).toHaveTextContent(items[defaultHighlightedIndex])
          expect(getItems()).toHaveLength(items.length)
          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(defaultHighlightedIndex),
          )
        })

        test('with Alt closes the menu without resetting to user defaults if no item is highlighted', async () => {
          const defaultHighlightedIndex = 2
          const initialSelectedItem = items[0]
          const {user} = renderSelect({
            defaultHighlightedIndex,
            defaultIsOpen: true,
            initialSelectedItem,
          })
          const toggleButton = getToggleButton()

          await mouseMoveItemAtIndex(user, defaultHighlightedIndex)
          await mouseLeaveItemAtIndex(user, defaultHighlightedIndex)
          await keyDownOnToggleButton(user, '{Alt>}{ArrowUp}{/Alt}')

          expect(toggleButton).toHaveTextContent(initialSelectedItem)
          expect(getItems()).toHaveLength(0)
          expect(toggleButton).toHaveAttribute('aria-activedescendant', '')
        })

        test('with Alt closes the menu without resetting to user defaults if the list is empty', async () => {
          const defaultHighlightedIndex = 2
          const initialSelectedItem = items[0]
          const {user} = renderSelect({
            defaultHighlightedIndex,
            defaultIsOpen: true,
            initialSelectedItem,
            items: [],
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{Alt>}{ArrowUp}{/Alt}')

          expect(toggleButton).toHaveTextContent(initialSelectedItem)
          expect(getItems()).toHaveLength(0)
          expect(toggleButton).toHaveAttribute('aria-activedescendant', '')
        })

        test('skips disabled items', async () => {
          const {user} = renderSelect({
            isItemDisabled(_item, index) {
              return index === 2
            },
            initialIsOpen: true,
            initialHighlightedIndex: 3,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(1),
          )
        })
      })

      describe('arrow down', () => {
        test('it prevents the default event behavior', () => {
          renderSelect()
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {
            key: 'ArrowDown',
          })

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })

        test('it does not open or highlight anything if there are no options', async () => {
          const {user} = renderSelect({
            items: [],
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
          expect(getItems()).toHaveLength(0)
        })

        test('it does not highlight anything if there are no options', async () => {
          const {user} = renderSelect({
            items: [],
            isOpen: true,
          })

          await keyDownOnToggleButton(user, '{ArrowUp}')

          expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
          expect(getItems()).toHaveLength(0)
        })

        test('opens the closed menu with first option highlighted', async () => {
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
          expect(getItems()).toHaveLength(items.length)
        })

        test('skips disabled leading options when opening the menu', async () => {
          const {user} = renderSelect({
            isItemDisabled(_item, index) {
              return index < 2
            },
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(2),
          )
        })

        test('opens the closed menu with selected option highlighted', async () => {
          const selectedIndex = 4
          const {user} = renderSelect({
            initialSelectedItem: items[selectedIndex],
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(selectedIndex),
          )
        })

        test('opens the closed menu with a selected zero highlighted', async () => {
          const {user} = renderSelect({
            items: [10, 0, 11],
            initialSelectedItem: 0,
            itemToString: String,
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(1),
          )
        })

        test('opens the closed menu with a first option of zero highlighted', async () => {
          const {user} = renderSelect({
            items: [0, 1, 2],
            itemToString: String,
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
        })

        test('opens the closed menu at initialHighlightedIndex, but on first arrow down only', async () => {
          const initialHighlightedIndex = 3
          const {user} = renderSelect({
            initialHighlightedIndex,
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(initialHighlightedIndex),
          )

          await keyDownOnToggleButton(user, '{Escape}')
          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
        })

        test('opens the closed menu at defaultHighlightedIndex, on every arrow down', async () => {
          const defaultHighlightedIndex = 3
          const {user} = renderSelect({
            defaultHighlightedIndex,
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(defaultHighlightedIndex),
          )

          await keyDownOnToggleButton(user, '{Escape}')
          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(defaultHighlightedIndex),
          )
        })

        test('initialHighlightedIndex is ignored if item is disabled', async () => {
          const initialHighlightedIndex = 2
          const isItemDisabled = jest
            .fn()
            .mockImplementation(
              item => items.indexOf(item) === initialHighlightedIndex,
            )
          const {user} = renderSelect({
            initialHighlightedIndex,
            isItemDisabled,
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
          expect(isItemDisabled.mock.calls.slice(0, 2)).toMatchSnapshot()
        })

        test('initialHighlightedIndex is ignored and defaultHighlightedIndex is chosen if enabled', async () => {
          const initialHighlightedIndex = 0
          const defaultHighlightedIndex = 2
          const {user} = renderSelect({
            initialHighlightedIndex,
            defaultHighlightedIndex,
            isItemDisabled(item) {
              return items.indexOf(item) === initialHighlightedIndex
            },
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(defaultHighlightedIndex),
          )
        })

        test('defaultHighlightedIndex is ignored if item is disabled', async () => {
          const defaultHighlightedIndex = 2
          const isItemDisabled = jest
            .fn()
            .mockImplementation(
              item => items.indexOf(item) === defaultHighlightedIndex,
            )
          const {user} = renderSelect({
            defaultHighlightedIndex,
            isItemDisabled,
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
          expect(isItemDisabled.mock.calls.slice(0, 3)).toMatchSnapshot()
        })

        test('both defaultHighlightedIndex and initialHighlightedIndex are ignored if items are disabled', async () => {
          const initialHighlightedIndex = 1
          const defaultHighlightedIndex = 2
          const {user} = renderSelect({
            initialHighlightedIndex,
            defaultHighlightedIndex,
            isItemDisabled(item) {
              return [
                initialHighlightedIndex,
                defaultHighlightedIndex,
              ].includes(items.indexOf(item))
            },
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
        })

        test('opens the closed menu and keeps focus on the button', async () => {
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveFocus()
        })

        test("it highlights option number '0' if none is highlighted", async () => {
          const {user} = renderSelect({
            isOpen: true,
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
        })

        test('it highlights the next item', async () => {
          const initialHighlightedIndex = 2
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex,
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(initialHighlightedIndex + 1),
          )
        })

        test('with Alt it opens the menu and highlights no item', async () => {
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, '{Alt>}{ArrowDown}{/Alt}')

          expect(getToggleButton()).toHaveAttribute('aria-activedescendant', '')
        })

        test('with Alt it opens the menu and highlights with selected item highlighted', async () => {
          const itemIndex = 8
          const {user} = renderSelect({selectedItem: items[itemIndex]})

          await keyDownOnToggleButton(user, '{Alt>}{ArrowDown}{/Alt}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(itemIndex),
          )
        })

        test('with Alt it highlights the next item without any additional change', async () => {
          const initialHighlightedIndex = 2
          const {user} = renderSelect({initialHighlightedIndex, isOpen: true})

          await keyDownOnToggleButton(user, '{Alt>}{ArrowDown}{/Alt}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(initialHighlightedIndex + 1),
          )
        })

        test('will stop at last item', async () => {
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex: items.length - 1,
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
        })

        test('skips disabled items', async () => {
          const {user} = renderSelect({
            isItemDisabled(_item, index) {
              return index === 2
            },
            initialIsOpen: true,
            initialHighlightedIndex: 1,
          })

          await keyDownOnToggleButton(user, '{ArrowDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(3),
          )
        })
      })

      describe('end', () => {
        test('opens the menu and highlights the last option', async () => {
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, '{End}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
        })

        test('highlights the last option', async () => {
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex: 2,
          })

          await keyDownOnToggleButton(user, '{End}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
        })

        test('prevents the default event behavior', () => {
          renderSelect()
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {key: 'End'})

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })

        test('highlights previous non-disabled option', async () => {
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex: 0,
            isItemDisabled(_item, index) {
              return index === items.length - 1
            },
          })

          await keyDownOnToggleButton(user, '{End}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 2),
          )
        })
      })

      describe('home', () => {
        test('opens the menu and highlights the first option', async () => {
          const {user} = renderSelect()

          await keyDownOnToggleButton(user, '{Home}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
        })

        test('highlights the first option', async () => {
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex: 2,
          })

          await keyDownOnToggleButton(user, '{Home}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
        })

        test('prevents the default event behavior', () => {
          renderSelect()
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {key: 'Home'})

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })

        test('highlights next non-disabled option', async () => {
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex: 2,
            isItemDisabled(_item, index) {
              return index === 0
            },
          })

          await keyDownOnToggleButton(user, '{Home}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(1),
          )
        })
      })

      test('escape has the menu closed and keeps focus on the button', async () => {
        const {user} = renderSelect({
          initialIsOpen: true,
        })

        await keyDownOnToggleButton(user, '{Escape}')

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveFocus()
      })

      test('escape does nothing if menu is already closed', async () => {
        const {user} = renderSelect()

        await keyDownOnToggleButton(user, '{Escape}')

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveFocus()
      })

      test.each([true, false])(
        'escape prevents the default action only when the menu is open (isOpen: %s)',
        initialIsOpen => {
          renderSelect({
            initialIsOpen,
            initialSelectedItem: items[0],
            initialHighlightedIndex: 1,
          })
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {
            key: 'Escape',
          })

          fireEvent(toggleButton, keyDownEvent)

          expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
          expect(toggleButton).toHaveTextContent(items[0])
          expect(keyDownEvent.defaultPrevented).toBe(initialIsOpen)
        },
      )

      describe('enter', () => {
        test('opens the menu without any item selected', async () => {
          const {user} = renderSelect()
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{Enter}')

          expect(getItems()).toHaveLength(items.length)
          expect(toggleButton).toHaveAttribute('aria-activedescendant', '')
          expect(toggleButton).toHaveFocus()
        })

        test('closes the menu and selects highlighted item', async () => {
          const initialHighlightedIndex = 2
          const {user} = renderSelect({
            initialIsOpen: true,
            initialHighlightedIndex,
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{Enter}')

          expect(getItems()).toHaveLength(0)
          expect(toggleButton).toHaveTextContent(items[initialHighlightedIndex])
          expect(toggleButton).toHaveFocus()
        })

        test('selects the highlighted item and resets to user defaults', async () => {
          const defaultHighlightedIndex = 2
          const {user} = renderSelect({
            defaultHighlightedIndex,
            defaultIsOpen: true,
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{Enter}')

          expect(toggleButton).toHaveTextContent(items[defaultHighlightedIndex])
          expect(getItems()).toHaveLength(items.length)
          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(defaultHighlightedIndex),
          )
        })

        test('enter closes the menu without resetting to user defaults if no item is highlighted', async () => {
          const defaultHighlightedIndex = 2
          const initialSelectedItem = items[0]
          const {user} = renderSelect({
            defaultHighlightedIndex,
            defaultIsOpen: true,
            initialSelectedItem,
          })
          const toggleButton = getToggleButton()

          await mouseMoveItemAtIndex(user, defaultHighlightedIndex)
          await mouseLeaveItemAtIndex(user, defaultHighlightedIndex)
          await keyDownOnToggleButton(user, '{Enter}')

          expect(toggleButton).toHaveTextContent(initialSelectedItem)
          expect(getItems()).toHaveLength(0)
          expect(toggleButton).toHaveAttribute('aria-activedescendant', '')
        })

        test('enter closes the menu without resetting to user defaults if the list is empty', async () => {
          const defaultHighlightedIndex = 2
          const initialSelectedItem = items[0]
          const {user} = renderSelect({
            defaultHighlightedIndex,
            defaultIsOpen: true,
            initialSelectedItem,
            items: [],
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, '{Enter}')

          expect(toggleButton).toHaveTextContent(initialSelectedItem)
          expect(getItems()).toHaveLength(0)
          expect(toggleButton).toHaveAttribute('aria-activedescendant', '')
        })

        test('prevents the default event behavior with the menu open', () => {
          renderSelect({isOpen: true})
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {key: 'Enter'})

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })

        test('prevents the default event behavior with the menu closed', () => {
          renderSelect()
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {key: 'Enter'})

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })
      })

      describe('space', () => {
        test('opens the menu without any item selected', async () => {
          const {user} = renderSelect()
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, ' ')

          expect(getItems()).toHaveLength(items.length)
          expect(toggleButton).toHaveAttribute('aria-activedescendant', '')
          expect(toggleButton).toHaveFocus()
        })

        test('closes the menu and selects highlighted item', async () => {
          const initialHighlightedIndex = 2
          const {user} = renderSelect({
            initialIsOpen: true,
            initialHighlightedIndex,
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, ' ')

          expect(getItems()).toHaveLength(0)
          expect(toggleButton).toHaveTextContent(items[initialHighlightedIndex])
          expect(toggleButton).toHaveFocus()
        })

        test('selects the highlighted item and resets to user defaults', async () => {
          const defaultHighlightedIndex = 2
          const {user} = renderSelect({
            defaultHighlightedIndex,
            defaultIsOpen: true,
          })
          const toggleButton = getToggleButton()

          await keyDownOnToggleButton(user, ' ')

          expect(toggleButton).toHaveTextContent(items[defaultHighlightedIndex])
          expect(getItems()).toHaveLength(items.length)
          expect(toggleButton).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(defaultHighlightedIndex),
          )
        })

        test('prevents the default event behavior when select is open', () => {
          renderSelect({isOpen: true})
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {key: ' '})

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })

        test('prevents the default event behavior when select is closed', () => {
          renderSelect()
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {key: ' '})

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })
      })

      test('tab closes the menu and selects highlighted item', async () => {
        const initialHighlightedIndex = 2
        const firstFocusableItemTestId = 'test-id-1'
        const secondFocusableItemTestId = 'test-id-2'
        const {user} = renderSelect(
          {initialIsOpen: true, initialHighlightedIndex},
          ui => {
            return (
              <>
                <div tabIndex={0} data-testid={firstFocusableItemTestId}>
                  First element
                </div>
                {ui}
                <div tabIndex={0} data-testid={secondFocusableItemTestId}>
                  Second element
                </div>
              </>
            )
          },
        )

        // focus is already on the toggle button, tab should blur
        await tab(user)

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveTextContent(
          items[initialHighlightedIndex],
        )
        expect(screen.getByTestId(secondFocusableItemTestId)).toHaveFocus()
      })

      test('tab closes the menu if there is no highlighted item', async () => {
        const defaultHighlightedIndex = 2
        const initialSelectedItem = items[0]

        const {user} = renderSelect(
          {
            defaultHighlightedIndex,
            defaultIsOpen: true,
            initialSelectedItem,
          },
          ui => {
            return (
              <>
                {ui}
                <div tabIndex={0}>Second element</div>
              </>
            )
          },
        )

        await mouseMoveItemAtIndex(user, defaultHighlightedIndex)
        await mouseLeaveItemAtIndex(user, defaultHighlightedIndex)
        await tab(user)

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveTextContent(initialSelectedItem)
      })

      test.each([
        ['enter', user => keyDownOnToggleButton(user, '{Enter}')],
        ['space', user => keyDownOnToggleButton(user, ' ')],
        [
          'alt + arrow up',
          user => keyDownOnToggleButton(user, '{Alt>}{ArrowUp}{/Alt}'),
        ],
        ['tab', user => tab(user)],
      ])(
        '%s closes the menu and keeps the selection if the highlighted item is no longer in items',
        async (_name, closeMenu) => {
          const onSelectedItemChange = jest.fn()
          const props = {
            initialIsOpen: true,
            initialSelectedItem: items[0],
            onSelectedItemChange,
          }
          const {user, rerender} = renderSelect(props)

          await keyDownOnToggleButton(user, '{End}')
          rerender({...props, items: items.slice(0, 2)})
          await closeMenu(user)

          expect(getItems()).toHaveLength(0)
          expect(getToggleButton()).toHaveTextContent(items[0])
          expect(onSelectedItemChange).not.toHaveBeenCalled()
        },
      )

      test('tab closes the menu if there is no items', async () => {
        const defaultHighlightedIndex = 2
        const initialSelectedItem = items[0]

        const {user} = renderSelect(
          {
            defaultHighlightedIndex,
            defaultIsOpen: true,
            initialSelectedItem,
            items: [],
          },
          ui => {
            return (
              <>
                {ui}
                <div tabIndex={0}>Second element</div>
              </>
            )
          },
        )

        await tab(user)
        await tab(user)

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveTextContent(initialSelectedItem)
      })

      test('shift+tab closes the menu and selects highlighted item', async () => {
        const initialHighlightedIndex = 1
        const firstFocusableItemTestId = 'test-id-1'
        const secondFocusableItemTestId = 'test-id-2'
        const {user} = renderSelect(
          {initialIsOpen: true, initialHighlightedIndex},
          ui => {
            return (
              <>
                <div tabIndex={0} data-testid={firstFocusableItemTestId}>
                  First element
                </div>
                {ui}
                <div tabIndex={0} data-testid={secondFocusableItemTestId}>
                  Second element
                </div>
              </>
            )
          },
        )

        // focus is already on the toggle button, tab should blur
        await tab(user, true)

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveTextContent(
          items[initialHighlightedIndex],
        )
        expect(screen.getByTestId(firstFocusableItemTestId)).toHaveFocus()
      })

      test("other than te ones supported don't affect anything", async () => {
        const {user} = renderSelect()
        const toggleButton = getToggleButton()

        await keyDownOnToggleButton(user, '{Alt}')
        await keyDownOnToggleButton(user, '{Control}')

        expect(toggleButton).toHaveTextContent('Elements')
        expect(toggleButton).toHaveAttribute('aria-activedescendant', '')
        expect(getItems()).toHaveLength(0)
      })

      describe('pageUp', () => {
        test('jumps highlight up by 10 options', async () => {
          const initialHighlightedIndex = 12
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex,
          })

          await keyDownOnToggleButton(user, '{PageUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(initialHighlightedIndex - 10),
          )
        })

        test('skips the disabled option to the previous non-disabled one', async () => {
          const initialHighlightedIndex = 12
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex,
            isItemDisabled(_item, index) {
              return index === 2
            },
          })

          await keyDownOnToggleButton(user, '{PageUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(1),
          )
        })

        test('jumps highlight the first option if highlightedIndex is 10 or smaller', async () => {
          const initialHighlightedIndex = 7
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex,
          })

          await keyDownOnToggleButton(user, '{PageUp}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(0),
          )
        })

        test('prevents the default event behavior with the menu open', () => {
          renderSelect({isOpen: true})
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {
            key: 'PageUp',
          })

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })

        test('does not prevent the default event behavior with the menu closed', () => {
          renderSelect()
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {
            key: 'PageUp',
          })

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(false)
        })
      })

      describe('pageDown', () => {
        test('jumps highlight down by 10 options', async () => {
          const initialHighlightedIndex = 12
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex,
          })

          await keyDownOnToggleButton(user, '{PageDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(initialHighlightedIndex + 10),
          )
        })

        test('skips the disabled option to the next non-disabled one', async () => {
          const initialHighlightedIndex = 2
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex,
            isItemDisabled(_item, index) {
              return index === 12
            },
          })

          await keyDownOnToggleButton(user, '{PageDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(13),
          )
        })

        test('jumps highlight the last option if highlightedIndex is closer than 10 indeces to the end', async () => {
          const initialHighlightedIndex = items.length - 5
          const {user} = renderSelect({
            isOpen: true,
            initialHighlightedIndex,
          })

          await keyDownOnToggleButton(user, '{PageDown}')

          expect(getToggleButton()).toHaveAttribute(
            'aria-activedescendant',
            defaultIds.getItemId(items.length - 1),
          )
        })

        test('prevents the default event behavior with the menu open', () => {
          renderSelect({isOpen: true})
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {
            key: 'PageDown',
          })

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(true)
        })

        test('does not prevent the default event behavior with the menu closed', () => {
          renderSelect()
          const toggleButton = getToggleButton()
          const keyDownEvent = createEvent.keyDown(toggleButton, {
            key: 'PageDown',
          })

          fireEvent(toggleButton, keyDownEvent)

          expect(keyDownEvent.defaultPrevented).toBe(false)
        })
      })
    })

    describe('blur', () => {
      test('with the menu closed does nothing', async () => {
        const initialHighlightedIndex = 2
        const {user} = renderSelect({initialHighlightedIndex}, ui => {
          return (
            <>
              {ui}
              <div tabIndex={0}>Second element</div>
            </>
          )
        })

        await tab(user) // focus the button
        screen.getByText(/Second element/).focus()

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).not.toHaveTextContent()
      })

      test('by focusing another element should behave as a normal blur', async () => {
        const initialHighlightedIndex = 2
        const stateReducer = jest.fn((_state, {changes}) => changes)
        const {user} = renderSelect(
          {initialIsOpen: true, initialHighlightedIndex, stateReducer},
          ui => {
            return (
              <>
                {ui}
                <div tabIndex={0}>Second element</div>
              </>
            )
          },
        )

        await tab(user) // focus the button
        screen.getByText(/Second element/).focus()

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveTextContent(
          items[initialHighlightedIndex],
        )
        expect(stateReducer).toHaveBeenCalledTimes(1)
        expect(stateReducer.mock.calls[0][1]).not.toHaveProperty('source')
      })

      test('by tab change the open menu will be closed and highlighted item will not be selected', async () => {
        const initialSelectedItem = items[0]
        const onSelectedItemChange = jest.fn()
        const {user} = renderSelect({initialSelectedItem, onSelectedItemChange})

        await keyDownOnToggleButton(user, '{ArrowDown}{ArrowDown}')

        expect(getToggleButton()).toHaveAttribute(
          'aria-activedescendant',
          defaultIds.getItemId(1),
        )

        // to simulate blur by tab change, the toggle button is still the active element.
        fireEvent.blur(getToggleButton(), {relatedTarget: null})

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveFocus()
        expect(getToggleButton()).toHaveTextContent(initialSelectedItem)
        expect(onSelectedItemChange).not.toHaveBeenCalled()
      })

      test.each([
        ['Tab', false],
        ['Shift+Tab', true],
      ])(
        'by %s that moves focus to the body the highlighted item will be selected',
        async (_key, shiftKey) => {
          const initialHighlightedIndex = 2
          const {user} = renderSelect({
            initialIsOpen: true,
            initialHighlightedIndex,
          })

          await tab(user, shiftKey)

          expect(document.body).toHaveFocus()
          expect(getItems()).toHaveLength(0)
          expect(getToggleButton()).toHaveTextContent(
            items[initialHighlightedIndex],
          )
        },
      )

      test('the highlighted item will be selected if environment is not defined', () => {
        const initialHighlightedIndex = 2
        renderSelect({
          initialIsOpen: true,
          initialHighlightedIndex,
          environment: undefined,
        })

        fireEvent.blur(getToggleButton(), {relatedTarget: null})

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveTextContent(
          items[initialHighlightedIndex],
        )
      })

      test('by mouse outside downshift the highlighted item will be selected', async () => {
        const initialHighlightedIndex = 2
        const {user} = renderSelect({
          initialIsOpen: true,
          initialHighlightedIndex,
        })

        await user.click(document.body)

        expect(getItems()).toHaveLength(0)
        expect(getToggleButton()).toHaveTextContent(
          items[initialHighlightedIndex],
        )
      })

      test('by mouse is not triggered if target is within downshift', async () => {
        const stateReducer = jest.fn().mockImplementation(s => s)
        const {container} = renderSelect({
          isOpen: true,
          stateReducer,
        })
        const toggleButton = getToggleButton()
        document.body.appendChild(container)

        fireEvent.mouseDown(toggleButton)
        fireEvent.mouseUp(toggleButton)

        expect(stateReducer).not.toHaveBeenCalled()

        fireEvent.mouseDown(document.body)
        fireEvent.mouseUp(document.body)

        expect(stateReducer).toHaveBeenCalledTimes(1)
        expect(stateReducer).toHaveBeenCalledWith(
          expect.objectContaining({}),
          expect.objectContaining({
            type: stateChangeTypes.ToggleButtonBlur,
            source: 'outside',
          }),
        )
      })

      test('by touch is not triggered if target is within downshift', () => {
        const stateReducer = jest.fn().mockImplementation(s => s)
        const {container} = renderSelect({
          isOpen: true,
          stateReducer,
        })
        const toggleButton = getToggleButton()
        document.body.appendChild(container)

        fireEvent.touchStart(toggleButton)
        fireEvent.touchMove(toggleButton)
        fireEvent.touchEnd(toggleButton)

        expect(stateReducer).not.toHaveBeenCalled()

        fireEvent.touchStart(document.body)
        fireEvent.touchEnd(document.body)

        expect(stateReducer).toHaveBeenCalledTimes(1)
        expect(stateReducer).toHaveBeenCalledWith(
          expect.objectContaining({}),
          expect.objectContaining({
            type: stateChangeTypes.ToggleButtonBlur,
            source: 'outside',
          }),
        )
      })
    })
  })

  describe('non production errors', () => {
    beforeEach(() => {
      const {useGetterPropsCalledChecker} = jest.requireActual('../../utils')
      jest
        .spyOn(utils, 'useGetterPropsCalledChecker')
        .mockImplementation(useGetterPropsCalledChecker)
      jest.spyOn(console, 'error').mockImplementation(() => {})
    })

    test('will be displayed if getToggleButtonProps is not called', () => {
      renderHook(() => {
        const {getMenuProps} = useSelect({items})
        getMenuProps({}, {suppressRefError: true})
      })

      expect(console.error.mock.calls[0][0]).toMatchInlineSnapshot(
        `downshift: You forgot to call the getToggleButtonProps getter function on your component / element.`,
      )
    })

    test('will not be displayed if getToggleButtonProps is not called on subsequent renders', () => {
      let firstRender = true
      const {rerender} = renderHook(() => {
        const {getMenuProps, getToggleButtonProps} = useSelect({items})
        getMenuProps({}, {suppressRefError: true})

        // eslint-disable-next-line jest/no-if, jest/no-conditional-in-test
        if (firstRender) {
          firstRender = false
          getToggleButtonProps({}, {suppressRefError: true})
        }
      })

      rerender()

      expect(console.error).not.toHaveBeenCalled()
    })

    test('will be displayed if element ref is not set and suppressRefError is false', () => {
      renderHook(() => {
        const {getMenuProps, getToggleButtonProps} = useSelect({
          items,
        })

        getMenuProps({}, {suppressRefError: true})
        getToggleButtonProps()
      })

      expect(console.error.mock.calls[0][0]).toMatchInlineSnapshot(
        `downshift: The ref prop "ref" from getToggleButtonProps was not applied correctly on your element.`,
      )
    })

    test('will not be displayed if called with a correct ref', () => {
      const refFn = jest.fn()
      const toggleButtonNode = {}

      renderHook(() => {
        const {getToggleButtonProps, getMenuProps} = useSelect({
          items,
        })

        getMenuProps({}, {suppressRefError: true})

        const {ref} = getToggleButtonProps({
          ref: refFn,
        })
        ref(toggleButtonNode)
      })

      expect(console.error).not.toHaveBeenCalled()
    })
  })
})
