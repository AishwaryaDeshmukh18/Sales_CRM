import React, { useState } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const today = () => new Date().toISOString().slice(0, 10)
const genId = prefix => `${prefix}-${Date.now().toString().slice(-5)}`

export default function SendContractModal({ company, onClose, onSubmit }) {
  const [form, setForm] = useState({
    contractType: company?.contract?.type || '',
    contractId: company?.contract?.juroId || '',
    sentDate: today(),
    expectedSignatureDate: '',
    notes: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = () => {
    const juroId = form.contractId.trim() || company.contract?.juroId || genId('JRO')

    const updatedCards = (company.workflowCards || []).map(card =>
      card.stage === 'contract' && card.title === 'MOA / Contract Lifecycle'
        ? {
            ...card,
            pill: 'pending',
            pillText: 'Sent',
            fields: [
              ['Contract Type', form.contractType || '—'],
              ['Juro ID', juroId],
              ['Sent to Compliance', form.sentDate],
              ['CC Recipients', card.fields.find(([k]) => k === 'CC Recipients')?.[1] || '—'],
            ],
          }
        : card
    )

    // Add card if none exists
    const hasContractCard = (company.workflowCards || []).some(c => c.stage === 'contract' && c.title === 'MOA / Contract Lifecycle')
    if (!hasContractCard) {
      updatedCards.push({
        stage: 'contract',
        title: 'MOA / Contract Lifecycle',
        sub: 'SalesDB_Contract-Lifecycle',
        pill: 'pending',
        pillText: 'Sent',
        fields: [
          ['Contract Type', form.contractType || '—'],
          ['Juro ID', juroId],
          ['Sent to Compliance', form.sentDate],
          ['CC Recipients', '—'],
        ],
      })
    }

    const newActivity = {
      icon: '📑',
      title: `Contract sent: ${form.contractType || 'MOA'}`,
      date: `${form.sentDate} · by Legal`,
      note: `${form.contractType || '—'} — Juro ID: ${juroId}`,
    }

    const updated = {
      ...company,
      contract: {
        ...company.contract,
        status: 'Sent',
        type: form.contractType || company.contract?.type,
        juroId,
        sentDate: form.sentDate,
        expectedSignatureDate: form.expectedSignatureDate || null,
      },
      workflowCards: updatedCards,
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
              <div className={styles.title}>Send Contract</div>
              <div className={styles.subtitle}>Initiate contract / MOA for {company?.name}</div>
            </div>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Contract Details</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Contract Type</label>
                <select className={styles.select} value={form.contractType} onChange={e => set('contractType', e.target.value)}>
                  <option value="">Select</option>
                  <option>MOA</option>
                  <option>MOU</option>
                  <option>Service Agreement</option>
                  <option>Training Contract</option>
                  <option>Partnership Agreement</option>
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Contract / Juro ID</label>
                <input className={styles.input} placeholder="e.g. JRO-17721" value={form.contractId} onChange={e => set('contractId', e.target.value)} />
              </div>
            </div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Sent Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} type="date" value={form.sentDate} onChange={e => set('sentDate', e.target.value)} />
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Expected Signature Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} type="date" value={form.expectedSignatureDate} onChange={e => set('expectedSignatureDate', e.target.value)} />
                </div>
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Notes</label>
              <textarea className={styles.textarea} placeholder="Contract notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Contract Lifecycle card will be updated in the workflow console.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSubmit}>Send Contract</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
