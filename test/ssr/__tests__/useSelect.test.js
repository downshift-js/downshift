import {
  books,
  expectNoWarnings,
  renderAndHydrate,
} from './utils/renderAndHydrate'

const createSelect = (React, {useSelect}) =>
  function Select() {
    const {
      getItemProps,
      getLabelProps,
      getMenuProps,
      getToggleButtonProps,
      isOpen,
      selectedItem,
    } = useSelect({
      items: books,
      initialIsOpen: true,
      initialSelectedItem: 'Dune',
    })

    return (
      <div>
        <label {...getLabelProps()}>Favorite book</label>
        <div {...getToggleButtonProps()}>{selectedItem}</div>
        <ul {...getMenuProps()}>
          {(isOpen ? books : []).map((item, index) => (
            <li key={item} {...getItemProps({item, index})}>
              {item}
            </li>
          ))}
        </ul>
      </div>
    )
  }

test('hydrates and works', () => {
  const {screen, click} = renderAndHydrate(createSelect)
  const toggleButton = screen.getByRole('combobox')

  expect(toggleButton).toHaveFocus()
  expect(toggleButton).toHaveTextContent('Dune')
  expect(toggleButton).toHaveAttribute('aria-expanded', 'true')

  click(screen.getByRole('option', {name: 'Ulysses'}))

  expect(toggleButton).toHaveTextContent('Ulysses')
  expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
  expectNoWarnings()
})
