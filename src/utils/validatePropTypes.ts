import PropTypes from 'prop-types'
import {noop} from './noop'

export type PropTypesMap = Record<string, PropTypes.Validator<unknown>>

// eslint-disable-next-line import/no-mutable-exports
export let validatePropTypes = noop as (
  options: unknown,
  caller: Function,
  propTypes: PropTypesMap,
) => void
/* istanbul ignore next */
if (process.env.NODE_ENV !== 'production') {
  validatePropTypes = (
    options: unknown,
    caller: Function,
    propTypes: PropTypesMap,
  ): void => {
    PropTypes.checkPropTypes(propTypes, options, 'prop', caller.name)
  }
}
