import * as React from 'react'

import {useTagGroup} from '../../src'
import {colors} from '../utils'

// Blue is shown as a disabled tag: it cannot be focused or removed.
const disabledColor = 'Blue'

export default function TagGroup() {
  const initialItems = colors.slice(0, 5)
  const {
    addItem,
    getTagProps,
    getTagCellProps,
    getTagRemoveProps,
    getTagGroupProps,
    items,
    activeIndex,
  } = useTagGroup({
    initialItems,
    isItemDisabled: item => item === disabledColor,
  })
  const itemsToAdd = colors.filter(color => !items.includes(color))

  return (
    <div>
      <div
        {...getTagGroupProps({'aria-label': 'colors example'})}
        className="tag-group"
      >
        {items.map((color, index) => (
          <span
            className={`${index === activeIndex ? 'selected-tag' : ''} tag`}
            key={color}
            {...getTagProps({index, 'aria-label': color})}
          >
            <span {...getTagCellProps()}>
              {color}
              <button
                className="tag-remove-button"
                type="button"
                {...getTagRemoveProps({index, 'aria-label': 'remove'})}
              >
                &#10005;
              </button>
            </span>
          </span>
        ))}
      </div>
      <div>Add more items:</div>
      <ul>
        {itemsToAdd.map(item => (
          <li key={item}>
            <button
              className="item-to-add"
              tabIndex={0}
              onClick={() => {
                addItem(item)
              }}
              onKeyDown={({key}) => {
                key === 'Enter' && addItem(item)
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
