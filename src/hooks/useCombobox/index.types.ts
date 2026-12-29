import {
  AnyRef,
  Environment,
  GetPropsCommonOptions,
  Overwrite,
} from '../../downshift.types'

export interface UseComboboxState<Item> {
  highlightedIndex: number
  selectedItem: Item | null
  isOpen: boolean
  inputValue: string
}

export enum UseComboboxStateChangeTypes {
  InputKeyDownArrowDown = '__input_keydown_arrow_down__',
  InputKeyDownArrowUp = '__input_keydown_arrow_up__',
  InputKeyDownEscape = '__input_keydown_escape__',
  InputKeyDownHome = '__input_keydown_home__',
  InputKeyDownEnd = '__input_keydown_end__',
  InputKeyDownPageUp = '__input_keydown_page_up__',
  InputKeyDownPageDown = '__input_keydown_page_down__',
  InputKeyDownEnter = '__input_keydown_enter__',
  InputChange = '__input_change__',
  InputBlur = '__input_blur__',
  InputClick = '__input_click__',
  MenuMouseLeave = '__menu_mouse_leave__',
  ItemMouseMove = '__item_mouse_move__',
  ItemClick = '__item_click__',
  ToggleButtonClick = '__togglebutton_click__',
  FunctionToggleMenu = '__function_toggle_menu__',
  FunctionOpenMenu = '__function_open_menu__',
  FunctionCloseMenu = '__function_close_menu__',
  FunctionSetHighlightedIndex = '__function_set_highlighted_index__',
  FunctionSelectItem = '__function_select_item__',
  FunctionSetInputValue = '__function_set_input_value__',
  FunctionReset = '__function_reset__',
  ControlledPropUpdatedSelectedItem = '__controlled_prop_updated_selected_item__',
}

export type UseComboboxInputKeyDownArrowDownAction = {
  type: UseComboboxStateChangeTypes.InputKeyDownArrowDown
  altKey: boolean
}
export type UseComboboxInputKeyDownArrowUpAction = {
  type: UseComboboxStateChangeTypes.InputKeyDownArrowUp
  altKey: boolean
}
export type UseComboboxInputKeyDownHomeAction = {
  type: UseComboboxStateChangeTypes.InputKeyDownHome
}
export type UseComboboxInputKeyDownEndAction = {
  type: UseComboboxStateChangeTypes.InputKeyDownEnd
}
export type UseComboboxInputKeyDownEscapeAction = {
  type: UseComboboxStateChangeTypes.InputKeyDownEscape
}
export type UseComboboxInputKeyDownEnterAction = {
  type: UseComboboxStateChangeTypes.InputKeyDownEnter
}
export type UseComboboxInputKeyDownPageUpAction = {
  type: UseComboboxStateChangeTypes.InputKeyDownPageUp
}
export type UseComboboxInputKeyDownPageDownAction = {
  type: UseComboboxStateChangeTypes.InputKeyDownPageDown
}
export type UseComboboxInputChangeAction = {
  type: UseComboboxStateChangeTypes.InputChange
  inputValue: string
}
export type UseComboboxInputBlurAction = {
  type: UseComboboxStateChangeTypes.InputBlur
  selectItem?: boolean
  source?: 'outside'
}
export type UseComboboxInputClickAction = {
  type: UseComboboxStateChangeTypes.InputClick
}
export type UseComboboxMenuMouseLeaveAction = {
  type: UseComboboxStateChangeTypes.MenuMouseLeave
}
export type UseComboboxItemMouseMoveAction = {
  type: UseComboboxStateChangeTypes.ItemMouseMove
  index: number
  disabled: boolean
}
export type UseComboboxItemClickAction = {
  type: UseComboboxStateChangeTypes.ItemClick
  index: number
}
export type UseComboboxToggleButtonClickAction = {
  type: UseComboboxStateChangeTypes.ToggleButtonClick
}
export type UseComboboxFunctionToggleMenuAction = {
  type: UseComboboxStateChangeTypes.FunctionToggleMenu
}
export type UseComboboxFunctionOpenMenuAction = {
  type: UseComboboxStateChangeTypes.FunctionOpenMenu
}
export type UseComboboxFunctionCloseMenuAction = {
  type: UseComboboxStateChangeTypes.FunctionCloseMenu
}
export type UseComboboxFunctionSetHighlightedIndexAction = {
  type: UseComboboxStateChangeTypes.FunctionSetHighlightedIndex
  highlightedIndex: number
}
export type UseComboboxFunctionSelectItemAction<Item> = {
  type: UseComboboxStateChangeTypes.FunctionSelectItem
  selectedItem: Item | null
}
export type UseComboboxFunctionSetInputValueAction = {
  type: UseComboboxStateChangeTypes.FunctionSetInputValue
  inputValue: string
}
export type UseComboboxFunctionResetAction = {
  type: UseComboboxStateChangeTypes.FunctionReset
}
export type UseComboboxControlledPropUpdatedSelectedItemAction = {
  type: UseComboboxStateChangeTypes.ControlledPropUpdatedSelectedItem
  inputValue: string
}

