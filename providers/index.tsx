import { type ReactNode } from 'react'

import { ViewTransitions } from '@/lib/transition'
import { ThemeProvider } from '@/providers/theme-provider'
import { ThemeScript } from '@/providers/theme-script'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ThemeScript />
      <ViewTransitions>{children}</ViewTransitions>
    </ThemeProvider>
  )
}
