import * as React from 'react'
import {Environment} from '../../../downshift.types'
import {UseTagGroupProps} from '../index.types'

/**
 * Focuses the tag at activeIndex when activeIndex or the number of items
 * changes, but only if focus is on a tag, or if an item was removed and focus
 * fell back to the document body (the focused tag was removed). Changes made
 * while focus is elsewhere, such as in a combobox input, leave focus alone.
 * When no tags are left, the tag group itself gets focus.
 */
export function useRovingTagFocus(
  activeIndex: number,
  itemsLength: number,
  getTagId: NonNullable<UseTagGroupProps<unknown>['getTagId']>,
  environment: Environment | undefined,
): {
  itemRefs: React.MutableRefObject<Record<string, HTMLElement>>
  tagGroupRef: React.MutableRefObject<HTMLElement | null>
} {
  const itemRefs = React.useRef<Record<string, HTMLElement>>({})
  const tagGroupRef = React.useRef<HTMLElement | null>(null)
  const previousItemsLengthRef = React.useRef(itemsLength)

  React.useEffect(() => {
    const isItemRemoved = itemsLength < previousItemsLengthRef.current
    previousItemsLengthRef.current = itemsLength

    const document = environment?.document

    /* istanbul ignore if (react-native) */
    if (!document) {
      return
    }

    const {activeElement} = document
    const isFocusOnTag = Object.values(itemRefs.current).some(tag =>
      tag.contains(activeElement),
    )
    const isFocusLostToRemoval =
      isItemRemoved && activeElement === document.body

    if (isFocusOnTag || isFocusLostToRemoval) {
      const elementToFocus =
        activeIndex === -1
          ? tagGroupRef.current
          : itemRefs.current[getTagId(activeIndex)]

      elementToFocus?.focus()
    }
  }, [activeIndex, environment, getTagId, itemsLength])

  return {itemRefs, tagGroupRef}
}
