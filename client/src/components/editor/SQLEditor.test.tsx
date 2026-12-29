import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { ThemeProvider } from '@/context/ThemeContext'
import SQLEditor from '@/components/editor/SQLEditor'

// CodeMirror relies on DOM layout APIs that jsdom omits.
if (!Range.prototype.getClientRects) {
  Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} } as unknown as DOMRectList)
}
if (!Range.prototype.getBoundingClientRect) {
  Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0)
}

describe('SQLEditor callbacks', () => {
  it('invokes the latest onRun callback when Mod-Enter is pressed after prop updates', () => {
    const firstRun = vi.fn()
    const latestRun = vi.fn()

    const { rerender, container } = render(
      <ThemeProvider>
        <SQLEditor value="" onChange={() => {}} onRun={firstRun} />
      </ThemeProvider>
    )

    rerender(
      <ThemeProvider>
        <SQLEditor value="SELECT 1;" onChange={() => {}} onRun={latestRun} />
      </ThemeProvider>
    )

    const cmContent = container.querySelector('.cm-content') as HTMLElement
    expect(cmContent).toBeTruthy()
    cmContent.focus()
    cmContent.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        keyCode: 13,
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      })
    )
    if (latestRun.mock.calls.length === 0) {
      cmContent.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          keyCode: 13,
          metaKey: true,
          bubbles: true,
          cancelable: true,
        })
      )
    }

    expect(firstRun).not.toHaveBeenCalled()
    expect(latestRun).toHaveBeenCalledTimes(1)
  })
})
