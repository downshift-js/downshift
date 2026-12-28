import * as React from 'react'
import {
  AnyRef,
  Environment,
  GetPropsCommonOptions,
  Overwrite,
} from '../../downshift.types'

export interface UseSelectState<Item> {
  highlightedIndex: number
  selectedItem: Item | null
  isOpen: boolean
  inputValue: string
}

export enum UseSelectStateChangeTypes {
  ToggleButtonClick = '__togglebutton_click__',
  ToggleButtonKeyDownArrowDown = '__togglebutton_keydown_arrow_down__',
  ToggleButtonKeyDownArrowUp = '__togglebutton_keydown_arrow_up__',
  ToggleButtonKeyDownCharacter = '__togglebutton_keydown_character__',
  ToggleButtonKeyDownEscape = '__togglebutton_keydown_escape__',
  ToggleButtonKeyDownHome = '__togglebutton_keydown_home__',
  ToggleButtonKeyDownEnd = '__togglebutton_keydown_end__',
  ToggleButtonKeyDownEnter = '__togglebutton_keydown_enter__',
  ToggleButtonKeyDownSpaceButton = '__togglebutton_keydown_space_button__',
  ToggleButtonKeyDownPageUp = '__togglebutton_keydown_page_up__',
  ToggleButtonKeyDownPageDown = '__togglebutton_keydown_page_down__',
  ToggleButtonBlur = '__togglebutton_blur__',
  MenuMouseLeave = '__menu_mouse_leave__',
  ItemMouseMove = '__item_mouse_move__',
  ItemClick = '__item_click__',
  FunctionToggleMenu = '__function_toggle_menu__',
  FunctionOpenMenu = '__function_open_menu__',
  FunctionCloseMenu = '__function_close_menu__',
  FunctionSetHighlightedIndex = '__function_set_highlighted_index__',
  FunctionSelectItem = '__function_select_item__',
  FunctionSetInputValue = '__function_set_input_value__',
  FunctionReset = '__function_reset__',
}

export type UseSelectToggleButtonClickAction = {
  type: UseSelectStateChangeTypes.ToggleButtonClick
}
export type UseSelectToggleButtonKeyDownArrowDownAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownArrowDown
  altKey: boolean
}
export type UseSelectToggleButtonKeyDownArrowUpAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownArrowUp
  altKey: boolean
}
export type UseSelectToggleButtonKeyDownCharacterAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownCharacter
  key: string
}
export type UseSelectToggleButtonKeyDownEscapeAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownEscape
}
export type UseSelectToggleButtonKeyDownHomeAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownHome
}
export type UseSelectToggleButtonKeyDownEndAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownEnd
}
export type UseSelectToggleButtonKeyDownEnterAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownEnter
}
export type UseSelectToggleButtonKeyDownSpaceButtonAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownSpaceButton
}
export type UseSelectToggleButtonKeyDownPageUpAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownPageUp
}
export type UseSelectToggleButtonKeyDownPageDownAction = {
  type: UseSelectStateChangeTypes.ToggleButtonKeyDownPageDown
}
export type UseSelectToggleButtonBlurAction = {
  type: UseSelectStateChangeTypes.ToggleButtonBlur
  selectItem?: boolean
  source?: 'outside'
}
export type UseSelectMenuMouseLeaveAction = {
  type: UseSelectStateChangeTypes.MenuMouseLeave
}
export type UseSelectItemMouseMoveAction = {
  type: UseSelectStateChangeTypes.ItemMouseMove
  index: number
  disabled: boolean
}
export type UseSelectItemClickAction = {
  type: UseSelectStateChangeTypes.ItemClick
  index: number
}
export type UseSelectFunctionToggleMenuAction = {
  type: UseSelectStateChangeTypes.FunctionToggleMenu
}
export type UseSelectFunctionOpenMenuAction = {
  type: UseSelectStateChangeTypes.FunctionOpenMenu
}
export type UseSelectFunctionCloseMenuAction = {
  type: UseSelectStateChangeTypes.FunctionCloseMenu
}
export type UseSelectFunctionSetHighlightedIndexAction = {
  type: UseSelectStateChangeTypes.FunctionSetHighlightedIndex
  highlightedIndex: number
}
export type UseSelectFunctionSelectItemAction<Item> = {
  type: UseSelectStateChangeTypes.FunctionSelectItem
  selectedItem: Item | null
}
export type UseSelectFunctionSetInputValueAction = {
  type: UseSelectStateChangeTypes.FunctionSetInputValue
  inputValue: string
}
export type UseSelectFunctionResetAction = {
  type: UseSelectStateChangeTypes.FunctionReset
}

