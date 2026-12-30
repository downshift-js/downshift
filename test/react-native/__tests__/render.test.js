import {Text, TextInput, View} from 'react-native'
import * as React from 'react'
import {render, screen} from '@testing-library/react-native'

import Downshift from '../../../dist/downshift.native.cjs.cjs'

const RootView = ({innerRef, ...rest}) => <View ref={innerRef} {...rest} />

const renderChildren = ({getRootProps, getInputProps, getItemProps}) => (
  <RootView {...getRootProps({refKey: 'innerRef'})}>
    <TextInput {...getInputProps()} />
    <View>
      <Text {...getItemProps({item: 'foo', index: 0})}>foo</Text>
      <Text {...getItemProps({item: 'bar', index: 1})}>bar</Text>
    </View>
  </RootView>
)

test('renders with React Native components', async () => {
  const childrenSpy = jest.fn(renderChildren)
  await render(<Downshift>{childrenSpy}</Downshift>)
  expect(childrenSpy).toHaveBeenCalledWith(
    expect.objectContaining({
      isOpen: false,
      highlightedIndex: null,
      selectedItem: null,
      inputValue: '',
    }),
  )
  expect(screen.toJSON()).toMatchSnapshot()
})

test('can use children instead of render prop', async () => {
  const childrenSpy = jest.fn(renderChildren)
  await render(<Downshift>{childrenSpy}</Downshift>)
  expect(childrenSpy).toHaveBeenCalledTimes(1)
})

/*
 eslint
  react/prop-types: 0,
  import/extensions: 0,
  import/no-unresolved: 0
 */
