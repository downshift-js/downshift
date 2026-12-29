import {
  books,
  expectNoWarnings,
  renderAndHydrate,
} from './utils/renderAndHydrate'

const createTagGroup = (React, {useTagGroup}) =>
  function TagGroup() {
    const {
      getTagCellProps,
      getTagGroupProps,
      getTagProps,
      getTagRemoveProps,
      items,
    } = useTagGroup({initialItems: books})

    return (
      <div {...getTagGroupProps({'aria-label': 'Favorite books'})}>
        {items.map((item, index) => (
          <span key={item} {...getTagProps({index})}>
            <span {...getTagCellProps()}>
              {item}
              <button {...getTagRemoveProps({index, 'aria-label': 'remove'})} />
            </span>
          </span>
        ))}
      </div>
    )
  }

test('hydrates and works', () => {
  const {screen, click} = renderAndHydrate(createTagGroup)
  const getTags = () => screen.getAllByRole('row').map(tag => tag.textContent)

  expect(getTags()).toEqual(['Dune', 'Emma', 'Ulysses'])
  // Hydration keeps the server's attributes, so the active tag was already in
  // the tab order before it.
  expect(screen.getAllByRole('row')[0]).toHaveAttribute('tabindex', '0')

  click(screen.getAllByRole('button')[1])

  expect(getTags()).toEqual(['Dune', 'Ulysses'])
  expectNoWarnings()
})