export type UseSelectReducerAction<Item> =
  | UseSelectToggleButtonClickAction
  | UseSelectToggleButtonKeyDownArrowDownAction
  | UseSelectToggleButtonKeyDownArrowUpAction
  | UseSelectToggleButtonKeyDownCharacterAction
  | UseSelectToggleButtonKeyDownEscapeAction
  | UseSelectToggleButtonKeyDownHomeAction
  | UseSelectToggleButtonKeyDownEndAction
  | UseSelectToggleButtonKeyDownEnterAction
  | UseSelectToggleButtonKeyDownSpaceButtonAction
  | UseSelectToggleButtonKeyDownPageUpAction
  | UseSelectToggleButtonKeyDownPageDownAction
  | UseSelectToggleButtonBlurAction
  | UseSelectMenuMouseLeaveAction
  | UseSelectItemMouseMoveAction
  | UseSelectItemClickAction
  | UseSelectFunctionToggleMenuAction
  | UseSelectFunctionOpenMenuAction
  | UseSelectFunctionCloseMenuAction
  | UseSelectFunctionSetHighlightedIndexAction
  | UseSelectFunctionSelectItemAction<Item>
  | UseSelectFunctionSetInputValueAction
  | UseSelectFunctionResetAction

export interface UseSelectProps<Item> {
  /**
   * The items to render. The hook needs to know them in advance so it can
   * open the menu with the selected item highlighted in a single state
   * change.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#items
   */
  items: readonly Item[]
  /**
   * Returns `true` for an item that should be disabled. Disabled items are
   * skipped by keyboard navigation, cannot be selected and are marked as
   * disabled for screen readers.
   * @default `(_item, _index) => false`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#isitemdisabled
   */
  isItemDisabled?(item: Item, index: number): boolean
  /**
   * Returns the string representation of an item. It is used to highlight an
   * item by typing its first characters while the toggle button is focused.
   * @default `item => (item ? String(item) : '')`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#itemtostring
   */
  itemToString?: (item: Item | null) => string
  /**
   * Returns a key that determines the uniqueness of an item when searching
   * for it or comparing it with another. By default the item itself is used,
   * so comparison is done by referential equality.
   * @default `item => item`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#itemtokey
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Breaking Change to move to unknown.
  itemToKey?: (item: Item | null) => any
  /**
   * Returns a message for the ARIA live region. It is called when
   * `selectedItem`, `highlightedIndex`, `inputValue` (the characters typed to
   * search for an item) or `isOpen` change. If not passed, no live-region
   * message is created.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#geta11ystatusmessage
   */
  getA11yStatusMessage?: (options: UseSelectState<Item>) => string
  /**
   * Control prop: the index of the item that should be highlighted when the
   * menu is open.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#highlightedindex
   */
  highlightedIndex?: number
  /**
   * The index of the highlighted item when the hook is initialized. It is
   * also used when the menu opens, as long as the highlighted index still
   * equals it.
   * @default `-1`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#initialhighlightedindex
   */
  initialHighlightedIndex?: number
  /**
   * The index of the highlighted item when the menu opens (it takes
   * precedence over the index of the selected item), when an item is
   * selected and when the hook is reset. Home, End and typing highlight their
   * own item instead. Also the initial value if `initialHighlightedIndex` is
   * not passed.
   * @default `-1`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#defaulthighlightedindex
   */
  defaultHighlightedIndex?: number
  /**
   * Control prop: the open state of the menu.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#isopen
   */
  isOpen?: boolean
  /**
   * The open state of the menu when the hook is initialized.
   * @default `false`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#initialisopen
   */
  initialIsOpen?: boolean
  /**
   * The open state of the menu when the hook is reset or an item is selected.
   * Also the initial value if `initialIsOpen` is not passed.
   * @default `false`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#defaultisopen
   */
  defaultIsOpen?: boolean
  /**
   * Control prop: the selected item.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#selecteditem
   */
  selectedItem?: Item | null
  /**
   * The item that is selected when the hook is initialized.
   * @default `null`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#initialselecteditem
   */
  initialSelectedItem?: Item | null
  /**
   * The item that is selected when the hook is reset. Also the initial value
   * if `initialSelectedItem` is not passed.
   * @default `null`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#defaultselecteditem
   */
  defaultSelectedItem?: Item | null
  /**
   * Used to generate the first part of the ids of the rendered elements.
   * Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#id
   */
  id?: string
  /**
   * Used for `aria` attributes and the `id` of the element `getLabelProps` is
   * used with. Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#labelid
   */
  labelId?: string
  /**
   * Used for `aria` attributes and the `id` of the element `getMenuProps` is
   * used with. Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#menuid
   */
  menuId?: string
  /**
   * Used for `aria` attributes and the `id` of the element
   * `getToggleButtonProps` is used with. Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#togglebuttonid
   */
  toggleButtonId?: string
  /**
   * Used for `aria` attributes and the `id` of the element `getItemProps` is
   * used with. By default generates an id based on the item index.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#getitemid
   */
  getItemId?: (index: number) => string
  /**
   * Scrolls the highlighted item node into view inside the menu node. It is
   * called when the highlighted index changes, except by mouse hover. By
   * default it uses `compute-scroll-into-view` and scrolls only if needed.
   * @see https://github.com/downshift-js/downshift#scrollintoview
   */
  scrollIntoView?: (node: HTMLElement, menuNode: HTMLElement) => void
  /**
   * Called each time the hook sets its internal state (or calls
   * `onStateChange` for control props). Receives the current state and the
   * action with the suggested changes, and returns the state changes to
   * apply. It should be pure.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#statereducer
   */
  stateReducer?: (
    state: UseSelectState<Item>,
    actionAndChanges: UseSelectStateChangeOptions<Item>,
  ) => Partial<UseSelectState<Item>>
  /**
   * Called each time the selected item changes, e.g. by item click, Enter,
   * Space or Alt+ArrowUp on a highlighted item, or by blurring the toggle
   * button (Tab, Shift+Tab or a click outside) while an item is highlighted.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#onselecteditemchange
   */
  onSelectedItemChange?: (changes: UseSelectSelectedItemChange<Item>) => void
  /**
   * Called each time the menu is opened or closed.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#onisopenchange
   */
  onIsOpenChange?: (changes: UseSelectIsOpenChange<Item>) => void
  /**
   * Called each time the highlighted item changes, e.g. by hovering an item,
   * using the arrow, Home, End, Page Up and Page Down keys, or typing the
   * first characters of an item.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#onhighlightedindexchange
   */
  onHighlightedIndexChange?: (
    changes: UseSelectHighlightedIndexChange<Item>,
  ) => void
  /**
   * Called any time the internal state changes. Useful when some or all of
   * the state is controlled.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#onstatechange
   */
  onStateChange?: (changes: UseSelectStateChange<Item>) => void
  /**
   * The `window` context to use when rendering inside a different one, e.g.
   * an iframe or a shadow root. Defaults to `window`.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect#environment
   */
  environment?: Environment
}