export type UseComboboxReducerAction<Item> =
  | UseComboboxInputKeyDownArrowDownAction
  | UseComboboxInputKeyDownArrowUpAction
  | UseComboboxInputKeyDownHomeAction
  | UseComboboxInputKeyDownEndAction
  | UseComboboxInputKeyDownEscapeAction
  | UseComboboxInputKeyDownEnterAction
  | UseComboboxInputKeyDownPageUpAction
  | UseComboboxInputKeyDownPageDownAction
  | UseComboboxInputChangeAction
  | UseComboboxInputBlurAction
  | UseComboboxInputClickAction
  | UseComboboxMenuMouseLeaveAction
  | UseComboboxItemMouseMoveAction
  | UseComboboxItemClickAction
  | UseComboboxToggleButtonClickAction
  | UseComboboxFunctionToggleMenuAction
  | UseComboboxFunctionOpenMenuAction
  | UseComboboxFunctionCloseMenuAction
  | UseComboboxFunctionSetHighlightedIndexAction
  | UseComboboxFunctionSelectItemAction<Item>
  | UseComboboxFunctionSetInputValueAction
  | UseComboboxFunctionResetAction
  | UseComboboxControlledPropUpdatedSelectedItemAction

export interface UseComboboxProps<Item> {
  /**
   * The items to render. The hook needs to know them in advance so it can
   * open the menu with the selected item highlighted in a single state
   * change.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#items
   */
  items: Item[]
  /**
   * Returns `true` for an item that should be disabled. Disabled items are
   * skipped by keyboard navigation, cannot be selected and are marked as
   * disabled for screen readers.
   * @default `(_item, _index) => false`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#isitemdisabled
   */
  isItemDisabled?(item: Item, index: number): boolean
  /**
   * Returns the string representation of an item. The input is filled with it
   * when an item is selected, and on initialization when there is a selected
   * item but no input value. It must handle `null`: it is called with `null`
   * when the selected item is cleared, e.g. by `selectItem(null)`, or by
   * Escape when `selectedItem` is controlled.
   * @default `item => (item ? String(item) : '')`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#itemtostring
   */
  itemToString?: (item: Item | null) => string
  /**
   * Returns a key that determines the uniqueness of an item when searching
   * for it or comparing it with another. By default the item itself is used,
   * so comparison is done by referential equality.
   * @default `item => item`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#itemtokey
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Breaking Change to move to unknown.
  itemToKey?: (item: Item | null) => any
  /**
   * Returns a message for the ARIA live region. It is called when
   * `selectedItem`, `highlightedIndex`, `inputValue` or `isOpen` change. If
   * not passed, no live-region message is created.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#geta11ystatusmessage
   */
  getA11yStatusMessage?: (options: UseComboboxState<Item>) => string
  /**
   * Control prop: the index of the item that should be highlighted when the
   * menu is open.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#highlightedindex
   */
  highlightedIndex?: number
  /**
   * The index of the highlighted item when the hook is initialized. It is
   * also used when the menu opens, as long as the highlighted index still
   * equals it.
   * @default `-1`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#initialhighlightedindex
   */
  initialHighlightedIndex?: number
  /**
   * The index of the highlighted item when the menu opens (it takes
   * precedence over the index of the selected item), when the user types,
   * when an item is selected and when the hook is reset. Also the
   * initial value if `initialHighlightedIndex` is not passed.
   * @default `-1`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#defaulthighlightedindex
   */
  defaultHighlightedIndex?: number
  /**
   * Control prop: the open state of the menu.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#isopen
   */
  isOpen?: boolean
  /**
   * The open state of the menu when the hook is initialized.
   * @default `false`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#initialisopen
   */
  initialIsOpen?: boolean
  /**
   * The open state of the menu when the hook is reset or an item is selected.
   * Also the initial value if `initialIsOpen` is not passed.
   * @default `false`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#defaultisopen
   */
  defaultIsOpen?: boolean
  /**
   * Control prop: the selected item.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#selecteditem
   */
  selectedItem?: Item | null
  /**
   * The item that is selected when the hook is initialized.
   * @default `null`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#initialselecteditem
   */
  initialSelectedItem?: Item | null
  /**
   * The item that is selected when the hook is reset. Also the initial value
   * if `initialSelectedItem` is not passed.
   * @default `null`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#defaultselecteditem
   */
  defaultSelectedItem?: Item | null
  /**
   * Control prop: the value displayed in the text input.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#inputvalue
   */
  inputValue?: string
  /**
   * The content of the input when the hook is initialized.
   * @default `''`
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#initialinputvalue
   */
  initialInputValue?: string
  /**
   * The content of the input when the hook is reset. Also the initial value
   * if `initialInputValue` is not passed.
   * @default `''`, or the string value of `defaultSelectedItem` if passed
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#defaultinputvalue
   */
  defaultInputValue?: string
  /**
   * Used to generate the first part of the ids of the rendered elements.
   * Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#id
   */
  id?: string
  /**
   * Used for `aria` attributes and the `id` of the element `getLabelProps` is
   * used with. Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#labelid
   */
  labelId?: string
  /**
   * Used for `aria` attributes and the `id` of the element `getMenuProps` is
   * used with. Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#menuid
   */
  menuId?: string
  /**
   * Used for `aria` attributes and the `id` of the element
   * `getToggleButtonProps` is used with. Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#togglebuttonid
   */
  toggleButtonId?: string
  /**
   * Used for `aria` attributes and the `id` of the element `getInputProps` is
   * used with. Defaults to a generated id.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#inputid
   */
  inputId?: string
  /**
   * Used for `aria` attributes and the `id` of the element `getItemProps` is
   * used with. By default generates an id based on the item index.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#getitemid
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
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#statereducer
   */
  stateReducer?: (
    state: UseComboboxState<Item>,
    actionAndChanges: UseComboboxStateChangeOptions<Item>,
  ) => Partial<UseComboboxState<Item>>
  /**
   * Called each time the selected item changes, e.g. by item click, Enter or
   * Alt+ArrowUp on a highlighted item, or Tab / Shift+Tab out of the input
   * while an item is highlighted. A click outside closes the menu without
   * selecting.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#onselecteditemchange
   */
  onSelectedItemChange?: (changes: UseComboboxSelectedItemChange<Item>) => void
  /**
   * Called each time the menu is opened or closed.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#onisopenchange
   */
  onIsOpenChange?: (changes: UseComboboxIsOpenChange<Item>) => void
  /**
   * Called each time the highlighted item changes, e.g. by hovering an item
   * or using the arrow, Home, End, Page Up and Page Down keys.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#onhighlightedindexchange
   */
  onHighlightedIndexChange?: (
    changes: UseComboboxHighlightedIndexChange<Item>,
  ) => void
  /**
   * Called any time the internal state changes. Useful when some or all of
   * the state is controlled.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#onstatechange
   */
  onStateChange?: (changes: UseComboboxStateChange<Item>) => void
  /**
   * Called each time the value in the input changes.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#oninputvaluechange
   */
  onInputValueChange?: (changes: UseComboboxInputValueChange<Item>) => void
  /**
   * The `window` context to use when rendering inside a different one, e.g.
   * an iframe or a shadow root. Defaults to `window`.
   * @see https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox#environment
   */
  environment?: Environment
}

