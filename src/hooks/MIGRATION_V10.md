# Migration from v9 to v10

Downshift v10 removes `useMultipleSelection`, which `useTagGroup` replaces, and
has breaking changes in `useTagGroup` and `useCombobox`. They may need changes
in your code, and are detailed below.

## Table of Contents

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [useMultipleSelection is removed](#usemultipleselection-is-removed)
  - [Steps](#steps)
  - [Props](#props)
  - [Returned values](#returned-values)
  - [stateChangeTypes](#statechangetypes)
  - [TypeScript types](#typescript-types)
  - [Behaviour differences](#behaviour-differences)
- [useTagGroup](#usetaggroup)
  - [Grid roles and getTagCellProps](#grid-roles-and-gettagcellprops)
  - [tabIndex of a disabled tag](#tabindex-of-a-disabled-tag)
- [useCombobox](#usecombobox)
  - [aria-selected marks the selected item](#aria-selected-marks-the-selected-item)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

## useMultipleSelection is removed

Use [`useTagGroup`](./useTagGroup/README.md) instead. It renders the selected
items as an accessible group of tags, each with an optional remove button, and
it works on its own or next to `useCombobox` and `useSelect`.

The tables below map each part of the `useMultipleSelection` API to its
`useTagGroup` equivalent.

### Steps

1. Replace `useMultipleSelection` with `useTagGroup`, and rename the props,
   returned values, state change types and TypeScript types as the tables below
   show.
2. Render the tags with the `useTagGroup` prop getters:
   - `getTagGroupProps` on the element that contains the tags, with an
     accessible name such as `aria-label`;
   - `getTagProps({index})` on each tag, instead of `getSelectedItemProps`;
   - `getTagCellProps()` on an element that wraps the content of each tag;
   - `getTagRemoveProps({index})` on a `button` inside it, instead of your own
     `onClick` that called `removeSelectedItem`.
3. Remove `getDropdownProps` from the input or toggle button. If you relied on
   its keys, handle them in the input as
   [Handling keys in an input next to the tag group](./useTagGroup/README.md#handling-keys-in-an-input-next-to-the-tag-group)
   shows.
4. With `useCombobox` or `useSelect`, keep `selectedItem: null` on that hook,
   and call `addItem` from its `onSelectedItemChange`.
5. If you kept `selectedItems` in your own state only to apply the removals from
   `onStateChange`, remove that state and let `useTagGroup` keep the items. If
   you also change the items from outside the hook, for example with a button
   that removes all of them, control them with
   [`items`](./useTagGroup/README.md#items) and `onItemsChange`.

### Props

| useMultipleSelection                                       | useTagGroup                                                                                                                              |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `selectedItems`                                            | `items`                                                                                                                                  |
| `initialSelectedItems`                                     | `initialItems`                                                                                                                           |
| `onSelectedItemsChange`                                    | `onItemsChange`, which receives `items`                                                                                                  |
| `activeIndex`, `initialActiveIndex`, `onActiveIndexChange` | Same names. The default `activeIndex` is `0`, not `-1`. See [Behaviour differences](#behaviour-differences).                             |
| `stateReducer`, `onStateChange`, `environment`             | Same names. The state has `items` instead of `selectedItems`.                                                                            |
| `defaultSelectedItems`, `defaultActiveIndex`               | None. They were the values `reset` returned to. Control `items` and `activeIndex` instead.                                               |
| `itemToKey`                                                | None. `removeItem` takes an index, so no item comparison is needed.                                                                      |
| `getA11yStatusMessage`                                     | None. The tag group is a live region that announces added tags, and each tag describes how to remove it with `removeElementDescription`. |
| `keyNavigationNext`, `keyNavigationPrevious`               | None. ArrowRight and ArrowLeft move between tags.                                                                                        |
|                                                            | New: [`isItemDisabled`](./useTagGroup/README.md#isitemdisabled), `removeElementDescription`, `id`, `tagGroupId`, `getTagId`              |

### Returned values

| useMultipleSelection                          | useTagGroup                                                                                                                                                                                                                 |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `selectedItems`                               | `items`                                                                                                                                                                                                                     |
| `activeIndex`                                 | `activeIndex`                                                                                                                                                                                                               |
| `getSelectedItemProps({selectedItem, index})` | `getTagProps({index})`. `index` is required.                                                                                                                                                                                |
| `getDropdownProps`                            | None. Pass your input or toggle button props without it. Handle its keys in the input, as [Handling keys in an input next to the tag group](./useTagGroup/README.md#handling-keys-in-an-input-next-to-the-tag-group) shows. |
|                                               | New: `getTagGroupProps` for the element that contains the tags, `getTagCellProps` and `getTagRemoveProps`. See [useTagGroup](#usetaggroup).                                                                                 |
| `addSelectedItem(item)`                       | `addItem(item, index?)`                                                                                                                                                                                                     |
| `removeSelectedItem(item)`                    | `removeItem(index)`, for example `removeItem(items.indexOf(item))`                                                                                                                                                          |
| `setSelectedItems(items)`                     | None. Control `items`.                                                                                                                                                                                                      |
| `setActiveIndex(index)`                       | `setActiveIndex(index)`. An index outside the items, or of a disabled tag, does nothing.                                                                                                                                    |
| `reset()`                                     | None. Control `items` and `activeIndex`.                                                                                                                                                                                    |

### stateChangeTypes

| useMultipleSelection                    | useTagGroup                                                                                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SelectedItemClick`                     | `TagClick`                                                                                                                                                                |
| `SelectedItemKeyDownNavigationPrevious` | `TagGroupKeyDownArrowLeft`                                                                                                                                                |
| `SelectedItemKeyDownNavigationNext`     | `TagGroupKeyDownArrowRight`                                                                                                                                               |
| `SelectedItemKeyDownBackspace`          | `TagGroupKeyDownBackspace`                                                                                                                                                |
| `SelectedItemKeyDownDelete`             | `TagGroupKeyDownDelete`                                                                                                                                                   |
|                                         | New: `TagRemoveClick`, for a click on a remove button                                                                                                                     |
| `FunctionAddSelectedItem`               | `FunctionAddItem`                                                                                                                                                         |
| `FunctionRemoveSelectedItem`            | `FunctionRemoveItem`                                                                                                                                                      |
| `FunctionSetSelectedItems`              | None. Control `items`.                                                                                                                                                    |
| `FunctionSetActiveIndex`                | `FunctionSetActiveIndex`                                                                                                                                                  |
| `FunctionReset`                         | None. Control `items` and `activeIndex`.                                                                                                                                  |
| `DropdownKeyDownBackspace`              | None. Handle Backspace in the input, as [Handling keys in an input next to the tag group](./useTagGroup/README.md#handling-keys-in-an-input-next-to-the-tag-group) shows. |
| `DropdownKeyDownNavigationPrevious`     | None. Handle ArrowLeft in the input, as [Handling keys in an input next to the tag group](./useTagGroup/README.md#handling-keys-in-an-input-next-to-the-tag-group) shows. |
| `DropdownClick`                         | None                                                                                                                                                                      |

The actions that [`stateReducer`](./useTagGroup/README.md#statereducer) receives
carry different fields. A `stateReducer` that reads them needs to change:

- `FunctionAddItem` has `item`, and an optional `index`, where
  `FunctionAddSelectedItem` had `selectedItem`.
- `FunctionRemoveItem` has `index`, where `FunctionRemoveSelectedItem` had
  `selectedItem`.
- `FunctionSetActiveIndex` has `index`, where it had `activeIndex`.

### TypeScript types

| useMultipleSelection                                                                                                                                                                | useTagGroup                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `UseMultipleSelectionProps`                                                                                                                                                         | `UseTagGroupProps`                                                                                      |
| `UseMultipleSelectionState`                                                                                                                                                         | `UseTagGroupState`                                                                                      |
| `UseMultipleSelectionReturnValue`                                                                                                                                                   | `UseTagGroupReturnValue`                                                                                |
| `UseMultipleSelectionStateChangeTypes`                                                                                                                                              | `UseTagGroupStateChangeTypes`                                                                           |
| `UseMultipleSelectionStateChange`, `UseMultipleSelectionActiveIndexChange`, `UseMultipleSelectionSelectedItemsChange`                                                               | `UseTagGroupStateChange`, `UseTagGroupActiveIndexChange`, `UseTagGroupItemsChange`                      |
| `UseMultipleSelectionStateChangeOptions`, `UseMultipleSelectionDispatchAction`                                                                                                      | `UseTagGroupReducerAction`, the action that `stateReducer` receives together with `changes` and `props` |
| `UseMultipleSelectionGetSelectedItemPropsOptions`, `UseMultipleSelectionGetSelectedItemReturnValue`                                                                                 | `GetTagPropsOptions`, `GetTagPropsReturnValue`                                                          |
| `UseMultipleSelectionGetDropdownPropsOptions`, `UseMultipleSelectionGetDropdownReturnValue`, `UseMultipleSelectionPropGetters`, `UseMultipleSelectionActions`, `A11yRemovalMessage` | None                                                                                                    |

### Behaviour differences

- **Active tag.** `activeIndex` starts at `0`. While the group has a tag that is
  not disabled, `activeIndex` points at one, so exactly one tag is in the tab
  order. It is `-1` only when there is none. In `useMultipleSelection`, `-1` was
  the default and meant that no tag was active.
- **Arrow keys.** Navigation wraps around at both ends. `useMultipleSelection`
  stopped at the first tag, and ArrowRight on the last tag moved focus to the
  dropdown.
- **Keys in the input.** Through `getDropdownProps`, `useMultipleSelection`
  handled the input as well: with the caret at the start, ArrowLeft focused the
  last tag and Backspace removed it, and a click on the input reset
  `activeIndex` to `-1`. `useTagGroup` handles keys only on its tags. Handle
  these keys in the input's `onKeyDown`, as
  [Handling keys in an input next to the tag group](./useTagGroup/README.md#handling-keys-in-an-input-next-to-the-tag-group)
  shows.
- **Focus.** `useMultipleSelection` focused the active tag whenever
  `activeIndex` changed, including after `setActiveIndex` or a change of the
  controlled prop. `useTagGroup` moves focus with `activeIndex` only while a tag
  has focus, or when the focused tag is removed. When the last tag is removed,
  focus moves to the tag group, not to the input. To send it to the input, focus
  it from `onItemsChange`, as the
  [`activeIndex`](./useTagGroup/README.md#activeindex) section shows.
- **Markup.** The tags need a container with `getTagGroupProps` and an
  accessible name, such as `aria-label`. See
  [Grid roles and getTagCellProps](#grid-roles-and-gettagcellprops) for the
  markup of each tag.

## useTagGroup

### Grid roles and getTagCellProps

The tag group is now a `grid`, and each tag is a `row`, as in the [pill list
example][pill-list-example] of the ARIA Authoring Practices. They were a
`listbox` and `option`s, but an option cannot contain interactive elements, so
screen readers could miss the remove button.

A grid row must contain a cell, so the hook returns a new prop getter,
`getTagCellProps`. Apply it to an element that wraps the content of each tag,
including its remove button.

Before:

```jsx
<div {...getTagGroupProps({'aria-label': 'colors'})}>
  {items.map((color, index) => (
    <span key={color} {...getTagProps({index})}>
      {color}
      <button {...getTagRemoveProps({index, 'aria-label': 'remove'})}>
        &#10005;
      </button>
    </span>
  ))}
</div>
```

After:

```jsx
<div {...getTagGroupProps({'aria-label': 'colors'})}>
  {items.map((color, index) => (
    <span key={color} {...getTagProps({index})}>
      <span {...getTagCellProps()}>
        {color}
        <button {...getTagRemoveProps({index, 'aria-label': 'remove'})}>
          &#10005;
        </button>
      </span>
    </span>
  ))}
</div>
```

Tests and styles that use the roles need the new ones: `getByRole('row')`
instead of `getByRole('option')`, and `getByRole('grid')` instead of
`getByRole('listbox')`.

### tabIndex of a disabled tag

`getTagProps` returns no `tabIndex` for a tag that
[`isItemDisabled`](./useTagGroup/README.md#isitemdisabled) marks as disabled, so
that the tag cannot take focus. The type of the returned `tabIndex` is now
`0 | -1 | undefined`, so TypeScript code that expects `0 | -1` needs to handle
`undefined`.

## useCombobox

### aria-selected marks the selected item

`getItemProps` now returns `aria-selected="true"` for the selected item, and
`false` for the others, as `useSelect` does. It was `true` for the highlighted
item, so screen readers could not tell users which option was selected. The
highlighted item is still conveyed by `aria-activedescendant` on the input.

The selected item is found with
[`itemToKey`](./useCombobox/README.md#itemtokey). Pass it if your items are
objects whose references change.

If you relied on `aria-selected` to find the highlighted item:

- In styles, such as `[aria-selected='true']`, use the returned
  `highlightedIndex` instead:

  ```jsx
  <li
    className={highlightedIndex === index ? 'highlighted' : ''}
    {...getItemProps({item, index})}
  >
    {item}
  </li>
  ```

- In tests, such as `getByRole('option', {selected: true})`, check that
  `aria-activedescendant` on the input is the `id` of the option.

If you pass your own `aria-selected` to `getItemProps`, for example for multiple
selection, it still takes precedence.

[pill-list-example]:
  https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/layout-grids/#ex2_label