export type UseSelectMergedProps<Item> = Omit<
  UseSelectProps<Item>,
  | 'itemToString'
  | 'itemToKey'
  | 'stateReducer'
  | 'scrollIntoView'
  | 'isItemDisabled'
> &
  Required<
    Pick<
      UseSelectProps<Item>,
      | 'itemToString'
      | 'itemToKey'
      | 'stateReducer'
      | 'scrollIntoView'
      | 'isItemDisabled'
    >
  >

export interface UseSelectStateChangeOptions<
  Item,
> extends UseSelectDispatchAction<Item> {
  changes: Partial<UseSelectState<Item>>
  props: UseSelectMergedProps<Item>
}

export interface UseSelectDispatchAction<Item> {
  type: UseSelectStateChangeTypes
  altKey?: boolean
  key?: string
  index?: number
  highlightedIndex?: number
  selectedItem?: Item | null
  inputValue?: string
  selectItem?: boolean
  source?: 'outside'
}

export interface UseSelectStateChange<Item> extends Partial<
  UseSelectState<Item>
> {
  type: UseSelectStateChangeTypes
}

export interface UseSelectSelectedItemChange<
  Item,
> extends UseSelectStateChange<Item> {
  selectedItem: Item | null
}

export interface UseSelectHighlightedIndexChange<
  Item,
