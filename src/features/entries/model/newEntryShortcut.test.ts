import { afterEach, describe, expect, it } from 'vitest'
import { isNewEntryShortcut } from './newEntryShortcut'

function verdictFor(init: KeyboardEventInit, target: Element = document.body, prevented = false) {
  let verdict: boolean | undefined
  document.addEventListener(
    'keydown',
    (event) => {
      verdict = isNewEntryShortcut(event)
    },
    { once: true },
  )
  if (prevented) {
    document.addEventListener(
      'keydown',
      (event) => {
        event.preventDefault()
      },
      { capture: true, once: true },
    )
  }
  target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }))
  return verdict
}

function mount(html: string): Element {
  const template = document.createElement('template')
  template.innerHTML = html
  const element = template.content.firstElementChild
  if (!element) throw new Error('Nothing to mount')
  document.body.append(element)
  return element
}

describe('isNewEntryShortcut', () => {
  afterEach(() => {
    document.body.replaceChildren()
  })

  it.each(['n', 'N'])('opens with %s', (key) => {
    expect(verdictFor({ key })).toBe(true)
  })

  it('does not open with another key', () => {
    expect(verdictFor({ key: 'm' })).toBe(false)
  })

  it.each([
    ['Ctrl', { ctrlKey: true }],
    ['Meta', { metaKey: true }],
    ['Alt', { altKey: true }],
    ['repeat', { repeat: true }],
    ['composition', { isComposing: true }],
  ])('does not open with %s', (_name, modifier) => {
    expect(verdictFor({ key: 'n', ...modifier })).toBe(false)
  })

  it('does not open when another handler already took the key', () => {
    expect(verdictFor({ key: 'n' }, document.body, true)).toBe(false)
  })

  it.each([
    ['an input', '<input />'],
    ['a textarea', '<textarea></textarea>'],
    ['a select', '<select><option>a</option></select>'],
    ['editable content', '<div contenteditable="true"></div>'],
    ['empty editable content', '<div contenteditable=""></div>'],
  ])('does not open with the focus on %s', (_name, html) => {
    expect(verdictFor({ key: 'n' }, mount(html))).toBe(false)
  })

  it('opens with the focus on a button', () => {
    expect(verdictFor({ key: 'n' }, mount('<button>Clases</button>'))).toBe(true)
  })

  it('does not open inside a menu', () => {
    const menu = mount('<div role="menu"></div>')
    const item = document.createElement('button')
    menu.append(item)

    expect(verdictFor({ key: 'n' }, item)).toBe(false)
  })

  it('does not open while a menu is open elsewhere', () => {
    mount('<div role="menu"></div>')

    expect(verdictFor({ key: 'n' })).toBe(false)
  })

  it('does not open while a dialog is open', () => {
    mount('<dialog open></dialog>')

    expect(verdictFor({ key: 'n' })).toBe(false)
  })

  it('opens with a closed dialog in the document', () => {
    mount('<dialog></dialog>')

    expect(verdictFor({ key: 'n' })).toBe(true)
  })
})
