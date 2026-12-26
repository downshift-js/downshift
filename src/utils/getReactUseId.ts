import * as React from 'react'

/**
 * Returns React's `useId`. It is `undefined` at runtime on React < 18, so
 * check `typeof` before calling it.
 *
 * React is spread before reading `useId` so bundlers don't statically check
 * the import against React 17, which has no `useId` export.
 * See https://github.com/downshift-js/downshift/issues/1674#issuecomment-3924320872
 *
 * It is a function so callers can mark the call with a `__PURE__` annotation,
 * which lets bundlers drop it when nothing uses the result.
 */
export function getReactUseId(): typeof React.useId {
  const SafeReact = {...React}

  return SafeReact.useId
}
