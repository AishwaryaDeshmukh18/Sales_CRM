import React, { useState, useEffect } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const genInvoiceNum = () => `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`

export default function IssueInvoiceModal({ onClose, opportunity, opportunities = [], onSubmit }) {
  const singleMode = !!opportunity
  const [selectedId, setSelectedId] = useState(opportunity?.id || opportunities[0]?.id || '')
  const [form, setForm] = useState({
    invoiceType: '',
    invoiceAmount: String(opportunity?.value || ''),
    dueDate: '',
    financeNote: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const selectedOpp = singleMode ? opportunity : opportunities.find(o => o.id === selectedId)

  useEffect(() => {
    if (!singleMode && selectedOpp) {
      setForm(f => ({
        ...f,
        invoiceAmount: String(selectedOpp.value || ''),
      }))
    }
  }, [selectedId])

  const handleSubmit = () => {
    if (!selectedOpp) return
    const updated = {
      ...selectedOpp,
      payment: {
        ...selectedOpp.payment,
        status: 'Issued',
        invoiceNumber: selectedOpp.payment?.invoiceNumber || genInvoiceNum(),
        invoiceAmount: Number(form.invoiceAmount) || selectedOpp.value,
        invoiceDate: new Date().toISOString().slice(0, 10),
        dueDate: form.dueDate || null,
      },
      closeStatus: 'Awaiting Payment Verify',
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
              <div className={styles.title}>Issue Invoice</div>
              <div className={styles.subtitle}>Finance request or invoice issuance workflow</div>
            </div>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
          {!singleMode && (
            <div className={styles.field} style={{ marginBottom: 16 }}>
              <label className={styles.fieldLabel}>Select Opportunity</label>
              <select className={styles.select} value={selectedId} onChange={e => setSelectedId(e.target.value)}>
                {opportunities.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
          )}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Invoice Request / Issuance</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Deal / Cohort</label>
                <input className={styles.input} value={selectedOpp?.name || ''} readOnly />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Invoice Type</label>
                <select className={styles.select} value={form.invoiceType} onChange={e => set('invoiceType', e.target.value)}>
                  <option value="">Select</option>
                  <option>Proforma Invoice</option>
                  <option>Tax Invoice</option>
                  <option>Credit Note</option>
                </select>
              </div>
            </div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Invoice Amount</label>
                <input className={styles.input} value={form.invoiceAmount} onChange={e => set('invoiceAmount', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Due Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} placeholder="dd/mm/yyyy" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
                  <span className={styles.calIcon}>📅</span>
                </div>
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Finance request note</label>
              <textarea className={styles.textarea} value={form.financeNote} onChange={e => set('financeNote', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Signed agreements and payment terms should be confirmed before invoice issuance.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSubmit}>Issue Invoice</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
