import { useMemo, useState } from 'react'
import Prism from 'prismjs'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-tsx'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-json'

const LANGUAGE_NAMES = {
  javascript: 'JavaScript',
  jsx: 'JSX',
  typescript: 'TypeScript',
  tsx: 'TSX',
  css: 'CSS',
  markup: 'HTML',
  bash: 'Shell',
  json: 'JSON',
}

export default function CodeBlock({ code, language = 'javascript', title }) {
  const [copied, setCopied] = useState(false)
  const grammar = Prism.languages[language]

  // Prism escapes the source before wrapping tokens, so the HTML is safe to inject.
  const html = useMemo(
    () => (grammar ? Prism.highlight(code, grammar, language) : Prism.util.encode(code)),
    [code, grammar, language],
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
    }
  }

  return (
    <figure className="code">
      <figcaption className="code__bar">
        <span className="code__language">{LANGUAGE_NAMES[language] ?? language}</span>
        <button type="button" className="button button--small" onClick={copy}>
          {copied ? 'Copied' : 'Copy code'}
        </button>
        <span className="sr-only" role="status">
          {copied ? 'Code copied to the clipboard' : ''}
        </span>
      </figcaption>
      {/* tabIndex lets keyboard users scroll long lines sideways. */}
      <pre className={`code__pre language-${language}`} tabIndex={0} aria-label={title ? `${title}, source code` : 'Source code'}>
        <code className={`language-${language}`} dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </figure>
  )
}
