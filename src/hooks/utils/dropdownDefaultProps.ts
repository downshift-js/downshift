import {scrollIntoView} from '../../utils'
import {isReactNative} from '../../is.macro.js'

export const dropdownDefaultProps = {
  itemToString(item: unknown) {
    return item ? String(item) : ''
  },
  itemToKey(item: unknown) {
    return item
  },
  isItemDisabled(_item: unknown) {
    return false
  },
  stateReducer: <S, A>(
    _state: S,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    actionAndChanges: (A & {props: any}) & {changes: Partial<S>},
  ): Partial<S> => actionAndChanges.changes,
  scrollIntoView,
  // Pure annotation lets bundlers drop this object when nothing uses it.
  environment: /*#__PURE__*/ getDefaultEnvironment(),
}

function getDefaultEnvironment() {
  /* istanbul ignore next (ssr) */
  return typeof window === 'undefined' || isReactNative ? undefined : window
}
