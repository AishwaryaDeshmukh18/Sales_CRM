import React, { useState, useEffect } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const STAGE_MAP = {
  'Opportunity - Bronze': 'Bronze',
  'Opportunity - Silver': 'Silver',
  'Opportunity - Gold':   'Gold',
}
const genId = (prefix) => `${prefix}-${Date.now().toString().slice(-5)}`

export default function SendProposalModal({ onClose, opportunity, opportunities = [], onSubmit }) {
  const singleMode = !!opportunity
  const [selectedId, setSelectedId] = useState(opportunity?.id || opportunities[0]?.id || '')
  const [form, setForm] = useState({
    proposalType: '',
    responseDueDate: '',
    stageAfterSending: 'Opportunity - Bronze',
    proposalNote: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const selectedOpp = singleMode ? opportunity : opportunities.find(o => o.id === selectedId)

  useEffect(() => {
    if (!singleMode && opportunities.length && !selectedId) setSelectedId(opportunities[0].id)
  }, [opportunities])

  const handleSubmit = () => {
    if (!selectedOpp) return
    const updated = {
      ...selectedOpp,
      stage: STAGE_MAP[form.stageAfterSending] || selectedOpp.stage,
      proposal: {
        ...selectedOpp.proposal,
        status: 'Sent',
        trackingId: selectedOpp.proposal?.trackingId || genId('PROP'),
        sentDate: form.responseDueDate || new Date().toISOString().slice(0, 10),
        revisionCount: 0,
      },
      closeStatus: 'Proposal Sent',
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
              <div className={styles.title}>Send Proposal</div>
              <div className={styles.subtitle}>Proposal dispatch with Bronze support</div>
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
            <div className={styles.sectionTitle}>Proposal Dispatch</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Prospect / Client</label>
                <input className={styles.input} value={selectedOpp?.contact || ''} readOnly />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Proposal Type</label>
                <select className={styles.select} value={form.proposalType} onChange={e => set('proposalType', e.target.value)}>
                  <option value="">Select</option>
                  <option>Initial Proposal</option>
                  <option>Revised Proposal</option>
                  <option>Final Proposal</option>
                </select>
              </div>
            </div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Response Due Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} placeholder="dd/mm/yyyy" value={form.responseDueDate} onChange={e => set('responseDueDate', e.target.value)} />
                  <span className={styles.calIcon}>📅</span>
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Stage After Sending</label>
                <select className={styles.select} value={form.stageAfterSending} onChange={e => set('stageAfterSending', e.target.value)}>
                  <option>Opportunity - Bronze</option>
                  <option>Opportunity - Silver</option>
                  <option>Opportunity - Gold</option>
                </select>
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Proposal note</label>
              <textarea className={styles.textarea} value={form.proposalNote} onChange={e => set('proposalNote', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Proposal dispatch may also support progression into Bronze.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSubmit}>Send Proposal</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
