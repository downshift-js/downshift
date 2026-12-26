import {renderUseTagGroup} from './utils'

// We are using React 18.
jest.mock('react', () => {
  return {
    ...jest.requireActual('react'),
    useId() {
      return 'test-id'
    },
  }
})

test('functions are memoized', () => {
  const {result, rerender} = renderUseTagGroup()
  const firstRenderResult = result.current
  rerender()
  const secondRenderResult = result.current

  expect(firstRenderResult.getTagGroupProps).toBe(
    secondRenderResult.getTagGroupProps,
  )
  expect(firstRenderResult.getTagProps).toBe(secondRenderResult.getTagProps)
  expect(firstRenderResult.getTagCellProps).toBe(
    secondRenderResult.getTagCellProps,
  )
  expect(firstRenderResult.getTagRemoveProps).toBe(
    secondRenderResult.getTagRemoveProps,
  )
  expect(firstRenderResult.addItem).toBe(secondRenderResult.addItem)
  expect(firstRenderResult.removeItem).toBe(secondRenderResult.removeItem)
  expect(firstRenderResult.setActiveIndex).toBe(
    secondRenderResult.setActiveIndex,
  )
  expect(firstRenderResult).toEqual(secondRenderResult)
})
