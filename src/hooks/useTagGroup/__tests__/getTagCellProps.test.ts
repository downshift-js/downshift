import {renderTagGroup, renderUseTagGroup, defaultProps} from './utils'

jest.mock('react', () => {
  return {
    ...jest.requireActual('react'),
    useId() {
      return 'test-id'
    },
  }
})

describe('getTagCellProps', () => {
  describe('hook props', () => {
    test('assign assigns a role of "gridcell"', () => {
      const {result} = renderUseTagGroup()

      expect(result.current.getTagCellProps().role).toEqual('gridcell')
    })

    test('pass the user props through', () => {
      const {result} = renderUseTagGroup()
      const onClick = jest.fn()
      const tagCellProps = result.current.getTagCellProps({
        className: 'tag-cell',
        onClick,
      })

      expect(tagCellProps.className).toEqual('tag-cell')
      expect(tagCellProps.onClick).toBe(onClick)
    })
  })

  test('renders a cell with the tag content in each tag row', () => {
    const {getTags} = renderTagGroup()
    const tags = getTags()

    expect(tags).toHaveLength(defaultProps.initialItems.length)
    tags.forEach((tag, index) => {
      const cell = tag.firstElementChild as HTMLElement

      expect(cell).toHaveAttribute('role', 'gridcell')
      expect(cell).toHaveTextContent(defaultProps.initialItems[index] as string)
    })
  })
})
