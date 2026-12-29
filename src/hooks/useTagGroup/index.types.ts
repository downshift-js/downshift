import {AnyRef, Environment} from '../../downshift.types'

export interface UseTagGroupState<Item> {
  activeIndex: number
  items: Item[]
}

export interface UseTagGroupStateChange<Item> extends Partial<
  UseTagGroupState<Item>
> {
  type: UseTagGroupStateChangeTypes
}

export interface UseTagGroupActiveIndexChange<
  Item,
> extends UseTagGroupStateChange<Item> {
  activeIndex: number
}

export interface UseTagGroupItemsChange<
  Item,
> extends UseTagGroupStateChange<Item> {
  items: Item[]
}

export interface UseTagGroupProps<Item> {
  /**
   * Control prop: the items that are part of the tag group.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#items
   */
  items?: Item[]
  /**
   * The items that the tag group has when the hook is initialized.
   * @default `[]`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#initialitems
   */
  initialItems?: Item[]
  /**
   * Control prop: the index of the active tag, the only tag in the tab
   * order. It is kept within the items: a negative value points at the first
   * tag, a value past the end at the last one, and a disabled tag is skipped.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#activeindex
   */
  activeIndex?: number
  /**
   * The index of the active tag when the hook is initialized. A value outside
   * the items is clamped, as with `activeIndex`.
   * @default `0` if there are initial items, `-1` otherwise
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#initialactiveindex
   */
  initialActiveIndex?: number
  /**
   * Returns `true` for an item whose tag should be disabled. A disabled tag
   * never becomes active, is skipped by the arrow keys, cannot be removed and
   * is marked as disabled for screen readers, together with its remove
   * button.
   * @default `(_item, _index) => false`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#isitemdisabled
   */
  isItemDisabled?: (item: Item, index: number) => boolean
  /**
   * An accessible description, rendered in an invisible element, that screen
   * readers announce for the tags. It should tell users how to remove a tag
   * with the keyboard. Useful for localized messages.
   * @default `'Press Delete or Backspace to remove tag.'`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#removeelementdescription
   */
  removeElementDescription?: string
  /**
   * Used to generate the first part of the ids of the rendered elements.
   * Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#id
   */
  id?: string
  /**
   * Used for `aria` attributes and the `id` of the element `getTagGroupProps`
   * is used with. Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#taggroupid
   */
  tagGroupId?: string
  /**
   * Used for `aria` attributes and the `id` of the tag `getTagProps` is used
   * with. The remove button of `getTagRemoveProps` gets the same `id` with a
   * `-remove` suffix. By default generates an id based on the tag index.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#gettagid
   */
  getTagId?: (index: number) => string
  /**
   * Called each time the hook sets its internal state (or calls
   * `onStateChange` for control props). Receives the current state and the
   * action with the suggested changes, and returns the state changes to
   * apply. It should be pure.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#statereducer
   */
  stateReducer?(
    state: UseTagGroupState<Item>,
    actionAndChanges: UseTagGroupReducerAction<Item> & {
      props: UseTagGroupMergedProps<Item>
      changes: Partial<UseTagGroupState<Item>>
    },
  ): Partial<UseTagGroupState<Item>>
  /**
   * Called each time the items change, e.g. by `addItem`, `removeItem`,
   * Delete or Backspace on a tag, or a remove button click.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#onitemschange
   */
  onItemsChange?: (changes: UseTagGroupItemsChange<Item>) => void
  /**
   * Called each time the active tag changes, e.g. by a tag click, the left
   * and right arrow keys, removing a tag, `setActiveIndex`, `addItem` or
   * `removeItem`. It is not called when the hook only clamps `activeIndex`.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#onactiveindexchange
   */
  onActiveIndexChange?: (changes: UseTagGroupActiveIndexChange<Item>) => void
  /**
   * Called any time the internal state changes. Useful when some or all of
   * the state is controlled.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#onstatechange
   */
  onStateChange?: (changes: UseTagGroupStateChange<Item>) => void
  /**
   * The `window` context to use when rendering inside a different one, e.g.
   * an iframe or a shadow root. Defaults to `window`.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup#environment
   */
  environment?: Environment
}

export type UseTagGroupMergedProps<Item> = Omit<
  UseTagGroupProps<Item>,
  'stateReducer' | 'removeElementDescription' | 'isItemDisabled'
> &
  Required<
    Pick<
      UseTagGroupProps<Item>,
      'stateReducer' | 'removeElementDescription' | 'isItemDisabled'
    >
  >

export interface UseTagGroupInterface {
  <Item>(props?: UseTagGroupProps<Item>): UseTagGroupReturnValue<Item>
  stateChangeTypes: {
    TagClick: UseTagGroupStateChangeTypes.TagClick
    TagGroupKeyDownArrowLeft: UseTagGroupStateChangeTypes.TagGroupKeyDownArrowLeft
    TagGroupKeyDownArrowRight: UseTagGroupStateChangeTypes.TagGroupKeyDownArrowRight
    TagGroupKeyDownBackspace: UseTagGroupStateChangeTypes.TagGroupKeyDownBackspace
    TagGroupKeyDownDelete: UseTagGroupStateChangeTypes.TagGroupKeyDownDelete
    TagRemoveClick: UseTagGroupStateChangeTypes.TagRemoveClick
    FunctionAddItem: UseTagGroupStateChangeTypes.FunctionAddItem
    FunctionRemoveItem: UseTagGroupStateChangeTypes.FunctionRemoveItem
    FunctionSetActiveIndex: UseTagGroupStateChangeTypes.FunctionSetActiveIndex
  }
}

