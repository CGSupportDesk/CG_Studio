import type { Metadata } from 'next'
import '../src/index.css'
import '../src/App.css'
import PwaRegistration from '../src/PwaRegistration'

export const metadata: Metadata = {
  title: 'LeadAxis',
  description: 'LeadAxis sales workspace',
  icons: { icon: '/favicon.svg' },
  manifest: '/manifest.webmanifest',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><PwaRegistration />{children}</body></html>
}
