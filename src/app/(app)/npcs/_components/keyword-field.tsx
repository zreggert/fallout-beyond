'use client'

import { useId, useState, type KeyboardEvent } from 'react'
import { buttonVariants, fieldVariants } from '@/components/ui/variant-styles'
import { NPC_KEYWORD_SUGGESTIONS } from '@/domain/rules/reference-data'

const MAX_KEYWORDS = 10

type KeywordFieldProps = {
  keywords: string[]
  onChange: (keywords: string[]) => void
}

// Keywords like Human or Super Mutant, which some abilities and perks refer to.
// The book's are offered as you type; the GM can add their own, like a faction.
export function KeywordField({ keywords, onChange }: KeywordFieldProps) {
  const id = useId()
  const listId = useId()
  const [text, setText] = useState('')

  const trimmed = text.trim()
  const canAdd =
    trimmed !== '' &&
    keywords.length < MAX_KEYWORDS &&
    !keywords.some((keyword) => keyword.toLowerCase() === trimmed.toLowerCase())

  function add() {
    if (!canAdd) return
    onChange([...keywords, trimmed])
    setText('')
  }

  // Enter adds the keyword instead of saving the whole form.
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    add()
  }

  return (
    <div>
      <label htmlFor={id} className={fieldVariants.label}>
        Keywords
      </label>
      {keywords.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {keywords.map((keyword) => (
            <li
              key={keyword}
              className="flex items-center gap-1 rounded border border-zinc-700 px-2 py-0.5 text-sm text-zinc-200"
            >
              {keyword}
              <button
                type="button"
                onClick={() => onChange(keywords.filter((other) => other !== keyword))}
                aria-label={`Remove ${keyword}`}
                className="text-zinc-500 hover:text-red-300"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={50}
          list={listId}
          autoComplete="off"
          className={fieldVariants.input}
        />
        <button type="button" onClick={add} disabled={!canAdd} className={buttonVariants.secondary}>
          Add
        </button>
      </div>
      <datalist id={listId}>
        {NPC_KEYWORD_SUGGESTIONS.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>
    </div>
  )
}
