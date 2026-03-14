import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { contactService } from '../services/api.js'
import { Topbar, Btn, Section, FieldRow, QuickActions, Tabs, PanelHeader, InfoCard, DetailGrid, Timeline, Spinner } from '../components/ui/Shared.jsx'
import styles from './ContactDetails.module.css'

const QUICK = [
  { letter:'N', label:'Note' }, { letter:'E', label:'Email' }, { letter:'C', label:'Call' },
  { letter:'M', label:'Meet' }, { letter:'D', label:'Docs' },
]
const TAB_LIST = [
  { id: 'overview',  label: 'Overview' },
  { id: 'meetings',  label: 'Meeting & Reminder' },
  { id: 'lifecycle', label: 'Engagement & Lifecycle' },
  { id: 'docs',      label: 'CV / Docs' },
]

export default function ContactDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [contact, setContact] = useState(null)
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    contactService.getById(id || 'CNT-000412').then(c => {
      if (c) setContact(c)
      else contactService.getAll().then(all => setContact(all[0]))
    })
  }, [id])

  if (!contact) return <Spinner />

  return (
    <div className={styles.page}>
      <Topbar>
        <Btn onClick={() => navigate('/contacts')}>← Back</Btn>
        <Btn>Log Meeting</Btn>
        <Btn>Send Reminder</Btn>
        <Btn>Upload CV</Btn>
        <Btn>Create Follow-Up</Btn>
        <Btn variant="primary">Create Opportunity</Btn>
      </Topbar>

      <div className={styles.content}>
        <div className={styles.layout}>
          {/* ── LEFT PANEL ── */}
          <section className={[styles.panel, styles.leftPanel].join(' ')}>
            <div className={styles.profile}>
              <div className={styles.avatar}>{contact.name.split(' ').map(w => w[0]).join('').slice(0,2)}</div>
              <div>
                <h1 className={styles.h1}>{contact.name}</h1>
                <div className="subtext">Retail prospect · Contact detail page</div>
                <div className="subtext" style={{marginTop:6}}>{contact.email}</div>
              </div>
            </div>

            <QuickActions items={QUICK} />

            <Section title="Initial Data Verification" action="Verified">
              <FieldRow label="Contact ID" value={contact.id} />
              <FieldRow label="Full Name" value={contact.name} />
              <FieldRow label="Email" value={contact.email} />
              <FieldRow label="Phone" value={contact.phone} />
              <FieldRow label="Job Title" value={contact.title} />
              <FieldRow label="Company" value={contact.company} />
              <FieldRow label="Company ID" value={contact.companyId} />
              <FieldRow label="Business Unit" value={contact.businessUnit} />
              <FieldRow label="Region" value={contact.region} />
              <FieldRow label="CILOS Status"><span className="pill info">{contact.cilosStatus}</span></FieldRow>
              <FieldRow label="Contact Status"><span className={`pill ${contact.contactStatus.includes('Confirmed') ? 'ok' : 'pending'}`}>{contact.contactStatus}</span></FieldRow>
              <FieldRow label="Stage" value={contact.stage} />
              <FieldRow label="Opportunity Readiness"><span className="pill purple">{contact.opportunityReadiness}</span></FieldRow>
            </Section>

            <Section title="Engagement & Lifecycle" action="Edit">
              <FieldRow label="Engagement Score" value={contact.engagement} />
              <FieldRow label="Qualification Score" value={contact.qualification} />
              <FieldRow label="CV Status"><span className={`pill ${contact.cv?.status === 'CV Complete' ? 'ok' : 'pending'}`}>{contact.cv?.status}</span></FieldRow>
              <FieldRow label="Last CV Upload" value={contact.cv?.lastUpload || '—'} />
              <FieldRow label="Follow-Up Task" value={contact.followUp?.task} />
              <FieldRow label="Assigned To" value={contact.followUp?.assignedTo} />
            </Section>

            <Section title="Notes">
              <div className={styles.notesBox}>{contact.notes || '—'}</div>
            </Section>
          </section>

          {/* ── CENTRE PANEL ── */}
          <section className={[styles.panel, styles.centrePanel].join(' ')}>
            <div className={styles.panelHeaderRow}>
              <div style={{fontWeight:800, fontSize:15}}>{contact.name}</div>
              <div className="subtext">Contact detail page</div>
            </div>
            <Tabs tabs={TAB_LIST} active={tab} onChange={setTab} />
            <div className={styles.tabContent}>
              {tab === 'overview' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Contact Lifecycle Snapshot">
                    <DetailGrid>
                      <FieldRow label="CILOS Status"><span className="pill info">{contact.cilosStatus}</span></FieldRow>
                      <FieldRow label="Stage" value={contact.stage} />
                      <FieldRow label="Contact Status"><span className={`pill ${contact.contactStatus.includes('Confirmed') ? 'ok' : 'pending'}`}>{contact.contactStatus}</span></FieldRow>
                      <FieldRow label="Opportunity Readiness"><span className="pill purple">{contact.opportunityReadiness}</span></FieldRow>
                      <FieldRow label="Engagement Score" value={contact.engagement} />
                      <FieldRow label="Qualification Score" value={contact.qualification} />
                      <FieldRow label="Business Unit" value={contact.businessUnit} />
                      <FieldRow label="Region" value={contact.region} />
                    </DetailGrid>
                  </InfoCard>
                  <InfoCard title="Activity Timeline">
                    <Timeline items={contact.activities || []} />
                  </InfoCard>
                </div>
              )}
              {tab === 'meetings' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Upcoming Meeting">
                    <DetailGrid>
                      <FieldRow label="Meeting Type" value={contact.meeting?.type} />
                      <FieldRow label="Date & Time" value={contact.meeting?.date} />
                      <FieldRow label="Mode" value={contact.meeting?.mode} />
                      <FieldRow label="Status"><span className={`pill ${contact.contactStatus.includes('Confirmed') ? 'ok' : 'pending'}`}>{contact.contactStatus}</span></FieldRow>
                    </DetailGrid>
                  </InfoCard>
                  <InfoCard title="Reminder Workflow">
                    <DetailGrid>
                      <FieldRow label="48h Reminder"><span className={`pill ${contact.reminder?.hour48 === 'Sent' ? 'ok' : 'pending'}`}>{contact.reminder?.hour48 === 'Sent' ? 'Sent' : 'Pending'}</span></FieldRow>
                      <FieldRow label="2h Reminder"><span className={`pill ${contact.reminder?.hour2 === 'Sent' ? 'ok' : 'pending'}`}>{contact.reminder?.hour2 === 'Sent' ? 'Sent' : 'Pending'}</span></FieldRow>
                    </DetailGrid>
                  </InfoCard>
                </div>
              )}
              {tab === 'lifecycle' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Engagement Scores">
                    <div className={styles.scoreRow}>
                      <div>
                        <div className={styles.scoreLabel}>Engagement Score</div>
                        <div className={styles.scoreValue}>{contact.engagement}</div>
                        <div className="scorebar" style={{marginTop:6}}><span style={{width:`${contact.engagement}%`}} /></div>
                      </div>
                      <div>
                        <div className={styles.scoreLabel}>Qualification Score</div>
                        <div className={styles.scoreValue}>{contact.qualification}</div>
                        <div className="scorebar" style={{marginTop:6}}><span style={{width:`${contact.qualification}%`}} /></div>
                      </div>
                    </div>
                  </InfoCard>
                </div>
              )}
              {tab === 'docs' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="CV / Document Tracking">
                    <DetailGrid>
                      <FieldRow label="CV Status"><span className={`pill ${contact.cv?.status === 'CV Complete' ? 'ok' : 'pending'}`}>{contact.cv?.status}</span></FieldRow>
                      <FieldRow label="Last Upload" value={contact.cv?.lastUpload || '—'} />
                    </DetailGrid>
                  </InfoCard>
                </div>
              )}
            </div>
          </section>

          {/* ── RIGHT PANEL ── */}
          <section className={[styles.panel, styles.rightPanel].join(' ')}>
            <PanelHeader title="Lead Queue Control Center" />
            <div className={styles.railList}>
              {[
                { title: 'Meeting Status', pill: contact.contactStatus.includes('Confirmed') ? 'ok' : 'pending', pillText: contact.contactStatus, fields: [['Type', contact.meeting?.type],['Date', contact.meeting?.date],['Mode', contact.meeting?.mode],['BU', contact.businessUnit]] },
                { title: 'Reminder Workflow', pill: 'pending', pillText: '2 pending', fields: [['48h Reminder', contact.reminder?.hour48],['2h Reminder', contact.reminder?.hour2],['Stage', contact.stage],['Assigned', contact.followUp?.assignedTo]] },
                { title: 'CV / Document Status', pill: contact.cv?.status === 'CV Complete' ? 'ok' : 'pending', pillText: contact.cv?.status, fields: [['Status', contact.cv?.status],['Last Upload', contact.cv?.lastUpload || '—'],['Follow-Up', contact.followUp?.task],['Owner', contact.followUp?.assignedTo]] },
              ].map((card, i) => (
                <div key={i} className={styles.railCard}>
                  <div className={styles.railCardTop}>
                    <div className={styles.railCardTitle}>{card.title}</div>
                    <span className={`pill ${card.pill}`}>{card.pillText}</span>
                  </div>
                  <div className={styles.railMeta}>
                    {card.fields.map(([k,v]) => (
                      <div key={k}>
                        <div className={styles.metaK}>{k}</div>
                        <div className={styles.metaV}>{v || '—'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