export type UseComboboxMergedProps<Item> = Omit<
  UseComboboxProps<Item>,
  | 'itemToString'
  | 'itemToKey'
  | 'stateReducer'
  | 'scrollIntoView'
  | 'isItemDisabled'
> &
  Required<
    Pick<
      UseComboboxProps<Item>,
      | 'itemToString'
      | 'itemToKey'
      | 'stateReducer'
      | 'scrollIntoView'
      | 'isItemDisabled'
    >
  >

export interface UseComboboxStateChangeOptions<
  Item,
> extends UseComboboxDispatchAction<Item> {
  changes: Partial<UseComboboxState<Item>>
  props: UseComboboxMergedProps<Item>
}

export interface UseComboboxDispatchAction<Item> {
  type: UseComboboxStateChangeTypes
  altKey?: boolean
  inputValue?: string
  index?: number
  highlightedIndex?: number
  selectedItem?: Item | null
  selectItem?: boolean
  source?: 'outside'
}

export interface UseComboboxStateChange<Item> extends Partial<
  UseComboboxState<Item>
> {
  type: UseComboboxStateChangeTypes
}

export interface UseComboboxSelectedItemChange<
  Item,
> extends UseComboboxStateChange<Item> {
  selectedItem: Item | null
}

export interface UseComboboxHighlightedIndexChange<
  Item,
