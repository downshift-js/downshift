import PropTypes from 'prop-types'
import {type PropTypesMap} from '../../../utils'
import {commonPropTypes} from '../../utils'

export {useElementIds} from './useElementIds'
export {getInitialState} from './getInitialState'
export {isStateEqual} from './isStateEqual'
export {useAccessibleDescription} from './useAccessibleDescription'
export {getMergedProps} from './getMergedProps'
export {useRovingTagFocus} from './useRovingTagFocus'
export {getValidActiveIndex} from './getValidActiveIndex'

// Only used in development: the NODE_ENV check lets production builds drop it.
export const propTypes: PropTypesMap =
  process.env.NODE_ENV === 'production'
    ? /* istanbul ignore next (production only) */ {}
    : {
        ...commonPropTypes,
        activeIndex: PropTypes.number,
        getTagId: PropTypes.func,
        id: PropTypes.string,
        initialActiveIndex: PropTypes.number,
        initialItems: PropTypes.array,
        isItemDisabled: PropTypes.func,
        items: PropTypes.array,
        onActiveIndexChange: PropTypes.func,
        onItemsChange: PropTypes.func,
        onStateChange: PropTypes.func,
        removeElementDescription: PropTypes.string,
        tagGroupId: PropTypes.string,
      }
