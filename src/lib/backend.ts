import { createClient } from '@aws-amplifygen3/backend-client-js'

export const backend = createClient(__BACKEND_URL__, __BACKEND_KEY__)

export type Note = {
  id: number
  title: string
  content: string
  tags: string[]
  pinned: boolean
  updated_at: string
}

export const NOTE_COLUMNS = 'id, title, content, tags, pinned, updated_at'
