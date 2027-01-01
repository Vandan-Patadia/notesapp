import { useState, type FormEvent } from 'react'
import { backend } from './lib/backend'

export default function AuthForm({ onSignedIn }: { onSignedIn: () => void }) {
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const credentials = {
      email: String(form.get('email')),
      password: String(form.get('password')),
    }
    setBusy(true)
    setMessage('')
    try {
      const { error } =
        mode === 'signUp'
          ? await backend.auth.signUp.email(credentials)
          : await backend.auth.signIn.email(credentials)
      if (error) setMessage(error.message ?? 'Something went wrong')
      else onSignedIn()
    } catch {
      setMessage('Could not reach the server. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="auth" onSubmit={submit}>
      <h1>Notesapp</h1>
      <p>Class notes, ideas and to-dos in one place.</p>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          required
          minLength={mode === 'signUp' ? 10 : undefined}
          autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
        />
      </label>
      <button className="primary" disabled={busy}>
        {mode === 'signUp' ? 'Create account' : 'Sign in'}
      </button>
      <p role="alert">{message}</p>
      <button
        type="button"
        className="link"
        onClick={() => {
          setMode(mode === 'signUp' ? 'signIn' : 'signUp')
          setMessage('')
        }}
      >
        {mode === 'signUp' ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  )
}
