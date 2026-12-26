import { expect } from '@playwright/test'
import { test, overlay } from './helpers.mjs'

test.describe('1.x compatibility', () => {
  for (const layout of ['flex', 'grid']) {
    test(layout + ' gets direct children back after loading', async ({ page, render }) => {
      await page.locator('#app').evaluate((el, display) => { el.style.display = display }, layout)
      const update = loading => render({ scenario: 'layout', loading })
      await update(false)
      const direct = page.locator('#app > .item')
      await expect(direct).toHaveCount(2)
      const before = await page.locator('#second').boundingBox()
      await update(true)
      await expect(page.locator('#app > div > .item')).toHaveCount(2)
      await update(false)
      await expect(direct).toHaveCount(2)
      expect(await page.locator('#second').boundingBox()).toEqual(before)
    })
  }

  test('loading wrapper keeps its original dimensions and flex sizing', async ({ page, render }) => {
    await page.locator('#app').evaluate(el => { el.style.cssText = 'width:360px;height:180px;display:flex' })
    await render({ loading: true })
    const wrapper = page.locator('#app > div')
    await expect(wrapper).toHaveCSS('width', '360px')
    await expect(wrapper).toHaveCSS('height', '180px')
    await expect(wrapper).toHaveCSS('flex', '1 0 auto')
  })

  test('a descendant can override the legacy background variable', async ({ page, render }) => {
    await render({ loading: true, color: 'red' })
    const target = page.locator('#target')
    await target.evaluate(el => el.style.setProperty('--background', 'lime'))
    expect((await overlay(target)).color).toBe('rgb(0, 255, 0)')
    expect((await overlay(page.locator('#other'))).color).toBe('rgb(255, 0, 0)')
  })

  test('color takes precedence over wrapper style until removed', async ({ page, render }) => {
    const style = { '--background': 'blue' }
    await render({ loading: true, color: 'red', style })
    const target = page.locator('#target')
    expect((await overlay(target)).color).toBe('rgb(255, 0, 0)')
    await render({ loading: true, style })
    expect((await overlay(target)).color).toBe('rgb(0, 0, 255)')
  })

  test('outer loading covers the descendants of a wrapperless idle child', async ({ page, render }) => {
    await render({ scenario: 'nested', loading: true, color: 'red', inner: { loading: false } })
    expect(await overlay(page.locator('#second'))).toMatchObject({ visible: true, color: 'rgb(255, 0, 0)' })
  })

  test('nested active wrappers select their own background', async ({ page, render }) => {
    await render({ scenario: 'nested', loading: true, color: 'red', inner: { loading: true, color: 'blue' } })
    expect((await overlay(page.locator('#first'))).color).toBe('rgb(255, 0, 0)')
    expect((await overlay(page.locator('#second'))).color).toBe('rgb(0, 0, 255)')
  })

  test('outer disableAnimation applies to all marked descendants', async ({ page, render }) => {
    await render({ scenario: 'nested', loading: true, disableAnimation: true, inner: { loading: true } })
    expect((await overlay(page.locator('#second'))).animation).toBe('none')
  })

  test('the overlay leaves control semantics to the application', async ({ page, render }) => {
    await render({ scenario: 'state', loading: true })
    const button = page.getByRole('button')
    await expect(button).toBeEnabled()
    await expect(button).toHaveCSS('visibility', 'visible')
    await button.press('Enter')
    await expect(button).toHaveText('1')
    await button.click()
    await expect(button).toHaveText('2')
    await button.evaluate(el => { el.disabled = true })
    await expect(button).toBeDisabled()
  })

  test('reduced motion stops the gradient', async ({ page, render }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await render({ loading: true })
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
    const target = await overlay(page.locator('#target'))
    expect(target.animation).toBe('none')
  })

  test('mixing ESM and CommonJS injects one stylesheet', async ({ page, render }) => {
    await render({ loading: true })
    const count = () => page.evaluate(() => Array.from(document.styleSheets).filter(sheet =>
      Array.from(sheet.cssRules).some(rule => rule.cssText.includes('--background'))
    ).length)
    expect(await count()).toBe(1)
    await page.evaluate(() => window.loadCommonJS())
    const total = await count()
    expect(total).toBe(1)
  })

  test('loading preserves absolute positioning', async ({ page, render }) => {
    await render({ loading: false })
    await page.addStyleTag({ content: '.positioned { position: absolute; left: 30px; }' })
    const target = page.locator('#target')
    await expect(target).toHaveCSS('position', 'absolute')
    await render({ loading: true })
    const position = await target.evaluate(el => getComputedStyle(el).position)
    expect(position).toBe('absolute')
    await expect(target).toHaveCSS('left', '30px')
  })

  test('an overlay stays behind an application dialog', async ({ page, render }) => {
    await render({ loading: true })
    await expect(page.locator('#target')).toHaveCSS('isolation', 'isolate')
    const top = await page.evaluate(() => {
      const dialog = document.createElement('div')
      dialog.id = 'dialog'
      dialog.style.cssText = 'position:fixed;inset:0;z-index:1000;background:white'
      document.body.appendChild(dialog)
      return document.elementFromPoint(20, 20).id
    })
    expect(top).toBe('dialog')
  })
})

test('painted overlays cover text and buttons in the loading wrapper', async ({ page, render }) => {
  for (const [scenario, selector] of [['state', 'button'], ['default', '#target']]) {
    await render({ scenario, loading: true, disableAnimation: true, color: 'red' })
    const target = page.locator(selector)
    const box = await target.boundingBox()
    // Sample the rendered pixels, since a computed pseudo-element may not be painted.
    const png = await page.screenshot({ clip: box })
    const center = await page.evaluate(async base64 => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + base64
      await image.decode()
      const context = document.createElement('canvas').getContext('2d')
      context.drawImage(image, -Math.floor(image.width / 2), -Math.floor(image.height / 2))
      return Array.from(context.getImageData(0, 0, 1, 1).data)
    }, png.toString('base64'))
    expect(center).toEqual([255, 0, 0, 255])
  }
})
