import {
  books,
  expectNoWarnings,
  renderAndHydrate,
} from './utils/renderAndHydrate'

const createCombobox = (React, {useCombobox}) =>
  function Combobox() {
    const {
      getInputProps,
      getItemProps,
      getLabelProps,
      getMenuProps,
      getToggleButtonProps,
      isOpen,
    } = useCombobox({
      items: books,
      initialIsOpen: true,
      initialHighlightedIndex: 1,
    })

    return (
      <div>
        <label {...getLabelProps()}>Favorite book</label>
        <input {...getInputProps()} />
        <button {...getToggleButtonProps({'aria-label': 'toggle menu'})} />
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
  const {screen, click} = renderAndHydrate(createCombobox)
  const input = screen.getByRole('combobox')

  expect(input).toHaveFocus()
  expect(input).toHaveAttribute('aria-expanded', 'true')

  click(screen.getByRole('option', {name: 'Ulysses'}))

  expect(input).toHaveValue('Ulysses')
  expect(input).toHaveAttribute('aria-expanded', 'false')
  expectNoWarnings()
})
