import React, { useState, useEffect } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const genId = (prefix) => `${prefix}-${Date.now().toString().slice(-5)}`

export default function CreateAgreementModal({ onClose, opportunity, opportunities = [], onSubmit }) {
  const singleMode = !!opportunity
  const [selectedId, setSelectedId] = useState(opportunity?.id || opportunities[0]?.id || '')
  const [form, setForm] = useState({
    agreementType: '',
    agreementValue: String(opportunity?.value || ''),
    agreementStartDate: '',
    agreementNotes: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const selectedOpp = singleMode ? opportunity : opportunities.find(o => o.id === selectedId)

  useEffect(() => {
    if (!singleMode && selectedOpp) {
      setForm(f => ({
        ...f,
        agreementValue: String(selectedOpp.value || ''),
      }))
    }
  }, [selectedId])

  const handleSubmit = () => {
    if (!selectedOpp) return
    const updated = {
      ...selectedOpp,
      contract: {
        ...selectedOpp.contract,
        status: 'Draft',
        type: form.agreementType || selectedOpp.contract?.type || 'Service Agreement',
        juroId: selectedOpp.contract?.juroId || genId('JRO'),
        sentDate: form.agreementStartDate || new Date().toISOString().slice(0, 10),
        contractCreated: true,
      },
      value: Number(form.agreementValue) || selectedOpp.value,
      closeStatus: 'Agreement Draft',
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
              <div className={styles.title}>Create Agreement</div>
              <div className={styles.subtitle}>Draft and initiate a client agreement or MOA</div>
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
            <div className={styles.sectionTitle}>Agreement Details</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Deal Name</label>
                <input className={styles.input} value={selectedOpp?.name || ''} readOnly />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Agreement Type</label>
                <select className={styles.select} value={form.agreementType} onChange={e => set('agreementType', e.target.value)}>
                  <option value="">Select</option>
                  <option>MOA</option>
                  <option>MOU</option>
                  <option>Service Agreement</option>
                  <option>Training Contract</option>
                </select>
              </div>
            </div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Agreement Value</label>
                <input className={styles.input} placeholder="0" value={form.agreementValue} onChange={e => set('agreementValue', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Agreement Start Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} placeholder="dd/mm/yyyy" value={form.agreementStartDate} onChange={e => set('agreementStartDate', e.target.value)} />
                  <span className={styles.calIcon}>📅</span>
                </div>
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Agreement Notes</label>
              <textarea className={styles.textarea} value={form.agreementNotes} onChange={e => set('agreementNotes', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Ensure all terms are reviewed before creating the agreement.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSubmit}>Create Agreement</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
