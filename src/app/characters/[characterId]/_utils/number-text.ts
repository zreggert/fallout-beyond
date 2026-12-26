// Checks for the text in a NumberField. The box holds text so it can be empty
// while typing, and Number('') is 0, so an empty box has to be checked for
// on its own.

// A whole number of 0 or more: a quantity, a DR, a damage or fire rate.
export function isCount(text: string): boolean {
  const value = Number(text)
  return text.trim() !== '' && Number.isInteger(value) && value >= 0
}

// Any number of 0 or more, fractions too: a weight.
export function isWeight(text: string): boolean {
  const value = Number(text)
  return text.trim() !== '' && Number.isFinite(value) && value >= 0
}
