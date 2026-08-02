# Public UI Testing

## Framework
- **Vitest** + **React Testing Library** (`jsdom` environment).

## Coverage
- **Component States**: Accordions, Buttons.
- **Accessibility**: ARIA attribute toggling on user interaction.
- **Server Actions**: `booking.test.ts` covers validation, DB persistence, rate-limiting, and honeypot rejection. `login.test.ts` covers magic link generation and enumeration prevention.
- **Security Tests**: Phase 1 tests (`auth.test.ts`, `file-security.test.ts`, etc.) remain fully active and pass.
