export class CsvSanitizer {
  /**
   * Sanitizes a string for CSV export to prevent spreadsheet formula injection.
   * Prepends a single quote if the field starts with =, +, -, @, \t, or \r.
   */
  static sanitizeField(value: string | number | boolean | null | undefined): string {
    if (value === null || value === undefined) return ''
    
    let strValue = String(value)
    
    // Check for vulnerable starting characters
    const vulnerableStarters = ['=', '+', '-', '@', '\t', '\r']
    if (vulnerableStarters.some(starter => strValue.startsWith(starter))) {
      strValue = "'" + strValue
    }
    
    // Escape double quotes by replacing " with ""
    if (strValue.includes('"')) {
      strValue = strValue.replace(/"/g, '""')
    }
    
    // Always wrap in double quotes if it contains commas, newlines, or quotes
    if (strValue.includes(',') || strValue.includes('\n') || strValue.includes('"')) {
      strValue = `"${strValue}"`
    }
    
    return strValue
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static sanitizeRow(row: Record<string, any>): string[] {
    return Object.values(row).map(val => this.sanitizeField(val))
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static generateCsv(headers: string[], data: Record<string, any>[]): string {
    const lines = []
    
    // Sanitize headers
    lines.push(headers.map(h => this.sanitizeField(h)).join(','))
    
    // Sanitize data
    for (const row of data) {
      const rowArray = headers.map(h => row[h])
      lines.push(rowArray.map(val => this.sanitizeField(val)).join(','))
    }
    
    return lines.join('\n')
  }
}
