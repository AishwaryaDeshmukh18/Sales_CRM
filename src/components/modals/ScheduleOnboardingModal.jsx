import React, { useState } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const today = () => new Date().toISOString().slice(0, 10)

export default function ScheduleOnboardingModal({ company, onClose, onSubmit }) {
  const [form, setForm] = useState({
    sessionDate: company?.onboarding?.sessionDate || '',
    clientRep: company?.onboarding?.clientRep || company?.preferredContact?.name || '',
    learnersExpected: String(company?.onboarding?.learnersExpected || ''),
    notes: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = () => {
    const learnersExpected = Number(form.learnersExpected) || company.onboarding?.learnersExpected || 0

    const updatedCards = (company.workflowCards || []).map(card =>
      card.stage === 'onboarding' && card.title === 'Onboarding Readiness'
        ? {
            ...card,
            pill: 'stage-open',
            pillText: 'Scheduled',
            fields: [
              ['Session Date', form.sessionDate || '—'],
              ['Client Rep', form.clientRep || '—'],
              ['Learners Expected', String(learnersExpected)],
              ['Collected', String(company.onboarding?.learnersCollected || 0)],
            ],
          }
        : card
    )

    // Add card if none exists
    const hasOnboardingCard = (company.workflowCards || []).some(c => c.stage === 'onboarding' && c.title === 'Onboarding Readiness')
    if (!hasOnboardingCard) {
      updatedCards.push({
        stage: 'onboarding',
        title: 'Onboarding Readiness',
        sub: 'SalesDB_Onboarding-Tracking',
        pill: 'stage-open',
        pillText: 'Scheduled',
        fields: [
          ['Session Date', form.sessionDate || '—'],
          ['Client Rep', form.clientRep || '—'],
          ['Learners Expected', String(learnersExpected)],
          ['Collected', '0'],
        ],
      })
    }

    const newActivity = {
      icon: '🎓',
      title: 'Onboarding session scheduled',
      date: `${today()} · by Ops`,
      note: `${learnersExpected} learners expected · Rep: ${form.clientRep || '—'}`,
    }

    const updated = {
      ...company,
      onboarding: {
        ...company.onboarding,
        status: 'Scheduled',
        sessionDate: form.sessionDate || company.onboarding?.sessionDate,
        clientRep: form.clientRep || company.onboarding?.clientRep,
        learnersExpected,
        learnersCollected: company.onboarding?.learnersCollected || 0,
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
              <div className={styles.title}>Schedule Onboarding</div>
              <div className={styles.subtitle}>Set up onboarding session for {company?.name}</div>
            </div>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Onboarding Details</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Session Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} type="date" value={form.sessionDate} onChange={e => set('sessionDate', e.target.value)} />
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Client Representative</label>
                <input className={styles.input} placeholder="e.g. Rong Wei Toh" value={form.clientRep} onChange={e => set('clientRep', e.target.value)} />
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Learners Expected</label>
              <input className={styles.input} placeholder="0" type="number" value={form.learnersExpected} onChange={e => set('learnersExpected', e.target.value)} />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Notes</label>
              <textarea className={styles.textarea} placeholder="Onboarding notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Onboarding Readiness card will be updated immediately.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="success" onClick={handleSubmit}>Schedule Onboarding</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
