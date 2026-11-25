import { render, screen } from '@testing-library/react'
import { computeAccessibleName } from 'dom-accessibility-api'
import { describe, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import NavigationPracticePage from './1/page'
import HeadingsPracticePage, { metadata as courseMetadata } from './2/page'
import RemindersPracticePage from './3/page'

describe('Freego practice targets', () => {
  it('preserves the three distinct image and link failures on page 1', () => {
    const { container } = render(<NavigationPracticePage />)
    expect(computeAccessibleName(container.querySelector('#practice-course-link')!)).toBe('')
    expect(screen.getByRole('link', { name: '前往交通資訊' })).toHaveAttribute('href', '#workshop-travel')
    expect(container.querySelector('#practice-poster')).not.toHaveAttribute('alt')
    expect(container.querySelector('#practice-news-decoration')).toHaveAttribute('alt', '')
    expect(container.querySelector('#practice-news-decoration')).toHaveAttribute('title')
  })
  it('keeps the empty document title, unnamed image input and unnamed iframe on page 2', () => {
    const { container } = render(<HeadingsPracticePage />)
    expect((courseMetadata.title as { absolute: string }).absolute.trim()).toBe('')
    expect(container.querySelector('#practice-summary-button')).toHaveAttribute('type', 'image')
    expect(container.querySelector('#practice-summary-button')).not.toHaveAttribute('alt')
    expect(container.querySelector('#practice-venue-frame')).not.toHaveAttribute('title')
    expect(container.querySelectorAll('h4')).toHaveLength(0)
    for (const table of container.querySelectorAll('table')) expect(table.querySelectorAll('th[scope="col"]')).toHaveLength(3)
    expect(screen.getByRole('img', { name: 'Coseeing' })).toBeInTheDocument()
  })
  it('keeps missing page language, missing input label and missing fieldset legend on page 3', () => {
    document.documentElement.lang = 'zh-Hant'
    const { container, unmount } = render(<RemindersPracticePage />)
    expect(document.documentElement).not.toHaveAttribute('lang')
    expect(computeAccessibleName(container.querySelector('#practice-name')!)).toBe('')
    expect(container.querySelector('#practice-skills legend')).toBeNull()
    expect(container.querySelectorAll('#practice-skills input[type="checkbox"]')).toHaveLength(2)
    expect(screen.getByRole('textbox', { name: '電子信箱' })).toHaveAccessibleDescription('僅用於通知課程異動。')
    unmount()
    expect(document.documentElement).toHaveAttribute('lang', 'zh-Hant')
  })
  it('keeps the summary, afternoon tabs and registration usable', async () => {
    const user = userEvent.setup()
    const classes = render(<HeadingsPracticePage />)
    await user.click(screen.getByRole('tab', { name: '下午場' }))
    expect(screen.getByRole('cell', { name: '衣物修補' })).toBeVisible()
    await user.click(document.getElementById('practice-summary-button')!)
    expect(screen.getByRole('status')).toHaveTextContent('木製品修繕與衣物修補')
    classes.unmount()
    render(<RemindersPracticePage />)
    await user.type(document.getElementById('practice-name')!, '練習學員')
    await user.type(screen.getByRole('textbox', { name: '電子信箱' }), 'student@example.com')
    await user.click(screen.getByRole('checkbox', { name: '我已確認報到資訊與要帶的物品' }))
    await user.click(screen.getByRole('button', { name: '送出模擬報名' }))
    expect(screen.getByRole('status')).toHaveTextContent('已完成模擬報名。')
  })
})