export interface UseTagGroupReturnValue<Item> {
  activeIndex: number
  addItem: (item: Item, index?: number) => void
  removeItem: (index: number) => void
  setActiveIndex: (index: number) => void
  getTagGroupProps: GetTagGroupProps
  getTagProps: GetTagProps
  getTagCellProps: GetTagCellProps
  getTagRemoveProps: GetTagRemoveProps
  items: Item[]
}

export interface GetTagPropsOptions extends React.HTMLProps<HTMLElement> {
  index: number
  refKey?: string
  ref?: AnyRef
  onPress?: (event: React.BaseSyntheticEvent) => void
}

export interface GetTagPropsReturnValue {
  'aria-describedby': string
  'aria-disabled': boolean
  'aria-labelledby': string
  id: string
  ref?: AnyRef
  role: 'row'
  onPress?: (event: React.BaseSyntheticEvent) => void
  onClick?: React.MouseEventHandler
  tabIndex: 0 | -1 | undefined
}

export type GetTagCellPropsOptions = React.HTMLProps<HTMLElement>

export interface GetTagCellPropsReturnValue {
  role: 'gridcell'
}

export interface GetTagRemovePropsOptions extends React.HTMLProps<HTMLElement> {
  index: number
  onPress?: (event: React.BaseSyntheticEvent) => void
}

export interface GetTagRemovePropsReturnValue {
  id: string
  'aria-disabled': boolean
  'aria-labelledby': string
  onPress?: (event: React.BaseSyntheticEvent) => void
  onClick?: React.MouseEventHandler
  tabIndex: number
}

export interface GetTagGroupPropsOptions extends React.HTMLProps<HTMLElement> {
  refKey?: string
  ref?: AnyRef
}

export interface GetTagGroupPropsReturnValue {
  id: string
  ref?: AnyRef
  role: 'grid'
  tabIndex: -1
  'aria-live': 'polite'
  'aria-atomic': 'false'
  'aria-relevant': 'additions'
  onKeyDown: React.KeyboardEventHandler
}
export type GetTagGroupProps = <Extra extends Record<string, unknown> = {}>(
  options?: GetTagGroupPropsOptions & Extra,
) => GetTagGroupPropsReturnValue & Extra

export type GetTagProps = <Extra extends Record<string, unknown> = {}>(
  options: GetTagPropsOptions & Extra,
) => GetTagPropsReturnValue & Extra

export type GetTagCellProps = <Extra extends Record<string, unknown> = {}>(
  options?: GetTagCellPropsOptions & Extra,
) => GetTagCellPropsReturnValue & Extra

export type GetTagRemoveProps = <Extra extends Record<string, unknown> = {}>(
  options: GetTagRemovePropsOptions & Extra,
) => GetTagRemovePropsReturnValue & Extra

export enum UseTagGroupStateChangeTypes {
  TagClick = '__tag_click__',
  TagGroupKeyDownArrowLeft = '__taggroup_keydown_arrowleft__',
  TagGroupKeyDownArrowRight = '__taggroup_keydown_arrowright__',
  TagGroupKeyDownBackspace = '__taggroup_keydown_backspace__',
  TagGroupKeyDownDelete = '__taggroup_keydown_delete__',
  TagRemoveClick = '__tagremove_click__',
  FunctionAddItem = '__function_add_item__',
  FunctionRemoveItem = '__function_remove_item__',
  FunctionSetActiveIndex = '__function_set_active_index__',
}

export type UseTagGroupReducerAction<Item> =
  | UseTagGroupTagClickReducerAction
  | UseTagGroupTagKeyDownArrowLeftAction
  | UseTagGroupTagKeyDownArrowRightAction
  | UseTagGroupTagKeyDownBackspaceAction
  | UseTagGroupTagKeyDownDeleteAction
  | UseTagGroupTagRemoveClickAction
  | UseTagGroupFunctionAddItem<Item>
  | UseTagGroupFunctionRemoveItem
  | UseTagGroupFunctionSetActiveIndex

export type UseTagGroupTagClickReducerAction = {
  type: UseTagGroupStateChangeTypes.TagClick
  index: number
}

export type UseTagGroupTagKeyDownArrowLeftAction = {
  type: UseTagGroupStateChangeTypes.TagGroupKeyDownArrowLeft
}
export type UseTagGroupTagKeyDownArrowRightAction = {
  type: UseTagGroupStateChangeTypes.TagGroupKeyDownArrowRight
}
export type UseTagGroupTagKeyDownBackspaceAction = {
  type: UseTagGroupStateChangeTypes.TagGroupKeyDownBackspace
}
export type UseTagGroupTagKeyDownDeleteAction = {
  type: UseTagGroupStateChangeTypes.TagGroupKeyDownDelete
}
export type UseTagGroupTagRemoveClickAction = {
  type: UseTagGroupStateChangeTypes.TagRemoveClick
  index: number
}
export type UseTagGroupFunctionAddItem<Item> = {
  type: UseTagGroupStateChangeTypes.FunctionAddItem
  item: Item
  index?: number
}

export type UseTagGroupFunctionRemoveItem = {
  type: UseTagGroupStateChangeTypes.FunctionRemoveItem
  index: number
}

export type UseTagGroupFunctionSetActiveIndex = {
  type: UseTagGroupStateChangeTypes.FunctionSetActiveIndex
  index: number
}

export declare const useTagGroup: UseTagGroupInterface
