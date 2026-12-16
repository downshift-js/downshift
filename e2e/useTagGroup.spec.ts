import {test, expect} from '@playwright/test'

test.describe('useTagGroup', () => {
  // The tags that can be focused and removed. Blue, between Green and Orange,
  // is disabled.
  const colors = ['Black', 'Red', 'Green', 'Orange']
  const disabledColor = 'Blue'

  test.beforeEach(async ({page}) => {
    await page.goto('/useTagGroup')
    await expect(
      page.getByRole('listbox', {name: /colors example/i}),
    ).toBeVisible()
    await expect(page.getByRole('option')).toHaveCount(5)
  })

  test('clicks a tag and navigates with circular arrow keys', async ({
    page,
  }) => {
    await page.getByRole('option', {name: /Black/i}).click()
    await expect(page.getByRole('option', {name: /Black/i})).toBeFocused()

    // Arrow Right navigation through all tags. Blue is disabled, so it is
    // skipped between Green and Orange.
    // eslint-disable-next-line no-await-in-loop
    for (let index = 0; index < colors.length; index++) {
      const nextIndex = (index + 1) % colors.length
      // eslint-disable-next-line no-await-in-loop
      await page.keyboard.press('ArrowRight')
      // eslint-disable-next-line no-await-in-loop
      await expect(
        page.getByRole('option', {name: colors[nextIndex]}),
      ).toBeFocused()
    }

    // Arrow Left navigation through all tags (circular)
    // eslint-disable-next-line no-await-in-loop
    for (let index = colors.length - 1; index >= 0; index--) {
      const prevIndex = (index + colors.length) % colors.length
      // eslint-disable-next-line no-await-in-loop
      await page.keyboard.press('ArrowLeft')
      // eslint-disable-next-line no-await-in-loop
      await expect(
        page.getByRole('option', {name: colors[prevIndex]}),
      ).toBeFocused()
    }

    // Circular on the left
    await page.keyboard.press('ArrowLeft')
    await expect(
      page.getByRole('option', {name: colors[colors.length - 1]}),
    ).toBeFocused()
  })

  test('deletes a tag using Delete and Backspace', async ({page}) => {
    await page.getByRole('option', {name: /Red/i}).click()

    await page.keyboard.press('Delete')
    await expect(page.getByRole('option')).toHaveCount(4)
    await expect(page.getByRole('option', {name: /Green/i})).toBeFocused()

    // Blue, the next tag, is disabled, so focus moves past it to Orange.
    await page.keyboard.press('Backspace')
    await expect(page.getByRole('option')).toHaveCount(3)
    await expect(page.getByRole('option', {name: /Orange/i})).toBeFocused()
  })

  test('focuses the tag group after deleting the last tag that can be removed', async ({
    page,
  }) => {
    await page.getByRole('option', {name: /Black/i}).click()

    // eslint-disable-next-line no-await-in-loop
    for (let count = colors.length; count > 0; count--) {
      // eslint-disable-next-line no-await-in-loop
      await page.keyboard.press('Delete')
    }

    await expect(page.getByRole('option')).toHaveCount(1)
    await expect(page.getByRole('option', {name: disabledColor})).toBeVisible()
    await expect(
      page.getByRole('listbox', {name: /colors example/i}),
    ).toBeFocused()
  })

  test('removes a tag via remove button', async ({page}) => {
    const greenOption = page.getByRole('option', {name: /Green/i})
    await greenOption.getByRole('button', {name: /remove/i}).click()

    // Blue, the next tag, is disabled, so focus moves past it to Orange.
    await expect(page.getByRole('option')).toHaveCount(4)
    await expect(page.getByRole('option', {name: /Orange/i})).toBeFocused()
  })

  test('adds a tag from the list', async ({page}) => {
    await page.getByRole('option', {name: /Red/i}).click()
    await page.getByRole('button', {name: /Lime/i}).click()

    await expect(page.getByRole('option')).toHaveCount(6)
    await expect(page.getByRole('option', {name: /Lime/i})).toBeVisible()
  })

  test('does not focus or remove the disabled tag', async ({page}) => {
    const disabledTag = page.getByRole('option', {name: disabledColor})

    await expect(disabledTag).toHaveAttribute('aria-disabled', 'true')

    // Playwright does not click elements with aria-disabled="true" unless
    // forced, but a user can still click them.
    await disabledTag.click({force: true})
    await expect(disabledTag).not.toBeFocused()

    // Black is still the active tag, and keys pressed after the click do not
    // remove it.
    await page.keyboard.press('Delete')
    await expect(page.getByRole('option')).toHaveCount(5)

    await disabledTag
      .getByRole('button', {name: /remove/i})
      .click({force: true})
    await expect(page.getByRole('option')).toHaveCount(5)
    await expect(disabledTag).toBeVisible()
  })
})
