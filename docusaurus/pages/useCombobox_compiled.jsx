/* eslint-disable */
// this file is a compiled version of `useCombobox.jsx`.
// It was created via [the React Compiler Playground](https://playground.react.dev/#N4Igzg9grgTgxgUxALhASwLYAcIwC4AEAVAQIZgEBKCpchAZjBBgQOQw12sA6Adn5hz4CwAlDAIAwswBGEOQA8CAXwKNmbAHSaA9Np1h4PXoNyFRcCABtcFVepat9UPGithjp4U4MALUhwAJppwYB58fAgKQoSBCPSkUFYMULx0aBC8BAAiTFiBEADuvNIYcooAFACUInwEBJa8YIQA2mi8WC4AkngIGGAANAQSeF0d3b39ALoEALxUnHia4ggAynikvRWWNjBgVXUNmc21WfUEaGAA8lgIvAOH9QDmCHgAKhBPT1YIAEIueEyAAU8oNHgQXngADKkGQIKwgiBYMFnZ6vACydygiORD1RENeY06eBxKPOBF8aCevisVN8vUCYziCjx5MhPT6pNZ5wkPzoCEZk259V5CDoHIw3NU8xWpXKEAUFWA4LQkzAyAu41GauFBEyRJcADVSFYoFJ-LwXhqlZricbTQghngAJ63FQ1WYAPlO5PqOh0BDevgQBAAbiazWR3BAGhaXhRMsN4WLXJkhpA1G5ejA9bwrM6CIVg1k8MGxBIcy7bmBNOD6mh6AQKlWQ7M2+WpLJ5ArNM1NubSJaEG9XQgawa8JI4wgasr8eSRhOJWAKnXfTtbJp6FmEDAKqq+nNPWvfRdJppAVCirvJOQENVext8GAAOqq3z7rX2s0XiBXwo3ne1RVLqp4gSeBAHPOKjgsour6tctwlNOGpwNOFBej6voNk2ACEaGDvGmiXDcdyzhBi5asu2zWLYUGnsosFSvRBAcHgsBZKu+IADyBGgoYNFY5BgAAcqQGAILM3AgI0GztLu0nHtB3FCXCVgUS6PyzMAc6nuS9CZHgL4IHSeAaqwchWHEMCsKB660TAGqivygqHgA-EmfIMhKBDmTIQlwAA1rZEHKIx0H1MA2iaJCMJqaS1ThaeSl6QQU4QBAEhkFkyYSbwZlrtxOiqfCKW+rx-Flae3HtMSEEippkk6QQWCkIEfGWuZAAsWAKKwKhJalIjReyWoJVUg2pYEmykAAtL0zRoIEUkyV2iizbVLjSRBOhVeVMgApk9XDI12miK17XtE83W9QQAAcvX9WFx0BGgc0lVYK2Al8PwEHlUDbRF5zTRs81jq4y3SZYZTdgo82fN8CCzQdeCAvwIDHVF2iQh8P1-IdvDjZNvp7aewAkUhBAedxnoAGQAMR3QArAAnAAzAA3EV3oajTDPMyzTNc7txPkkVKNo6T5zcRLR1Aw1zpac1F0dddbA9UoD19QNL0wG9s0fStcA-AEnkphk6PHSDc0LRDRsmzAyME4DQ25pItJBdp1RHmb4qTBUvBJFYE0QVL5IMwAjAADDHADsHMQeLBNS0VfGhinSTDdjGJYkTgnCWJEkrf9ikQeTiF3MdHmbdqfQ1hgpBYBU+5CpqzIet6XGu-UKloMdC6nTp-e+irV03X1dmuzItCBU8TCpIE0i7Mgw+npS1K0tS3m8Mycztu0u8eaw9MyHEXX0PQ-Uagv8TyYEk96c98u+oFCDOtpAAGAAk5OTMoP8HyiMoD+oshpYxioSSYCVdLd3JAeSUq9ziAJZIg+orBrZg0WoEVgGoP4FGKGASk9A8AbUmLNABO8gEfwfgxEOz96hhz0r-PooDqrFTQIw+oVQWKpQ1IHKwVhQFFSSHtVOlVDhQXCiAAYq1eDbieCgEAMD-TQywG4TYFt0QQDiBqaSJp1IY14MoaR4BfBFDGNmXgJowAoASO4BAyggA)

import {c as _c} from 'react-compiler-runtime'
import * as React from 'react'

import {useCombobox} from '../../src'
import {colors} from '../utils'
import './shared.css'

