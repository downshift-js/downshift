import * as React from 'react'
import Downshift, {StateChangeOptions} from '../..'

type Item = string

interface Props {}

interface State {
  items: Array<Item>
}

export default class App extends React.Component<Props, State> {
  state: State = {
    items: ['apple', 'orange', 'carrot'],
  }

  onChange = (selectedItem: Item | null) => {
    console.log('selectedItem', selectedItem)
  }

  onUserAction = (changes: StateChangeOptions<Item>) => {
    console.log('type', changes.type)
  }

  render() {
    const items = this.state.items

    return (
      <Downshift onChange={this.onChange}>
        {({
          getToggleButtonProps,
          getInputProps,
          getItemProps,
          getLabelProps,
          getRootProps,
          getMenuProps,
          isOpen,
          inputValue,
          selectedItem,
          highlightedIndex,
        }) => {
          return (
            <div>
              <div {...getRootProps({}, {})}></div>
              <label {...getLabelProps()}>Hello:</label>
              <label {...getLabelProps()}>Hello:</label>
              <input
                {...getInputProps({
                  placeholder: 'Favorite color ?',
                })}
              />
              <button {...getToggleButtonProps()} />
              {isOpen ? (
                <div style={{border: '1px solid #ccc'}} {...getMenuProps()}>
                  {items
                    .filter(
                      i =>
                        !inputValue ||
                        i.toLowerCase().includes(inputValue.toLowerCase()),
                    )
                    .map((item, index: number) => (
                      <div
                        {...getItemProps({item, index})}
                        key={item}
                        style={{
                          backgroundColor:
                            highlightedIndex === index ? 'gray' : 'white',
                          fontWeight: selectedItem === item ? 'bold' : 'normal',
                        }}
                      >
                        {item}
                      </div>
                    ))}
                </div>
              ) : null}
            </div>
          )
        }}
      </Downshift>
    )
  }
}

// Usage the public types must reject. Never rendered: `tsc` checks it, and
// fails with "Unused '@ts-expect-error' directive" if a line here compiles.
export function RejectedUsage(changes: StateChangeOptions<Item>) {
  // @ts-expect-error a change only carries the state that changed.
  changes.selectedItem.toUpperCase()
  // @ts-expect-error type is one of Downshift's stateChangeTypes.
  changes.type = 'clickItem'
}
