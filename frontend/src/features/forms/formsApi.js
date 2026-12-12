// Frontend-only mock. Later: POST /forms/{type} as multipart/form-data -> { reference }.
const db = []

export const formsApi = {
  submit: (type, prefix, values) =>
    new Promise((resolve) =>
      setTimeout(() => {
        const files = Object.fromEntries(Object.entries(values).filter(([, v]) => v instanceof FileList).map(([k, v]) => [k, v[0]?.name]))
        const reference = `${prefix}-${1000 + db.length}`
        db.push({ reference, type, status: 'pending', submittedAt: new Date().toISOString(), values: { ...values, ...files } })
        resolve({ reference })
      }, 700),
    ),
  list: () => Promise.resolve([...db]),
}
