import useTagGroup from '..'
import * as stateChangeTypes from '../stateChangeTypes'
import {renderUseTagGroup, act, defaultProps} from './utils'

describe('returnProps', () => {
  test('should have stateChangeTypes attached to hook', () => {
    expect(useTagGroup).toHaveProperty('stateChangeTypes', stateChangeTypes)
  })

  describe('prop getters', () => {
    test('are returned as functions', () => {
      const {result} = renderUseTagGroup()

      expect(result.current.getTagGroupProps).toBeInstanceOf(Function)
      expect(result.current.getTagProps).toBeInstanceOf(Function)
      expect(result.current.getTagCellProps).toBeInstanceOf(Function)
      expect(result.current.getTagRemoveProps).toBeInstanceOf(Function)
    })
  })

  describe('actions', () => {
    test('addItem adds an item to the group', () => {
      const {result} = renderUseTagGroup()

      const previousItems = result.current.items

      act(() => {
        result.current.addItem('test')
      })

      expect(result.current.items).toEqual([...previousItems, 'test'])
    })

    test('addItem keeps the active item if previously set', () => {
      const {result} = renderUseTagGroup({initialActiveIndex: 2})

      act(() => {
        result.current.addItem('test')
      })

      expect(result.current.activeIndex).toEqual(2)
    })

    test('addItem makes the added item active if there are no items', () => {
      const {result} = renderUseTagGroup({initialItems: []})

      act(() => {
        result.current.addItem('test')
      })

      expect(result.current.activeIndex).toEqual(0)
    })

    test('addItem adds an item to the group at the index specified', () => {
      const {result} = renderUseTagGroup()

      const previousItems = result.current.items

      act(() => {
        result.current.addItem('test', 0)
      })

      expect(result.current.items).toEqual(['test', ...previousItems])
    })

    test.each([
      [0, 3],
      [2, 3],
      [3, 2],
    ])(
      'addItem at index %s keeps the same item active, now at index %s',
      (index, expectedActiveIndex) => {
        const {result} = renderUseTagGroup({initialActiveIndex: 2})

        const activeItem = result.current.items[2]

        act(() => {
          result.current.addItem('test', index)
        })

        expect(result.current.activeIndex).toEqual(expectedActiveIndex)
        expect(result.current.items[expectedActiveIndex]).toEqual(activeItem)
      },
    )

    test('removeItem removes the item at the index', () => {
      const {result} = renderUseTagGroup()

      const previousItems = result.current.items

      act(() => {
        result.current.removeItem(0)
      })

      expect(result.current.items).toEqual(previousItems.slice(1))
    })
  })

  describe('state and props', () => {
    test('activeIndex is returned', () => {
      const {result} = renderUseTagGroup()

      expect(result.current.activeIndex).toBe(0)
    })

    test('items is returned', () => {
      const {result} = renderUseTagGroup()

      expect(result.current.items).toBe(defaultProps.initialItems)
    })
  })
})
