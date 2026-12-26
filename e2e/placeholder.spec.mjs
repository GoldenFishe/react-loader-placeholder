import { expect } from '@playwright/test'
import { createElement as h } from 'react'
import { renderToString } from 'react-dom/server'
import Placeholder from 'react-loader-placeholder'
import { test, overlay } from './helpers.mjs'

test('only marked descendants display overlays, including dynamic markers', async ({ page, render }) => {
  const visible = async id => (await overlay(page.locator(id))).visible
  await render({ loading: false })
  expect(await visible('#target')).toBe(false)
  await render({ loading: true })
  expect(await visible('#target')).toBe(true)
  expect(await visible('#other')).toBe(true)
  expect(await visible('#off')).toBe(false)
  expect(await visible('#plain')).toBe(false)
  await render({ loading: true, marked: false })
  expect(await visible('#target')).toBe(false)
  expect(await visible('#other')).toBe(true)
  await render({ loading: false })
  expect(await visible('#other')).toBe(false)
})

test('colors, gradients, CSS variables and reset across updates', async ({ page, render }) => {
  const target = page.locator('#target')
  const read = () => overlay(target)
  await render({ loading: true })
  const initial = (await read()).image
  expect(initial).toContain('linear-gradient')
  await render({ loading: true, color: 'red' })
  expect(await read()).toMatchObject({ color: 'rgb(255, 0, 0)', image: 'none' })
  await render({ loading: true, color: 'var(--brand)', style: { '--brand': '#123456' } })
  expect((await read()).color).toBe('rgb(18, 52, 86)')
  await render({ loading: true, color: 'linear-gradient(red, blue)' })
  expect((await read()).image).toContain('linear-gradient')
  expect((await read()).image).not.toBe(initial)
  for (const color of ['', undefined]) {
    await render({ loading: true, color: 'blue' })
    await render({ loading: true, color })
    expect((await read()).image).toBe(initial)
  }
  await render({ loading: false, color: 'blue' })
  await render({ loading: true, color: 'blue' })
  expect((await read()).color).toBe('rgb(0, 0, 255)')
})

test('animation runs, stops and resumes without losing custom classes', async ({ page, render }) => {
  const target = page.locator('#target')
  const props = { loading: true, className: 'card wide', style: { width: 211 } }
  await render(props)
  const wrapper = page.locator('#app > div')
  await expect(wrapper).toHaveCSS('width', '211px')
  const active = await overlay(target)
  expect(active.animation).not.toBe('none')
  expect(active).toMatchObject({ duration: '5s', iterations: 'infinite' })
  const positions = await target.evaluate(element => {
    const [animation] = element.getAnimations({ subtree: true })
    animation.pause()
    return [0, 2500, 5000].map(time => {
      animation.currentTime = time
      return getComputedStyle(element, '::after').backgroundPosition
    })
  })
  expect(positions[1]).not.toBe(positions[0])
  expect(positions[2]).toBe(positions[0])
  await render({ ...props, disableAnimation: true })
  expect(await overlay(target)).toMatchObject({ animation: 'none', visible: true })
  await expect(page.locator('.card.wide')).toHaveCount(1)
  await render(props)
  expect((await overlay(target)).animation).toBe(active.animation)
  await render({ ...props, loading: false })
  await expect(wrapper).toHaveCSS('display', 'contents')
  await expect(page.locator('.card')).toHaveCount(0)
  expect(await wrapper.evaluate(el => el.style.width)).toBe('')
})

test('overlay follows the marked element from phone to desktop widths', async ({ page, render }) => {
  await render({ loading: true })
  const target = page.locator('#target')
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    const box = await target.boundingBox()
    expect(box.width).toBeGreaterThan(width / 2)
    expect(await overlay(target)).toMatchObject({ width: box.width, height: box.height })
  }
})

test('rapid toggles preserve component state, input, selection and focus', async ({ page, render }) => {
  const update = loading => render({ scenario: 'state', loading })
  await update(false)
  const counter = page.getByRole('button')
  const input = page.getByLabel('Draft')
  await counter.click()
  await input.fill('draft')
  await input.evaluate(el => el.setSelectionRange(1, 4))
  for (let i = 0; i < 5; i++) {
    await update(true)
    await expect(input).toBeFocused()
    await update(false)
  }
  await expect(input).toHaveValue('draft')
  expect(await input.evaluate(el => [el.selectionStart, el.selectionEnd])).toEqual([1, 4])
  await expect(counter).toHaveText('1')
  await counter.press('Enter')
  await expect(counter).toHaveText('2')
})

test('sibling instances keep separate loading, color and animation settings', async ({ page, render }) => {
  const first = page.locator('#first')
  const second = page.locator('#second')
  const inner = { loading: true, color: 'blue', disableAnimation: true }
  await render({ scenario: 'siblings', loading: true, color: 'red', inner })
  expect((await overlay(first)).color).toBe('rgb(255, 0, 0)')
  expect((await overlay(first)).animation).not.toBe('none')
  expect(await overlay(second)).toMatchObject({ color: 'rgb(0, 0, 255)', animation: 'none' })
  await render({ scenario: 'siblings', loading: false, inner })
  expect((await overlay(first)).visible).toBe(false)
  expect((await overlay(second)).visible).toBe(true)
})

for (const loading of [true, false]) {
  test('hydrates server HTML and toggles loading from ' + loading, async ({ page, render }) => {
    const props = { loading, color: 'red', className: 'server', disableAnimation: true }
    const markup = renderToString(h(Placeholder, props, h('span', { 'data-react-loader-placeholder': true }, 'SSR')))
    await page.evaluate(args => window.hydrateExample(...args), [markup, props])
    await expect(page.locator('#app')).toHaveAttribute('data-reused', 'true')
    expect((await overlay(page.getByText('SSR'))).visible).toBe(loading)
    await render({ ...props, scenario: 'ssr', loading: !loading })
    await expect(page.locator('#app')).toHaveAttribute('data-reused', 'true')
    expect((await overlay(page.getByText('SSR'))).visible).toBe(!loading)
  })
}

test('empty children can be replaced and cleared while loading', async ({ page, render }) => {
  await render({ scenario: 'empty', loading: true })
  const wrapper = page.locator('#app > div')
  await expect(wrapper).toBeEmpty()
  expect((await overlay(wrapper)).visible).toBe(false)
  await render({ loading: true })
  expect((await overlay(page.locator('#target'))).visible).toBe(true)
  await render({ scenario: 'empty', loading: false })
  await expect(wrapper).toBeEmpty()
})

test('nested placeholder works independently when its parent is idle', async ({ page, render }) => {
  await render({ scenario: 'nested', loading: false, inner: { loading: true, color: 'blue' } })
  expect((await overlay(page.locator('#first'))).visible).toBe(false)
  expect(await overlay(page.locator('#second'))).toMatchObject({ visible: true, color: 'rgb(0, 0, 255)' })
})
