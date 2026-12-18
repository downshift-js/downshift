# useTagGroup

## The problem

You want to build a tag group component in your app that's accessible and offers
a great user experience. There is no dedicated ARIA design pattern for this
component, but since it's widely used, we compiled the list of specifications
and implemented them through a React hook that's compliant with Downshift's
principles. The tag group is a `grid` with a `row` for each tag, as in the [pill
list example][pill-list-example] of the ARIA Authoring Practices. A `listbox` is
not used, because its options cannot contain interactive elements such as the
remove button.

## This solution

`useTagGroup` is a React hook that manages all the stateful logic needed to make
the tag group functional and accessible. It returns a set of props that are
meant to be called and their results destructured on the tag group's elements:
its container, tag item, tag cell and tag remove button. The props are similar
to the ones provided by vanilla `<Downshift>` to the children render prop.

These props are called getter props, and their return values are destructured as
a set of ARIA attributes and event listeners. Together with the action props and
state props, they create all the stateful logic needed for the tag group to
implement the list of requirements. Every functionality needed should be
provided out-of-the-box: tag removal, left/right arrow movement between tags,
screen reader support etc.

## Migration through breaking changes

The hook received breaking changes in v10. They are documented in the [v10
migration guide][migration-guide-v10].

## Table of Contents

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [Usage](#usage)
- [Basic Props](#basic-props)
  - [removeElementDescription](#removeelementdescription)
  - [onItemsChange](#onitemschange)
  - [stateReducer](#statereducer)
- [Advanced Props](#advanced-props)
  - [isItemDisabled](#isitemdisabled)
  - [initialItems](#initialitems)
  - [initialActiveIndex](#initialactiveindex)
  - [onActiveIndexChange](#onactiveindexchange)
  - [onStateChange](#onstatechange)
  - [activeIndex](#activeindex)
  - [items](#items)
  - [id](#id)
  - [tagGroupId](#taggroupid)
  - [getTagId](#gettagid)
  - [environment](#environment)
- [stateChangeTypes](#statechangetypes)
- [Control Props](#control-props)
- [Returned props](#returned-props)
  - [prop getters](#prop-getters)
    - [`getTagGroupProps`](#gettaggroupprops)
    - [`getTagProps`](#gettagprops)
    - [`getTagCellProps`](#gettagcellprops)
    - [`getTagRemoveProps`](#gettagremoveprops)
  - [actions](#actions)
  - [state](#state)
- [Event Handlers](#event-handlers)
  - [Default handlers](#default-handlers)
    - [Tag Group](#tag-group)
    - [Tag](#tag)
    - [Tag Remove](#tag-remove)
  - [Customizing Handlers](#customizing-handlers)
    - [Handling keys in an input next to the tag group](#handling-keys-in-an-input-next-to-the-tag-group)
- [Examples](#examples)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

## Usage

> [Try it out in the browser][sandbox-example]

```jsx
import * as React from 'react'
import {createRoot} from 'react-dom/client'
import {useTagGroup} from 'downshift'

const colors = [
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

function TagGroup() {
  const initialItems = colors.slice(0, 5)
  const {
    addItem,
    getTagProps,
    getTagCellProps,
    getTagRemoveProps,
    getTagGroupProps,
    items,
    activeIndex,
  } = useTagGroup({initialItems})

  const itemsToAdd = colors.filter(color => !items.includes(color))

  return (
    <div>
      <div
        {...getTagGroupProps({'aria-label': 'colors example'})}
        style={{
          display: 'inline-flex',
          gap: '8px',
          alignItems: 'center',
          flexWrap: 'wrap',
          padding: '6px',
        }}
      >
        {items.map((color, index) => (
          <span
            key={color}
            {...getTagProps({index, 'aria-label': color})}
            style={{
              border: '1px solid darkgreen',
              backgroundColor: 'green',
              padding: '0 6px',
              margin: '0 2px',
              borderRadius: '10px',
              cursor: 'default',
              fontStyle: index === activeIndex ? 'italic' : 'normal',
            }}
          >
            <span {...getTagCellProps()}>
              {color}
              <button
                type="button"
                {...getTagRemoveProps({index, 'aria-label': 'remove'})}
                style={{
                  padding: '4px',
                  cursor: 'pointer',
                  border: 'none',
                  backgroundColor: 'transparent',
                }}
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
              tabIndex={0}
              onClick={() => addItem(item)}
              onKeyDown={({key}) => {
                key === 'Enter' && addItem(item)
              }}
              style={{
                cursor: 'pointer',
                background: 'none',
                border: 'none',
                padding: 0,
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

createRoot(document.getElementById('root')).render(<TagGroup />)
```

## Basic Props

This is the list of props that you should probably know about. There are some
[advanced props](#advanced-props) below as well.

### removeElementDescription

> `string` | defaults to: `"Press Delete or Backspace to remove tag."`

An accessible description that gets added to the DOM in an invisible element and
gets picked up by screen readers when encountering tags. It should instruct
users how to remove tags with the keyboard. Useful for localized messages.

### onItemsChange

> `function(changes: object)` | optional, no useful default

Called each time the items in state changed. Items are added with `addItem`, and
removed with `removeItem`, the keyboard or the remove buttons.

- `changes`: These are the properties that actually have changed since the last
  state change. This object is guaranteed to contain the `items` property with
  the new value. This also has a `type` property which you can learn more about
  in the [`stateChangeTypes`](#statechangetypes) section. This property will be
  part of the actions that can trigger an `items` change, for example
  `useTagGroup.stateChangeTypes.FunctionAddItem`.

### stateReducer

> `function(state: object, actionAndChanges: object)` | optional

**🚨 This is a really handy power feature 🚨**

This function will be called each time `useTagGroup` sets its internal state (or
calls your `onStateChange` handler for control props). It allows you to modify
the state change that will take place which can give you fine grain control over
how the component interacts with user updates. It gives you the current state
and the state that will be set, and you return the state that you want to set.

- `state`: The full current state of useTagGroup.
- `actionAndChanges`: Object that contains the action `type`, props needed to
  return a new state based on that type and the changes suggested by the
  useTagGroup default reducer. About the `type` property you can learn more
  about in the [`stateChangeTypes`](#statechangetypes) section.

```javascript
import {useTagGroup} from 'downshift'
import {items} from './utils'

const {getTagGroupProps, getTagProps, getTagRemoveProps, ...rest} = useTagGroup(
  {
    initialItems: items.slice(0, 4),
    stateReducer,
  },
)

function stateReducer(state, actionAndChanges) {
  const {type, changes} = actionAndChanges
  // resets active item to the first when removing an item
  switch (type) {
    case useTagGroup.stateChangeTypes.TagGroupKeyDownBackspace:
    case useTagGroup.stateChangeTypes.TagGroupKeyDownDelete:
    case useTagGroup.stateChangeTypes.TagRemoveClick:
    case useTagGroup.stateChangeTypes.FunctionRemoveItem:
      return {
        ...changes, // default tagGroup new state changes on item removal.
        activeIndex: changes.items.length === 0 ? -1 : 0,
      }
    default:
      return changes // otherwise business as usual.
  }
}
```

> NOTE: This is only called when state actually changes. You should not attempt
> to use this to handle events. If you wish to handle events, put your event
> handlers directly on the elements (make sure to use the prop getters though!
> For example `<button onBlur={handleBlur} />` should be
> `<button {...getTagRemoveProps({index, onBlur: handleBlur})} />`). Also, your
> reducer function should be "pure." This means it should do nothing other than
> return the state changes you want to have happen.

## Advanced Props

### isItemDisabled

> `function(item: any, index: number)` | defaults to: `(_item, _index) => false`

If an item needs to be marked as disabled, this function needs to return `true`
for that item. As with disabled items in `useSelect` and `useCombobox`, a
disabled tag cannot be interacted with:

- it never becomes the active tag, and it gets no `tabIndex`, so it does not
  receive focus, not even when clicked. Clicking it does nothing, and the arrow
  keys skip it.
- it cannot be removed. Its remove button gets no click handler.
- both the tag and its remove button get `aria-disabled="true"`.

When the active tag would be a disabled one, for example at mount, after a
removal or because of a controlled [`activeIndex`](#activeindex), the next tag
that is not disabled becomes active, or the previous one if there is none after
it. If all tags are disabled, no tag is in the tab order and the keyboard cannot
reach the tag group.

Removing a tag by changing a controlled [`items`](#items) prop is up to you, so
check `isItemDisabled` there as well.

### initialItems

> `any[]` | defaults to `[]`

Pass the items that the tag group has when useTagGroup is initialized.

### initialActiveIndex

> `number` | defaults to `0` if there are initial items or `-1` otherwise.

Pass a number that sets the index of the active tag when useTagGroup is
initialized. A value outside the items is clamped, as described in
[activeIndex](#activeindex).

### onActiveIndexChange

> `function(changes: object)` | optional, no useful default

Called each time the active index was changed. Active item can be changed by
clicking the tag, by using left and right arrows while a tag is focused, by
removing a tag with the keyboard or its remove button, or with `setActiveIndex`,
`addItem` and `removeItem`.

- `changes`: These are the properties that actually have changed since the last
  state change. This object is guaranteed to contain the `activeIndex` property
  with the new value. This also has a `type` property which you can learn more
  about in the [`stateChangeTypes`](#statechangetypes) section. This property
  will be part of the actions that can trigger an `activeIndex` change, for
  example `useTagGroup.stateChangeTypes.TagGroupKeyDownArrowRight`.

### onStateChange

> `function(changes: object)` | optional, no useful default

This function is called anytime the internal state changes. This can be useful
if you're using useTagGroup as a "controlled" hook, where you manage some or all
of the state (e.g., items and activeIndex) and then pass it as props, rather
than letting useTagGroup control all its state itself.

- `changes`: These are the properties that actually have changed since the last
  state change. This also has a `type` property which you can learn more about
  in the [`stateChangeTypes`](#statechangetypes) section.

> Tip: This function will be called any time _any_ state is changed. The best
> way to determine whether any particular state was changed, you can use
> `changes.hasOwnProperty('propName')` or use the `on[statePropKey]Change` props
> described above.

> NOTE: This is only called when state actually changes. You should not attempt
> to use this to handle events. If you wish to handle events, put your event
> handlers directly on the elements (make sure to use the prop getters though!
> For example: `<span onBlur={handleBlur} />` should be
> `<span {...getTagProps({index, onBlur: handleBlur})} />`).

### activeIndex

> `number` | **control prop** (read more about this in
> [the Control Props section](#control-props))

The index of the item that should be active so that it receives focus.

The active tag is the only tag in the tab order, so useTagGroup keeps
`activeIndex` within the items. A negative value points at the first tag, and a
value past the end points at the last one. This also applies when `items`
changes and the old index no longer fits, for example after a parent removes
tags. It also moves off a [disabled](#isitemdisabled) tag. The returned
`activeIndex` is the resulting value, and it is `-1` only when there are no
items, or all of them are disabled. Clamping does not call
`onActiveIndexChange`. The arrow keys, Delete, Backspace, `addItem` and
`removeItem` also start from this value, and the keys do nothing when there are
no items, or all of them are disabled.

Focus follows `activeIndex` only while a tag has focus. When focus is somewhere
else, for example in a combobox input, `setActiveIndex` or a parent changing
`activeIndex` or `items` changes which tag is in the tab order but does not move
focus. When the focused tag is removed, by Delete, Backspace, its remove button,
`removeItem` or a parent changing `items`, focus moves to the new active tag. If
no tags are left, focus moves to the tag group container. To send it somewhere
else, such as a combobox input, focus that element from `onItemsChange`:

```js
useTagGroup({
  onItemsChange({items}) {
    if (items.length === 0) {
      inputRef.current.focus()
    }
  },
})
```

### items

> `any[]` | **control prop** (read more about this in
> [the Control Props section](#control-props))

The items that are part of the tag group.

To change the items from outside the hook, for example with a button that
removes all of them, control them and update your state from
[`onItemsChange`](#onitemschange):

```javascript
const [items, setItems] = React.useState(initialItems)
const {getTagGroupProps, getTagProps} = useTagGroup({
  items,
  onItemsChange: ({items: newItems}) => {
    setItems(newItems)
  },
})
const ui = (
  <>
    {/* tag group, ... */}
    <button type="button" onClick={() => setItems([])}>
      Remove all
    </button>
  </>
)
```

### id

> `string` | defaults to a generated ID

Used to generate the first part of the useTagGroup id on the elements. You can
override this `id` with one of your own, provided as a prop, or you can override
the `id` for each element altogether using the props below.

### tagGroupId

> `string` | defaults to a generated ID

Used for `aria` attributes and the `id` prop of the element you use
[`getTagGroupProps`](#gettaggroupprops) with.

### getTagId

> `function(index)` | defaults to a function that generates an ID based on the
> index

Used for `aria` attributes and the `id` prop of the tag you use
[`getTagProps`](#gettagprops) with. The remove button you use
[`getTagRemoveProps`](#gettagremoveprops) with gets the same `id` with a
`-remove` suffix.

### environment

> `window` | defaults to `window`

This prop is only useful if you're rendering downshift within a different
`window` context from where your JavaScript is running; for example, an iframe
or a shadow-root. If the given context is lacking `document` and/or
`add|removeEventListener` on its prototype (as is the case for a shadow-root)
then you will need to pass in a custom object that is able to provide
[access to these properties](https://gist.github.com/Rendez/1dd55882e9b850dd3990feefc9d6e177)
for downshift.

## stateChangeTypes

There are a few props that expose changes to state
([`onStateChange`](#onstatechange) and [`stateReducer`](#statereducer)). For you
to make the most of these APIs, it's important for you to understand why state
is being changed. To accomplish this, there's a `type` property on the `changes`
object you get. This `type` corresponds to a `stateChangeTypes` property.

The list of all possible values this `type` property can take is defined in
[this file][state-change-file] and is as follows:

- `useTagGroup.stateChangeTypes.TagClick`
- `useTagGroup.stateChangeTypes.TagGroupKeyDownArrowLeft`
- `useTagGroup.stateChangeTypes.TagGroupKeyDownArrowRight`
- `useTagGroup.stateChangeTypes.TagGroupKeyDownBackspace`
- `useTagGroup.stateChangeTypes.TagGroupKeyDownDelete`
- `useTagGroup.stateChangeTypes.TagRemoveClick`
- `useTagGroup.stateChangeTypes.FunctionAddItem`
- `useTagGroup.stateChangeTypes.FunctionRemoveItem`
- `useTagGroup.stateChangeTypes.FunctionSetActiveIndex`

See [`stateReducer`](#statereducer) for a concrete example on how to use the
`type` property.

## Control Props

Downshift manages its own state internally and calls your `onItemsChange`,
`onActiveIndexChange` and `onStateChange` handlers with any relevant changes.
The state that downshift manages includes: `items` and `activeIndex`. Returned
action function (read more below) can be used to manipulate this state and can
likely support many of your use cases.

However, if more control is needed, you can pass any of these pieces of state as
a prop (as indicated above) and that state becomes controlled. As soon as
`this.props[statePropKey] !== undefined`, internally, `downshift` will determine
its state based on your prop's value rather than its own internal state. You
will be required to keep the state up to date (this is where `onStateChange`
comes in really handy), but you can also control the state from anywhere, be
that state from other components, `redux`, `react-router`, or anywhere else.

> Note: This is very similar to how normal controlled components work elsewhere
> in react (like `<input />`). If you want to learn more about this concept, you
> can learn about that from the [Advanced React Component Patterns
> course][advanced-react-component-patterns-course]

## Returned props

You use the hook like so:

```javascript
import {useTagGroup} from 'downshift'
import {items} from './utils'

const {getTagGroupProps, addItem, ...rest} = useTagGroup({
  initialItems: items.slice(0, 2),
  ...otherProps,
})

return (
  <div>
    <div {...getTagGroupProps()}>{/* render the items */}</div>
    <div>
      {/* render items to be added */}
      <button
        onClick={() => {
          addItem(itemToBeAdded)
        }}
      >
        {`Add ${itemToBeAdded.title}`}
      </button>
    </div>
  </div>
)
```

> NOTE: In this example we used both a getter prop `getTagGroupProps` and an
> action prop `addItem`. The properties of `useTagGroup` can be split into three
> categories as indicated below:

### prop getters

> See [the blog post about prop getters][blog-post-prop-getters]

> NOTE: These prop-getters provide `aria-` attributes which are very important
> to your component being accessible. It's recommended that you utilize these
> functions and apply the props they give you to your components.

These functions are used to apply props to the elements that you render. This
gives you maximum flexibility to render what, when, and wherever you like. You
call these on the element in question, for example on the remove button:
`<button {...getTagRemoveProps({index})}`. It's advisable to pass all your props
to that function rather than applying them on the element yourself to avoid your
props being overridden (or overriding the props returned). For example:
`getTagRemoveProps({index, onKeyDown(event) {console.log(event)}})`.

<!-- This table was generated via http://www.tablesgenerator.com/markdown_tables -->

| property            | type           | description                                                                          |
| ------------------- | -------------- | ------------------------------------------------------------------------------------ |
| `getTagGroupProps`  | `function({})` | returns the props you should apply to the tag group container element you render.    |
| `getTagProps`       | `function({})` | returns the props you should apply to any tag elements you render.                   |
| `getTagCellProps`   | `function({})` | returns the props you should apply to the element that wraps the content of a tag.   |
| `getTagRemoveProps` | `function({})` | returns the props you should apply to the tag remove button element that you render. |

#### `getTagGroupProps`

This method should be applied to the tag group container you render. It applies
a `grid` role along with some other ARIA properties and event handlers. It also
applies `tabIndex: -1`, so that the container can take focus when its last tag
is removed. It is also a polite live region for additions (`aria-live`,
`aria-relevant` and `aria-atomic`), so that screen readers announce the tags
that are added.

Give the tag group an accessible name, so that screen readers announce what the
tags are: pass `aria-label`, as in `getTagGroupProps({'aria-label': 'colors'})`,
or `aria-labelledby` with the id of a visible label.

Optional properties:

- `ref`: if you need to access the tag group element via a ref object, you'd
  call the function like this: `getTagGroupProps({ref: yourTagGroupRef})`. As a
  result, the tag group element will receive a composed `ref` property, which
  guarantees that both your code and `useTagGroup` use the same correct
  reference to the element.

- `refKey`: if you're rendering a composite component, that component will need
  to accept a prop which it forwards to the root DOM element. Commonly, folks
  call this `innerRef`. So you'd call: `getTagGroupProps({refKey: 'innerRef'})`
  and your composite component would forward like:
  `<div ref={props.innerRef} />`. However, if you are just rendering a primitive
  component like `<div>`, there is no need to specify this property. It defaults
  to `ref`.

#### `getTagProps`

This method should be applied to the tag element that makes up the list of tags
in the tag group. Typically, this will be a `<span>` or a `<div>`. This applies
a `row` role along with some other ARIA attributes and event handlers. A row
must contain a cell, so wrap the content of the tag in an element that gets the
props of [`getTagCellProps`](#gettagcellprops).

Only the active tag is in the tab order, with `tabIndex: 0`. The other tags get
`tabIndex: -1`, and a [disabled](#isitemdisabled) tag gets no `tabIndex`. Each
tag is labelled by its own content, or its `aria-label`, and described by
[`removeElementDescription`](#removeelementdescription).

Required properties:

- `index`: The position of the tag in `items`. This is how `useTagGroup` keeps
  track of your tag when changing the active element through `activeIndex`.
  `getTagProps` throws an error if `index` is missing or is not a non-negative
  integer.

Optional properties:

- `ref`: if you need to access the tag element via a ref object, you'd call the
  function like this: `getTagProps({index, ref: yourTagRef})`. As a result, the
  tag element will receive a composed `ref` property, which guarantees that both
  your code and `useTagGroup` use the same correct reference to the element.

- `refKey`: if you're rendering a composite component, that component will need
  to accept a prop which it forwards to the root DOM element. Commonly, folks
  call this `innerRef`. So you'd call:
  `getTagProps({index, refKey: 'innerRef'})` and your composite component would
  forward like: `<span ref={props.innerRef} />`. However, if you are just
  rendering a primitive component like `<div>`, there is no need to specify this
  property. It defaults to `ref`.

```jsx
const {getTagProps, getTagCellProps, getTagGroupProps, items} = useTagGroup()
const ui = (
  <div {...getTagGroupProps()}>
    {items.length === 0
      ? null
      : items.map((item, index) => (
          <span key={item.id} {...getTagProps({index})}>
            <span {...getTagCellProps()}>{item.name}</span>
          </span>
        ))}
  </div>
)
```

**This is an impure function**, so it should only be called when you will
actually be applying the props to an item.

<details>

<summary>What do you mean by impure function?</summary>

Basically just don't do this:

```jsx
items.map((item, index) => {
  const props = getTagProps({index}) // we're calling it here
  if (!shouldRenderItem(item)) {
    return null // but we're not using props, and downshift thinks we are...
  }
  return <div {...props} />
})
```

Instead, you could do this:

```jsx
items.map((item, index) =>
  shouldRenderItem(item) ? <div {...getTagProps({index})} /> : null,
)
```

</details>

#### `getTagCellProps`

This method should be applied to the element that wraps the content of each tag,
including its remove button. It applies the `gridcell` role, and passes any
other props through. Render exactly one cell in each tag.

```jsx
<span key={item.id} {...getTagProps({index})}>
  <span {...getTagCellProps()}>
    {item.name}
    <button {...getTagRemoveProps({index, 'aria-label': 'Remove'})}>X</button>
  </span>
</span>
```

#### `getTagRemoveProps`

The props returned from calling this function should be applied to the remove
button element for each tag, if there is need for such an element.

The button is labelled by its own `aria-label` followed by the tag's label, for
example "Remove Black". It gets `tabIndex: -1`, so it stays out of the tab
order: keyboard users remove the focused tag with `Delete` or `Backspace`. Its
click handler calls `event.stopPropagation()`, so a click on it does not reach
click handlers on the tag or its ancestors.

**This is an impure function**, same as `getTagProps`.

```jsx
// rendering the tag
<span key={item.id} {...getTagProps({index})}>
  <span {...getTagCellProps()}>
    {item.name}
    <button {...getTagRemoveProps({index, 'aria-label': 'Remove'})}>X</button>
  </span>
</span>
```

Required properties:

- `index`: The position of the tag in `items`. This is how `useTagGroup` keeps
  track of your tag when labelling the remove button and removing the tag.
  `getTagRemoveProps` throws an error if `index` is missing or is not a
  non-negative integer.

Optional properties:

- `ref`: if you need to access the remove button element via a ref object, you'd
  call the function like this: `getTagRemoveProps({index, ref: yourButtonRef})`.
  `useTagGroup` does not use a ref to the remove button, so your `ref` is passed
  to the button unchanged.

### actions

These are functions you can call to change the state of the downshift
`useTagGroup` hook.

<!-- This table was generated via http://www.tablesgenerator.com/markdown_tables -->

| property         | type                                  | description                                                                                                                                                                                                                                                                                                                                                              |
| ---------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `addItem`        | `function(item: any, index?: number)` | it adds the given item to the collection, at `index` if provided, otherwise at the end. An `index` that is not an integer from `0` to `items.length` also adds the item at the end. The active tag stays the same: if the item is added at or before it, `activeIndex` is shifted by one. If there is no active tag, the added tag becomes active, unless it is disabled |
| `removeItem`     | `function(index: number)`             | it removes the item at `index`, even if it is disabled. An index outside the items does nothing, so `removeItem(items.length - 1)` is safe when there are no items. The active tag stays the same: if an item before it is removed, `activeIndex` is shifted by one. If the active tag is removed, the tag in its place becomes active                                   |
| `setActiveIndex` | `function(index: number)`             | it makes the tag at `index` active, which puts it in the tab order. An index outside the items, or of a [disabled](#isitemdisabled) tag, does nothing. It moves focus only while a tag has focus, as described in [`activeIndex`](#activeindex)                                                                                                                          |

### state

These are values that represent the current state of the downshift component.

<!-- This table was generated via http://www.tablesgenerator.com/markdown_tables -->

| property      | type     | description                |
| ------------- | -------- | -------------------------- |
| `activeIndex` | `number` | the currently active item  |
| `items`       | `any[]`  | the items in the tag group |

## Event Handlers

Downshift has a few events for which it provides implicit handlers. Several of
these handlers call `event.preventDefault()`. Their additional functionality is
described below.

### Default handlers

#### Tag Group

- `ArrowLeft`: if a tag is focused and there are multiple tags in the tag group,
  it will move focus to the tag that's placed to the left, skipping
  [disabled](#isitemdisabled) tags. If the tag has no neighbours to the left, it
  will move focus to the last tag.
- `ArrowRight`: if a tag is focused and there are multiple tags in the tag
  group, it will move focus to the tag that's placed to the right, skipping
  disabled tags. If the tag has no neighbours to the right, it will move focus
  to the first tag.
- `Delete, Backspace`: if a tag is focused, it removes the tag from the tag
  group and moves the focus to the next tag that is not disabled, or to the
  previous one if there is none after it. If no tag that can be focused is left,
  focus moves to the tag group container.

The tag group handles these keys only when they are pressed on a tag, and calls
`event.preventDefault()` for them. Keys pressed in other elements inside the tag
group, such as an input, and keys pressed together with `Alt`, `Ctrl`, `Meta`
(`Cmd`) or `Shift` are left alone, so that shortcuts such as `Alt+ArrowLeft` or
`Cmd+Backspace` keep working. React Native has no keyboard events, so there tags
are activated and removed only by press.

To reach or remove the tags from an input next to the tag group, see
[Handling keys in an input next to the tag group](#handling-keys-in-an-input-next-to-the-tag-group).

#### Tag

- `Click` (`Press` on React Native): moves the focus to this tag. Useful to
  execute optional actions as well, such as opening a non-modal with additional
  information. Clicking a disabled tag does nothing.

#### Tag Remove

- `Click` (`Press` on React Native): removes the tag from the tag group and
  moves the focus to the next tag that is not disabled, or to the previous one
  if there is none after it. If no tag that can be focused is left, focus moves
  to the tag group container. The remove button of a disabled tag does nothing.

### Customizing Handlers

You can provide your own event handlers to `useTagGroup` which will be called
before the default handlers:

```javascript
const items = [...] // items here.
const {getTagGroupProps} = useTagGroup({initialItems: items})
const ui = (
  <div
    {...getTagGroupProps({
      onKeyDown: event => {
        // your custom keyDown handler here.
      },
    })}
  />
)
```

If you would like to prevent the default handler behavior in some cases, you can
set the event's `preventDownshiftDefault` property to `true`:

```javascript
const items = [...] // items here.
const {getTagGroupProps} = useTagGroup({initialItems: items})
const ui = (
  <div
    {...getTagGroupProps({
      onKeyDown: event => {
        // your custom keyDown handler here.
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          // Prevent Downshift's default arrow key behavior.
          event.nativeEvent.preventDownshiftDefault = true

          // your handler code
        }
      },
    })}
  />
)
```

In TypeScript, type the event with `DownshiftEvent`, which downshift exports.
Without it, TypeScript reports that `preventDownshiftDefault` does not exist on
the event:

```tsx
import type {DownshiftEvent} from 'downshift'

getTagGroupProps({
  onKeyDown: (event: DownshiftEvent<React.KeyboardEvent<HTMLDivElement>>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.nativeEvent.preventDownshiftDefault = true
    }
  },
})
```

If you would like to completely override Downshift's behavior for a handler, in
favor of your own, you can bypass prop getters:

```javascript
const items = [...] // items here.
const {getTagGroupProps} = useTagGroup({initialItems: items})
const ui = (
  <div
    {...getTagGroupProps()}
    onKeyDown={event => {
      // your custom keyDown handler here.
    }}
  />
)
```

#### Handling keys in an input next to the tag group

useTagGroup handles keys only on its tags. To reach or remove the tags from an
input next to the tag group, such as the input of
[`useCombobox`](../useCombobox/README.md), handle the keys in the input's own
`onKeyDown`. Act only when the caret is at the start of the input and no
modifier key is held, so that the keys still edit the text:

```javascript
function isCaretAtStart(event) {
  const {selectionStart, selectionEnd} = event.currentTarget

  return (
    selectionStart === 0 &&
    selectionEnd === 0 &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey
  )
}
```

To remove the last tag with `Backspace`, call `removeItem`. It does nothing when
there are no items, so the handler needs no check. It removes a disabled item
too, so skip the call if the last item is disabled and should stay:

```javascript
const {items, removeItem} = useTagGroup({initialItems})
const {getInputProps} = useCombobox({items: itemsToAdd})
const ui = (
  /* tag group, label, menu, ... */
  <input
    {...getInputProps({
      onKeyDown: event => {
        if (event.key === 'Backspace' && isCaretAtStart(event)) {
          removeItem(items.length - 1)
        }
      },
    })}
  />
)
```

To move to the last tag with `ArrowLeft`, keep a ref to each tag, make the last
tag active with `setActiveIndex`, and focus it. `setActiveIndex` does not move
focus while focus is in the input, so the handler focuses the tag itself. From
there, the arrow keys move between the tags. If the last tag can be
[disabled](#isitemdisabled), use the last index that is not disabled instead,
because `setActiveIndex` ignores a disabled tag:

```javascript
const tagRefs = React.useRef([])
const {items, getTagProps, setActiveIndex} = useTagGroup({initialItems})
const {getInputProps} = useCombobox({items: itemsToAdd})
const ui = (
  <>
    {/* tag group, with each tag rendered as: */}
    <span
      key={item}
      {...getTagProps({
        index,
        ref: node => {
          tagRefs.current[index] = node
        },
      })}
    >
      {/* tag content */}
    </span>
    {/* label, menu, ... */}
    <input
      {...getInputProps({
        onKeyDown: event => {
          if (
            event.key === 'ArrowLeft' &&
            isCaretAtStart(event) &&
            items.length > 0
          ) {
            const lastIndex = items.length - 1

            setActiveIndex(lastIndex)
            tagRefs.current[lastIndex].focus()
          }
        },
      })}
    />
  </>
)
```

To send focus back to the input when its last tag is removed, see
[`activeIndex`](#activeindex).

## Examples

Usage examples are kept on the [downshift docsite][docsite] and also on [the
sandbox repo][sandbox-repo]. Each example has a link to its own Codesandbox
version, so check the docs.

It can be a great contributing opportunity to provide relevant use cases as
docsite examples. If you have such an example, please create an issue with the
suggestion and the Codesandbox for it, and we will take it from there.

[sandbox-example]:
  https://codesandbox.io/p/sandbox/github/kentcdodds/downshift-examples?file=%2Fsrc%2Fhooks%2FuseTagGroup%2Fbasic-usage.js&moduleview=1
[state-change-file]:
  https://github.com/downshift-js/downshift/blob/master/src/hooks/useTagGroup/stateChangeTypes.ts
[blog-post-prop-getters]:
  https://blog.kentcdodds.com/how-to-give-rendering-control-to-users-with-prop-getters-549eaef76acf
[docsite]: https://downshift-js.com/
[sandbox-repo]:
  https://codesandbox.io/p/sandbox/github/kentcdodds/downshift-examples?file=%2Fsrc%2Findex.js&moduleview=1
[advanced-react-component-patterns-course]:
  https://github.com/downshift-js/downshift#advanced-react-component-patterns-course
[pill-list-example]:
  https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/layout-grids/#ex2_label
[migration-guide-v10]:
  https://github.com/downshift-js/downshift/tree/master/src/hooks/MIGRATION_V10.md#usetaggroup
