'use client'

import { RxMoon, RxSun } from 'react-icons/rx'

import { Button } from '@/components/ui/button'
import { useTheme } from '@/providers/theme-provider'

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  return (
    <Button className="h-9 w-9 cursor-pointer" onClick={toggleTheme} size="icon" variant="outline">
      <RxSun className="h-[1.1rem] w-[1.1rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
      <RxMoon className="absolute h-[1.1rem] w-[1.1rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
