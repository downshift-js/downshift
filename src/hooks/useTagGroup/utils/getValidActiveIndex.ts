import {getNonDisabledIndex} from '../../../utils'

/**
 * Returns an activeIndex that points at an existing tag that is not disabled.
 * The index is first clamped between 0 and the last index. If the tag there is
 * disabled, the nearest tag after it that is not disabled is used, and
 * otherwise the nearest one before it. Returns -1 when there are no items or
 * all of them are disabled. This keeps exactly one tag in the tab order
 * whenever the group has a tag that can be active, even if a controlled
 * `items` or `activeIndex` prop moved them out of sync.
 */
export function getValidActiveIndex<Item>(
  activeIndex: number,
  items: Item[],
  isItemDisabled: (item: Item, index: number) => boolean,
): number {
  if (items.length === 0) {
    return -1
  }

  const clampedIndex =
    !Number.isInteger(activeIndex) || activeIndex < 0
      ? 0
      : Math.min(activeIndex, items.length - 1)
  const nextIndex = getNonDisabledIndex(
    clampedIndex,
    false,
    items,
    isItemDisabled,
  )

  return nextIndex === -1
    ? getNonDisabledIndex(clampedIndex, true, items, isItemDisabled)
    : nextIndex
}
