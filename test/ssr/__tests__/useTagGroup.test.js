import {
  books,
  expectNoWarnings,
  renderAndHydrate,
} from './utils/renderAndHydrate'

const createTagGroup = (React, {useTagGroup}) =>
  function TagGroup() {
    const {getTagGroupProps, getTagProps, getTagRemoveProps, items} =
      useTagGroup({initialItems: books})

    return (
      <div {...getTagGroupProps({'aria-label': 'Favorite books'})}>
        {items.map((item, index) => (
          <span key={item} {...getTagProps({index})}>
            {item}
            <button {...getTagRemoveProps({index, 'aria-label': 'remove'})} />
          </span>
        ))}
      </div>
    )
  }

test('hydrates and works', () => {
  const {screen, click} = renderAndHydrate(createTagGroup)
  const getTags = () =>
    screen.getAllByRole('option').map(tag => tag.textContent)

  expect(getTags()).toEqual(['Dune', 'Emma', 'Ulysses'])

  click(screen.getAllByRole('button')[1])

  expect(getTags()).toEqual(['Dune', 'Ulysses'])
  expectNoWarnings()
})
