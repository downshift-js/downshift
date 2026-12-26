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
  const props = {
    isItemDisabled: () => false,
  } as unknown as UseTagGroupMergedProps<string>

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

  test.each([-1, 1.5, 4])(
    'addItem at index %s adds the item at the end and keeps the same item active',
    index => {
      const newState = useTagGroupReducer(
        {activeIndex: 0, items},
        {type: stateChangeTypes.FunctionAddItem, item: 'D', index, props},
      )

      expect(newState.items).toEqual(['A', 'B', 'C', 'D'])
      expect(newState.activeIndex).toBe(0)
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

describe('isItemDisabled', () => {
  const items = ['A', 'B', 'C', 'D']
  const props = {
    isItemDisabled: (item: string) => item === 'B',
  } as unknown as UseTagGroupMergedProps<string>
  const allDisabledProps = {
    isItemDisabled: () => true,
  } as unknown as UseTagGroupMergedProps<string>

  test.each([
    {
      key: 'arrow right',
      type: stateChangeTypes.TagGroupKeyDownArrowRight,
      activeIndex: 0,
      expectedActiveIndex: 2,
    },
    {
      key: 'arrow left',
      type: stateChangeTypes.TagGroupKeyDownArrowLeft,
      activeIndex: 2,
      expectedActiveIndex: 0,
    },
    {
      key: 'arrow right',
      type: stateChangeTypes.TagGroupKeyDownArrowRight,
      activeIndex: 3,
      expectedActiveIndex: 0,
    },
    {
      key: 'arrow left',
      type: stateChangeTypes.TagGroupKeyDownArrowLeft,
      activeIndex: 0,
      expectedActiveIndex: 3,
    },
  ])(
    '$key from $activeIndex skips disabled tags and moves to $expectedActiveIndex',
    ({type, activeIndex, expectedActiveIndex}) => {
      const newState = useTagGroupReducer({activeIndex, items}, {type, props})

      expect(newState.activeIndex).toBe(expectedActiveIndex)
    },
  )

  test.each([
    {key: 'delete', type: stateChangeTypes.TagGroupKeyDownDelete},
    {key: 'backspace', type: stateChangeTypes.TagGroupKeyDownBackspace},
  ])('$key makes the next tag that is not disabled active', ({type}) => {
    const newState = useTagGroupReducer({activeIndex: 0, items}, {type, props})

    expect(newState.items).toEqual(['B', 'C', 'D'])
    expect(newState.activeIndex).toBe(1)
  })

  test.each([
    {key: 'delete', type: stateChangeTypes.TagGroupKeyDownDelete},
    {key: 'backspace', type: stateChangeTypes.TagGroupKeyDownBackspace},
  ])(
    '$key with an activeIndex on a disabled tag removes the active tag after it',
    ({type}) => {
      const newState = useTagGroupReducer(
        {activeIndex: 1, items},
        {type, props},
      )

      expect(newState.items).toEqual(['A', 'B', 'D'])
      expect(newState.activeIndex).toBe(2)
    },
  )

  test.each([
    stateChangeTypes.TagGroupKeyDownArrowLeft,
    stateChangeTypes.TagGroupKeyDownArrowRight,
    stateChangeTypes.TagGroupKeyDownDelete,
    stateChangeTypes.TagGroupKeyDownBackspace,
  ])('%s leaves the state unchanged if all tags are disabled', type => {
    const state = {activeIndex: 0, items}

    expect(useTagGroupReducer(state, {type, props: allDisabledProps})).toBe(
      state,
    )
  })

  test('remove click makes the next tag that is not disabled active', () => {
    const newState = useTagGroupReducer(
      {activeIndex: 3, items},
      {type: stateChangeTypes.TagRemoveClick, index: 0, props},
    )

    expect(newState.items).toEqual(['B', 'C', 'D'])
    expect(newState.activeIndex).toBe(1)
  })

  test('addItem does not make a disabled item active', () => {
    const newState = useTagGroupReducer(
      {activeIndex: -1, items: []},
      {
        type: stateChangeTypes.FunctionAddItem,
        item: 'A',
        props: allDisabledProps,
      },
    )

    expect(newState.items).toEqual(['A'])
    expect(newState.activeIndex).toBe(-1)
  })
})

describe('removeItem', () => {
  const items = ['A', 'B', 'C', 'D']
  const props = {
    isItemDisabled: () => false,
  } as unknown as UseTagGroupMergedProps<string>

  test.each([
    {index: 0, expectedItems: ['B', 'C', 'D'], expectedActiveIndex: 1},
    {index: 2, expectedItems: ['A', 'B', 'D'], expectedActiveIndex: 2},
    {index: 3, expectedItems: ['A', 'B', 'C'], expectedActiveIndex: 2},
  ])(
    'removing the item at $index with C active makes the item at $expectedActiveIndex active',
    ({index, expectedItems, expectedActiveIndex}) => {
      const newState = useTagGroupReducer(
        {activeIndex: 2, items},
        {type: stateChangeTypes.FunctionRemoveItem, index, props},
      )

      expect(newState.items).toEqual(expectedItems)
      expect(newState.activeIndex).toBe(expectedActiveIndex)
    },
  )

  test('removing the active last item makes the previous item active', () => {
    const newState = useTagGroupReducer(
      {activeIndex: 3, items},
      {type: stateChangeTypes.FunctionRemoveItem, index: 3, props},
    )

    expect(newState.items).toEqual(['A', 'B', 'C'])
    expect(newState.activeIndex).toBe(2)
  })

  test.each([-1, 4, 1.5])(
    'removing the item at %s leaves the state unchanged',
    index => {
      const state = {activeIndex: 0, items}

      expect(
        useTagGroupReducer(state, {
          type: stateChangeTypes.FunctionRemoveItem,
          index,
          props,
        }),
      ).toBe(state)
    },
  )

  test('removes a disabled item', () => {
    const newState = useTagGroupReducer(
      {activeIndex: 0, items},
      {
        type: stateChangeTypes.FunctionRemoveItem,
        index: 1,
        props: {
          isItemDisabled: (item: string) => item === 'B',
        } as unknown as UseTagGroupMergedProps<string>,
      },
    )

    expect(newState.items).toEqual(['A', 'C', 'D'])
    expect(newState.activeIndex).toBe(0)
  })

  test('removing the active item makes the next item that is not disabled active', () => {
    const newState = useTagGroupReducer(
      {activeIndex: 0, items},
      {
        type: stateChangeTypes.FunctionRemoveItem,
        index: 0,
        props: {
          isItemDisabled: (item: string) => item === 'B',
        } as unknown as UseTagGroupMergedProps<string>,
      },
    )

    expect(newState.items).toEqual(['B', 'C', 'D'])
    expect(newState.activeIndex).toBe(1)
  })
})

describe('setActiveIndex', () => {
  const items = ['A', 'B', 'C']
  const props = {
    isItemDisabled: (item: string) => item === 'B',
  } as unknown as UseTagGroupMergedProps<string>

  test('makes the item at the index active', () => {
    const newState = useTagGroupReducer(
      {activeIndex: 0, items},
      {type: stateChangeTypes.FunctionSetActiveIndex, index: 2, props},
    )

    expect(newState).toEqual({activeIndex: 2, items})
  })

  test.each([-1, 3, 1.5, 1])(
    'setting the active index to %s leaves the state unchanged',
    index => {
      const state = {activeIndex: 0, items}

      expect(
        useTagGroupReducer(state, {
          type: stateChangeTypes.FunctionSetActiveIndex,
          index,
          props,
        }),
      ).toBe(state)
    },
  )
})
