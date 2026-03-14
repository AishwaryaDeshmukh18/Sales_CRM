import React, { useState } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const today = () => new Date().toISOString().slice(0, 10)

export default function UploadDocsModal({ company, onClose, onSubmit }) {
  const [form, setForm] = useState({
    documentName: '',
    documentType: '',
    fileName: '',
    notes: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = () => {
    if (!form.documentName.trim()) return
    const newDoc = {
      name: form.documentName.trim(),
      type: form.documentType || 'General',
      uploadedDate: today(),
      notes: form.notes,
    }
    const newActivity = {
      icon: '📁',
      title: `Document uploaded: ${form.documentName}`,
      date: `${today()} · by Sales Admin`,
      note: `${form.documentType || 'General'} — ${form.notes || '—'}`,
    }
    const updated = {
      ...company,
      documents: [...(company.documents || []), newDoc],
      activities: [newActivity, ...(company.activities || [])],
    }
    onSubmit(updated)
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.body}>
          <div className={styles.headerRow}>
            <div>
              <div className={styles.title}>Upload Document</div>
              <div className={styles.subtitle}>Attach a document to {company?.name}</div>
            </div>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Document Details</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Document Name</label>
                <input className={styles.input} placeholder="e.g. Alliance Agreement Draft" value={form.documentName} onChange={e => set('documentName', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Document Type</label>
                <select className={styles.select} value={form.documentType} onChange={e => set('documentType', e.target.value)}>
                  <option value="">Select</option>
                  <option>Proposal</option>
                  <option>Contract / MOA</option>
                  <option>Invoice</option>
                  <option>Onboarding Pack</option>
                  <option>Supporting Document</option>
                  <option>General</option>
                </select>
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Upload File</label>
              <input
                className={styles.input}
                type="file"
                style={{padding:'7px 12px'}}
                onChange={e => set('fileName', e.target.files?.[0]?.name || '')}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Notes</label>
              <textarea className={styles.textarea} placeholder="Document notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Document will be logged to the activity timeline.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSubmit}>Upload Document</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
