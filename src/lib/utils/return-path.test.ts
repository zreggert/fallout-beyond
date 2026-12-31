import { describe, expect, it } from 'vitest'
import { localPathOrHome } from './return-path'

describe('localPathOrHome', () => {
  it('keeps paths on this site, with their query', () => {
    expect(localPathOrHome('/join/abc123')).toBe('/join/abc123')
    expect(localPathOrHome('/characters?tab=gear')).toBe('/characters?tab=gear')
  })

  it('sends anything else home', () => {
    expect(localPathOrHome(undefined)).toBe('/')
    expect(localPathOrHome('')).toBe('/')
    expect(localPathOrHome('https://example.com')).toBe('/')
    expect(localPathOrHome('//example.com')).toBe('/')
    expect(localPathOrHome('/\\example.com')).toBe('/')
  })
})
