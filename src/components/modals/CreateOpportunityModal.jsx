import React, { useState } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const today = () => new Date().toISOString().slice(0, 10)
const genId = (prefix) => `${prefix}-${Date.now().toString().slice(-5)}`

export default function CreateOpportunityModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: '',
    contact: '',
    company: '',
    opportunityType: 'Bronze',
    expectedCloseDate: '',
    estimatedValue: '',
    reason: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = () => {
    if (!form.name.trim()) return
    const stage = form.opportunityType
    const newOpp = {
      id: genId('D'),
      name: form.name.trim(),
      company: form.company.trim() || '—',
      contact: form.contact.trim() || '—',
      stage,
      value: Number(form.estimatedValue) || 0,
      closeDate: form.expectedCloseDate || null,
      owner: '—',
      pipeline: 'New',
      businessUnit: '—',
      bronzeEntryDate: stage === 'Bronze' ? today() : null,
      silverEntryDate: stage === 'Silver' ? today() : null,
      goldEntryDate:   stage === 'Gold'   ? today() : null,
      proposal:   { status: null, trackingId: null },
      contract:   { status: 'Not Started', juroId: null },
      payment:    { status: 'Not Issued', invoiceNumber: null },
      onboarding: { status: 'Not Started', socDate: null, learnersExpected: 0, learnersCollected: 0 },
      analytics:  0,
      closeStatus: 'New',
    }
    onAdd(newOpp)
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.body}>
          <div className={styles.headerRow}>
            <div>
              <div className={styles.title}>Create Opportunity</div>
              <div className={styles.subtitle}>Move qualified leads into active deal tracking</div>
            </div>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Create Opportunity</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Deal Name</label>
                <input className={styles.input} placeholder="e.g. Retail Cohort 2026" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Opportunity Type</label>
                <select className={styles.select} value={form.opportunityType} onChange={e => set('opportunityType', e.target.value)}>
                  <option>Bronze</option>
                  <option>Silver</option>
                  <option>Gold</option>
                </select>
              </div>
            </div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Contact Name</label>
                <input className={styles.input} placeholder="e.g. Rong Wei Toh" value={form.contact} onChange={e => set('contact', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Company Name</label>
                <input className={styles.input} placeholder="e.g. EduCLaaS Pte Ltd" value={form.company} onChange={e => set('company', e.target.value)} />
              </div>
            </div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Expected Close Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} placeholder="dd/mm/yyyy" value={form.expectedCloseDate} onChange={e => set('expectedCloseDate', e.target.value)} />
                  <span className={styles.calIcon}>📅</span>
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Estimated Value</label>
                <input className={styles.input} placeholder="0" value={form.estimatedValue} onChange={e => set('estimatedValue', e.target.value)} />
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Reason for stage progression</label>
              <textarea className={styles.textarea} value={form.reason} onChange={e => set('reason', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Create opportunities when qualification and proposal criteria are met.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSubmit}>Create Opportunity</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
