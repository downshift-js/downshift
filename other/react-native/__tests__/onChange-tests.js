import {Text, TextInput, View} from 'react-native'
import * as React from 'react'
import {fireEvent, render, screen} from '@testing-library/react-native'

import Downshift from '../../../dist/downshift.native.cjs.cjs'

const RootView = ({innerRef, ...rest}) => <View ref={innerRef} {...rest} />

function renderDownshift(inputProps) {
  return render(
    <Downshift>
      {({getRootProps, getInputProps, getItemProps}) => (
        <RootView {...getRootProps({refKey: 'innerRef'})}>
          <TextInput
            {...getInputProps({placeholder: 'Choose a fruit', ...inputProps})}
          />
          <View>
            <Text {...getItemProps({item: 'foo', index: 0})}>foo</Text>
            <Text {...getItemProps({item: 'bar', index: 1})}>bar</Text>
          </View>
        </RootView>
      )}
    </Downshift>,
  )
}

test('calls onChange when TextInput changes values', async () => {
  const onChange = jest.fn()
  await renderDownshift({onChange})
  const input = screen.getByPlaceholderText('Choose a fruit')

  const fakeEvent = {nativeEvent: {text: 'foobar'}}
  await fireEvent(input, 'change', fakeEvent)

  expect(onChange).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenCalledWith(fakeEvent)
  expect(input).toHaveDisplayValue('foobar')
})

test('calls onChangeText when TextInput changes values', async () => {
  const onChangeText = jest.fn()
  await renderDownshift({onChangeText})
  const input = screen.getByPlaceholderText('Choose a fruit')

  await fireEvent.changeText(input, 'foobar')

  expect(onChangeText).toHaveBeenCalledTimes(1)
  expect(onChangeText).toHaveBeenCalledWith('foobar')
  expect(input).toHaveDisplayValue('foobar')
})

// no-await-sync-events predates RNTL 14, where fireEvent is async.
/*
 eslint
  react/prop-types: 0,
  import/extensions: 0,
  import/no-unresolved: 0,
  testing-library/no-await-sync-events: 0
 */
