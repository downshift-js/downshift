import * as React from 'react'

import {useTagGroup} from '../..'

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

const initialItems = colors.slice(0, 5)

export default function TagGroup() {
  const {
    addItem,
    removeItem,
    setActiveIndex,
    getTagGroupProps,
    getTagProps,
    getTagCellProps,
    getTagRemoveProps,
    items,
    activeIndex,
  } = useTagGroup({initialItems})
  const itemsToAdd = colors.filter(color => !items.includes(color))
  const tagGroupRef = React.useRef<HTMLDivElement>(null)
  const tagRef = React.useRef<HTMLSpanElement>(null)

  return (
    <div>
      <div
        {...getTagGroupProps({
          'aria-label': 'colors example',
          ref: tagGroupRef,
        })}
      >
        {items.map((color, index) => (
          <span
            key={color}
            style={{fontWeight: index === activeIndex ? 'bold' : 'normal'}}
            {...getTagProps({
              index,
              'aria-label': color,
              ref: index === 0 ? tagRef : undefined,
            })}
          >
            <span {...getTagCellProps({className: 'tag-cell'})}>
              {color}
              <li {...getTagRemoveProps({index, 'aria-label': 'remove'})}>
                &#10005;
              </li>
            </span>
          </span>
        ))}
      </div>
      <button onClick={() => removeItem(items.length - 1)}>
        Remove the last item
      </button>
      <button onClick={() => setActiveIndex(items.length - 1)}>
        Make the last item active
      </button>
      <div>Add more items:</div>
      <ul>
        {itemsToAdd.map(item => (
          <li key={item}>
            <button
              tabIndex={0}
              onClick={() => {
                addItem(item)
              }}
              onKeyDown={({key}) => {
                if (key === 'Enter') addItem(item)
              }}
            >
              {item}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Usage the public types must reject. Never rendered: `tsc` checks it, and
// fails with "Unused '@ts-expect-error' directive" if a line here compiles.
export function RejectedUsage() {
  const {addItem, removeItem, setActiveIndex, getTagProps, getTagRemoveProps} =
    useTagGroup({initialItems: colors})
  // @ts-expect-error getTagProps needs the tag's index.
  getTagProps({})
  // @ts-expect-error getTagRemoveProps needs the tag's index.
  getTagRemoveProps({})
  // @ts-expect-error addItem takes an item of the items' type.
  addItem(42)
  // @ts-expect-error removeItem takes the item's index, not the item.
  removeItem('Black')
  // @ts-expect-error setActiveIndex takes the item's index, not the item.
  setActiveIndex('Black')
  // @ts-expect-error useTagGroup has no reset action.
  return useTagGroup.stateChangeTypes.FunctionReset
}
