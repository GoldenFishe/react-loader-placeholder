import { expect } from '@playwright/test'
import { test, overlay } from './helpers.mjs'

test.describe('Known issues', { tag: '@known' }, () => {
  for (const layout of ['flex', 'grid']) {
    test(layout + ' keeps items in place during loading', async ({ page, render }) => {
      await page.locator('#app').evaluate((el, display) => { el.style.display = display }, layout)
      const second = page.locator('#second')
      await render({ scenario: 'layout', loading: false })
      const before = await second.boundingBox()
      await render({ scenario: 'layout', loading: true })
      const during = await second.boundingBox()
      test.fail(true, 'The loading wrapper becomes a block and regroups the items')
      expect(during).toEqual(before)
    })
  }

  test('idle nested instance opts out of parent overlays', async ({ page, render }) => {
    await render({ scenario: 'nested', loading: true, inner: { loading: false } })
    expect((await overlay(page.locator('#first'))).visible).toBe(true)
    const child = await overlay(page.locator('#second'))
    test.fail(true, 'The outer descendant selector crosses the inner boundary')
    expect(child.visible).toBe(false)
  })

  test('nested instance can request its own animation', async ({ page, render }) => {
    await render({
      scenario: 'nested', loading: true, disableAnimation: true,
      inner: { loading: true, disableAnimation: false },
    })
    expect((await overlay(page.locator('#first'))).animation).toBe('none')
    const child = await overlay(page.locator('#second'))
    test.fail(true, 'The outer disableAnimation rule also targets the inner instance')
    expect(child.animation).not.toBe('none')
  })

  test('Enter cannot activate an obscured button', async ({ page, render }) => {
    await render({ scenario: 'state', loading: true })
    const button = page.locator('button')
    expect((await overlay(button)).visible).toBe(true)
    await button.focus()
    await page.keyboard.press('Enter')
    const count = await button.textContent()
    test.fail(true, 'The visual overlay leaves keyboard activation enabled')
    expect(count).toBe('0')
  })

  test('pointer cannot activate an obscured button', async ({ page, render }) => {
    await render({ scenario: 'state', loading: true })
    const button = page.locator('button')
    expect((await overlay(button)).visible).toBe(true)
    await button.click()
    const count = await button.textContent()
    test.fail(true, 'Clicking the pseudo-element activates its button')
    expect(count).toBe('0')
  })

  test('reduced motion stops the gradient', async ({ page, render }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await render({ loading: true })
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
    const target = await overlay(page.locator('#target'))
    test.fail(true, 'Only the disableAnimation prop stops the animation')
    expect(target.animation).toBe('none')
  })

  test('mixing ESM and CommonJS injects one stylesheet', async ({ page, render }) => {
    await render({ loading: true })
    const count = () => page.evaluate(() => Array.from(document.styleSheets).filter(sheet =>
      Array.from(sheet.cssRules).some(rule => rule.cssText.includes('--react-loader-placeholder-background'))
    ).length)
    expect(await count()).toBe(1)
    await page.evaluate(() => window.loadCommonJS())
    const total = await count()
    test.fail(true, 'Each bundle injects its own copy of the same stylesheet')
    expect(total).toBe(1)
  })

  test('loading preserves absolute positioning', async ({ page, render }) => {
    await render({ loading: false })
    await page.addStyleTag({ content: '.positioned { position: absolute; left: 30px; }' })
    const target = page.locator('#target')
    await target.evaluate(el => el.classList.add('positioned'))
    await expect(target).toHaveCSS('position', 'absolute')
    await render({ loading: true })
    const position = await target.evaluate(el => getComputedStyle(el).position)
    test.fail(true, 'The marker selector forces position: relative')
    expect(position).toBe('absolute')
  })

  test('an overlay stays behind an application dialog', async ({ page, render }) => {
    await render({ loading: true })
    const top = await page.evaluate(() => {
      const dialog = document.createElement('div')
      dialog.id = 'dialog'
      dialog.style.cssText = 'position:fixed;inset:0;z-index:1000;background:white'
      document.body.appendChild(dialog)
      return document.elementFromPoint(20, 20).id
    })
    test.fail(true, 'The overlay uses z-index 99999 outside a local stacking context')
    expect(top).toBe('dialog')
  })
})
