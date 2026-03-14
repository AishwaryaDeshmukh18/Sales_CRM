import React, { useState } from 'react'
import { Btn } from '../ui/Shared.jsx'
import styles from './Modal.module.css'

const today = () => new Date().toISOString().slice(0, 10)

export default function LogMeetingModal({ company, onClose, onSubmit }) {
  const [form, setForm] = useState({
    meetingType: '',
    meetingDate: today(),
    participants: company?.preferredContact?.name || '',
    meetingOutcome: '',
    nextAction: '',
    notes: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = () => {
    const newActivity = {
      icon: '📅',
      title: `${form.meetingType || 'Meeting'} logged`,
      date: `${form.meetingDate} · by Sales Admin`,
      note: `${form.meetingOutcome || '—'} · Next: ${form.nextAction || '—'}`,
    }
    const updated = {
      ...company,
      meeting: {
        lastMeetingType: form.meetingType || company.meeting?.lastMeetingType,
        meetingStatus: 'Completed',
        meetingOutcome: form.meetingOutcome || company.meeting?.meetingOutcome,
        nextAction: form.nextAction || company.meeting?.nextAction,
      },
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
              <div className={styles.title}>Log Meeting</div>
              <div className={styles.subtitle}>Record a meeting for {company?.name}</div>
            </div>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Meeting Details</div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Meeting Type</label>
                <select className={styles.select} value={form.meetingType} onChange={e => set('meetingType', e.target.value)}>
                  <option value="">Select</option>
                  <option>Discovery Call</option>
                  <option>Solutions Meeting</option>
                  <option>Proposal Review</option>
                  <option>Contract Discussion</option>
                  <option>Onboarding Briefing</option>
                  <option>Follow-up Call</option>
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Meeting Date</label>
                <div className={styles.inputWrap}>
                  <input className={styles.input} type="date" value={form.meetingDate} onChange={e => set('meetingDate', e.target.value)} />
                </div>
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Participants</label>
              <input className={styles.input} placeholder="e.g. Rong Wei Toh, Sales Admin" value={form.participants} onChange={e => set('participants', e.target.value)} />
            </div>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Meeting Outcome</label>
                <input className={styles.input} placeholder="e.g. Proceed with proposal" value={form.meetingOutcome} onChange={e => set('meetingOutcome', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Next Action Required</label>
                <input className={styles.input} placeholder="e.g. Send proposal" value={form.nextAction} onChange={e => set('nextAction', e.target.value)} />
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Notes</label>
              <textarea className={styles.textarea} placeholder="Meeting notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <span className={styles.footerNote}>Meeting will be added to the activity timeline.</span>
          <div className={styles.footerBtns}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSubmit}>Log Meeting</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
