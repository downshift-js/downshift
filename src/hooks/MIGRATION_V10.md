# Migration from v9 to v10

Downshift v10 has breaking changes in `useTagGroup` that need changes in your
code. They are detailed below.

## Table of Contents

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [useTagGroup](#usetaggroup)
  - [Grid roles and getTagCellProps](#grid-roles-and-gettagcellprops)
  - [tabIndex of a disabled tag](#tabindex-of-a-disabled-tag)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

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

[pill-list-example]:
  https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/layout-grids/#ex2_label
