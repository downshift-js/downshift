import {
  act,
  fireEvent,
  screen,
  defaultProps,
  renderTagGroup,
  renderUseTagGroup,
} from './utils'

// We are using React 18.
jest.mock('react', () => {
  return {
    ...jest.requireActual('react'),
    useId() {
      return 'test-id'
    },
  }
})

describe('getTagGroupProps', () => {
  describe('hook props', () => {
    test('assign assigns a role of "listbox", tabindex -1 and aria live attributes', () => {
      const {result} = renderUseTagGroup()
      const tagGroupProps = result.current.getTagGroupProps()

      expect(tagGroupProps.role).toEqual('listbox')
      expect(tagGroupProps.id).toEqual('downshift-test-id-tag-group')
      expect(tagGroupProps['aria-live']).toEqual('polite')
      expect(tagGroupProps['aria-atomic']).toEqual('false')
      expect(tagGroupProps['aria-relevant']).toEqual('additions')
      expect(tagGroupProps.tabIndex).toEqual(-1)
    })
  })

  describe('user props', () => {
    test('are passed down', () => {
      const {result} = renderUseTagGroup()

      expect(result.current.getTagGroupProps({foo: 'bar'})).toHaveProperty(
        'foo',
        'bar',
      )
    })

    test('custom ref passed by the user is used', () => {
      const {result} = renderUseTagGroup()
      const refFn = jest.fn()
      const tagGroupNode = {}

      act(() => {
        const {ref} = result.current.getTagGroupProps({ref: refFn}) as {
          ref: (node: unknown) => void
        }

        ref(tagGroupNode)
      })

      expect(refFn).toHaveBeenCalledTimes(1)
      expect(refFn).toHaveBeenCalledWith(tagGroupNode)
    })

    test('custom ref with custom name passed by the user is used', () => {
      const {result} = renderUseTagGroup()
      const refFn = jest.fn()
      const tagGroupNode = {}
      const tagGroupProps = result.current.getTagGroupProps({
        refKey: 'blablaRef',
        ref: refFn,
      }) as unknown as Record<string, unknown>

      act(() => {
        ;(tagGroupProps.blablaRef as (node: unknown) => void)(tagGroupNode)
      })

      expect(refFn).toHaveBeenCalledTimes(1)
      expect(refFn).toHaveBeenCalledWith(tagGroupNode)
      expect(tagGroupProps).not.toHaveProperty('ref')
      expect(tagGroupProps).not.toHaveProperty('refKey')
    })

    test('event handler onKeyDown is called along with downshift handler', () => {
      const userOnKeyDown = jest.fn()
      const tagNode = document.createElement('span')
      const {result} = renderUseTagGroup({initialActiveIndex: 2})

      act(() => {
        const {ref} = result.current.getTagProps({index: 2})
        const {onKeyDown} = result.current.getTagGroupProps({
          onKeyDown: userOnKeyDown,
        })

        ;(ref as (node: HTMLElement) => void)(tagNode)
        onKeyDown({
          key: 'ArrowLeft',
          target: tagNode,
          preventDefault: jest.fn(),
        })
      })

      expect(userOnKeyDown).toHaveBeenCalledTimes(1)
      expect(result.current.activeIndex).toBe(1)
    })

    test('event handler onKeyDown is called along without downshift handler if event.preventDownshiftDefault is passed', () => {
      const userOnKeyDown = jest.fn(event => {
        event.preventDownshiftDefault = true
      })
      const {result} = renderUseTagGroup({initialActiveIndex: 2})

      act(() => {
        const {onKeyDown} = result.current.getTagGroupProps({
          onKeyDown: userOnKeyDown,
        })

        onKeyDown({key: 'ArrowLeft'})
      })

      expect(userOnKeyDown).toHaveBeenCalledTimes(1)
      expect(result.current.activeIndex).toBe(2)
    })
  })

  describe('keydown', () => {
    test('arrow left moves selection to the previous item', async () => {
      const {clickOnTag, user, getTags} = renderTagGroup()

      await clickOnTag(2)
      await user.keyboard('{ArrowLeft}')

      const tags = getTags()

      expect(tags[2]).toHaveAttribute('tabindex', '-1')
      expect(tags[1]).toHaveAttribute('tabindex', '0')
    })

    test('arrow left moves selection to the last item if first item was active', async () => {
      const {clickOnTag, user, getTags} = renderTagGroup()

      await clickOnTag(0)
      await user.keyboard('{ArrowLeft}')

      const tags = getTags()

      expect(tags[tags.length - 1]).toHaveAttribute('tabindex', '0')
      expect(tags[0]).toHaveAttribute('tabindex', '-1')
    })

    test('arrow right moves selection to the previous item', async () => {
      const {clickOnTag, user, getTags} = renderTagGroup()

      await clickOnTag(2)
      await user.keyboard('{ArrowRight}')

      const tags = getTags()

      expect(tags[2]).toHaveAttribute('tabindex', '-1')
      expect(tags[3]).toHaveAttribute('tabindex', '0')
    })

    test('arrow right moves selection to the first item if last item was active', async () => {
      const lastItemIndex = defaultProps.initialItems.length - 1
      const {clickOnTag, user, getTags} = renderTagGroup()

      await clickOnTag(lastItemIndex)
      await user.keyboard('{ArrowRight}')

      const tags = getTags()

      expect(tags[lastItemIndex]).toHaveAttribute('tabindex', '-1')
      expect(tags[0]).toHaveAttribute('tabindex', '0')
    })

    test('arrows move selection correctly', async () => {
      const {clickOnTag, user, getTags} = renderTagGroup()

      await clickOnTag(0)
      await user.keyboard('{ArrowRight}')
      await user.keyboard('{ArrowRight}')

      const tags = getTags()

      expect(tags[0]).toHaveAttribute('tabindex', '-1')
      expect(tags[1]).toHaveAttribute('tabindex', '-1')
      expect(tags[2]).toHaveAttribute('tabindex', '0')

      await user.keyboard('{ArrowLeft}')

      expect(tags[2]).toHaveAttribute('tabindex', '-1')
      expect(tags[1]).toHaveAttribute('tabindex', '0')

      await user.keyboard('{ArrowRight}')

      expect(tags[1]).toHaveAttribute('tabindex', '-1')
      expect(tags[2]).toHaveAttribute('tabindex', '0')
    })

    test('delete removes the active item', async () => {
      const {clickOnTag, user, getTags} = renderTagGroup()

      const tagsCount = getTags().length

      await clickOnTag(2)
      await user.keyboard('{Delete}')

      const newTagsCount = getTags().length

      expect(newTagsCount).toEqual(tagsCount - 1)
      expect(
        screen.queryByRole('option', {name: defaultProps.initialItems[2]}),
      ).not.toBeInTheDocument()
      expect(getTags()[2]).toHaveAttribute('tabindex', '0')
      expect(getTags()[2]).toHaveFocus()
    })

    test('delete removes the active last item and the second to last item becomes active', async () => {
      const {clickOnTag, user, getTags} = renderTagGroup()

      const tagsCount = getTags().length

      await clickOnTag(tagsCount - 1)
      await user.keyboard('{Delete}')

      expect(getTags()[tagsCount - 2]).toHaveAttribute('tabindex', '0')
      expect(getTags()[tagsCount - 2]).toHaveFocus()
    })

    test('delete removes the only active item and focuses the tag group', async () => {
      const {clickOnTag, user, queryByRole, getTagGroup} = renderTagGroup({
        initialItems: [defaultProps.initialItems[0] as string],
      })

      await clickOnTag(0)
      await user.keyboard('{Delete}')

      // eslint-disable-next-line testing-library/prefer-screen-queries
      expect(queryByRole('option')).not.toBeInTheDocument()
      expect(getTagGroup()).toHaveFocus()
    })

    test('backspace removes the active item', async () => {
      const {clickOnTag, user, getTags} = renderTagGroup()

      const tagsCount = getTags().length

      await clickOnTag(2)
      await user.keyboard('{Backspace}')

      const newTagsCount = getTags().length

      expect(newTagsCount).toEqual(tagsCount - 1)
      expect(
        screen.queryByRole('option', {name: defaultProps.initialItems[2]}),
      ).not.toBeInTheDocument()
      expect(getTags()[2]).toHaveAttribute('tabindex', '0')
      expect(getTags()[2]).toHaveFocus()
    })

    test('backspace removes the active last item and the second to last item becomes active', async () => {
      const {clickOnTag, user, getTags} = renderTagGroup()

      const tagsCount = getTags().length

      await clickOnTag(tagsCount - 1)
      await user.keyboard('{Backspace}')

      expect(getTags()[tagsCount - 2]).toHaveAttribute('tabindex', '0')
      expect(getTags()[tagsCount - 2]).toHaveFocus()
    })

    test('backspace removes the only active item and focuses the tag group', async () => {
      const {clickOnTag, user, queryByRole, getTagGroup} = renderTagGroup({
        initialItems: [defaultProps.initialItems[0] as string],
      })

      await clickOnTag(0)
      await user.keyboard('{Backspace}')

      // eslint-disable-next-line testing-library/prefer-screen-queries
      expect(queryByRole('option')).not.toBeInTheDocument()
      expect(getTagGroup()).toHaveFocus()
    })

    test('any other key does nothing', async () => {
      const {clickOnTag, user, getTags} = renderTagGroup()

      await clickOnTag(2)
      await user.keyboard('{Space}')

      const tags = getTags()

      expect(tags).toHaveLength(defaultProps.initialItems.length)
      expect(tags[2]).toHaveAttribute('tabindex', '0')
    })

    test('keys pressed on the group itself do nothing', async () => {
      const {user, getTags, getTagGroup} = renderTagGroup({
        initialActiveIndex: 2,
      })

      act(() => {
        getTagGroup().focus()
      })
      await user.keyboard('{ArrowLeft}{ArrowRight}{Delete}{Backspace}')

      const tags = getTags()

      expect(tags).toHaveLength(defaultProps.initialItems.length)
      expect(tags[2]).toHaveAttribute('tabindex', '0')
      expect(getTagGroup()).toHaveFocus()
    })

    test.each(['Alt', 'Control', 'Meta', 'Shift'])(
      'keys pressed with %s do nothing',
      async modifier => {
        const {clickOnTag, user, getTags} = renderTagGroup()

        await clickOnTag(2)
        await user.keyboard(
          `{${modifier}>}{ArrowLeft}{ArrowRight}{Delete}{Backspace}{/${modifier}}`,
        )

        const tags = getTags()

        expect(tags).toHaveLength(defaultProps.initialItems.length)
        expect(tags[2]).toHaveAttribute('tabindex', '0')
        expect(tags[2]).toHaveFocus()
      },
    )

    test.each(['ArrowLeft', 'ArrowRight', 'Delete', 'Backspace'])(
      '%s prevents the default browser behavior',
      key => {
        const {getTags} = renderTagGroup()

        expect(fireEvent.keyDown(getTags()[0] as HTMLElement, {key})).toBe(
          false,
        )
      },
    )

    test('any other key keeps the default browser behavior', () => {
      const {getTags} = renderTagGroup()

      expect(
        fireEvent.keyDown(getTags()[0] as HTMLElement, {key: 'Space'}),
      ).toBe(true)
    })
  })
})
