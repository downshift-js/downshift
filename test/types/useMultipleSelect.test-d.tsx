import * as React from 'react'

import {useMultipleSelection, useSelect} from '../..'

export const colors = [
  'Black',
  'Red',
  'Green',
  'Blue',
  'Orange',
  'Purple',
  'Pink',
  'Orchid',
  'Aqua',
  'Lime',
  'Gray',
  'Brown',
  'Teal',
  'Skyblue',
]

const initialSelectedItems = colors.slice(0, 2)

function getFilteredItems(selectedItems: readonly string[]): string[] {
  return colors.filter(colour => !selectedItems.includes(colour))
}

export default function DropdownMultipleSelect() {
  const {
    getSelectedItemProps,
    getDropdownProps,
    addSelectedItem,
    removeSelectedItem,
    selectedItems,
  } = useMultipleSelection({initialSelectedItems})
  const items = getFilteredItems(selectedItems)
  const selectedItemRef = React.useRef<HTMLSpanElement>(null)
  const toggleButtonRef = React.useRef<HTMLDivElement>(null)
  const menuRef = React.useRef<HTMLUListElement>(null)
  const itemRef = React.useRef<HTMLLIElement>(null)
  const {
    isOpen,
    getToggleButtonProps,
    getLabelProps,
    getMenuProps,
    getItemProps,
  } = useSelect({
    items,
    selectedItem: null,
    stateReducer(_state, actionAndChanges) {
      const {changes, type} = actionAndChanges
      switch (type) {
        case useSelect.stateChangeTypes.ToggleButtonKeyDownEnter:
        case useSelect.stateChangeTypes.ToggleButtonKeyDownSpaceButton:
        case useSelect.stateChangeTypes.ItemClick:
          return {
            ...changes,
            isOpen: true, // keep the menu open after selection.
          }
        default:
          return changes
      }
    },
    onStateChange({type, selectedItem: newSelectedItem}) {
      switch (type) {
        case useSelect.stateChangeTypes.ToggleButtonKeyDownEnter:
        case useSelect.stateChangeTypes.ToggleButtonKeyDownSpaceButton:
        case useSelect.stateChangeTypes.ItemClick:
          if (newSelectedItem) {
            addSelectedItem(newSelectedItem)
          }
          break
        default:
          break
      }
    },
  })

  return (
    <div>
      <label {...getLabelProps()}>Choose an element:</label>
      <div>
        {selectedItems.map(
          function renderSelectedItem(selectedItemForRender, index) {
            return (
              <span
                key={`selected-item-${index}`}
                {...getSelectedItemProps({
                  selectedItem: selectedItemForRender,
                  index,
                  ref: index === 0 ? selectedItemRef : undefined,
                })}
              >
                {selectedItemForRender}
                <span
                  onClick={e => {
                    e.stopPropagation()
                    removeSelectedItem(selectedItemForRender)
                  }}
                >
                  &#10005;
                </span>
              </span>
            )
          },
        )}
        <div
          {...getToggleButtonProps(
            getDropdownProps({preventKeyAction: isOpen, ref: toggleButtonRef}),
          )}
        >
          Elements {isOpen ? <>&#8593;</> : <>&#8595;</>}
        </div>
      </div>
      <ul {...getMenuProps({ref: menuRef})}>
        {isOpen &&
          colors.map((item, index) => (
            <li
              key={`${item}${index}`}
              {...getItemProps({
                item,
                index,
                ref: index === 0 ? itemRef : undefined,
              })}
            >
              {item}
            </li>
          ))}
      </ul>
    </div>
  )
}

// Usage the public types must reject. Never rendered: `tsc` checks it, and
// fails with "Unused '@ts-expect-error' directive" if a line here compiles.
export function RejectedUsage() {
  const {addSelectedItem, getSelectedItemProps} = useMultipleSelection({
    initialSelectedItems: ['Black'],
  })
  // @ts-expect-error addSelectedItem takes an item of the items' type.
  addSelectedItem(42)
  // @ts-expect-error getSelectedItemProps needs the selected item.
  getSelectedItemProps({index: 0})
}
