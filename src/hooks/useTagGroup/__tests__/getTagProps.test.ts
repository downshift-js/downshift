import {renderTagGroup, renderUseTagGroup, defaultIds, act} from './utils'

jest.mock('react', () => {
  return {
    ...jest.requireActual('react'),
    useId() {
      return 'test-id'
    },
  }
})

describe('getTagProps', () => {
  describe('hook props', () => {
    test('assign assigns a role of "row"', () => {
      const {result} = renderUseTagGroup()
      const tagProps = result.current.getTagProps({index: 0})

      expect(tagProps.role).toEqual('row')
      expect(tagProps.tabIndex).toEqual(0)
      expect(tagProps['aria-describedby']).toEqual(
        `${defaultIds.tagGroupId}-a11y-description`,
      )
      expect(tagProps['aria-labelledby']).toEqual(defaultIds.getTagId(0))
    })

    test('assign default value to id', () => {
      const {result} = renderUseTagGroup()

      expect(result.current.getTagProps({index: 0}).id).toEqual(
        `${defaultIds.getTagId(0)}`,
      )
    })

    test('assign custom value passed by user to id', () => {
      const getTagId = (index: number) => `my-custom-item-id-${index}`
      const {result} = renderUseTagGroup({getTagId})

      expect(result.current.getTagProps({index: 0}).id).toEqual(getTagId(0))
    })

    test('assign aria-disabled and omit the click handler for a disabled item', () => {
      const {result} = renderUseTagGroup({
        isItemDisabled: (_item, index) => index === 1,
      })

      const enabledTagProps = result.current.getTagProps({index: 0})
      const disabledTagProps = result.current.getTagProps({
        index: 1,
        onClick: jest.fn(),
      })

      expect(enabledTagProps['aria-disabled']).toBe(false)
      expect(enabledTagProps.onClick).toBeInstanceOf(Function)
      expect(disabledTagProps['aria-disabled']).toBe(true)
      expect(disabledTagProps.onClick).toBeUndefined()
      expect(disabledTagProps.tabIndex).toBeUndefined()
    })

    test('calling it without index results in error', () => {
      const {result} = renderUseTagGroup()

      expect(() =>
        result.current.getTagProps({index: -2}),
      ).toThrowErrorMatchingInlineSnapshot(
        'Pass correct item index to getTagProps!',
      )
    })
  })

  describe('user props', () => {
    test('are passed down', () => {
      const {result} = renderUseTagGroup()

      expect(result.current.getTagProps({foo: 'bar', index: 0})).toHaveProperty(
        'foo',
        'bar',
      )
    })

    test('event handler onClick is called along with downshift handler', () => {
      const userOnClick = jest.fn()
      const {result} = renderUseTagGroup({initialActiveIndex: 2})

      act(() => {
        const {onClick} = result.current.getTagProps({
          onClick: userOnClick,
          index: 1,
        })

        onClick({})
      })

      expect(userOnClick).toHaveBeenCalledTimes(1)
      expect(result.current.activeIndex).toBe(1)
    })

    test('event handler onClick is called along without downshift handler if event.preventDownshiftDefault is passed', () => {
      const userOnClick = jest.fn(event => {
        event.preventDownshiftDefault = true
      })
      const {result} = renderUseTagGroup({initialActiveIndex: 2})

      act(() => {
        const {onClick} = result.current.getTagProps({
          onClick: userOnClick,
          index: 1,
        })

        onClick({})
      })

      expect(userOnClick).toHaveBeenCalledTimes(1)
      expect(result.current.activeIndex).toBe(2)
    })
  })

  describe('click', () => {
    test('sets the item as active and focusable', async () => {
      const {clickOnTag, getTags} = renderTagGroup({initialActiveIndex: 1})

      await clickOnTag(2)

      const tags = getTags()

      expect(tags[2]).toHaveAttribute('tabindex', '0')
      expect(tags[1]).toHaveAttribute('tabindex', '-1')
    })
  })
})
