'use client'

import App from '../src/App'
import AuthGate from '../src/AuthGate'

export default function Page() {
  return <AuthGate><App /></AuthGate>
}
