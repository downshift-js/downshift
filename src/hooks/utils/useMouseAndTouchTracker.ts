import * as React from 'react'
import {isReactNative} from '../../is.macro'
import {Environment} from '../../downshift.types'
import {noop, targetWithinDownshift} from '../../utils'

/**
 * Tracks mouse and touch events, such as mouseDown, touchMove and touchEnd.
 *
 * @param environment The environment to add the event listeners to, for instance window.
 * @param handleBlur The function that is called if mouseDown or touchEnd occured outside the downshiftElements.
 * @param downshiftRefs The refs for the elements that should not trigger a blur action from mouseDown or touchEnd.
 * @returns A ref holding the mouse and touch events information. Read `.current` only inside event handlers/effects.
 */
export function useMouseAndTouchTracker(
  environment: Environment | undefined,
  handleBlur: () => void,
  downshiftRefs: React.RefObject<HTMLElement | null>[],
) {
  const mouseAndTouchTrackersRef = React.useRef({
    isMouseDown: false,
    isTouchMove: false,
    isTouchEnd: false,
  })

  const getDownshiftElements = React.useCallback(
    () => downshiftRefs.map(ref => ref.current),
    [downshiftRefs],
  )

  React.useEffect(() => {
    if (isReactNative || !environment) {
      return noop
    }

    function onMouseDown() {
      mouseAndTouchTrackersRef.current.isTouchEnd = false // reset this one.
      mouseAndTouchTrackersRef.current.isMouseDown = true
    }
    function onMouseUp(event: Event) {
      mouseAndTouchTrackersRef.current.isMouseDown = false

      if (
        !targetWithinDownshift(
          event.target,
          getDownshiftElements(),
          environment,
        )
      ) {
        handleBlur()
      }
    }
    function onTouchStart() {
      mouseAndTouchTrackersRef.current.isTouchEnd = false
      mouseAndTouchTrackersRef.current.isTouchMove = false
    }
    function onTouchMove() {
      mouseAndTouchTrackersRef.current.isTouchMove = true
    }
    function onTouchEnd(event: Event) {
      mouseAndTouchTrackersRef.current.isTouchEnd = true

      if (
        !mouseAndTouchTrackersRef.current.isTouchMove &&
        !targetWithinDownshift(
          event.target,
          getDownshiftElements(),
          environment,
          false,
        )
      ) {
        handleBlur()
      }
    }

    const options = {passive: true}

    environment.addEventListener('mousedown', onMouseDown, options)
    environment.addEventListener('mouseup', onMouseUp, options)
    environment.addEventListener('touchstart', onTouchStart, options)
    environment.addEventListener('touchmove', onTouchMove, options)
    environment.addEventListener('touchend', onTouchEnd, options)

    return function cleanup() {
      environment.removeEventListener('mousedown', onMouseDown)
      environment.removeEventListener('mouseup', onMouseUp)
      environment.removeEventListener('touchstart', onTouchStart)
      environment.removeEventListener('touchmove', onTouchMove)
      environment.removeEventListener('touchend', onTouchEnd)
    }
  }, [environment, getDownshiftElements, handleBlur])

  return mouseAndTouchTrackersRef
}
