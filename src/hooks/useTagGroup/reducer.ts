import {getHighlightedIndex} from '../../utils'
import {
  UseTagGroupMergedProps,
  UseTagGroupReducerAction,
  UseTagGroupState,
} from './index.types'
import * as stateChangeTypes from './stateChangeTypes'
import {getValidActiveIndex} from './utils'

/* eslint-disable complexity */
export function useTagGroupReducer<Item>(
  state: UseTagGroupState<Item>,
  action: UseTagGroupReducerAction<Item> & {
    props: UseTagGroupMergedProps<Item>
  },
): Partial<UseTagGroupState<Item>> {
  const {type, props} = action
  const {isItemDisabled} = props
  // A controlled or initial `activeIndex` may point outside the items or at a
  // disabled tag. Start from the same valid index the hook renders with.
  const activeIndex = getValidActiveIndex(
    state.activeIndex,
    state.items,
    isItemDisabled,
  )

  let changes

  switch (type) {
    case stateChangeTypes.TagClick:
      changes = {
        activeIndex: action.index,
      }
      break
    case stateChangeTypes.TagGroupKeyDownArrowLeft:
    case stateChangeTypes.TagGroupKeyDownArrowRight:
      // With no tags, or only disabled ones, there is nothing to move to.
      if (activeIndex === -1) {
        return state
      }

      // Move to the previous or next tag that is not disabled, wrapping around.
      changes = {
        activeIndex: getHighlightedIndex(
          activeIndex,
          type === stateChangeTypes.TagGroupKeyDownArrowLeft ? -1 : 1,
          state.items,
          isItemDisabled,
          true,
        ),
      }
      break
    case stateChangeTypes.TagGroupKeyDownBackspace:
    case stateChangeTypes.TagGroupKeyDownDelete:
    case stateChangeTypes.TagRemoveClick: {
      // The keys remove the active tag, which is never a disabled one. A
      // disabled tag's remove button has no click handler, so it never
      // dispatches TagRemoveClick.
      const removeIndex =
        action.type === stateChangeTypes.TagRemoveClick
          ? action.index
          : activeIndex

      // -1: there are no tags, or only disabled ones, so there is nothing to
      // remove. Past the end: a remove button rendered from a stale list has no
      // tag to remove.
      if (removeIndex === -1 || removeIndex >= state.items.length) {
        return state
      }

      const newItems = [
        ...state.items.slice(0, removeIndex),
        ...state.items.slice(removeIndex + 1),
      ]
      // The next tag that is not disabled becomes active, or the previous one
      // if there is none after it.
      changes = {
        items: newItems,
        activeIndex: getValidActiveIndex(removeIndex, newItems, isItemDisabled),
      }
      break
    }
    case stateChangeTypes.FunctionAddItem: {
      // An index that is not an integer from 0 to the number of items adds the
      // item at the end, as no index does.
      const index =
        action.index !== undefined &&
        Number.isInteger(action.index) &&
        action.index >= 0 &&
        action.index <= state.items.length
          ? action.index
          : undefined
      let newItems: Item[] = []

      if (index === undefined) {
        newItems = [...state.items, action.item]
      } else {
        newItems = [
          ...state.items.slice(0, index),
          action.item,
          ...state.items.slice(index),
        ]
      }

      // An item inserted at or before the active tag pushes it one place to
      // the right, so shift activeIndex to keep the same tag active.
      const newActiveIndex =
        activeIndex === -1
          ? newItems.length - 1
          : index !== undefined && index <= activeIndex
            ? activeIndex + 1
            : activeIndex

      changes = {
        items: newItems,
        // The added item cannot become active if it is disabled.
        activeIndex: getValidActiveIndex(
          newActiveIndex,
          newItems,
          isItemDisabled,
        ),
      }
      break
    }
    case stateChangeTypes.FunctionRemoveItem: {
      const {index} = action

      // Nothing to remove, for example removeItem(items.length - 1) when there
      // are no items.
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= state.items.length
      ) {
        return state
      }

      const newItems = [
        ...state.items.slice(0, index),
        ...state.items.slice(index + 1),
      ]
      // A tag removed before the active one pulls it one place to the left, so
      // shift activeIndex to keep the same tag active. If the active tag itself
      // is removed, the tag in its place becomes active.
      const newActiveIndex = index < activeIndex ? activeIndex - 1 : activeIndex

      changes = {
        items: newItems,
        activeIndex: getValidActiveIndex(
          newActiveIndex,
          newItems,
          isItemDisabled,
        ),
      }
      break
    }
    case stateChangeTypes.FunctionSetActiveIndex: {
      const {index} = action

      // Only an existing tag that is not disabled can become active, as with a
      // click on a tag.
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= state.items.length ||
        isItemDisabled(state.items[index] as Item, index)
      ) {
        return state
      }

      changes = {
        activeIndex: index,
      }
      break
    }
    default:
      throw new Error('Invalid useTagGroup reducer action.')
  }

  return {...state, ...changes}
}
/* eslint-enable complexity */
