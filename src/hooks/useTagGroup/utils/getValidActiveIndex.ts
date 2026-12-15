/**
 * Returns an activeIndex that points at an existing tag: -1 when there are no
 * items, otherwise a value clamped between 0 and the last index. This keeps
 * exactly one tag in the tab order whenever the group has tags, even if a
 * controlled `items` or `activeIndex` prop moved them out of sync.
 */
export function getValidActiveIndex(
  activeIndex: number,
  itemsLength: number,
): number {
  if (itemsLength === 0) {
    return -1
  }

  if (!Number.isInteger(activeIndex) || activeIndex < 0) {
    return 0
  }

  return Math.min(activeIndex, itemsLength - 1)
}
