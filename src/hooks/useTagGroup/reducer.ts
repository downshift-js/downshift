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
  const {type} = action
  // A controlled or initial `activeIndex` may point outside the items. Start
  // from the same clamped index the hook renders with.
  const activeIndex = getValidActiveIndex(state.activeIndex, state.items.length)

  let changes

  switch (type) {
    case stateChangeTypes.TagClick:
      changes = {
        activeIndex: action.index,
      }
      break
    case stateChangeTypes.TagGroupKeyDownArrowLeft:
      // With no tags there is nothing to move to.
      if (activeIndex === -1) {
        return state
      }

      changes = {
        activeIndex:
          activeIndex === 0 ? state.items.length - 1 : activeIndex - 1,
      }
      break
    case stateChangeTypes.TagGroupKeyDownArrowRight:
      if (activeIndex === -1) {
        return state
      }

      changes = {
        activeIndex:
          activeIndex === state.items.length - 1 ? 0 : activeIndex + 1,
      }
      break
    case stateChangeTypes.TagGroupKeyDownBackspace:
    case stateChangeTypes.TagGroupKeyDownDelete: {
      // With no tags there is nothing to remove.
      if (activeIndex === -1) {
        return state
      }

      const newItems = [
        ...state.items.slice(0, activeIndex),
        ...state.items.slice(activeIndex + 1),
      ]
      const newActiveIndex =
        newItems.length === 0
          ? -1
          : newItems.length === activeIndex
            ? activeIndex - 1
            : activeIndex
      changes = {
        items: newItems,
        activeIndex: newActiveIndex,
      }
      break
    }
    case stateChangeTypes.TagRemoveClick:
      {
        // A remove button rendered with an index past the items, for example
        // from a stale list, has no tag to remove.
        if (action.index >= state.items.length) {
          return state
        }

        const newItems = [
          ...state.items.slice(0, action.index),
          ...state.items.slice(action.index + 1),
        ]
        const newActiveIndex =
          newItems.length === 0
            ? -1
            : newItems.length === action.index
              ? action.index - 1
              : action.index
        changes = {
          items: newItems,
          activeIndex: newActiveIndex,
        }
      }
      break
    case stateChangeTypes.FunctionAddItem: {
      let newItems: Item[] = []

      if (action.index === undefined) {
        newItems = [...state.items, action.item]
      } else {
        newItems = [
          ...state.items.slice(0, action.index),
          action.item,
          ...state.items.slice(action.index),
        ]
      }

      // An item inserted at or before the active tag pushes it one place to
      // the right, so shift activeIndex to keep the same tag active.
      const newActiveIndex =
        activeIndex === -1
          ? newItems.length - 1
          : action.index !== undefined && action.index <= activeIndex
            ? activeIndex + 1
            : activeIndex

      changes = {
        items: newItems,
        activeIndex: newActiveIndex,
      }
      break
    }
    default:
      throw new Error('Invalid useTagGroup reducer action.')
  }

  return {...state, ...changes}
}
/* eslint-enable complexity */
