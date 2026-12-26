import { expect } from '@playwright/test'
import { test, overlay } from './helpers.mjs'

test.describe('Layout and interaction regressions', () => {
  for (const layout of ['flex', 'grid']) {
    test(layout + ' keeps items in place during loading', async ({ page, render }) => {
      await page.locator('#app').evaluate((el, display) => { el.style.display = display }, layout)
      const second = page.locator('#second')
      await render({ scenario: 'layout', loading: false })
      const before = await second.boundingBox()
      await render({ scenario: 'layout', loading: true })
      const during = await second.boundingBox()
      expect(during).toEqual(before)
    })
  }

  test('idle nested instance opts out of parent overlays', async ({ page, render }) => {
    await render({ scenario: 'nested', loading: true, inner: { loading: false } })
    expect((await overlay(page.locator('#first'))).visible).toBe(true)
    const child = await overlay(page.locator('#second'))
    expect(child.visible).toBe(false)
    expect(child.animation).toBe('none')
    await expect(page.locator('#second')).toHaveCSS('visibility', 'visible')
    await expect(page.locator('#second')).toHaveCSS('position', 'static')
    await expect(page.locator('#second')).toHaveCSS('isolation', 'auto')
  })

  test('nested loading hides dynamic children without changing their disabled state', async ({ page, render }) => {
    const inner = loading => render({ scenario: 'nested', loading: true, inner: { loading } })
    await inner(false)
    const target = page.locator('#second')
    await target.evaluate(el => {
      el.innerHTML = '<button>Nested</button>'
      el.firstChild.onclick = () => { el.firstChild.textContent = 'Activated' }
    })
    const button = target.locator('button')
    await button.focus()
    await expect(button).toBeFocused()
    await inner(true)
    await expect(button).toHaveCSS('visibility', 'hidden')
    expect((await overlay(target)).visible).toBe(true)
    expect(await button.evaluate(el => el.disabled)).toBe(false)
    await expect(button).toHaveText('Nested')
    await inner(false)
    await button.focus()
    await expect(button).toBeFocused()
    await expect(button).toHaveCSS('visibility', 'visible')
    await page.keyboard.press('Enter')
    await expect(button).toHaveText('Activated')
  })

  test('nested instance can request its own animation', async ({ page, render }) => {
    await render({
      scenario: 'nested', loading: true, disableAnimation: true,
      inner: { loading: true, disableAnimation: false },
    })
    expect((await overlay(page.locator('#first'))).animation).toBe('none')
    const child = await overlay(page.locator('#second'))
    expect(child.animation).not.toBe('none')
  })

  test('an initially hidden button stays out of tab order until loading ends', async ({ page, render }) => {
    await render({ scenario: 'state', loading: true })
    const button = page.locator('button')
    expect((await overlay(button)).visible).toBe(true)
    await page.keyboard.press('Tab')
    await expect(page.getByLabel('Draft')).toBeFocused()
    await page.keyboard.press('Enter')
    const count = await button.textContent()
    expect(count).toBe('0')
    await render({ scenario: 'state', loading: false })
    await button.press('Enter')
    await expect(button).toHaveText('1')
  })

  test('pointer cannot activate an obscured button', async ({ page, render }) => {
    await render({ scenario: 'state', loading: true })
    const button = page.locator('button')
    expect((await overlay(button)).visible).toBe(true)
    const box = await button.boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    const count = await button.textContent()
    expect(count).toBe('0')
    await render({ scenario: 'state', loading: false })
    await button.click()
    await expect(button).toHaveText('1')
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
      Array.from(sheet.cssRules).some(rule => rule.cssText.includes('--react-loader-placeholder-background'))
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
    await target.evaluate(el => el.classList.add('positioned'))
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

  test('late markers preserve field values and application-owned inert and disabled states', async ({ page, render }) => {
    await render({ loading: true })
    await page.locator('#plain').evaluate(container => {
      container.innerHTML = '<div id="late"><input style="visibility:visible"></div><button inert data-react-loader-placeholder="true">Disabled</button>'
    })
    const late = page.locator('#late')
    const field = late.locator('input')
    const disabled = page.locator('#plain button')
    await field.fill('draft')
    await late.evaluate(el => el.setAttribute('data-react-loader-placeholder', 'true'))
    await expect(late).toHaveCSS('visibility', 'hidden')
    await expect(field).toHaveCSS('visibility', 'hidden')
    expect((await overlay(late)).visible).toBe(true)
    expect(await field.evaluate(input => input.disabled)).toBe(false)
    const forwarded = await field.evaluate(input => {
      const events = []
      for (const type of ['keydown', 'beforeinput', 'paste']) {
        input.addEventListener(type, event => events.push(event.type), { once: true })
        input.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }))
      }
      return events
    })
    expect(forwarded).toEqual(['keydown', 'beforeinput', 'paste'])
    await expect(disabled).toHaveAttribute('inert', '')
    await expect(field).toHaveValue('draft')
    await late.evaluate(el => el.removeAttribute('data-react-loader-placeholder'))
    await field.fill('edited')
    expect((await overlay(late)).visible).toBe(false)
    await field.evaluate(input => { input.disabled = true })
    await late.evaluate(el => el.setAttribute('data-react-loader-placeholder', 'true'))
    expect((await overlay(late)).visible).toBe(true)
    await expect(field).toBeDisabled()
    await render({ loading: false })
    await expect(field).toBeDisabled()
    await expect(disabled).toHaveAttribute('inert', '')
    await expect(field).toHaveValue('edited')
  })

  test('inner instance keeps its own color and motion settings when outer loading ends', async ({ page, render }) => {
    const inner = { loading: true, color: 'blue', disableAnimation: true }
    for (const loading of [true, false, true]) {
      await render({ scenario: 'nested', loading, color: 'red', inner })
      const second = page.locator('#second')
      expect(await overlay(second)).toMatchObject({ visible: true, color: 'rgb(0, 0, 255)', animation: 'none' })
      await expect(second).toHaveCSS('visibility', 'hidden')
    }
  })
})

test('painted overlays cover text and buttons while unmarked inputs stay accessible', async ({ page, render }) => {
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
    if (scenario === 'state') {
      await expect(page.getByRole('button')).toHaveCount(0)
      await page.keyboard.press('Tab')
      await expect(page.getByLabel('Draft')).toBeFocused()
    }
  }
})
