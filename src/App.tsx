import { useCallback, useEffect, useState } from 'react'
import { backend } from './lib/backend'
import AuthForm from './AuthForm'
import Notes from './Notes'

export default function App() {
  // undefined = still checking, null = signed out
  const [email, setEmail] = useState<string | null | undefined>(undefined)

  const refresh = useCallback(async () => {
    try {
      const { data } = await backend.auth.getSession()
      setEmail(data.session?.user.email ?? null)
    } catch {
      setEmail(null)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  if (email === undefined) return <p className="center">Loading…</p>
  if (email === null) return <AuthForm onSignedIn={refresh} />
  return (
    <Notes
      email={email}
      onSignOut={async () => {
        await backend.auth.signOut()
        await refresh()
      }}
    />
  )
}