export default function DropdownCombobox() {
  const $ = _c(45)
  const [inputItems, setInputItems] = React.useState(colors)
  let t0
  let t1
  if ($[0] === Symbol.for('react.memo_cache_sentinel')) {
    t0 = t2 => {
      const {inputValue, type} = t2
      if (type === useCombobox.stateChangeTypes.InputChange) {
        setInputItems(
          colors.filter(item =>
            item.toLowerCase().startsWith(inputValue.toLowerCase()),
          ),
        )
      }
    }
    t1 = changes => {
      if (!changes.isOpen) {
        setInputItems(colors)
      }
    }
    $[0] = t0
    $[1] = t1
  } else {
    t0 = $[0]
    t1 = $[1]
  }
  let t2
  if ($[2] !== inputItems) {
    t2 = {items: inputItems, onInputValueChange: t0, onIsOpenChange: t1}
    $[2] = inputItems
    $[3] = t2
  } else {
    t2 = $[3]
  }
  const {
    isOpen,
    getToggleButtonProps,
    getLabelProps,
    getMenuProps,
    getInputProps,
    highlightedIndex,
    getItemProps,
    selectedItem,
    selectItem,
  } = useCombobox(t2)

  const t3 = selectedItem ? selectedItem : 'black'
  let t4
  if ($[4] !== t3) {
    t4 = {fontWeight: 'bolder', color: t3}
    $[4] = t3
    $[5] = t4
  } else {
    t4 = $[5]
  }
  let t5
  if ($[6] !== getLabelProps) {
    t5 = getLabelProps()
    $[6] = getLabelProps
    $[7] = t5
  } else {
    t5 = $[7]
  }
  let t6
  if ($[8] !== t4 || $[9] !== t5) {
    t6 = (
      <label style={t4} {...t5}>
        Choose an element:
      </label>
    )
    $[8] = t4
    $[9] = t5
    $[10] = t6
  } else {
    t6 = $[10]
  }
  let t7
  if ($[11] === Symbol.for('react.memo_cache_sentinel')) {
    t7 = {padding: '4px'}
    $[11] = t7
  } else {
    t7 = $[11]
  }
  let t8
  if ($[12] !== getInputProps) {
    t8 = getInputProps()
    $[12] = getInputProps
    $[13] = t8
  } else {
    t8 = $[13]
  }
  let t9
  if ($[14] !== t8) {
    t9 = <input style={t7} {...t8} data-testid="combobox-input" />
    $[14] = t8
    $[15] = t9
  } else {
    t9 = $[15]
  }
  let t10
  if ($[16] === Symbol.for('react.memo_cache_sentinel')) {
    t10 = {padding: '4px 8px'}
    $[16] = t10
  } else {
    t10 = $[16]
  }
  let t11
  if ($[17] !== getToggleButtonProps) {
    t11 = getToggleButtonProps()
    $[17] = getToggleButtonProps
    $[18] = t11
  } else {
    t11 = $[18]
  }
  let t12
  if ($[19] !== isOpen) {
    t12 = isOpen ? <>↑</> : <>↓</>
    $[19] = isOpen
    $[20] = t12
  } else {
    t12 = $[20]
  }
  let t13
  if ($[21] !== t11 || $[22] !== t12) {
    t13 = (
      <button
        style={t10}
        aria-label="toggle menu"
        data-testid="combobox-toggle-button"
        {...t11}
      >
        {t12}
      </button>
    )
    $[21] = t11
    $[22] = t12
    $[23] = t13
  } else {
    t13 = $[23]
  }
  let t14
  if ($[24] === Symbol.for('react.memo_cache_sentinel')) {
    t14 = {padding: '4px 8px'}
    $[24] = t14
  } else {
    t14 = $[24]
  }
  let t15
  if ($[25] !== selectItem) {
    t15 = (
      <button
        style={t14}
        aria-label="clear selection"
        data-testid="clear-button"
        onClick={() => selectItem(null)}
      >
        ✗
      </button>
    )
    $[25] = selectItem
    $[26] = t15
  } else {
    t15 = $[26]
  }
  let t16
  if ($[27] !== t13 || $[28] !== t15 || $[29] !== t9) {
    t16 = (
      <div>
        {t9}
        {t13}
        {t15}
      </div>
    )
    $[27] = t13
    $[28] = t15
    $[29] = t9
    $[30] = t16
  } else {
    t16 = $[30]
  }
  let t17
  if ($[31] !== getMenuProps) {
    t17 = getMenuProps()
    $[31] = getMenuProps
    $[32] = t17
  } else {
    t17 = $[32]
  }
  let t18
  if (
    $[33] !== getItemProps ||
    $[34] !== highlightedIndex ||
    $[35] !== inputItems ||
    $[36] !== isOpen
  ) {
    t18 = isOpen
      ? inputItems.map((item_0, index) => (
          <li
            style={{
              padding: '4px',
              backgroundColor:
                highlightedIndex === index ? '#bde4ff' : undefined,
            }}
            key={`${item_0}${index}`}
            {...getItemProps({
              item: item_0,
              index,
              'data-testid': `downshift-item-${index}`,
            })}
          >
            {item_0}
          </li>
        ))
      : null
    $[33] = getItemProps
    $[34] = highlightedIndex
    $[35] = inputItems
    $[36] = isOpen
    $[37] = t18
  } else {
    t18 = $[37]
  }
  let t19
  if ($[38] !== t17 || $[39] !== t18) {
    t19 = (
      <ul {...t17} className="menu">
        {t18}
      </ul>
    )
    $[38] = t17
    $[39] = t18
    $[40] = t19
  } else {
    t19 = $[40]
  }
  let t20
  if ($[41] !== t16 || $[42] !== t19 || $[43] !== t6) {
    t20 = (
      <div className="container">
        {t6}
        {t16}
        {t19}
      </div>
    )
    $[41] = t16
    $[42] = t19
    $[43] = t6
    $[44] = t20
  } else {
    t20 = $[44]
  }
  return t20
}
