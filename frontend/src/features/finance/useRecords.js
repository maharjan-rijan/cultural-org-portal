import { useState } from 'react'

/** Records kept in memory (sample data). add / edit / remove return nothing; ids are made here. */
export function useRecords(initial) {
  const [rows, setRows] = useState(initial)
  const nextId = () => Math.max(0, ...rows.map((r) => r.id)) + 1
  return {
    rows,
    add: (r) => setRows((all) => [{ ...r, id: nextId() }, ...all]),
    edit: (id, patch) => setRows((all) => all.map((r) => (r.id === id ? { ...r, ...patch } : r))),
    remove: (id) => setRows((all) => all.filter((r) => r.id !== id)),
  }
}

/** Next receipt number like MF-0011. */
export const nextReceipt = (rows, prefix) => `${prefix}-${String(Math.max(0, ...rows.map((r) => Number(String(r.receipt).split('-')[1]) || 0)) + 1).padStart(4, '0')}`
