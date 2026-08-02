import { describe, it, expect } from 'vitest'
import { CsvSanitizer } from './csv-sanitizer'

describe('CsvSanitizer', () => {
  it('sanitizes formula injection characters', () => {
    expect(CsvSanitizer.sanitizeField('=SUM(A1:B2)')).toBe("'=" + "SUM(A1:B2)")
  })

  it('prepends quote if starts with +', () => {
    expect(CsvSanitizer.sanitizeField('+1+2')).toBe("'+1+2")
  })

  it('prepends quote if starts with -', () => {
    expect(CsvSanitizer.sanitizeField('-1-2')).toBe("'-1-2")
  })

  it('prepends quote if starts with @', () => {
    expect(CsvSanitizer.sanitizeField('@hello')).toBe("'@hello")
  })

  it('escapes double quotes and wraps in quotes', () => {
    expect(CsvSanitizer.sanitizeField('hello "world"')).toBe('"hello ""world"""')
  })

  it('wraps fields with commas in double quotes', () => {
    expect(CsvSanitizer.sanitizeField('hello, world')).toBe('"hello, world"')
  })

  it('wraps fields with newlines in double quotes', () => {
    expect(CsvSanitizer.sanitizeField('hello\nworld')).toBe('"hello\nworld"')
  })

  it('handles empty and null values', () => {
    expect(CsvSanitizer.sanitizeField(null)).toBe('')
    expect(CsvSanitizer.sanitizeField(undefined)).toBe('')
    expect(CsvSanitizer.sanitizeField('')).toBe('')
  })
})
