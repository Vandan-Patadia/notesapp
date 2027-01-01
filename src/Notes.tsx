import { useCallback, useEffect, useRef, useState } from 'react'
import { backend, NOTE_COLUMNS, type Note } from './lib/backend'
import Editor from './Editor'

type Draft = Pick<Note, 'title' | 'content' | 'tags'>

export default function Notes({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [notes, setNotes] = useState<Note[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('Loading…')

  // Edits not yet saved, and a queue so saves reach the server in order
  const unsaved = useRef(new Map<number, Draft>())
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  useEffect(() => {
    backend.from('notes').select(NOTE_COLUMNS).order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) return setStatus('Could not load your notes. Refresh to retry.')
        setNotes((data ?? []) as Note[])
        setStatus('')
      })
  }, [])

  const save = useCallback((id: number, draft: Draft) => {
    const run = queue.current.then(async () => {
      // Skip if already saved or the note was deleted
      if (!unsaved.current.has(id)) return true
      setStatus('Saving…')
      try {
        const { error } = await backend.from('notes').update(draft).eq('id', id).select('id').single()
        if (error) throw error
        const latest = unsaved.current.get(id)
        if (latest && JSON.stringify(latest) === JSON.stringify(draft)) unsaved.current.delete(id)
        setStatus('Saved')
        return true
      } catch {
        setStatus('Not saved. Check your connection, then keep typing to retry.')
        return false
      }
    })
    queue.current = run
    return run
  }, [])

  const change = useCallback((id: number, draft: Draft) => {
    unsaved.current.set(id, draft)
    setNotes((all) =>
      all.map((n) => (n.id === id ? { ...n, ...draft, updated_at: new Date().toISOString() } : n)),
    )
  }, [])

  // Save anything pending right away. False if something could not be saved.
  async function flush() {
    const results = await Promise.all([...unsaved.current].map(([id, draft]) => save(id, draft)))
    return results.every(Boolean)
  }

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (unsaved.current.size) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  function select(id: number | null) {
    void flush()
    setSelectedId(id)
  }

  async function createNote() {
    const { data, error } = await backend.from('notes').insert({}).select(NOTE_COLUMNS).single()
    if (error) return setStatus('Could not create a note.')
    setNotes((all) => [data as Note, ...all])
    setQuery('')
    select((data as Note).id)
  }

  async function togglePin(note: Note) {
    const pinned = !note.pinned
    const { error } = await backend.from('notes').update({ pinned }).eq('id', note.id)
    if (error) return setStatus('Could not update the pin.')
    setNotes((all) => all.map((n) => (n.id === note.id ? { ...n, pinned } : n)))
  }

  async function remove(note: Note) {
    if (!window.confirm('Delete this note? This cannot be undone.')) return
    const { error } = await backend.from('notes').delete().eq('id', note.id)
    if (error) return setStatus('Could not delete the note.')
    unsaved.current.delete(note.id)
    setNotes((all) => all.filter((n) => n.id !== note.id))
    setSelectedId(null)
  }

  async function signOut() {
    if (!(await flush()) && !window.confirm('Some changes are not saved. Sign out anyway?')) return
    unsaved.current.clear()
    onSignOut()
  }

  const needle = query.trim().toLowerCase()
  const visible = notes
    .filter((n) => [n.title, n.content, ...n.tags].join('\n').toLowerCase().includes(needle))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || Date.parse(b.updated_at) - Date.parse(a.updated_at))
  const selected = notes.find((n) => n.id === selectedId)

  return (
    <div className={selected ? 'app editing' : 'app'}>
      <aside>
        <button className="primary" onClick={createNote}>New note</button>
        <input type="search" aria-label="Search notes" placeholder="Search notes"
          value={query} onChange={(e) => setQuery(e.target.value)} />
        <ul>
          {visible.map((n) => (
            <li key={n.id}>
              <button className={n.id === selectedId ? 'item active' : 'item'} onClick={() => select(n.id)}>
                <strong>{n.pinned && '📌 '}{n.title || 'Untitled'}</strong>
                <span>{n.content.slice(0, 80) || 'Empty note'}</span>
              </button>
            </li>
          ))}
        </ul>
        {!status && visible.length === 0 && <p>{needle ? 'No matches.' : 'No notes yet.'}</p>}
        <footer>
          <span>{email}</span>
          <button className="link" onClick={signOut}>Sign out</button>
        </footer>
      </aside>
      <main>
        <p role="status">{status}</p>
        {selected ? (
          <>
            <nav>
              <button className="back" onClick={() => select(null)}>← Notes</button>
              <button onClick={() => togglePin(selected)}>{selected.pinned ? 'Unpin' : 'Pin'}</button>
              <button onClick={() => remove(selected)}>Delete</button>
            </nav>
            <Editor key={selected.id} note={selected} onSave={save} onChange={change} />
          </>
        ) : (
          <p className="center">Select a note or create one.</p>
        )}
      </main>
    </div>
  )
}
