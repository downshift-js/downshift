/* eslint-disable testing-library/prefer-screen-queries */
import useTagGroup from '..'
import {
  renderTagGroup,
  withOutsideInput,
  outsideInputTestId,
  screen,
  renderHook,
  colors,
  renderUseTagGroup,
  act,
  defaultProps,
} from './utils'

// The default isItemDisabled from the merged props.
const anyFunction: unknown = expect.any(Function)

const controlPropsWarning =
  'This prop should not switch from controlled to uncontrolled (or vice versa). Decide between using a controlled or uncontrolled Downshift element for the lifetime of the component. More info: https://github.com/downshift-js/downshift#control-props'

describe('props', () => {
  test('passing no props object will still work', () => {
    const result = renderHook(() => useTagGroup())

    expect(result.result.current.getTagGroupProps).toBeDefined()
  })

  test('a prop of the wrong type logs a prop types error', () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})

    renderUseTagGroup({initialItems: 'Black' as unknown as string[]})

    expect(consoleError.mock.calls[0]?.[0]).toBe(
      'Warning: Failed prop type: Invalid prop `initialItems` of type `string` supplied to `useTagGroup`, expected `array`.',
    )
    consoleError.mockRestore()
  })

  test('an uncontrolled prop that becomes controlled logs an error', () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})
    const {rerender} = renderTagGroup()

    rerender({activeIndex: 1})

    expect(consoleError.mock.calls[0]?.[0]).toBe(
      `downshift: A component has changed the uncontrolled prop "activeIndex" to be controlled. ${controlPropsWarning}`,
    )
    consoleError.mockRestore()
  })

  test('a controlled prop that becomes uncontrolled logs an error', () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})
    const {rerender} = renderTagGroup({items: ['Black', 'Red']})

    rerender({})

    expect(consoleError.mock.calls[0]?.[0]).toBe(
      `downshift: A component has changed the controlled prop "items" to be uncontrolled. ${controlPropsWarning}`,
    )
    consoleError.mockRestore()
  })

  test('initialActiveIndex sets activeIndex at mount', () => {
    const {getTags} = renderTagGroup({
      initialActiveIndex: 1,
    })

    const tags = getTags()

    expect(tags[0]).toHaveAttribute('tabindex', '-1')
    expect(tags[1]).toHaveAttribute('tabindex', '0')
    expect(tags[2]).toHaveAttribute('tabindex', '-1')
  })

  test('initialActiveIndex does not focus active item at mount', () => {
    const {getTags} = renderTagGroup({
      initialActiveIndex: 1,
    })

    const tags = getTags()

    expect(tags[1]).not.toHaveFocus()
  })

  test('activeIndex controls the activeIndex state', async () => {
    const {getTags, clickOnTag} = renderTagGroup({
      activeIndex: 1,
    })

    const tags = getTags()

    await clickOnTag(0)

    expect(tags[0]).toHaveAttribute('tabindex', '-1')
    expect(tags[1]).toHaveAttribute('tabindex', '0')

    await clickOnTag(2)

    expect(tags[2]).toHaveAttribute('tabindex', '-1')
    expect(tags[1]).toHaveAttribute('tabindex', '0')
  })

  test('initialItems sets items at mount', () => {
    const {getTags} = renderTagGroup({
      initialItems: [colors[2] as string],
    })

    const tags = getTags()

    expect(tags).toHaveLength(1)
    expect(tags[0]).toHaveTextContent(colors[2] as string)
  })

  test('items controls the items state', async () => {
    const {result} = renderUseTagGroup({items: [colors[2] as string]})

    act(() => {
      result.current.addItem(colors[3] as string)
    })

    expect(result.current.items).toEqual([colors[2]])
  })

  test('activeIndex past the last item makes the last tag tabbable', () => {
    const {getTags} = renderTagGroup({
      initialItems: colors.slice(0, 3),
      activeIndex: 10,
    })

    const tags = getTags()

    expect(tags[0]).toHaveAttribute('tabindex', '-1')
    expect(tags[1]).toHaveAttribute('tabindex', '-1')
    expect(tags[2]).toHaveAttribute('tabindex', '0')
  })

  test('activeIndex below zero makes the first tag tabbable', () => {
    const {getTags} = renderTagGroup({
      initialItems: colors.slice(0, 3),
      activeIndex: -1,
    })

    const tags = getTags()

    expect(tags[0]).toHaveAttribute('tabindex', '0')
    expect(tags[1]).toHaveAttribute('tabindex', '-1')
    expect(tags[2]).toHaveAttribute('tabindex', '-1')
  })

  test('initialActiveIndex past the last item makes the last tag tabbable', () => {
    const {getTags} = renderTagGroup({
      initialItems: colors.slice(0, 3),
      initialActiveIndex: 5,
    })

    const tags = getTags()

    expect(tags[0]).toHaveAttribute('tabindex', '-1')
    expect(tags[1]).toHaveAttribute('tabindex', '-1')
    expect(tags[2]).toHaveAttribute('tabindex', '0')
  })

  test('activeIndex changed by the parent does not move focus from outside the group', () => {
    const {rerender} = renderTagGroup({activeIndex: 0}, withOutsideInput)
    const outsideInput = screen.getByTestId(outsideInputTestId)

    act(() => {
      outsideInput.focus()
    })
    rerender({activeIndex: 2})

    expect(outsideInput).toHaveFocus()
  })

  test('activeIndex changed by the parent moves focus when a tag has focus', () => {
    const {getTags, rerender} = renderTagGroup({activeIndex: 0})

    act(() => {
      getTags()[0]?.focus()
    })
    rerender({activeIndex: 2})

    expect(getTags()[2]).toHaveFocus()
  })

  test('items changed from empty by the parent makes the first tag tabbable', () => {
    const {getTags, rerender} = renderTagGroup({items: []})

    rerender({items: [colors[0] as string]})

    expect(getTags()[0]).toHaveAttribute('tabindex', '0')
  })

  test('items shrunk below activeIndex by the parent makes the last tag tabbable', () => {
    const {getTags, rerender} = renderTagGroup({
      items: colors.slice(0, 5),
      initialActiveIndex: 4,
    })

    rerender({items: colors.slice(0, 2)})

    const tags = getTags()

    expect(tags[0]).toHaveAttribute('tabindex', '-1')
    expect(tags[1]).toHaveAttribute('tabindex', '0')
  })

  test('items shrunk below activeIndex by the parent does not call onActiveIndexChange', () => {
    const onActiveIndexChange = jest.fn()
    const {rerender} = renderTagGroup({
      items: colors.slice(0, 5),
      initialActiveIndex: 4,
      onActiveIndexChange,
    })

    rerender({items: colors.slice(0, 2), onActiveIndexChange})

    expect(onActiveIndexChange).not.toHaveBeenCalled()
  })

  test('items emptied by the parent returns an activeIndex of -1', () => {
    const {result, rerender} = renderUseTagGroup({items: colors.slice(0, 3)})

    rerender({items: []})

    expect(result.current.activeIndex).toBe(-1)
  })

  test('items changed by the parent does not move focus from outside the group', () => {
    const {rerender} = renderTagGroup(
      {items: colors.slice(0, 3)},
      withOutsideInput,
    )
    const outsideInput = screen.getByTestId(outsideInputTestId)

    act(() => {
      outsideInput.focus()
    })
    rerender({items: colors.slice(0, 2)})

    expect(outsideInput).toHaveFocus()
  })

  test('items without the focused tag moves focus to the active tag', async () => {
    const {clickOnTag, getTags, rerender} = renderTagGroup({
      items: colors.slice(0, 5),
    })

    await clickOnTag(2)
    rerender({
      items: [colors[0], colors[1], colors[3], colors[4]] as string[],
    })

    expect(getTags()[2]).toHaveFocus()
    expect(getTags()[2]).toHaveTextContent(colors[3] as string)
  })

  test('items emptied by the parent while a tag has focus focuses the tag group', async () => {
    const {clickOnTag, getTagGroup, rerender} = renderTagGroup({
      items: colors.slice(0, 3),
    })

    await clickOnTag(1)
    rerender({items: []})

    expect(getTagGroup()).toHaveFocus()
  })

  test('items controlled, removing a tag before the active one moves focus to the tag in its place', async () => {
    const {clickOnRemoveTag, getTags, rerender} = renderTagGroup({
      items: colors.slice(0, 5),
      initialActiveIndex: 3,
    })

    // The hook moves activeIndex to 0 first, then the parent removes the tag.
    await clickOnRemoveTag(0)
    rerender({items: colors.slice(1, 5)})

    expect(getTags()).toHaveLength(4)
    expect(getTags()[0]).toHaveFocus()
    expect(getTags()[0]).toHaveTextContent(colors[1] as string)
  })

  test('items and activeIndex controlled, delete moves focus to the next tag', async () => {
    const {getTags, rerender, user} = renderTagGroup({
      items: colors.slice(0, 5),
      activeIndex: 2,
    })

    act(() => {
      getTags()[2]?.focus()
    })
    // Nothing changes until the parent applies the removal.
    await user.keyboard('{Delete}')
    rerender({
      items: [colors[0], colors[1], colors[3], colors[4]] as string[],
      activeIndex: 2,
    })

    expect(getTags()).toHaveLength(4)
    expect(getTags()[2]).toHaveFocus()
    expect(getTags()[2]).toHaveTextContent(colors[3] as string)
  })

  test('isItemDisabled makes the first tag that is not disabled tabbable at mount', () => {
    const {getTags} = renderTagGroup({
      isItemDisabled: item => item === defaultProps.initialItems[0],
    })

    const tags = getTags()

    expect(tags[0]).toHaveAttribute('aria-disabled', 'true')
    expect(tags[0]).not.toHaveAttribute('tabindex')
    expect(tags[1]).toHaveAttribute('tabindex', '0')
  })

  test('isItemDisabled prevents a disabled tag from becoming active or focused on click', async () => {
    const {clickOnTag, user, getTags} = renderTagGroup({
      isItemDisabled: item => item === defaultProps.initialItems[2],
    })

    await clickOnTag(2)

    const tags = getTags()

    expect(tags[0]).toHaveAttribute('tabindex', '0')
    expect(tags[2]).not.toHaveAttribute('tabindex')
    expect(tags[2]).not.toHaveFocus()

    // Keys pressed after the click do not remove the active tag.
    await user.keyboard('{Delete}')

    expect(getTags()).toHaveLength(defaultProps.initialItems.length)
  })

  test('isItemDisabled makes the arrow keys skip disabled tags', async () => {
    const {clickOnTag, user, getTags} = renderTagGroup({
      isItemDisabled: item => item === defaultProps.initialItems[2],
    })

    await clickOnTag(1)
    await user.keyboard('{ArrowRight}')

    expect(getTags()[3]).toHaveFocus()

    await user.keyboard('{ArrowLeft}')

    expect(getTags()[1]).toHaveFocus()
  })

  test('isItemDisabled makes delete move focus to the next tag that is not disabled', async () => {
    const {clickOnTag, user, getTags} = renderTagGroup({
      isItemDisabled: item => item === defaultProps.initialItems[2],
    })

    await clickOnTag(1)
    await user.keyboard('{Delete}')

    const tags = getTags()

    expect(tags).toHaveLength(defaultProps.initialItems.length - 1)
    expect(tags[2]).toHaveAccessibleName(defaultProps.initialItems[3])
    expect(tags[2]).toHaveFocus()
  })

  test('isItemDisabled prevents removing a disabled tag with its remove button', async () => {
    const disabledItem = defaultProps.initialItems[2] as string
    const {clickOnRemoveTag, getTags} = renderTagGroup({
      isItemDisabled: item => item === disabledItem,
    })

    await clickOnRemoveTag(2)

    const tags = getTags()

    expect(tags).toHaveLength(defaultProps.initialItems.length)
    expect(tags[2]).toHaveAccessibleName(disabledItem)
  })

  test('id if passed will override downshift default', () => {
    const {getTagGroup, getTags} = renderTagGroup({
      id: 'my-custom-little-id',
    })
    const elements = [getTagGroup(), ...getTags()]

    elements.forEach(element => {
      expect(element).toHaveAttribute(
        'id',
        expect.stringContaining('my-custom-little-id'),
      )
    })
  })

  test('tagGroupId if passed will override downshift default', () => {
    const {getTagGroup} = renderTagGroup({
      tagGroupId: 'my-custom-little-id',
      id: 'should-be-overriden',
    })

    expect(getTagGroup()).toHaveAttribute('id', 'my-custom-little-id')
  })

  test('getTagId if passed will override downshift default', () => {
    const {getTags} = renderTagGroup({
      getTagId(index) {
        return `custom-${index}`
      },
      id: 'should-be-overriden',
    })

    getTags().forEach((element, index) => {
      expect(element).toHaveAttribute('id', `custom-${index}`)
    })
  })

  test('stateReducer gets called before using addItem', () => {
    const stateReducer = jest.fn().mockImplementation((_s, c) => c.changes)
    const {result} = renderUseTagGroup({stateReducer})

    act(() => {
      result.current.addItem('test')
    })

    expect(stateReducer).toHaveBeenCalledTimes(1)
    expect(stateReducer).toHaveBeenNthCalledWith(
      1,
      {
        activeIndex: 0,
        items: defaultProps.initialItems,
      },
      {
        changes: {
          activeIndex: 0,
          items: [...defaultProps.initialItems, 'test'],
        },
        index: undefined,
        item: 'test',
        type: useTagGroup.stateChangeTypes.FunctionAddItem,
        props: {
          environment: window,
          initialItems: defaultProps.initialItems,
          isItemDisabled: anyFunction,
          removeElementDescription: 'Press Delete or Backspace to remove tag.',
          stateReducer,
        },
      },
    )
  })

  test('stateReducer gets called before any new state update', async () => {
    const stateReducer = jest.fn().mockImplementation((_s, c) => c.changes)
    const {user, clickOnTag, clickOnRemoveTag} = renderTagGroup({
      stateReducer,
    })

    expect(stateReducer).not.toHaveBeenCalled()

    await clickOnTag(3)

    expect(stateReducer).toHaveBeenCalledTimes(1)
    expect(stateReducer).toHaveBeenNthCalledWith(
      1,
      {
        activeIndex: 0,
        items: defaultProps.initialItems,
      },
      {
        changes: {
          activeIndex: 3,
          items: defaultProps.initialItems,
        },
        index: 3,
        type: useTagGroup.stateChangeTypes.TagClick,
        props: {
          environment: window,
          initialItems: defaultProps.initialItems,
          isItemDisabled: anyFunction,
          removeElementDescription: 'Press Delete or Backspace to remove tag.',
          stateReducer,
        },
      },
    )

    await user.keyboard('{ArrowLeft}')

    expect(stateReducer).toHaveBeenCalledTimes(2)
    expect(stateReducer).toHaveBeenNthCalledWith(
      2,
      {
        activeIndex: 3,
        items: defaultProps.initialItems,
      },
      {
        changes: {
          activeIndex: 2,
          items: defaultProps.initialItems,
        },
        type: useTagGroup.stateChangeTypes.TagGroupKeyDownArrowLeft,
        props: {
          environment: window,
          initialItems: defaultProps.initialItems,
          isItemDisabled: anyFunction,
          removeElementDescription: 'Press Delete or Backspace to remove tag.',
          stateReducer,
        },
      },
    )

    await user.keyboard('{ArrowRight}')

    expect(stateReducer).toHaveBeenCalledTimes(3)
    expect(stateReducer).toHaveBeenNthCalledWith(
      3,
      {
        activeIndex: 2,
        items: defaultProps.initialItems,
      },
      {
        changes: {
          activeIndex: 3,
          items: defaultProps.initialItems,
        },
        type: useTagGroup.stateChangeTypes.TagGroupKeyDownArrowRight,
        props: {
          environment: window,
          initialItems: defaultProps.initialItems,
          isItemDisabled: anyFunction,
          removeElementDescription: 'Press Delete or Backspace to remove tag.',
          stateReducer,
        },
      },
    )

    await user.keyboard('{Backspace}')

    const newItemsAfterBackspace = [
      ...defaultProps.initialItems.slice(0, 3),
      ...defaultProps.initialItems.slice(4),
    ]

    expect(stateReducer).toHaveBeenCalledTimes(4)
    expect(stateReducer).toHaveBeenNthCalledWith(
      4,
      {
        activeIndex: 3,
        items: defaultProps.initialItems,
      },
      {
        changes: {
          activeIndex: 3,
          items: newItemsAfterBackspace,
        },
        type: useTagGroup.stateChangeTypes.TagGroupKeyDownBackspace,
        props: {
          environment: window,
          initialItems: defaultProps.initialItems,
          isItemDisabled: anyFunction,
          removeElementDescription: 'Press Delete or Backspace to remove tag.',
          stateReducer,
        },
      },
    )

    await user.keyboard('{Delete}')

    const newItemsAfterDelete = [
      ...defaultProps.initialItems.slice(0, 3),
      ...defaultProps.initialItems.slice(5),
    ]

    expect(stateReducer).toHaveBeenCalledTimes(5)
    expect(stateReducer).toHaveBeenNthCalledWith(
      5,
      {
        activeIndex: 3,
        items: newItemsAfterBackspace,
      },
      {
        changes: {
          activeIndex: 3,
          items: newItemsAfterDelete,
        },
        type: useTagGroup.stateChangeTypes.TagGroupKeyDownDelete,
        props: {
          environment: window,
          initialItems: defaultProps.initialItems,
          isItemDisabled: anyFunction,
          removeElementDescription: 'Press Delete or Backspace to remove tag.',
          stateReducer,
        },
      },
    )

    await clickOnRemoveTag(0)

    const newItemsAfterRemoveClick = [
      ...defaultProps.initialItems.slice(1, 3),
      ...defaultProps.initialItems.slice(5),
    ]

    expect(stateReducer).toHaveBeenCalledTimes(6)
    expect(stateReducer).toHaveBeenNthCalledWith(
      6,
      {
        activeIndex: 3,
        items: newItemsAfterDelete,
      },
      {
        changes: {
          activeIndex: 0,
          items: newItemsAfterRemoveClick,
        },
        index: 0,
        type: useTagGroup.stateChangeTypes.TagRemoveClick,
        props: {
          environment: window,
          initialItems: defaultProps.initialItems,
          isItemDisabled: anyFunction,
          removeElementDescription: 'Press Delete or Backspace to remove tag.',
          stateReducer,
        },
      },
    )
  })

  test('environment substitutes window when passed', () => {
    const element = {style: {}, setAttribute: jest.fn(), remove: jest.fn()}
    const environment = {
      document: {
        body: {appendChild: jest.fn()},
        createElement: jest.fn().mockReturnValue(element),
        getElementById: jest.fn(),
        activeElement: document.createElement('div'),
      } as unknown as Document,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      Node: window.Node,
    }
    const {unmount, getTagGroup} = renderTagGroup({
      environment,
    })

    expect(environment.document.createElement).toHaveBeenCalledTimes(1)
    expect(environment.document.createElement).toHaveBeenCalledWith('div')
    expect(element.setAttribute).toHaveBeenCalledTimes(1)
    expect(element.setAttribute).toHaveBeenCalledWith(
      'id',
      `${getTagGroup().id}-a11y-description`,
    )
    expect(environment.document.body.appendChild).toHaveBeenCalledTimes(1)
    expect(environment.document.body.appendChild).toHaveBeenCalledWith(element)
    expect(element.remove).not.toHaveBeenCalled()

    unmount()

    expect(element.remove).toHaveBeenCalledTimes(1)
  })

  test('removeElementDescription can be overriden', () => {
    const removeElementDescription = 'just remove it'
    const {getByText, queryByText} = renderTagGroup({
      removeElementDescription,
    })

    expect(getByText(removeElementDescription)).toBeInTheDocument()
    expect(
      queryByText('Press Delete or Backspace to remove tag.'),
    ).not.toBeInTheDocument()
  })

  test('removeElementDescription of each tag group describes only its own tags', () => {
    renderTagGroup({
      id: 'first',
      initialItems: ['A'],
      removeElementDescription: 'first description',
    })
    renderTagGroup({
      id: 'second',
      initialItems: ['B'],
      removeElementDescription: 'second description',
    })

    expect(screen.getByRole('row', {name: 'A'})).toHaveAccessibleDescription(
      'first description',
    )
    expect(screen.getByRole('row', {name: 'B'})).toHaveAccessibleDescription(
      'second description',
    )
  })

  test('removeElementDescription has a default options', () => {
    const {getByText} = renderTagGroup()

    expect(
      getByText('Press Delete or Backspace to remove tag.'),
    ).toBeInTheDocument()
  })

  test('onStateChange is called after adding an item', () => {
    const onStateChange = jest.fn()
    const {result} = renderUseTagGroup({onStateChange})

    act(() => {
      result.current.addItem('test')
    })

    expect(onStateChange).toHaveBeenCalledTimes(1)
    expect(onStateChange).toHaveBeenNthCalledWith(1, {
      items: [...defaultProps.initialItems, 'test'],
      type: useTagGroup.stateChangeTypes.FunctionAddItem,
    })
  })

  test('onStateChange is called after each user action', async () => {
    const onStateChange = jest.fn()
    const {clickOnTag, clickOnRemoveTag, user} = renderTagGroup({onStateChange})

    await clickOnTag(2)

    expect(onStateChange).toHaveBeenCalledTimes(1)
    expect(onStateChange).toHaveBeenCalledWith({
      type: useTagGroup.stateChangeTypes.TagClick,
      activeIndex: 2,
    })

    await clickOnRemoveTag(4)

    expect(onStateChange).toHaveBeenCalledTimes(2)
    expect(onStateChange).toHaveBeenNthCalledWith(2, {
      type: useTagGroup.stateChangeTypes.TagRemoveClick,
      activeIndex: 4,
      items: [
        ...defaultProps.initialItems.slice(0, 4),
        ...defaultProps.initialItems.slice(5),
      ],
    })

    await user.keyboard('{ArrowLeft}')

    expect(onStateChange).toHaveBeenCalledTimes(3)
    expect(onStateChange).toHaveBeenNthCalledWith(3, {
      type: useTagGroup.stateChangeTypes.TagGroupKeyDownArrowLeft,
      activeIndex: 3,
    })

    await user.keyboard('{ArrowRight}')

    expect(onStateChange).toHaveBeenCalledTimes(4)
    expect(onStateChange).toHaveBeenNthCalledWith(4, {
      type: useTagGroup.stateChangeTypes.TagGroupKeyDownArrowRight,
      activeIndex: 4,
    })

    await user.keyboard('{Delete}')

    expect(onStateChange).toHaveBeenCalledTimes(5)
    expect(onStateChange).toHaveBeenNthCalledWith(5, {
      type: useTagGroup.stateChangeTypes.TagGroupKeyDownDelete,
      items: [
        ...defaultProps.initialItems.slice(0, 4),
        ...defaultProps.initialItems.slice(6),
      ],
    })

    await user.keyboard('{Backspace}')

    expect(onStateChange).toHaveBeenCalledTimes(6)
    expect(onStateChange).toHaveBeenNthCalledWith(6, {
      type: useTagGroup.stateChangeTypes.TagGroupKeyDownBackspace,
      items: [
        ...defaultProps.initialItems.slice(0, 4),
        ...defaultProps.initialItems.slice(7),
      ],
    })
  })

  test('onActiveIndexChange is called after active index changes', async () => {
    const onActiveIndexChange = jest.fn()
    const {clickOnTag, clickOnRemoveTag} = renderTagGroup({onActiveIndexChange})

    await clickOnTag(2)

    expect(onActiveIndexChange).toHaveBeenCalledTimes(1)
    expect(onActiveIndexChange).toHaveBeenCalledWith({
      type: useTagGroup.stateChangeTypes.TagClick,
      activeIndex: 2,
      items: defaultProps.initialItems,
    })

    onActiveIndexChange.mockClear()
    await clickOnRemoveTag(2)

    expect(onActiveIndexChange).not.toHaveBeenCalled()
  })

  test('onItemsChange is called after items change', async () => {
    const onItemsChange = jest.fn()
    const {clickOnTag, clickOnRemoveTag} = renderTagGroup({onItemsChange})

    await clickOnTag(2)

    expect(onItemsChange).not.toHaveBeenCalled()

    await clickOnRemoveTag(2)

    expect(onItemsChange).toHaveBeenCalledTimes(1)
    expect(onItemsChange).toHaveBeenCalledWith({
      type: useTagGroup.stateChangeTypes.TagRemoveClick,
      activeIndex: 2,
      items: [
        ...defaultProps.initialItems.slice(0, 2),
        ...defaultProps.initialItems.slice(3),
      ],
    })
  })

  test('onItemsChange can move focus elsewhere when the last tag is removed', async () => {
    const {clickOnTag, user} = renderTagGroup(
      {
        initialItems: colors.slice(0, 1),
        onItemsChange() {
          screen.getByTestId(outsideInputTestId).focus()
        },
      },
      withOutsideInput,
    )

    await clickOnTag(0)
    await user.keyboard('{Delete}')

    expect(screen.getByTestId(outsideInputTestId)).toHaveFocus()
  })
})
