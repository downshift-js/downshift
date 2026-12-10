import PropTypes from 'prop-types'
import {type PropTypesMap} from '../../utils'

// Shared between all exports.
// Only used in development: the NODE_ENV check lets production builds drop it.
export const propTypes: PropTypesMap =
  process.env.NODE_ENV === 'production'
    ? /* istanbul ignore next (production only) */ {}
    : {
        environment: PropTypes.shape({
          addEventListener: PropTypes.func.isRequired,
          removeEventListener: PropTypes.func.isRequired,
          document: PropTypes.shape({
            createElement: PropTypes.func.isRequired,
            getElementById: PropTypes.func.isRequired,
            activeElement: PropTypes.any.isRequired,
            body: PropTypes.any.isRequired,
          }).isRequired,
          Node: PropTypes.func.isRequired,
        }),
        itemToKey: PropTypes.func,
        stateReducer: PropTypes.func,
      }