> extends UseComboboxStateChange<Item> {
  highlightedIndex: number
}

export interface UseComboboxIsOpenChange<
  Item,
> extends UseComboboxStateChange<Item> {
  isOpen: boolean
}

export interface UseComboboxInputValueChange<
  Item,
> extends UseComboboxStateChange<Item> {
  inputValue: string
}

export interface UseComboboxGetMenuPropsOptions extends React.HTMLProps<HTMLElement> {
  refKey?: string
  ref?: AnyRef
}

export interface UseComboboxGetMenuPropsReturnValue {
  'aria-label': string | undefined
  'aria-labelledby': string | undefined
  ref?: AnyRef
  role: 'listbox'
  id: string
  onMouseLeave: React.MouseEventHandler
}

export type UseComboboxGetMenuProps = <Options>(
  options?: UseComboboxGetMenuPropsOptions & Options,
  otherOptions?: GetPropsCommonOptions,
) => Overwrite<UseComboboxGetMenuPropsReturnValue, Options>

export interface UseComboboxGetToggleButtonPropsOptions extends React.HTMLProps<HTMLElement> {
  disabled?: boolean
  refKey?: string
  ref?: AnyRef
  onPress?: (event: React.BaseSyntheticEvent) => void
}

export interface UseComboboxGetToggleButtonPropsReturnValue {
  'aria-controls': string
  'aria-expanded': boolean
  id: string
  onPress?: (event: React.BaseSyntheticEvent) => void
  onClick?: React.MouseEventHandler
  ref?: AnyRef
  tabIndex: -1
}

export type UseComboboxGetToggleButtonProps = <Options>(
  options?: UseComboboxGetToggleButtonPropsOptions & Options,
) => Overwrite<UseComboboxGetToggleButtonPropsReturnValue, Options>

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface UseComboboxGetLabelPropsOptions extends React.HTMLProps<HTMLElement> {}

export interface UseComboboxGetLabelPropsReturnValue {
  htmlFor: string
  id: string
}

export type UseComboboxGetLabelProps = <Options>(
  options?: UseComboboxGetLabelPropsOptions & Options,
) => Overwrite<UseComboboxGetLabelPropsReturnValue, Options>

export interface UseComboboxGetItemPropsOptions<
  Item,
> extends React.HTMLProps<HTMLElement> {
  index?: number
  item?: Item
  refKey?: string
  ref?: AnyRef
  onPress?: (event: React.BaseSyntheticEvent) => void
}

export interface UseComboboxGetItemPropsReturnValue {
  'aria-selected': boolean
  'aria-disabled': boolean
  id: string
  onClick?: React.MouseEventHandler
  onMouseDown?: React.MouseEventHandler
  onMouseMove?: React.MouseEventHandler
  onPress?: React.MouseEventHandler
  ref?: AnyRef
  role: 'option'
}

export type UseComboboxGetItemProps<Item> = <Options>(
  options?: UseComboboxGetItemPropsOptions<Item> & Options,
) => Omit<
  Overwrite<UseComboboxGetItemPropsReturnValue, Options>,
  'index' | 'item'
>

