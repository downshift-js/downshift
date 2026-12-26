import {Text, TextInput, View} from 'react-native'
import * as React from 'react'
import {act, fireEvent, render, screen} from '@testing-library/react-native'

import Downshift from '../../../dist/downshift.native.cjs.cjs'

const RootView = ({innerRef, ...rest}) => <View ref={innerRef} {...rest} />

test('calls onBlur and does not crash when there is no document', async () => {
  jest.useFakeTimers()
  const onBlur = jest.fn()

  await render(
    <Downshift>
      {({getRootProps, getInputProps, getItemProps}) => (
        <RootView {...getRootProps({refKey: 'innerRef'})}>
          <TextInput
            {...getInputProps({placeholder: 'Choose a fruit', onBlur})}
          />
          <View>
            <Text {...getItemProps({item: 'foo', index: 0})}>foo</Text>
            <Text {...getItemProps({item: 'bar', index: 1})}>bar</Text>
          </View>
        </RootView>
      )}
    </Downshift>,
  )

  await fireEvent(screen.getByPlaceholderText('Choose a fruit'), 'blur', {
    nativeEvent: {},
  })
  // Downshift handles the blur in a timeout, so run it to catch any crash.
  await act(() => jest.runAllTimers())

  expect(onBlur).toHaveBeenCalledTimes(1)
  jest.useRealTimers()
})

// no-await-sync-events predates RNTL 14, where fireEvent is async.
/*
 eslint
  react/prop-types: 0,
  import/extensions: 0,
  import/no-unresolved: 0,
  testing-library/no-await-sync-events: 0
 */
