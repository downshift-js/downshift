import {getValidActiveIndex} from '../getValidActiveIndex'

describe('getValidActiveIndex', () => {
  test('returns -1 when there are no items', () => {
    expect(getValidActiveIndex(0, 0)).toBe(-1)
    expect(getValidActiveIndex(-1, 0)).toBe(-1)
    expect(getValidActiveIndex(3, 0)).toBe(-1)
  })

  test('returns the index when it points at an item', () => {
    expect(getValidActiveIndex(0, 3)).toBe(0)
    expect(getValidActiveIndex(1, 3)).toBe(1)
    expect(getValidActiveIndex(2, 3)).toBe(2)
  })

  test('returns the first index when the index is negative', () => {
    expect(getValidActiveIndex(-1, 3)).toBe(0)
    expect(getValidActiveIndex(-5, 3)).toBe(0)
  })

  test('returns the last index when the index is past the end', () => {
    expect(getValidActiveIndex(3, 3)).toBe(2)
    expect(getValidActiveIndex(10, 3)).toBe(2)
  })

  test('returns the first index when the index is not an integer', () => {
    expect(getValidActiveIndex(1.5, 3)).toBe(0)
    expect(getValidActiveIndex(NaN, 3)).toBe(0)
    expect(getValidActiveIndex(undefined as unknown as number, 3)).toBe(0)
  })
})
