import {getValidActiveIndex} from '..'

describe('getValidActiveIndex', () => {
  const items = ['A', 'B', 'C']
  const noneDisabled = () => false

  test('returns -1 when there are no items', () => {
    expect(getValidActiveIndex(0, [], noneDisabled)).toBe(-1)
    expect(getValidActiveIndex(-1, [], noneDisabled)).toBe(-1)
    expect(getValidActiveIndex(3, [], noneDisabled)).toBe(-1)
  })

  test('returns the index when it points at an item', () => {
    expect(getValidActiveIndex(0, items, noneDisabled)).toBe(0)
    expect(getValidActiveIndex(1, items, noneDisabled)).toBe(1)
    expect(getValidActiveIndex(2, items, noneDisabled)).toBe(2)
  })

  test('returns the first index when the index is negative', () => {
    expect(getValidActiveIndex(-1, items, noneDisabled)).toBe(0)
    expect(getValidActiveIndex(-5, items, noneDisabled)).toBe(0)
  })

  test('returns the last index when the index is past the end', () => {
    expect(getValidActiveIndex(3, items, noneDisabled)).toBe(2)
    expect(getValidActiveIndex(10, items, noneDisabled)).toBe(2)
  })

  test('returns the first index when the index is not an integer', () => {
    expect(getValidActiveIndex(1.5, items, noneDisabled)).toBe(0)
    expect(getValidActiveIndex(NaN, items, noneDisabled)).toBe(0)
    expect(
      getValidActiveIndex(undefined as unknown as number, items, noneDisabled),
    ).toBe(0)
  })

  test('returns the next item that is not disabled when the index points at a disabled one', () => {
    const isItemDisabled = (_item: string, index: number) => index === 1

    expect(getValidActiveIndex(1, items, isItemDisabled)).toBe(2)
  })

  test('returns the previous item that is not disabled when no item after it can be active', () => {
    const isItemDisabled = (_item: string, index: number) => index >= 1

    expect(getValidActiveIndex(1, items, isItemDisabled)).toBe(0)
    expect(getValidActiveIndex(10, items, isItemDisabled)).toBe(0)
  })

  test('returns -1 when all items are disabled', () => {
    expect(getValidActiveIndex(1, items, () => true)).toBe(-1)
  })
})
