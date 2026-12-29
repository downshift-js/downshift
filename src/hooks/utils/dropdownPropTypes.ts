import PropTypes from 'prop-types'
import {type PropTypesMap} from '../../utils'

import {propTypes as commonPropTypes} from './propTypes'

// Shared between useSelect, useCombobox, Downshift.
// Only used in development: the NODE_ENV check lets production builds drop it.
export const dropdownPropTypes: PropTypesMap =
  process.env.NODE_ENV === 'production'
    ? /* istanbul ignore next (production only) */ {}
    : {
        ...commonPropTypes,
        itemToKey: PropTypes.func,
        getA11yStatusMessage: PropTypes.func,
        highlightedIndex: PropTypes.number,
        defaultHighlightedIndex: PropTypes.number,
        initialHighlightedIndex: PropTypes.number,
        isOpen: PropTypes.bool,
        defaultIsOpen: PropTypes.bool,
        initialIsOpen: PropTypes.bool,
        selectedItem: PropTypes.any,
        initialSelectedItem: PropTypes.any,
        defaultSelectedItem: PropTypes.any,
        id: PropTypes.string,
        labelId: PropTypes.string,
        menuId: PropTypes.string,
        getItemId: PropTypes.func,
        toggleButtonId: PropTypes.string,
        onSelectedItemChange: PropTypes.func,
        onHighlightedIndexChange: PropTypes.func,
        onStateChange: PropTypes.func,
        onIsOpenChange: PropTypes.func,
        scrollIntoView: PropTypes.func,
      }