export interface UseComboboxGetInputPropsOptions extends React.HTMLProps<HTMLInputElement> {
  refKey?: string
  ref?: React.Ref<HTMLInputElement>
  onChangeText?: (event: React.BaseSyntheticEvent) => void
}

export interface UseComboboxGetInputPropsReturnValue {
  ref?: AnyRef
  'aria-activedescendant': string
  'aria-autocomplete': 'list'
  'aria-controls': string
  'aria-expanded': boolean
  'aria-labelledby': string | undefined
  'aria-label': string | undefined
  autoComplete: 'off'
  id: string
  role: 'combobox'
  value: string
  onBlur?: React.FocusEventHandler
  onChange?: React.ChangeEventHandler
  onChangeText?: React.ChangeEventHandler
  onClick?: React.MouseEventHandler
  onInput?: React.FormEventHandler
  onKeyDown?: React.KeyboardEventHandler
}

export type UseComboboxGetInputProps = <Options>(
  options?: UseComboboxGetInputPropsOptions & Options,
  otherOptions?: GetPropsCommonOptions,
) => Overwrite<UseComboboxGetInputPropsReturnValue, Options>

export interface UseComboboxPropGetters<Item> {
  getToggleButtonProps: UseComboboxGetToggleButtonProps
  getLabelProps: UseComboboxGetLabelProps
  getMenuProps: UseComboboxGetMenuProps
  getItemProps: UseComboboxGetItemProps<Item>
  getInputProps: UseComboboxGetInputProps
}

export interface UseComboboxActions<Item> {
  reset: () => void
  openMenu: () => void
  closeMenu: () => void
  toggleMenu: () => void
  selectItem: (item: Item | null) => void
  setHighlightedIndex: (index: number) => void
  setInputValue: (inputValue: string) => void
}

export type UseComboboxReturnValue<Item> = UseComboboxState<Item> &
  UseComboboxPropGetters<Item> &
  UseComboboxActions<Item>

export interface UseComboboxInterface {
  <Item>(props: UseComboboxProps<Item>): UseComboboxReturnValue<Item>
  stateChangeTypes: {
    InputKeyDownArrowDown: UseComboboxStateChangeTypes.InputKeyDownArrowDown
    InputKeyDownArrowUp: UseComboboxStateChangeTypes.InputKeyDownArrowUp
    InputKeyDownEscape: UseComboboxStateChangeTypes.InputKeyDownEscape
    InputKeyDownHome: UseComboboxStateChangeTypes.InputKeyDownHome
    InputKeyDownEnd: UseComboboxStateChangeTypes.InputKeyDownEnd
    InputKeyDownPageDown: UseComboboxStateChangeTypes.InputKeyDownPageDown
    InputKeyDownPageUp: UseComboboxStateChangeTypes.InputKeyDownPageUp
    InputKeyDownEnter: UseComboboxStateChangeTypes.InputKeyDownEnter
    InputChange: UseComboboxStateChangeTypes.InputChange
    InputBlur: UseComboboxStateChangeTypes.InputBlur
    InputClick: UseComboboxStateChangeTypes.InputClick
    MenuMouseLeave: UseComboboxStateChangeTypes.MenuMouseLeave
    ItemMouseMove: UseComboboxStateChangeTypes.ItemMouseMove
    ItemClick: UseComboboxStateChangeTypes.ItemClick
    ToggleButtonClick: UseComboboxStateChangeTypes.ToggleButtonClick
    FunctionToggleMenu: UseComboboxStateChangeTypes.FunctionToggleMenu
    FunctionOpenMenu: UseComboboxStateChangeTypes.FunctionOpenMenu
    FunctionCloseMenu: UseComboboxStateChangeTypes.FunctionCloseMenu
    FunctionSetHighlightedIndex: UseComboboxStateChangeTypes.FunctionSetHighlightedIndex
    FunctionSelectItem: UseComboboxStateChangeTypes.FunctionSelectItem
    FunctionSetInputValue: UseComboboxStateChangeTypes.FunctionSetInputValue
    FunctionReset: UseComboboxStateChangeTypes.FunctionReset
    ControlledPropUpdatedSelectedItem: UseComboboxStateChangeTypes.ControlledPropUpdatedSelectedItem
  }
}

export declare const useCombobox: UseComboboxInterface
