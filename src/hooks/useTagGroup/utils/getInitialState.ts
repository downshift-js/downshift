import {UseTagGroupProps, UseTagGroupState} from '../index.types'
import {getValidActiveIndex} from './getValidActiveIndex'

export function getInitialState<I>(
  props: UseTagGroupProps<I>,
): UseTagGroupState<I> {
  const items = props.items ?? props.initialItems ?? []
  // Store the same valid index the hook renders with, so the first action
  // starts from the tag that is shown as active.
  const activeIndex = getValidActiveIndex(
    props.activeIndex ?? props.initialActiveIndex ?? 0,
    items,
    props.isItemDisabled ?? (() => false),
  )

  return {
    activeIndex,
    items,
  }
}
