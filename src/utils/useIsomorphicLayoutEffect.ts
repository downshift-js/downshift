import * as React from 'react'
import {isReactNative} from '../is.macro'

// Pure annotation lets bundlers drop this when nothing uses it.
export const useIsomorphicLayoutEffect =
  /*#__PURE__*/ getIsomorphicLayoutEffect()

// istanbul ignore next
function getIsomorphicLayoutEffect() {
  const canUseDOM =
    typeof window !== 'undefined' &&
    // `window` can exist without a `document` (e.g. React Native), which the DOM types don't model.
    // eslint-disable-next-line @typescript-eslint/prefer-optional-chain
    typeof window.document !== 'undefined' &&
    typeof window.document.createElement !== 'undefined'

  // React Native supports layout effects even though it does not have a DOM.
  return canUseDOM || isReactNative ? React.useLayoutEffect : React.useEffect
}
