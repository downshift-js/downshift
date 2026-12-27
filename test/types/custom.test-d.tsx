import * as React from 'react'
import Downshift, {ControllerStateAndHelpers} from '../..'

type Item = string

interface Props {}

interface State {
  items: Array<Item>
}

const CustomList: React.FunctionComponent<
  React.PropsWithChildren<{isOpen: boolean}>
> = ({isOpen, children}) => (
  <div className={isOpen ? 'open' : ''}>{children}</div>
)

const CustomListItem: React.FunctionComponent<
  React.PropsWithChildren<{isSelected: boolean}>
> = ({isSelected, children}) => (
  <div className={isSelected ? 'selected' : ''}>{children}</div>
)

export default class App extends React.Component<Props, State> {
  state: State = {
    items: ['apple', 'orange', 'carrot'],
  }

  onChange = (selectedItem: Item) => {
    console.log('selectedItem', selectedItem)
  }

  render() {
    const items = this.state.items
    const initialSelectedItem = this.state.items[0]

    return (
      <Downshift initialSelectedItem={initialSelectedItem}>
        {({
          getToggleButtonProps,
          getItemProps,
          selectedItem,
          isOpen,
        }: ControllerStateAndHelpers<Item>) => (
          <div style={{position: 'relative'}}>
            <div {...getToggleButtonProps()}>{selectedItem}</div>
            <CustomList isOpen={isOpen}>
              {items.map((item, index) => (
                <CustomListItem
                  key={index}
                  {...getItemProps({
                    item,
                    index,
                    isSelected: selectedItem === item,
                  })}
                >
                  {item}
                </CustomListItem>
              ))}
            </CustomList>
          </div>
        )}
      </Downshift>
    )
  }
}

// Usage the public types must reject. Never rendered: `tsc` checks it, and
// fails with "Unused '@ts-expect-error' directive" if a line here compiles.
export function RejectedUsage(helpers: ControllerStateAndHelpers<Item>) {
  // @ts-expect-error highlightedIndex is null when nothing is highlighted.
  helpers.highlightedIndex.toFixed()
  // @ts-expect-error getItemProps needs the item.
  helpers.getItemProps({index: 0})
}
