import {useCallback} from 'react'

import {isReactNative, isReactNativeWeb} from '../../is.macro'
import {callAllEventHandlers, handleRefs, validatePropTypes} from '../../utils'
import {useControlledReducer, useControlPropsValidator} from '../utils'
import * as stateChangeTypes from './stateChangeTypes'
import {
  GetTagGroupPropsOptions,
  GetTagPropsOptions,
  GetTagCellPropsOptions,
  GetTagRemovePropsOptions,
  UseTagGroupInterface,
  UseTagGroupProps,
  UseTagGroupReducerAction,
  UseTagGroupReturnValue,
  UseTagGroupState,
  GetTagRemovePropsReturnValue,
  GetTagPropsReturnValue,
  GetTagCellPropsReturnValue,
  GetTagGroupPropsReturnValue,
  UseTagGroupMergedProps,
} from './index.types'
import {useTagGroupReducer} from './reducer'
import {
  getInitialState,
  isStateEqual,
  propTypes,
  useElementIds,
  useAccessibleDescription,
  getMergedProps,
  useRovingTagFocus,
  getValidActiveIndex,
} from './utils'

function useTagGroup<Item>(
  userProps: UseTagGroupProps<Item> = {},
): UseTagGroupReturnValue<Item> {
  /* State and Props */

  validatePropTypes(userProps, useTagGroup, propTypes)

  const props = getMergedProps(userProps)

  const [state, dispatch] = useControlledReducer<
    UseTagGroupState<Item>,
    UseTagGroupReducerAction<Item>,
    UseTagGroupMergedProps<Item>
  >(useTagGroupReducer, props, getInitialState, isStateEqual)

  const {items} = state
  const {isItemDisabled} = props
  // A controlled `items` or `activeIndex` can leave the stored index outside
  // the tags or on a disabled tag. Move it to a valid tag, so that exactly one
  // tag is in the tab order whenever the group has a tag that can be active.
  const activeIndex = getValidActiveIndex(
    state.activeIndex,
    items,
    isItemDisabled,
  )

  /* Refs */

  const elementIds = useElementIds({
    getTagId: props.getTagId,
    id: props.id,
    tagGroupId: props.tagGroupId,
  })
  // Unique per tag group, so that each group's tags point at its own text.
  const descriptionId = `${elementIds.tagGroupId}-a11y-description`

  /* Effects */

  useControlPropsValidator({props, state})

  useAccessibleDescription(
    props.environment?.document,
    props.removeElementDescription,
    descriptionId,
  )

  const {itemRefs, tagGroupRef} = useRovingTagFocus(
    activeIndex,
    items.length,
    elementIds.getTagId,
    props.environment,
  )

  /* Getter functions */

  const getTagGroupProps = useCallback(
    <Extra extends Record<string, unknown>>(
      options?: GetTagGroupPropsOptions & Extra,
    ) => {
      const {
        onKeyDown,
        refKey = 'ref',
        ref,
        ...rest
      } = options ?? ({} as GetTagGroupPropsOptions & Extra)
      const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>): void => {
        // Handle only keys pressed on a tag, not on other elements inside the
        // group such as an input, and leave key combinations such as
        // Alt+ArrowLeft or Cmd+Backspace to the browser and the OS.
        if (
          !Object.values(itemRefs.current).includes(e.target as HTMLElement) ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          e.shiftKey
        ) {
          return
        }

        switch (e.key) {
          case 'ArrowLeft':
            e.preventDefault()
            dispatch({
              type: stateChangeTypes.TagGroupKeyDownArrowLeft,
            })
            break
          case 'ArrowRight':
            e.preventDefault()
            dispatch({
              type: stateChangeTypes.TagGroupKeyDownArrowRight,
            })
            break
          case 'Delete':
            e.preventDefault()
            dispatch({
              type: stateChangeTypes.TagGroupKeyDownDelete,
            })
            break
          case 'Backspace':
            e.preventDefault()
            dispatch({
              type: stateChangeTypes.TagGroupKeyDownBackspace,
            })
            break
          default:
        }
      }

      const tagGroupProps = {
        [refKey]: handleRefs(ref, (tagGroupNode: HTMLElement | null) => {
          tagGroupRef.current = tagGroupNode
        }),
        id: elementIds.tagGroupId,
        'aria-live': 'polite',
        'aria-atomic': 'false',
        'aria-relevant': 'additions',
        // A grid and not a listbox, because a tag contains a remove button,
        // and a listbox option cannot contain interactive elements.
        role: 'grid',
        tabIndex: -1,
        onKeyDown: callAllEventHandlers(onKeyDown, handleKeyDown),
        ...rest,
      } as GetTagGroupPropsReturnValue & Extra

      return tagGroupProps
    },
    [dispatch, elementIds.tagGroupId, itemRefs, tagGroupRef],
  )

  const getTagProps = useCallback(
    <Extra extends Record<string, unknown>>(
      options: GetTagPropsOptions & Extra,
    ) => {
      const {index, refKey = 'ref', ref, onClick, onPress, ...rest} = options

      if (!Number.isInteger(index) || index < 0) {
        throw new Error('Pass correct item index to getTagProps!')
      }

      const handleClick = () => {
        dispatch({type: stateChangeTypes.TagClick, index})
      }
      const tagId = elementIds.getTagId(index)
      const disabled = isItemDisabled(items[index] as Item, index)

      return {
        'aria-describedby': descriptionId,
        'aria-disabled': disabled,
        [refKey]: handleRefs(ref, itemNode => {
          if (itemNode) {
            itemRefs.current[tagId] = itemNode
          }
        }),
        'aria-labelledby': tagId,
        role: 'row',
        id: tagId,
        // A disabled tag cannot become active, so it gets no click handler.
        ...(!disabled &&
          (isReactNative || isReactNativeWeb
            ? /* istanbul ignore next (react-native) */ {
                onPress: callAllEventHandlers(onPress, handleClick),
              }
            : {onClick: callAllEventHandlers(onClick, handleClick)})),
        // A disabled tag gets no tabIndex, so that it cannot take focus, even
        // when it is clicked.
        tabIndex: disabled ? undefined : activeIndex === index ? 0 : -1,
        ...rest,
      } as GetTagPropsReturnValue & Extra
    },
    [
      dispatch,
      elementIds,
      activeIndex,
      itemRefs,
      descriptionId,
      isItemDisabled,
      items,
    ],
  )

  // A grid row must contain a cell, so the tag content is wrapped in one.
  const getTagCellProps = useCallback(
    <Extra extends Record<string, unknown>>(
      options?: GetTagCellPropsOptions & Extra,
    ) =>
      ({
        role: 'gridcell',
        ...options,
      }) as GetTagCellPropsReturnValue & Extra,
    [],
  )

  const getTagRemoveProps = useCallback(
    <Extra extends Record<string, unknown>>(
      options: GetTagRemovePropsOptions & Extra,
    ) => {
      const {index, onClick, onPress, ...rest} = options

      if (!Number.isInteger(index) || index < 0) {
        throw new Error('Pass correct item index to getTagRemoveProps!')
      }

      const handleClick = (event: React.BaseSyntheticEvent) => {
        event.stopPropagation()
        dispatch({type: stateChangeTypes.TagRemoveClick, index})
      }

      const tagId = elementIds.getTagId(index)
      const tagRemoveId = `${tagId}-remove`
      const disabled = isItemDisabled(items[index] as Item, index)

      return {
        id: tagRemoveId,
        tabIndex: -1,
        'aria-disabled': disabled,
        'aria-labelledby': `${tagRemoveId} ${tagId}`,
        ...(!disabled &&
          (isReactNative || isReactNativeWeb
            ? /* istanbul ignore next (react-native) */ {
                onPress: callAllEventHandlers(onPress, handleClick),
              }
            : {onClick: callAllEventHandlers(onClick, handleClick)})),
        ...rest,
      } as GetTagRemovePropsReturnValue & Extra
    },
    [elementIds, dispatch, isItemDisabled, items],
  )

  /* Imperative Functions */

  const addItem = useCallback<UseTagGroupReturnValue<Item>['addItem']>(
    (item, index): void => {
      dispatch({type: stateChangeTypes.FunctionAddItem, item, index})
    },
    [dispatch],
  )

  const removeItem = useCallback<UseTagGroupReturnValue<Item>['removeItem']>(
    (index): void => {
      dispatch({type: stateChangeTypes.FunctionRemoveItem, index})
    },
    [dispatch],
  )

  const setActiveIndex = useCallback<
    UseTagGroupReturnValue<Item>['setActiveIndex']
  >(
    (index): void => {
      dispatch({type: stateChangeTypes.FunctionSetActiveIndex, index})
    },
    [dispatch],
  )

  return {
    activeIndex,
    addItem,
    removeItem,
    setActiveIndex,
    getTagGroupProps,
    getTagProps,
    getTagCellProps,
    getTagRemoveProps,
    items,
  }
}

// Pure annotation lets bundlers drop the hook when it is not imported.
const useTagGroupWithStateChangeTypes: UseTagGroupInterface =
  /*#__PURE__*/ Object.assign(useTagGroup, {stateChangeTypes})

export default useTagGroupWithStateChangeTypes