> extends UseSelectStateChange<Item> {
  highlightedIndex: number
}

export interface UseSelectIsOpenChange<
  Item,
> extends UseSelectStateChange<Item> {
  isOpen: boolean
}

export interface UseSelectGetMenuPropsOptions extends React.HTMLProps<HTMLElement> {
  refKey?: string
  ref?: AnyRef
}

export interface UseSelectGetMenuPropsReturnValue {
  'aria-labelledby': string | undefined
  id: string
  onMouseLeave: React.MouseEventHandler
  ref?: AnyRef
  role: 'listbox'
}

export type UseSelectGetMenuProps = <Options>(
  options?: UseSelectGetMenuPropsOptions & Options,
  otherOptions?: GetPropsCommonOptions,
) => Overwrite<UseSelectGetMenuPropsReturnValue, Options>

export interface UseSelectGetToggleButtonPropsOptions extends React.HTMLProps<HTMLElement> {
  refKey?: string
  ref?: AnyRef
  onPress?: (event: React.BaseSyntheticEvent) => void
}

export interface UseSelectGetToggleButtonPropsReturnValue {
  'aria-activedescendant': string
  'aria-controls': string
  'aria-expanded': boolean
  'aria-haspopup': 'listbox'
  'aria-labelledby': string | undefined
  id: string
  onBlur?: React.FocusEventHandler
  onClick?: React.MouseEventHandler
  onKeyDown?: React.KeyboardEventHandler
  onPress?: (event: React.BaseSyntheticEvent) => void
  ref?: AnyRef
  role: 'combobox'
  tabIndex: 0
}

export type UseSelectGetToggleButtonProps = <Options>(
  options?: UseSelectGetToggleButtonPropsOptions & Options,
  otherOptions?: GetPropsCommonOptions,
) => Overwrite<UseSelectGetToggleButtonPropsReturnValue, Options>

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface UseSelectGetLabelPropsOptions extends React.HTMLProps<HTMLLabelElement> {}

export interface UseSelectGetLabelPropsReturnValue {
  htmlFor: string
  id: string
  onClick: React.MouseEventHandler
}

export type UseSelectGetLabelProps = <Options>(
  options?: UseSelectGetLabelPropsOptions & Options,
) => Overwrite<UseSelectGetLabelPropsReturnValue, Options>

export interface UseSelectGetItemPropsOptions<
  Item,
> extends React.HTMLProps<HTMLElement> {
  item?: Item
  index?: number
  refKey?: string
  ref?: AnyRef
  onPress?: (event: React.BaseSyntheticEvent) => void
}

