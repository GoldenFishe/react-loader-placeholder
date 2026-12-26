import { test as base, expect } from '@playwright/test'

export const test = base.extend({
  render: async ({ page }, use) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.goto('/')
    await use(props => page.evaluate(options => window.renderExample(options), props))
    expect(errors).toEqual([])
  },
})

export function overlay(locator) {
  return locator.evaluate(element => {
    const style = getComputedStyle(element, '::after')
    return {
      visible: style.visibility === 'visible' && !['none', 'normal'].includes(style.content),
      color: style.backgroundColor,
      image: style.backgroundImage,
      animation: style.animationName,
      duration: style.animationDuration,
      iterations: style.animationIterationCount,
      width: parseFloat(style.width),
      height: parseFloat(style.height),
    }
  })
}
