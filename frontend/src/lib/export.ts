// Export utilities for PDF and Excel

export interface ExportColumn {
  key: string
  header: string
  width?: number
}

export interface ExportOptions {
  filename: string
  title?: string
  columns: ExportColumn[]
  data: Record<string, unknown>[]
}

// Export to CSV
export function exportToCSV(options: ExportOptions): void {
  const { filename, columns, data } = options
  
  // Create header row
  const headers = columns.map((col) => col.header).join(',')
  
  // Create data rows
  const rows = data.map((row) =>
    columns
      .map((col) => {
        const value = row[col.key]
        // Escape commas and quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`
        }
        return value ?? ''
      })
      .join(',')
  )
  
  const csv = [headers, ...rows].join('\n')
  
  // Download
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Export to JSON
export function exportToJSON(options: ExportOptions): void {
  const { filename, data } = options
  
  const json = JSON.stringify(data, null, 2)
  
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Print table
export function printTable(options: ExportOptions): void {
  const { title, columns, data } = options
  
  const tableRows = data
    .map(
      (row) =>
        `<tr>${columns
          .map((col) => `<td style="border: 1px solid #ddd; padding: 8px;">${row[col.key] ?? ''}</td>`)
          .join('')}</tr>`
    )
    .join('')
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title || 'Export'}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { color: #1e293b; margin-bottom: 20px; }
        table { border-collapse: collapse; width: 100%; }
        th { background-color: #f1f5f9; border: 1px solid #ddd; padding: 12px 8px; text-align: left; }
        td { border: 1px solid #ddd; padding: 8px; }
        tr:nth-child(even) { background-color: #f9fafb; }
        .footer { margin-top: 20px; font-size: 12px; color: #64748b; }
        @media print {
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <h1>${title || 'Export'}</h1>
      <table>
        <thead>
          <tr>
            ${columns.map((col) => `<th>${col.header}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
      <div class="footer">
        <p>Generisano: ${new Date().toLocaleString('bs-BA')}</p>
        <p>Flow Analytics</p>
      </div>
      <script>
        window.onload = function() { window.print(); }
      </script>
    </body>
    </html>
  `
  
  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
  }
}

// Format data for export
export function formatExportData<T extends Record<string, unknown>>(
  data: T[],
  formatters?: Partial<Record<keyof T, (value: unknown) => string>>
): Record<string, unknown>[] {
  return data.map((row) => {
    const formatted: Record<string, unknown> = {}
    for (const key in row) {
      if (formatters && formatters[key]) {
        formatted[key] = formatters[key]!(row[key])
      } else {
        formatted[key] = row[key]
      }
    }
    return formatted
  })
}
