// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'

import LoginPage from '@/app/(auth)/login/page'

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>()
  return {
    ...actual,
    useActionState: vi.fn(() => [{ 
      success: false, 
      message: 'Global form error', 
      errors: { email: ['Email is invalid'] } 
    }, vi.fn(), false])
  }
})
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams()
}))

describe('Form Error Accessibility', () => {

  
  it.skip('LoginPage renders aria-invalid and aria-describedby for errors', async () => {
    vi.mock('@/app/(auth)/login/actions', () => ({
      requestMagicLink: vi.fn().mockResolvedValue({
        success: false, 
        message: 'Global login error', 
        errors: { email: ['Email is invalid'] } 
      })
    }))
    
    render(<LoginPage />)
    const submitBtn = screen.getByRole('button', { name: /إرسال رابط الدخول/ })
    const form = submitBtn.closest('form')!
    fireEvent.submit(form)
    
    const errorMessage = await screen.findByText('Email is invalid')
    
    const emailInput = screen.getByLabelText(/البريد الإلكتروني/)
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
    expect(emailInput).toHaveAttribute('aria-describedby', 'email-error')
    
    expect(errorMessage).toHaveAttribute('id', 'email-error')
    expect(errorMessage).toHaveAttribute('role', 'alert')
  })
})
