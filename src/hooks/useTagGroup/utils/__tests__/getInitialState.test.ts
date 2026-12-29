import {
  getInitialState as getInitialStateFromMergedProps,
  getMergedProps,
} from '..'
import {UseTagGroupProps} from '../../index.types'

// The hook merges the defaults into the props before it gets the initial state.
function getInitialState(props: UseTagGroupProps<string>) {
  return getInitialStateFromMergedProps(getMergedProps(props))
}

describe('getInitialState', () => {
  const items = ['A', 'B', 'C']

  test('sets the activeIndex to 0 when there are items', () => {
    expect(getInitialState({initialItems: items})).toEqual({
      activeIndex: 0,
      items,
    })
  })

  test('sets the activeIndex to -1 when there are no items', () => {
    expect(getInitialState({})).toEqual({activeIndex: -1, items: []})
  })

  test('uses initialActiveIndex when it points at an item', () => {
    expect(
      getInitialState({initialItems: items, initialActiveIndex: 1}),
    ).toEqual({activeIndex: 1, items})
  })

  test('clamps an initialActiveIndex below zero to the first item', () => {
    expect(
      getInitialState({initialItems: items, initialActiveIndex: -1}),
    ).toEqual({activeIndex: 0, items})
  })

  test('clamps an initialActiveIndex past the last item to the last item', () => {
    expect(
      getInitialState({initialItems: items, initialActiveIndex: 5}),
    ).toEqual({activeIndex: 2, items})
  })

  test('sets the activeIndex to -1 when there are no items, whatever initialActiveIndex is', () => {
    expect(getInitialState({initialItems: [], initialActiveIndex: 2})).toEqual({
      activeIndex: -1,
      items: [],
    })
  })

  test('prefers the controlled activeIndex and items, and clamps the index', () => {
    expect(
      getInitialState({
        items,
        initialItems: ['D'],
        activeIndex: 5,
        initialActiveIndex: 0,
      }),
    ).toEqual({activeIndex: 2, items})
  })

  test('moves the activeIndex off a disabled item', () => {
    expect(
      getInitialState({
        initialItems: items,
        isItemDisabled: item => item === 'A',
      }),
    ).toEqual({activeIndex: 1, items})
    expect(
      getInitialState({
        initialItems: items,
        initialActiveIndex: 2,
        isItemDisabled: item => item === 'C',
      }),
    ).toEqual({activeIndex: 1, items})
  })

  test('sets the activeIndex to -1 when all items are disabled', () => {
    expect(
      getInitialState({initialItems: items, isItemDisabled: () => true}),
    ).toEqual({activeIndex: -1, items})
  })
})
