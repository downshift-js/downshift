// Tell Babel to transform JSX into preact.h() calls:
/** @jsx preact.h */
/*
eslint-disable
react/prop-types,
no-console,
react/display-name,
import/extensions,
import/no-unresolved
*/

/*
Testing the preact version is a tiny bit complicated because
we need the preact build (the one that imports 'preact' rather
than 'react') otherwise things don't work very well.
So there's a script `test.build` which will run the cjs build
for preact before running this test.
 */

import '@testing-library/jest-dom'
import preact from 'preact'
import {fireEvent, render, screen} from '@testing-library/preact'
import Downshift, {useSelect} from 'downshift/preact'

test('works with preact', () => {
  const childrenSpy = jest.fn(({getInputProps, getItemProps}) => (
    <div>
      <input {...getInputProps()} />
      <div>
        <div {...getItemProps({item: 'foo', index: 0})}>foo</div>
        <div {...getItemProps({item: 'bar', index: 1})}>bar</div>
      </div>
    </div>
  ))
  const ui = <Downshift>{childrenSpy}</Downshift>
  render(ui)
  expect(childrenSpy).toHaveBeenCalledWith(
    expect.objectContaining({
      isOpen: false,
      highlightedIndex: null,
      selectedItem: null,
      inputValue: '',
    }),
  )
})

test('can render a composite component', () => {
  const Div = ({innerRef, ...props}) => <div {...props} ref={innerRef} />
  const childrenSpy = jest.fn(({getRootProps}) => (
    <Div {...getRootProps({refKey: 'innerRef'})} />
  ))
  const ui = <Downshift>{childrenSpy}</Downshift>
  render(ui)
  expect(childrenSpy).toHaveBeenCalledWith(
    expect.objectContaining({
      isOpen: false,
      highlightedIndex: null,
      selectedItem: null,
      inputValue: '',
    }),
  )
})

test('getInputProps composes onChange with onInput', () => {
  const onChange = jest.fn()
  const onInput = jest.fn()
  const Input = jest.fn(props => <input {...props} />)
  const {ui} = setup({
    children({getInputProps}) {
      return (
        <div>
          <Input {...getInputProps({onChange, onInput})} />
        </div>
      )
    },
  })
  render(ui)
  expect(Input).toHaveBeenCalledTimes(1)
  const [[firstArg]] = Input.mock.calls
  expect(firstArg).toMatchObject({
    onInput: expect.any(Function),
  })
  expect(firstArg.onChange).toBeUndefined()
  const fakeEvent = {defaultPrevented: false, target: {value: ''}}
  firstArg.onInput(fakeEvent)
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenCalledWith(fakeEvent)
  expect(onInput).toHaveBeenCalledTimes(1)
  expect(onInput).toHaveBeenCalledWith(fakeEvent)
})

test('can use children instead of render prop', () => {
  const childrenSpy = jest.fn()
  render(<Downshift>{childrenSpy}</Downshift>)
  expect(childrenSpy).toHaveBeenCalledTimes(1)
})

test('hooks work with preact', () => {
  const items = ['foo', 'bar']
  function Select() {
    const {selectedItem, getToggleButtonProps, getMenuProps, getItemProps} =
      useSelect({items})

    return (
      <div>
        <div {...getToggleButtonProps()}>{selectedItem}</div>
        <ul {...getMenuProps()}>
          {items.map((item, index) => (
            <li key={item} {...getItemProps({item, index})}>
              {item}
            </li>
          ))}
        </ul>
      </div>
    )
  }
  render(<Select />)
  const toggleButton = screen.getByRole('combobox')

  fireEvent.click(toggleButton)
  expect(toggleButton).toHaveAttribute('aria-expanded', 'true')

  fireEvent.click(screen.getByRole('option', {name: 'bar'}))
  expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
  expect(toggleButton).toHaveTextContent('bar')
})

function setup({children = () => <div />, ...props} = {}) {
  let renderArg
  const childrenSpy = jest.fn(controllerArg => {
    renderArg = controllerArg
    return children(controllerArg)
  })
  const ui = <Downshift {...props}>{childrenSpy}</Downshift>
  return {childrenSpy, ui, ...renderArg}
}
