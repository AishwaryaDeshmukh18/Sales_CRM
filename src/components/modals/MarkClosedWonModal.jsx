import React, { useState, useEffect } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const PAY_STATUS_MAP = {
  'Paid in Full':          'Paid',
  'Partial Payment':       'Pending Verification',
  'Pending Verification':  'Pending Verification',
}

export default function MarkClosedWonModal({ onClose, opportunity, opportunities = [], onSubmit }) {
  const singleMode = !!opportunity
  const [selectedId, setSelectedId] = useState(opportunity?.id || opportunities[0]?.id || '')
  const [form, setForm] = useState({
    actualCloseDate: '',
    paymentStatus: '',
    learnersPax: String(opportunity?.onboarding?.learnersExpected || ''),
    finalizationNote: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const selectedOpp = singleMode ? opportunity : opportunities.find(o => o.id === selectedId)

  useEffect(() => {
    if (!singleMode && selectedOpp) {
      setForm(f => ({
        ...f,
        learnersPax: String(selectedOpp.onboarding?.learnersExpected || ''),
      }))
    }
  }, [selectedId])

  const handleSubmit = () => {
    if (!selectedOpp) return
    const updated = {
      ...selectedOpp,
      stage: 'Closed Won',
      closeDate: form.actualCloseDate || new Date().toISOString().slice(0, 10),
      revenue: selectedOpp.payment?.invoiceAmount || selectedOpp.value,
      payment: {
        ...selectedOpp.payment,
        status: PAY_STATUS_MAP[form.paymentStatus] || selectedOpp.payment?.status || 'Paid',
      },
      onboarding: {
        ...selectedOpp.onboarding,
        learnersExpected: Number(form.learnersPax) || selectedOpp.onboarding?.learnersExpected,
      },
      closeStatus: 'Closed Won',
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
              <div className={styles.title}>Mark Closed Won</div>
              <div className={styles.subtitle}>Finalization of signed, paid, and onboarding-ready deals</div>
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
            <div className={styles.sectionTitle}>Closed Won Finalization</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Deal Name</label>
                <input className={styles.input} value={selectedOpp?.name || ''} readOnly />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Actual Close Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} placeholder="dd/mm/yyyy" value={form.actualCloseDate} onChange={e => set('actualCloseDate', e.target.value)} />
                  <span className={styles.calIcon}>📅</span>
                </div>
              </div>
            </div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Payment Status</label>
                <select className={styles.select} value={form.paymentStatus} onChange={e => set('paymentStatus', e.target.value)}>
                  <option value="">Select</option>
                  <option>Paid in Full</option>
                  <option>Partial Payment</option>
                  <option>Pending Verification</option>
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Learners / Pax</label>
                <input className={styles.input} value={form.learnersPax} onChange={e => set('learnersPax', e.target.value)} />
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Finalization note</label>
              <textarea className={styles.textarea} value={form.finalizationNote} onChange={e => set('finalizationNote', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Closed Won should only be used once payment and final verification are complete.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="success" onClick={handleSubmit}>Mark Closed Won</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
