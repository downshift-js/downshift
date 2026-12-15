/* eslint-disable @typescript-eslint/no-explicit-any */
import {useTagGroupReducer} from '../reducer'
import * as stateChangeTypes from '../stateChangeTypes'
import {UseTagGroupMergedProps} from '../index.types'

test('reducer throws error if called without proper action type', () => {
  expect(() => {
    useTagGroupReducer(
      {activeIndex: 0, items: []},
      {
        type: 'super-bogus' as any,
        props: {} as any,
      },
    )
  }).toThrow('Invalid useTagGroup reducer action.')
})

describe('activeIndex outside the items', () => {
  const items = ['A', 'B', 'C']
  const props = {} as UseTagGroupMergedProps<string>

  test.each([
    [-1, 2],
    [100, 1],
  ])(
    'arrow left from an activeIndex of %s moves to the item at %s',
    (activeIndex, expectedActiveIndex) => {
      const newState = useTagGroupReducer(
        {activeIndex, items},
        {type: stateChangeTypes.TagGroupKeyDownArrowLeft, props},
      )

      expect(newState.activeIndex).toEqual(expectedActiveIndex)
    },
  )

  test.each([
    [-1, 1],
    [100, 0],
  ])(
    'arrow right from an activeIndex of %s moves to the item at %s',
    (activeIndex, expectedActiveIndex) => {
      const newState = useTagGroupReducer(
        {activeIndex, items},
        {type: stateChangeTypes.TagGroupKeyDownArrowRight, props},
      )

      expect(newState.activeIndex).toEqual(expectedActiveIndex)
    },
  )

  test.each([
    {
      key: 'delete',
      type: stateChangeTypes.TagGroupKeyDownDelete,
      activeIndex: -1,
      expectedItems: ['B', 'C'],
      expectedActiveIndex: 0,
    },
    {
      key: 'backspace',
      type: stateChangeTypes.TagGroupKeyDownBackspace,
      activeIndex: -1,
      expectedItems: ['B', 'C'],
      expectedActiveIndex: 0,
    },
    {
      key: 'delete',
      type: stateChangeTypes.TagGroupKeyDownDelete,
      activeIndex: 100,
      expectedItems: ['A', 'B'],
      expectedActiveIndex: 1,
    },
    {
      key: 'backspace',
      type: stateChangeTypes.TagGroupKeyDownBackspace,
      activeIndex: 100,
      expectedItems: ['A', 'B'],
      expectedActiveIndex: 1,
    },
  ])(
    '$key with an activeIndex of $activeIndex removes the clamped item',
    ({type, activeIndex, expectedItems, expectedActiveIndex}) => {
      const newState = useTagGroupReducer({activeIndex, items}, {type, props})

      expect(newState.items).toEqual(expectedItems)
      expect(newState.activeIndex).toEqual(expectedActiveIndex)
    },
  )

  test.each([
    [-1, 0],
    [100, 2],
  ])(
    'addItem with an activeIndex of %s keeps the item at %s active',
    (activeIndex, expectedActiveIndex) => {
      const newState = useTagGroupReducer(
        {activeIndex, items},
        {type: stateChangeTypes.FunctionAddItem, item: 'D', props},
      )

      expect(newState.items).toEqual(['A', 'B', 'C', 'D'])
      expect(newState.activeIndex).toEqual(expectedActiveIndex)
    },
  )

  test('arrows, delete and backspace leave the state unchanged if there are no items', () => {
    const state = {activeIndex: -1, items: [] as string[]}

    expect(
      useTagGroupReducer(state, {
        type: stateChangeTypes.TagGroupKeyDownArrowLeft,
        props,
      }),
    ).toBe(state)
    expect(
      useTagGroupReducer(state, {
        type: stateChangeTypes.TagGroupKeyDownArrowRight,
        props,
      }),
    ).toBe(state)
    expect(
      useTagGroupReducer(state, {
        type: stateChangeTypes.TagGroupKeyDownDelete,
        props,
      }),
    ).toBe(state)
    expect(
      useTagGroupReducer(state, {
        type: stateChangeTypes.TagGroupKeyDownBackspace,
        props,
      }),
    ).toBe(state)
  })

  test('remove click with an index past the last item leaves the state unchanged', () => {
    const state = {activeIndex: 1, items}

    expect(
      useTagGroupReducer(state, {
        type: stateChangeTypes.TagRemoveClick,
        index: 3,
        props,
      }),
    ).toBe(state)
  })
})
