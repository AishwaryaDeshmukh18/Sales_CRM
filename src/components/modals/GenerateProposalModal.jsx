import React, { useState } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const today = () => new Date().toISOString().slice(0, 10)
const genId = prefix => `${prefix}-${Date.now().toString().slice(-5)}`

export default function GenerateProposalModal({ company, onClose, onSubmit }) {
  const [form, setForm] = useState({
    proposalTitle: '',
    proposalType: '',
    estimatedValue: String(company?.proposal?.amount || company?.analytics?.totalRevenue || ''),
    responseDueDate: company?.proposal?.responseDue || '',
    proposalNotes: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = () => {
    const newRevCount = (company.proposal?.revisionCount || 0) + (company.proposal?.id ? 1 : 0)
    const proposalId = company.proposal?.id || genId('PROP')

    const updatedCards = (company.workflowCards || []).map(card =>
      card.stage === 'proposal' && card.title === 'Proposal Status'
        ? {
            ...card,
            pill: 'pending',
            pillText: form.proposalType || 'Draft',
            fields: [
              ['Generated Date', today()],
              ['Sent Date', card.fields.find(([k]) => k === 'Sent Date')?.[1] || '—'],
              ['Response Due', form.responseDueDate || '—'],
              ['Revision Count', String(newRevCount)],
            ],
          }
        : card
    )

    // If no proposal workflow card exists yet, add one
    const hasProposalCard = (company.workflowCards || []).some(c => c.stage === 'proposal' && c.title === 'Proposal Status')
    if (!hasProposalCard) {
      updatedCards.push({
        stage: 'proposal',
        title: 'Proposal Status',
        sub: 'SalesDB_Proposal-Tracking',
        pill: 'pending',
        pillText: form.proposalType || 'Draft',
        fields: [
          ['Generated Date', today()],
          ['Sent Date', '—'],
          ['Response Due', form.responseDueDate || '—'],
          ['Revision Count', String(newRevCount)],
        ],
      })
    }

    const newActivity = {
      icon: '📋',
      title: `Proposal generated: ${form.proposalTitle || proposalId}`,
      date: `${today()} · by Sales Admin`,
      note: `${form.proposalType || 'Draft'} — Value: $${Number(form.estimatedValue).toLocaleString() || '—'}`,
    }

    const updated = {
      ...company,
      proposal: {
        ...company.proposal,
        id: proposalId,
        status: form.proposalType || 'Draft',
        amount: Number(form.estimatedValue) || company.proposal?.amount || 0,
        sentDate: today(),
        responseDue: form.responseDueDate || company.proposal?.responseDue,
        revisionCount: newRevCount,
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
              <div className={styles.title}>Generate Proposal</div>
              <div className={styles.subtitle}>Create a new proposal for {company?.name}</div>
            </div>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Proposal Details</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Proposal Title</label>
                <input className={styles.input} placeholder="e.g. EduCLaaS Alliance Proposal" value={form.proposalTitle} onChange={e => set('proposalTitle', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Proposal Type</label>
                <select className={styles.select} value={form.proposalType} onChange={e => set('proposalType', e.target.value)}>
                  <option value="">Select</option>
                  <option>Draft</option>
                  <option>Initial Proposal</option>
                  <option>Revised Proposal</option>
                  <option>Final Proposal</option>
                  <option>MOA Proposal</option>
                </select>
              </div>
            </div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Estimated Deal Value</label>
                <input className={styles.input} placeholder="0" type="number" value={form.estimatedValue} onChange={e => set('estimatedValue', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Response Due Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} type="date" value={form.responseDueDate} onChange={e => set('responseDueDate', e.target.value)} />
                </div>
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Proposal Notes</label>
              <textarea className={styles.textarea} placeholder="Additional notes..." value={form.proposalNotes} onChange={e => set('proposalNotes', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Proposal Status card will be updated immediately.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSubmit}>Generate Proposal</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
