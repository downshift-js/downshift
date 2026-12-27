import * as React from 'react'

import {useCombobox, useSelect} from '../..'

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

export default function DropdownSelect() {
  const {
    isOpen,
    selectedItem,
    getToggleButtonProps,
    getLabelProps,
    getMenuProps,
    getItemProps,
  } = useSelect({items: colors})
  const toggleButtonRef = React.useRef<HTMLDivElement>(null)
  const menuRef = React.useRef<HTMLUListElement>(null)
  const itemRef = React.useRef<HTMLLIElement>(null)

  return (
    <div>
      <label {...getLabelProps()}>Choose an element:</label>
      <div {...getToggleButtonProps({ref: toggleButtonRef})}>
        {selectedItem ?? 'Elements'}
        {isOpen ? <>&#8593;</> : <>&#8595;</>}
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
  // @ts-expect-error items is required.
  useSelect({})

  const {selectItem} = useSelect({
    items: colors,
    onSelectedItemChange: ({selectedItem}) => {
      // @ts-expect-error selectedItem is null when the selection is cleared.
      selectedItem.toUpperCase()
    },
    stateReducer: (_state, {type, changes}) => {
      // @ts-expect-error useCombobox's change types are not useSelect's.
      if (type === useCombobox.stateChangeTypes.InputChange) {
        return {...changes, isOpen: false}
      }
      return changes
    },
  })
  useSelect({
    items: colors,
    // @ts-expect-error the returned changes must match the state: isOpen is a boolean.
    stateReducer: () => ({isOpen: 'yes'}),
  })
  // @ts-expect-error selectItem takes an item of the items' type.
  selectItem(42)
  // @ts-expect-error useSelect has no input, so no InputChange type.
  return useSelect.stateChangeTypes.InputChange
}
