import { ThemeProvider } from 'next-themes'
import { AppShell } from './components/app-shell'

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AppShell />
    </ThemeProvider>
  )
}
