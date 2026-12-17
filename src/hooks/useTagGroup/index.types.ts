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

export interface UseTagGroupProps<Item> extends Partial<
  UseTagGroupState<Item>
> {
  environment?: Environment
  getTagId?: (index: number) => string
  id?: string
  initialActiveIndex?: number
  initialItems?: Item[]
  isItemDisabled?: (item: Item, index: number) => boolean
  onActiveIndexChange?: (changes: UseTagGroupActiveIndexChange<Item>) => void
  onItemsChange?: (changes: UseTagGroupItemsChange<Item>) => void
  onStateChange?: (changes: UseTagGroupStateChange<Item>) => void
  removeElementDescription?: string
  stateReducer?(
    state: UseTagGroupState<Item>,
    actionAndChanges: UseTagGroupReducerAction<Item> & {
      props: UseTagGroupMergedProps<Item>
      changes: Partial<UseTagGroupState<Item>>
    },
  ): Partial<UseTagGroupState<Item>>
  tagGroupId?: string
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
