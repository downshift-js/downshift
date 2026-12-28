import PropTypes from 'prop-types'
import {type PropTypesMap} from '../../../utils'
import {dropdownPropTypes} from '../../utils'

// Only used in development: the NODE_ENV check lets production builds drop it.
export const propTypes: PropTypesMap =
  process.env.NODE_ENV === 'production'
    ? /* istanbul ignore next (production only) */ {}
    : {
        ...dropdownPropTypes,
        items: PropTypes.array.isRequired,
        isItemDisabled: PropTypes.func,
        inputValue: PropTypes.string,
        defaultInputValue: PropTypes.string,
        initialInputValue: PropTypes.string,
        inputId: PropTypes.string,
        onInputValueChange: PropTypes.func,
      }
