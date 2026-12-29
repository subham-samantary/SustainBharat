import { useEffect, useRef, useState } from 'react'
import { Download, FileSpreadsheet, Printer } from 'lucide-react'
import { downloadCsvReport, printPdfReport } from '../utils/reportExport'

export default function ReportExportButton({ rows, filename, title = 'Sustainability report' }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const menuRef = useRef(null)

  useEffect(() => {
    const closeMenu = event => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', closeMenu)
    return () => document.removeEventListener('mousedown', closeMenu)
  }, [])

  const exportReport = format => {
    setBusy(true)
    setError('')
    try {
      if (format === 'excel') {
        downloadCsvReport(rows, filename)
      } else {
        printPdfReport(title)
      }
      setOpen(false)
    } catch (exportError) {
      setError(exportError.message || 'The report could not be exported.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="export-menu" ref={menuRef}>
      <button className="export-button" onClick={() => setOpen(value => !value)} disabled={busy} aria-expanded={open}>
        <Download size={17} /> {busy ? 'Preparing...' : 'Export report'}
      </button>
      {open && (
        <div className="export-menu-list">
          <button onClick={() => exportReport('excel')}><FileSpreadsheet size={16} /> Excel (.csv)</button>
          <button onClick={() => exportReport('pdf')}><Printer size={16} /> PDF (Print)</button>
        </div>
      )}
      {error && <span className="inline-error" role="alert">{error}</span>}
    </div>
  )
}
