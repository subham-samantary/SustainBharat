function csvCell(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function downloadBlob(content, type, filename) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function downloadCsvReport(rows, filename) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('No report data is available to export.')
  }

  const csv = rows.map(row => row.map(csvCell).join(',')).join('\n')
  downloadBlob(`\uFEFF${csv}`, 'text/csv;charset=utf-8', filename)
}

export function printPdfReport(title) {
  const previousTitle = document.title
  document.title = title
  window.print()
  document.title = previousTitle
}
