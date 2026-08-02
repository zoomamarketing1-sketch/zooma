// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { Accordion } from '../src/components/ui/accordion'
import { Button } from '../src/components/ui/button'
import { PublicHeader } from '../src/components/layout/public-header'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/'
}))

describe('Public UI Components', () => {
  it('Accordion should expand and collapse', () => {
    const items = [
      { title: 'Question 1', children: 'Answer 1' },
      { title: 'Question 2', children: 'Answer 2' }
    ]

    render(<Accordion items={items} />)
    
    // Find the button containing the title
    const btn1 = screen.getAllByText('Question 1')[0].closest('button')!
    
    expect(btn1).toHaveAttribute('aria-expanded', 'false')
    
    fireEvent.click(btn1)
    expect(btn1).toHaveAttribute('aria-expanded', 'true')
    
    fireEvent.click(btn1)
    expect(btn1).toHaveAttribute('aria-expanded', 'false')
  })

  it('Button should respect variant classes', () => {
    const { container } = render(<Button variant="danger">Delete</Button>)
    expect(container.firstChild).toHaveClass('bg-error')
  })

  it('Mobile Header opens and closes properly', () => {
    render(<PublicHeader />)
    
    const toggleButton = screen.getAllByLabelText(/فتح القائمة|إغلاق القائمة/i)[0]
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
    
    // Open
    fireEvent.click(toggleButton)
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true')
    
    // Menu is visible
    const mobileMenuNav = screen.getByLabelText('قائمة الهاتف المحمول')
    expect(mobileMenuNav).toBeInTheDocument()
    
    // Close via button
    fireEvent.click(toggleButton)
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
  })
})
