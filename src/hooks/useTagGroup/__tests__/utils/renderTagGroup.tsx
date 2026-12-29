/* eslint-disable testing-library/prefer-screen-queries */
import * as React from 'react'
import {render} from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import useTagGroup from '../..'
import {UseTagGroupProps} from '../../index.types'
import {defaultProps} from './defaultProps'

export function renderTagGroup(
  props: Partial<UseTagGroupProps<string>> = {},
  uiCallback: (ui: React.ReactElement) => React.ReactElement = ui => ui,
) {
  const utils = render(uiCallback(<TagGroup {...defaultProps} {...props} />))
  const user = userEvent.setup()
  const rerender = (newProps: Partial<UseTagGroupProps<string>>) =>
    utils.rerender(uiCallback(<TagGroup {...defaultProps} {...newProps} />))

  function getTags() {
    return utils.getAllByRole('row')
  }

  function getTagGroup() {
    return utils.getByRole('grid')
  }

  function getTagsRemoves() {
    return utils.getAllByRole('button')
  }

  async function clickOnTag(index: number) {
    const tags = getTags()
    const tag = tags[index] as HTMLElement

    await user.click(tag)
  }

  async function clickOnRemoveTag(index: number) {
    const removeButtons = getTagsRemoves()

    await user.click(removeButtons[index] as HTMLElement)
  }

  return {
    ...utils,
    getTags,
    getTagGroup,
    clickOnTag,
    clickOnRemoveTag,
    getTagsRemoves,
    rerender,
    user,
  }
}

export const outsideInputTestId = 'outside-input'

// A renderTagGroup uiCallback that renders an input outside the tag group.
export function withOutsideInput(ui: React.ReactElement) {
  return (
    <>
      <input data-testid={outsideInputTestId} />
      {ui}
    </>
  )
}

function TagGroup(props: Partial<UseTagGroupProps<string>> = {}) {
  const {
    getTagProps,
    getTagCellProps,
    getTagRemoveProps,
    getTagGroupProps,
    items,
    activeIndex,
  } = useTagGroup(props)

  return (
    <div {...getTagGroupProps()} className="tag-group">
      {items.map((color, index) => (
        <span
          className={`${index === activeIndex ? 'selected-tag' : ''} tag`}
          key={color}
          aria-label={color}
          {...getTagProps({index})}
        >
          <span {...getTagCellProps()}>
            {color}
            <button
              className="tag-remove-button"
              {...getTagRemoveProps({index, 'aria-label': 'remove color'})}
            >
              &#10005;
            </button>
          </span>
        </span>
      ))}
    </div>
  )
}
