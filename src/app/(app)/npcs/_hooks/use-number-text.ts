import { useState } from 'react'

function toText(value: number | null): string {
  return value === null ? '' : String(value)
}

// The text in a whole-number box. The GM can clear the box or half-type a number;
// the stat block only changes when the text is a whole number of 0 or more (or
// empty, when the field allows that). When the number changes from outside,
// like with "Use the rules", the text follows it.
export function useNumberText(
  value: number | null,
  onChange: (value: number | null) => void,
  allowEmpty: boolean,
) {
  const [text, setText] = useState(toText(value))
  // The number the text last showed. If the value given in differs, something
  // else changed it, so the text is replaced. (React's way to adjust state when
  // a prop changes, without an effect.)
  const [shown, setShown] = useState(value)
  if (value !== shown) {
    setShown(value)
    setText(toText(value))
  }

  function change(next: string) {
    setText(next)

    if (next.trim() === '') {
      if (allowEmpty) {
        setShown(null)
        onChange(null)
      }
      return
    }

    const number = Number(next)
    if (Number.isInteger(number) && number >= 0) {
      setShown(number)
      onChange(number)
    }
  }

  // Leaving a box that doesn't hold a number puts the last good one back.
  function blur() {
    setText(toText(shown))
  }

  return { text, change, blur }
}
