import { createContext, useContext } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'

// The source line of the list item a checkbox belongs to
const Line = createContext(0)

type Props = { text: string; onToggle: (line: number) => void }

function Checkbox({ checked, onToggle }: { checked: boolean; onToggle: (line: number) => void }) {
  const line = useContext(Line)
  return <input type="checkbox" checked={checked} onChange={() => onToggle(line)} />
}

export default function Markdown({ text, onToggle }: Props) {
  return (
    <div className="preview">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          li: ({ node, ...props }) => (
            <Line.Provider value={node?.position?.start.line ?? 0}>
              <li {...props} />
            </Line.Provider>
          ),
          input: ({ checked }) => <Checkbox checked={!!checked} onToggle={onToggle} />,
          a: ({ href, title, children }) => (
            <a href={href} title={title} target={href?.startsWith('#') ? undefined : '_blank'} rel="noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}
