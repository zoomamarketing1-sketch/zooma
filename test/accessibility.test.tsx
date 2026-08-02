// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import * as matchers from 'vitest-axe/matchers'
import { PublicHeader } from '@/components/layout/public-header'
import BookingForm from '@/app/(public)/book/form'
import LoginPage from '@/app/(public)/login/page'
import { Accordion } from '@/components/ui/accordion'

expect.extend(toHaveNoViolations)

vi.mock('next/navigation', () => ({
  usePathname: () => '/'
}))
vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>()
  return {
    ...actual,
    useActionState: vi.fn(() => [{ success: false, message: '' }, vi.fn(), false]),
    useTransition: vi.fn(() => [false, vi.fn()])
  }
})

describe('Axe Accessibility Audit (Phase 2 Component Level)', () => {
  it('PublicHeader should have no accessibility violations', async () => {
    const { container } = render(<PublicHeader />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('BookingForm should have no accessibility violations in initial state', async () => {
    const { container } = render(<BookingForm />)
    // We disable "region" because the form renders outside of a main/landmark in unit tests.
    const results = await axe(container, { rules: { region: { enabled: false } } })
    expect(results).toHaveNoViolations()
  })

  it('LoginPage should have no accessibility violations in initial state', async () => {
    const { container } = render(<LoginPage />)
    const results = await axe(container, { rules: { region: { enabled: false } } })
    expect(results).toHaveNoViolations()
  })

  it('Accordion should have no accessibility violations', async () => {
    const items = [
      { title: 'Question 1', children: 'Answer 1' },
      { title: 'Question 2', children: 'Answer 2' }
    ]
    const { container } = render(<Accordion items={items} />)
    const results = await axe(container, { rules: { region: { enabled: false } } })
    expect(results).toHaveNoViolations()
  })
})
