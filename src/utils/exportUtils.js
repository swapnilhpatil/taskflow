export async function exportCSV(todos) {
  const { default: Papa } = await import('papaparse')
  const rows = todosToRows(todos)
  const csv = Papa.unparse(rows)
  downloadBlob(new Blob([csv], { type: 'text/csv' }), 'taskflow-export.csv')
}

export async function exportXLSX(todos) {
  const XLSX = await import('xlsx')
  const rows = todosToRows(todos)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Tasks')
  XLSX.writeFile(wb, 'taskflow-export.xlsx')
}

function todosToRows(todos) {
  return todos.map(t => ({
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
}

function downloadBlob(blob, filename) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
