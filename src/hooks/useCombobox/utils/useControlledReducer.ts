import {useRef, useEffect} from 'react'
import {getState} from '../../../utils'
import {useIsInitialMount, useEnhancedReducer, Reducer} from '../../utils'
import {
  ControlledPropUpdatedSelectedItem,
  InputChange,
} from '../stateChangeTypes'
import {
  UseComboboxMergedProps,
  UseComboboxReducerAction,
  UseComboboxState,
} from '../index.types'

/**
 * The useCombobox version of useControlledReducer, which also
 * checks if the controlled prop selectedItem changed between
 * renders. If so, it will also update inputValue with its
 * string equivalent. It uses the common useEnhancedReducer to
 * compute the rest of the state.
 *
 * @param reducer Reducer function from downshift.
 * @param props The hook props, also passed to createInitialState.
 * @param createInitialState Function that returns the initial state.
 * @param isStateEqual Function that checks if a previous state is equal to the next.
 * @returns An array with the state and an action dispatcher.
 */
export function useControlledReducer<Item>(
  reducer: Reducer<UseComboboxState<Item>, UseComboboxReducerAction<Item>>,
  props: UseComboboxMergedProps<Item>,
  createInitialState: (
    props: UseComboboxMergedProps<Item>,
  ) => UseComboboxState<Item>,
  isStateEqual: (
    prev: UseComboboxState<Item>,
    next: UseComboboxState<Item>,
  ) => boolean,
): [UseComboboxState<Item>, (action: UseComboboxReducerAction<Item>) => void] {
  const previousSelectedItemRef = useRef<Item | null>(null)
  const [state, dispatch, lastAction] = useEnhancedReducer(
    reducer,
    props,
    createInitialState,
    isStateEqual,
  )
  const isInitialMount = useIsInitialMount()

  useEffect(() => {
    if (props.selectedItem === undefined) {
      return
    }

    if (
      !isInitialMount // on first mount we already have the proper inputValue for a initial selected item.
    ) {
      const shouldCallDispatch =
        props.itemToKey(props.selectedItem) !==
        props.itemToKey(previousSelectedItemRef.current)

      // A multiple selection can leave selectedItem controlled at null.
      // Keep the user's edit when the reducer returns to that same prop.
      const isEditingAfterSelection =
        lastAction?.type === InputChange &&
        lastAction.props.selectedItem === null &&
        props.selectedItem === null

      if (shouldCallDispatch && !isEditingAfterSelection) {
        dispatch({
          type: ControlledPropUpdatedSelectedItem,
          inputValue: props.itemToString(props.selectedItem),
        })
      }
    }

    previousSelectedItemRef.current =
      state.selectedItem === previousSelectedItemRef.current
        ? props.selectedItem
        : state.selectedItem
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedItem, props.selectedItem])

  return [getState(state, props), dispatch]
}
