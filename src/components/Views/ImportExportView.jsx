import { useState, useRef } from 'react'
import { useTodos } from '../../context/TodoContext'
import { useNotify } from '../../context/NotificationContext'
import styles from './ImportExportView.module.css'

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export default function ImportExportView() {
  const { todos, importTodos } = useTodos()
  const notify = useNotify()
  const fileRef = useRef()
  const [dragOver, setDragOver] = useState(false)
  const [previewData, setPreviewData] = useState(null)
  const [previewFields, setPreviewFields] = useState([])
  const [error, setError] = useState('')

  const processFile = async (file) => {
    if (!file) return
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      setError(`Invalid file type ".${ext}" — only .csv and .xlsx are accepted`)
      setPreviewData(null)
      return
    }
    setError('')

    if (ext === 'csv') {
      const { default: Papa } = await import('papaparse')
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (r) => showPreview(r.data, r.meta.fields || []),
      })
    } else {
      const XLSX = await import('xlsx')
      const reader = new FileReader()
      reader.onload = (e) => {
        const wb = XLSX.read(e.target.result, { type: 'binary' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const data = XLSX.utils.sheet_to_json(ws, { defval: '' })
        showPreview(data, data.length > 0 ? Object.keys(data[0]) : [])
      }
      reader.readAsBinaryString(file)
    }
  }

  const showPreview = (data, fields) => {
    if (!fields.includes('title')) {
      setError('Missing required column: "title". Please fix your file and try again.')
      setPreviewData(null)
      return
    }
    setPreviewData(data)
    setPreviewFields(fields.slice(0, 6))
  }

  const confirmImport = () => {
    if (!previewData) return
    const newTodos = previewData.map(row => ({
      id: genId(),
      title: String(row.title || 'Untitled').trim(),
      description: String(row.description || '').trim(),
      priority: ['Low', 'Medium', 'High'].includes(row.priority) ? row.priority : 'Low',
      completed: false,
      startDate: row.startDate || '',
      endDate: row.endDate || '',
      tags: row.tags ? String(row.tags).split(',').map(t => t.trim()).filter(Boolean) : [],
      notes: String(row.notes || '').trim(),
      recurring: 'none',
      pinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }))
    importTodos(newTodos)
    notify(`${newTodos.length} tasks imported successfully!`, 'success')
    setPreviewData(null)
    setPreviewFields([])
    setError('')
  }

  const doExport = async (fmt) => {
    if (!todos.length) { notify('No tasks to export', 'warning'); return }
    const rows = todos.map(t => ({
      title: t.title,
      description: t.description || '',
      priority: t.priority,
      status: t.completed ? 'Completed' : 'Open',
      startDate: t.startDate || '',
      endDate: t.endDate || '',
      tags: (t.tags || []).join(', '),
      notes: t.notes || '',
      recurring: t.recurring || 'none',
      pinned: t.pinned ? 'Yes' : 'No',
      createdAt: new Date(t.createdAt).toISOString().slice(0, 10),
    }))

    if (fmt === 'csv') {
      const { default: Papa } = await import('papaparse')
      const csv = Papa.unparse(rows)
      dlBlob(new Blob([csv], { type: 'text/csv' }), 'taskflow-export.csv')
      notify('CSV exported!', 'success')
    } else {
      const XLSX = await import('xlsx')
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Tasks')
      XLSX.writeFile(wb, 'taskflow-export.xlsx')
      notify('Excel exported!', 'success')
    }
  }

  const dlBlob = (blob, name) => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Import / Export</h1>
          <p className={styles.sub}>CSV and Excel files supported</p>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Import panel */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>📥 Import Tasks</h2>

          <div
            className={`${styles.dropzone} ${dragOver ? styles.dragOver : ''}`}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); processFile(e.dataTransfer.files[0]) }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ width: 44, height: 44, color: 'var(--text3)', marginBottom: 12 }}>
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <h3 className={styles.dropTitle}>Drop file here or click to browse</h3>
            <p className={styles.dropSub}>.csv and .xlsx files only</p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            style={{ display: 'none' }}
            onChange={(e) => { processFile(e.target.files[0]); e.target.value = '' }}
          />

          {error && (
            <div className={`${styles.alert} ${styles.alertError}`}>
              ❌ {error}
            </div>
          )}

          {previewData && !error && (
            <>
              <div className={`${styles.alert} ${styles.alertSuccess}`}>
                ✓ Valid file — {previewData.length} rows found, ready to import
              </div>
              <div className={styles.previewWrap}>
                <table className={styles.previewTable}>
                  <thead>
                    <tr>{previewFields.map(f => <th key={f}>{f}</th>)}</tr>
                  </thead>
                  <tbody>
                    {previewData.slice(0, 8).map((row, i) => (
                      <tr key={i}>
                        {previewFields.map(f => <td key={f}>{String(row[f] || '')}</td>)}
                      </tr>
                    ))}
                    {previewData.length > 8 && (
                      <tr>
                        <td colSpan={previewFields.length} style={{ textAlign: 'center', color: 'var(--text3)', fontStyle: 'italic' }}>
                          ... and {previewData.length - 8} more rows
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className={styles.importActions}>
                <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={confirmImport}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  Import {previewData.length} Tasks
                </button>
                <button className={`${styles.btn} ${styles.btnGhost}`} onClick={() => { setPreviewData(null); setError('') }}>
                  Cancel
                </button>
              </div>
            </>
          )}

          {/* Format reference */}
          <div className={styles.formatInfo}>
            <div className={styles.formatTitle}>Expected CSV columns:</div>
            <div className={styles.codeBlock}>
              title, description, priority, startDate, endDate, tags, notes
            </div>
            <ul className={styles.formatList}>
              <li>priority: <code>Low</code> | <code>Medium</code> | <code>High</code></li>
              <li>dates: <code>YYYY-MM-DD</code> format</li>
              <li>tags: comma-separated values</li>
              <li><strong>title</strong> column is required</li>
            </ul>
          </div>
        </div>

        {/* Export panel */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>📤 Export Tasks</h2>

          <div className={styles.exportCard}>
            <p className={styles.exportDesc}>
              Export your {todos.length} task{todos.length !== 1 ? 's' : ''} to a file you can open in Excel, Google Sheets, or reimport later.
            </p>
            <div className={styles.exportBtns}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} style={{ justifyContent: 'center' }} onClick={() => doExport('csv')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Export as CSV ({todos.length} tasks)
              </button>
              <button className={`${styles.btn} ${styles.btnGhost}`} style={{ justifyContent: 'center' }} onClick={() => doExport('xlsx')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                Export as Excel ({todos.length} tasks)
              </button>
            </div>

            <div className={styles.exportMeta}>
              <div className={styles.exportMetaTitle}>Export includes:</div>
              <div className={styles.exportMetaText}>
                title, description, priority, status, startDate, endDate, tags, notes, recurring, pinned, createdAt
              </div>
            </div>
          </div>

          {/* Stats summary */}
          <div className={styles.exportCard} style={{ marginTop: 14 }}>
            <div className={styles.exportMetaTitle} style={{ marginBottom: 12 }}>Quick Summary</div>
            {[
              ['Total tasks', todos.length],
              ['Open', todos.filter(t => !t.completed).length],
              ['Completed', todos.filter(t => t.completed).length],
              ['Pinned', todos.filter(t => t.pinned).length],
              ['Recurring', todos.filter(t => t.recurring && t.recurring !== 'none').length],
            ].map(([label, val]) => (
              <div key={label} className={styles.summaryRow}>
                <span>{label}</span>
                <strong>{val}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
