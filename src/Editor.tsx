import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Note } from './lib/backend'
import Markdown from './Markdown'

type Draft = Pick<Note, 'title' | 'content' | 'tags'>

type Props = {
  note: Note
  onSave: (id: number, draft: Draft) => Promise<boolean>
  onChange: (id: number, draft: Draft) => void
}

const parseTags = (text: string) => [...new Set(text.split(',').map((t) => t.trim()).filter(Boolean))]

export default function Editor({ note, onSave, onChange }: Props) {
  const [title, setTitle] = useState(note.title)
  const [content, setContent] = useState(note.content)
  const [tagText, setTagText] = useState(note.tags.join(', '))

  function edit(next: { title?: string; content?: string; tagText?: string }) {
    const t = next.title ?? title
    const c = next.content ?? content
    const g = next.tagText ?? tagText
    setTitle(t)
    setContent(c)
    setTagText(g)
    onChange(note.id, { title: t, content: c, tags: parseTags(g) })
  }

  const [preview, setPreview] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)

  function toggle(line: number) {
    const lines = content.split('\n')
    lines[line - 1] = lines[line - 1].replace(/\[([ xX])\]/, (_, mark) => (mark === ' ' ? '[x]' : '[ ]'))
    edit({ content: lines.join('\n') })
  }

  // Turn the current line into a checklist item
  function addItem() {
    const el = area.current!
    const start = content.lastIndexOf('\n', el.selectionStart - 1) + 1
    const caret = el.selectionStart + 6
    el.setRangeText('- [ ] ', start, start)
    edit({ content: el.value })
    el.focus()
    el.setSelectionRange(caret, caret)
  }

  // Enter continues a list; Enter on an empty item ends it
  function continueList(e: KeyboardEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || el.selectionStart !== el.selectionEnd) return
    const caret = el.selectionStart
    const start = el.value.lastIndexOf('\n', caret - 1) + 1
    const match = /^(\s*)(?:([-*])|(\d+)\.) (\[[ xX]\] )?/.exec(el.value.slice(start, caret))
    if (!match) return
    const [marker, indent, bullet, number, box] = match
    const empty = caret - start === marker.length
    const next = `\n${indent}${bullet ?? `${Number(number) + 1}.`} ${box ? '[ ] ' : ''}`
    if (!empty && el.value.length + next.length > el.maxLength) return
    e.preventDefault()
    // A blank line keeps the next text out of the list
    if (empty) el.setRangeText(start === 0 ? '' : '\n', start, caret, 'end')
    else el.setRangeText(next, caret, caret, 'end')
    edit({ content: el.value })
  }

  // Save 800 ms after the last keystroke
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const timer = setTimeout(() => onSave(note.id, { title, content, tags: parseTags(tagText) }), 800)
    return () => clearTimeout(timer)
  }, [title, content, tagText, note.id, onSave])

  return (
    <>
      <input className="title" aria-label="Title" placeholder="Title" maxLength={200}
        value={title} onChange={(e) => edit({ title: e.target.value })} />
      <input aria-label="Tags" placeholder="Tags, separated by commas"
        value={tagText} onChange={(e) => edit({ tagText: e.target.value })} />
      <div className="tools">
        <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)}>
          {preview ? 'Edit' : 'Preview'}
        </button>
        {!preview && <button type="button" onClick={addItem}>☑ Checklist</button>}
      </div>
      {preview ? (
        <Markdown text={content} onToggle={toggle} />
      ) : (
        <textarea ref={area} aria-label="Note" placeholder="Start writing… Markdown works here." maxLength={100000}
          value={content} onChange={(e) => edit({ content: e.target.value })} onKeyDown={continueList} />
      )}
    </>
  )
}
