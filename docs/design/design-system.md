# Design System (Phase 2)

## Overview
The ZOOMA design system is built strictly using Tailwind CSS v4 `@theme` directive, utilizing semantic color tokens for native dark/light mode support.

## Core Directives
- **RTL-First**: The UI assumes `dir="rtl"` at the root. We strictly use logical properties (`ps-`, `pe-`, `ms-`, `me-`) for margins and padding.
- **Accessibility**: All interactive elements utilize the `.focus-ring` utility class to ensure WCAG-compliant keyboard focus visibility without clipping.
- **Spacing**: Base 4px grid.

## Implementation Details
Located in `src/app/globals.css`.
