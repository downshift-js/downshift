import {Pressable, Text, View} from 'react-native'
import * as React from 'react'
import {render, screen, userEvent} from '@testing-library/react-native'

import {useTagGroup} from '../../../dist/downshift.native.cjs.cjs'

const books = ['Dune', 'Emma', 'Ulysses']

function TagGroup({tagProps, tagRemoveProps, ...props}) {
  const {
    items,
    getTagGroupProps,
    getTagProps,
    getTagCellProps,
    getTagRemoveProps,
  } = useTagGroup({initialItems: books, ...props})

  return (
    <View {...getTagGroupProps({'aria-label': 'Favorite books'})}>
      {items.map((item, index) => (
        <Pressable key={item} {...getTagProps({index, ...tagProps})}>
          <View {...getTagCellProps()}>
            <Text>{item}</Text>
            <Pressable
              {...getTagRemoveProps({
                index,
                'aria-label': `remove ${item}`,
                ...tagRemoveProps,
              })}
            >
              <Text aria-hidden>✕</Text>
            </Pressable>
          </View>
        </Pressable>
      ))}
    </View>
  )
}

beforeEach(() => {
  // A press takes at least 130ms in React Native.
  jest.useFakeTimers()
  jest.spyOn(console, 'error')
})

afterEach(() => {
  const {calls} = console.error.mock
  // Clean up before the check, so that a failure stays in its own test.
  console.error.mockRestore()
  jest.useRealTimers()
  expect(calls).toEqual([])
})

test('makes a tag active when pressing it', async () => {
  const user = userEvent.setup()
  const onStateChange = jest.fn()
  await render(<TagGroup onStateChange={onStateChange} />)

  await user.press(screen.getByText('Emma'))

  expect(onStateChange).toHaveBeenCalledTimes(1)
  expect(onStateChange).toHaveBeenCalledWith({
    type: useTagGroup.stateChangeTypes.TagClick,
    activeIndex: 1,
  })
})

test('removes a tag when pressing its remove button', async () => {
  const user = userEvent.setup()
  const onStateChange = jest.fn()
  await render(
    <TagGroup initialActiveIndex={2} onStateChange={onStateChange} />,
  )

  await user.press(screen.getByLabelText('remove Dune'))

  expect(screen.queryByText('Dune')).not.toBeOnTheScreen()
  expect(screen.getAllByRole('row')).toHaveLength(2)
  // The button is inside the tag, but only the button is pressed.
  expect(onStateChange).toHaveBeenCalledTimes(1)
  expect(onStateChange).toHaveBeenCalledWith({
    type: useTagGroup.stateChangeTypes.TagRemoveClick,
    activeIndex: 0,
    items: ['Emma', 'Ulysses'],
  })
})

test('calls the onPress handlers from the user and its own', async () => {
  const user = userEvent.setup()
  const calls = []
  await render(
    <TagGroup
      tagProps={{onPress: () => calls.push('tag onPress')}}
      tagRemoveProps={{onPress: () => calls.push('remove onPress')}}
      onStateChange={({type}) => calls.push(type)}
    />,
  )

  await user.press(screen.getByText('Emma'))
  await user.press(screen.getByLabelText('remove Emma'))

  expect(calls).toEqual([
    'tag onPress',
    useTagGroup.stateChangeTypes.TagClick,
    'remove onPress',
    useTagGroup.stateChangeTypes.TagRemoveClick,
  ])
})

// This works only if the handlers from the user run first.
test('skips its own onPress when nativeEvent.preventDownshiftDefault is set', async () => {
  const user = userEvent.setup()
  const onStateChange = jest.fn()
  const onPress = jest.fn(event => {
    event.nativeEvent.preventDownshiftDefault = true
  })
  await render(
    <TagGroup
      tagProps={{onPress}}
      tagRemoveProps={{onPress}}
      onStateChange={onStateChange}
    />,
  )

  await user.press(screen.getByText('Emma'))
  await user.press(screen.getByLabelText('remove Emma'))

  expect(onPress).toHaveBeenCalledTimes(2)
  expect(onStateChange).not.toHaveBeenCalled()
  expect(screen.getAllByRole('row')).toHaveLength(books.length)
})

test('ignores presses on a disabled tag and its remove button', async () => {
  const user = userEvent.setup()
  const onPress = jest.fn()
  const onStateChange = jest.fn()
  await render(
    <TagGroup
      isItemDisabled={item => item === 'Emma'}
      tagProps={{onPress}}
      tagRemoveProps={{onPress}}
      onStateChange={onStateChange}
    />,
  )
  const [dune, emma] = screen.getAllByRole('row')

  expect(dune).toBeEnabled()
  expect(emma).toBeDisabled()

  await user.press(emma)
  await user.press(screen.getByLabelText('remove Emma'))

  expect(onPress).not.toHaveBeenCalled()
  expect(onStateChange).not.toHaveBeenCalled()
  expect(screen.getAllByRole('row')).toHaveLength(books.length)
})

/*
 eslint
  react/prop-types: 0,
  import/extensions: 0,
  import/no-unresolved: 0
 */
