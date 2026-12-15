import PropTypes from 'prop-types'
import {type PropTypesMap} from '../../../utils'

export {useElementIds} from './useElementIds'
export {getInitialState} from './getInitialState'
export {isStateEqual} from './isStateEqual'
export {
  useAccessibleDescription,
  A11Y_DESCRIPTION_ELEMENT_ID,
} from './useAccessibleDescription'
export {getMergedProps} from './getMergedProps'
export {useRovingTagFocus} from './useRovingTagFocus'
export {getValidActiveIndex} from './getValidActiveIndex'

// Only used in development: the NODE_ENV check lets production builds drop it.
export const propTypes: PropTypesMap =
  process.env.NODE_ENV === 'production'
    ? /* istanbul ignore next (production only) */ {}
    : {
        isItemDisabled: PropTypes.func,
      }