export interface UseSelectGetItemPropsReturnValue {
  'aria-disabled': boolean
  'aria-selected': boolean
  id: string
  onClick?: React.MouseEventHandler
  onMouseDown?: React.MouseEventHandler
  onMouseMove?: React.MouseEventHandler
  onPress?: React.MouseEventHandler
  ref?: AnyRef
  role: 'option'
}

export type UseSelectGetItemProps<Item> = <Options>(
  options: UseSelectGetItemPropsOptions<Item> & Options,
) => Omit<
  Overwrite<UseSelectGetItemPropsReturnValue, Options>,
  'index' | 'item'
>

export interface UseSelectPropGetters<Item> {
  getToggleButtonProps: UseSelectGetToggleButtonProps
  getLabelProps: UseSelectGetLabelProps
  getMenuProps: UseSelectGetMenuProps
  getItemProps: UseSelectGetItemProps<Item>
}

export interface UseSelectActions<Item> {
  reset: () => void
  openMenu: () => void
  closeMenu: () => void
  toggleMenu: () => void
  selectItem: (item: Item | null) => void
  setHighlightedIndex: (index: number) => void
  setInputValue: (inputValue: string) => void
}

export type UseSelectReturnValue<Item> = UseSelectState<Item> &
  UseSelectPropGetters<Item> &
  UseSelectActions<Item>

export interface UseSelectInterface {
  <Item>(props: UseSelectProps<Item>): UseSelectReturnValue<Item>
  stateChangeTypes: {
    ToggleButtonClick: UseSelectStateChangeTypes.ToggleButtonClick
    ToggleButtonKeyDownArrowDown: UseSelectStateChangeTypes.ToggleButtonKeyDownArrowDown
    ToggleButtonKeyDownArrowUp: UseSelectStateChangeTypes.ToggleButtonKeyDownArrowUp
    ToggleButtonKeyDownCharacter: UseSelectStateChangeTypes.ToggleButtonKeyDownCharacter
    ToggleButtonKeyDownEscape: UseSelectStateChangeTypes.ToggleButtonKeyDownEscape
    ToggleButtonKeyDownHome: UseSelectStateChangeTypes.ToggleButtonKeyDownHome
    ToggleButtonKeyDownEnd: UseSelectStateChangeTypes.ToggleButtonKeyDownEnd
    ToggleButtonKeyDownEnter: UseSelectStateChangeTypes.ToggleButtonKeyDownEnter
    ToggleButtonKeyDownSpaceButton: UseSelectStateChangeTypes.ToggleButtonKeyDownSpaceButton
    ToggleButtonKeyDownPageUp: UseSelectStateChangeTypes.ToggleButtonKeyDownPageUp
    ToggleButtonKeyDownPageDown: UseSelectStateChangeTypes.ToggleButtonKeyDownPageDown
    ToggleButtonBlur: UseSelectStateChangeTypes.ToggleButtonBlur
    MenuMouseLeave: UseSelectStateChangeTypes.MenuMouseLeave
    ItemMouseMove: UseSelectStateChangeTypes.ItemMouseMove
    ItemClick: UseSelectStateChangeTypes.ItemClick
    FunctionToggleMenu: UseSelectStateChangeTypes.FunctionToggleMenu
    FunctionOpenMenu: UseSelectStateChangeTypes.FunctionOpenMenu
    FunctionCloseMenu: UseSelectStateChangeTypes.FunctionCloseMenu
    FunctionSetHighlightedIndex: UseSelectStateChangeTypes.FunctionSetHighlightedIndex
    FunctionSelectItem: UseSelectStateChangeTypes.FunctionSelectItem
    FunctionSetInputValue: UseSelectStateChangeTypes.FunctionSetInputValue
    FunctionReset: UseSelectStateChangeTypes.FunctionReset
  }
}

export declare const useSelect: UseSelectInterface
