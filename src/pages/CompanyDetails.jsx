import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { companyService } from '../services/api.js'
import { Topbar, Btn, Section, FieldRow, QuickActions, Tabs, PanelHeader, InfoCard, DetailGrid, Timeline, Spinner } from '../components/ui/Shared.jsx'
import LogMeetingModal       from '../components/modals/LogMeetingModal.jsx'
import GenerateProposalModal from '../components/modals/GenerateProposalModal.jsx'
import UploadDocsModal       from '../components/modals/UploadDocsModal.jsx'
import SendContractModal     from '../components/modals/SendContractModal.jsx'
import ScheduleOnboardingModal from '../components/modals/ScheduleOnboardingModal.jsx'
import styles from './CompanyDetails.module.css'

const QUICK = [
  { letter:'N', label:'Note' }, { letter:'E', label:'Email' }, { letter:'C', label:'Call' },
  { letter:'M', label:'Meet' }, { letter:'D', label:'Docs' },
]
const TAB_LIST = [
  { id: 'overview',   label: 'Overview' },
  { id: 'proposal',   label: 'Proposal / MOA' },
  { id: 'onboarding', label: 'Onboarding' },
  { id: 'analytics',  label: 'Analytics' },
]
const PILL_MAP = { 'stage-review':'pending', 'stage-open':'info', 'ok':'ok', 'pending':'pending', 'info':'info', 'alert':'alert', 'purple':'purple' }

function getStatusBadges(company) {
  const badges = []
  if (company.businessUnit)      badges.push({ text: `${company.businessUnit} BU`, cls: 'info' })
  if (company.relationshipType)  badges.push({ text: company.relationshipType,     cls: 'pending' })
  if (company.contract?.status && company.contract.status !== 'Not Started')
                                 badges.push({ text: company.contract.status,      cls: 'purple' })
  if (company.analytics?.totalDeals > 0)
                                 badges.push({ text: 'Opportunity Active',         cls: 'ok' })
  return badges
}

export default function CompanyDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [company, setCompany] = useState(null)
  const [tab, setTab]         = useState('overview')
  const [dealFilter, setDealFilter] = useState('all')
  const [dealSearch, setDealSearch] = useState('')
  const [modal, setModal]     = useState(null) // 'meeting'|'proposal'|'docs'|'contract'|'onboarding'

  // Load from localStorage first, fall back to service
  useEffect(() => {
    const targetId = id || 'CMP-000128'
    const stored = JSON.parse(localStorage.getItem('crm_companies') || '[]')
    const fromStorage = stored.find(c => c.id === targetId)
    if (fromStorage) { setCompany(fromStorage); return }

    companyService.getById(targetId).then(c => {
      if (c) setCompany(c)
      else companyService.getAll().then(all => setCompany(all[0]))
    })
  }, [id])

  // Persist updated company back to localStorage
  const handleUpdate = (updated) => {
    setCompany(updated)
    const stored = JSON.parse(localStorage.getItem('crm_companies') || '[]')
    const exists = stored.some(c => c.id === updated.id)
    const next = exists
      ? stored.map(c => c.id === updated.id ? updated : c)
      : [...stored, updated]
    localStorage.setItem('crm_companies', JSON.stringify(next))
  }

  if (!company) return <Spinner />

  const filteredCards = (company.workflowCards || []).filter(c => {
    const mf = dealFilter === 'all' || c.stage === dealFilter
    const ms = !dealSearch || c.title.toLowerCase().includes(dealSearch.toLowerCase())
    return mf && ms
  })

  const badges = getStatusBadges(company)

  // Build live activity timeline from both static entries and company.activities
  const timelineItems = company.activities?.length
    ? company.activities.slice(0, 5)
    : [
        { icon: '📋', title: 'Proposal submitted',          date: `${company.proposal?.sentDate || '—'} · by Sales Admin`,  note: `${company.proposal?.status || 'Under Review'} — ${company.proposal?.id || '—'}` },
        { icon: '📑', title: 'Contract sent to compliance', date: `${company.contract?.sentDate || '—'} · by Legal`,         note: `${company.contract?.type || 'MOA'} — ${company.contract?.juroId || '—'}` },
        { icon: '🎓', title: 'Onboarding session scheduled',date: `${company.onboarding?.sessionDate || '—'} · by Ops`,      note: `${company.onboarding?.learnersExpected ?? 0} learners expected · ${company.onboarding?.learnersCollected ?? 0} collected` },
      ]

  return (
    <div className={styles.page}>
      <Topbar>
        <Btn onClick={() => navigate('/companies')}>← Back</Btn>
        <Btn onClick={() => setModal('meeting')}>Log Meeting</Btn>
        <Btn onClick={() => setModal('proposal')}>Generate Proposal</Btn>
        <Btn onClick={() => setModal('docs')}>Upload Docs</Btn>
        <Btn onClick={() => setModal('contract')}>Send Contract</Btn>
        <Btn variant="primary" onClick={() => setModal('onboarding')}>Schedule Onboarding</Btn>
      </Topbar>

      <div className={styles.content}>
        <div className={styles.layout}>

          {/* ── LEFT PANEL ── */}
          <section className={[styles.panel, styles.leftPanel].join(' ')}>
            <div className={styles.profile}>
              <div className={styles.avatar}>{company.name.charAt(0)}</div>
              <div>
                <h1 className={styles.h1}>{company.name}</h1>
                <div className="subtext">Alliance / partnership company record</div>
                <div className="subtext" style={{marginTop:6}}>{company.email}</div>
              </div>
            </div>

            <QuickActions items={QUICK} />

            <Section title="Initial Data Verification" action="Verified">
              <FieldRow label="Company ID"             value={company.id} />
              <FieldRow label="HubSpot ID"             value={company.hubspotId} />
              <FieldRow label="Company Name"           value={company.name} />
              <FieldRow label="Company Email"          value={company.email} />
              <FieldRow label="Company Website"        value={company.website} />
              <FieldRow label="Company Phone"          value={company.phone} />
              <FieldRow label="Industry Sector"        value={company.industry} />
              <FieldRow label="Company Classification" value={company.classification} />
              <FieldRow label="Business Unit"          value={company.businessUnit} />
              <FieldRow label="Country / Region"       value={company.country} />
              <FieldRow label="Company Status"><span className="pill ok">{company.status}</span></FieldRow>
              <FieldRow label="Company Relationship Type" value={company.relationshipType} />
              <FieldRow label="Partnership Status"    value={company.partnershipStatus} />
              <FieldRow label="Company UEN"           value={company.uen} />
            </Section>

            <Section title="Primary Contacts & Decisioning" action="Edit">
              <FieldRow label="Preferred Contact Name"  value={company.preferredContact?.name} />
              <FieldRow label="Preferred Contact Email" value={company.preferredContact?.email} />
              <FieldRow label="Preferred Contact Phone" value={company.preferredContact?.phone} />
              <FieldRow label="Owner"                   value={company.owner} />
              <FieldRow label="Primary Account Manager" value={company.accountManager} />
              <FieldRow label="Company Owner"           value={company.companyOwner} />
              <FieldRow label="Escalation Level"        value={company.escalationLevel} />
              <FieldRow label="Escalation Notes"        value={company.escalationNotes} />
            </Section>

            <Section title="Address & Corporate Profile" action="Expand">
              <FieldRow label="Address" value={company.address} />
              <FieldRow label="Website" value={company.website} />
              <FieldRow label="Phone"   value={company.phone} />
            </Section>

            <Section title="Notes">
              <div className={styles.notesBox}>{company.notes || '—'}</div>
            </Section>
          </section>

          {/* ── CENTRE PANEL ── */}
          <section className={[styles.panel, styles.centrePanel].join(' ')}>

            <div className={styles.centreHdr}>
              <div className={styles.centreHdrTop}>
                <div>
                  <div className={styles.centreName}>{company.name}</div>
                  <div className="subtext">Company detail page aligned to company profile, proposal, MOA, and onboarding SOP blocks</div>
                </div>
              </div>
              <div className={styles.badgeRow}>
                {badges.map((b, i) => (
                  <span key={i} className={`pill ${b.cls}`}>{b.text}</span>
                ))}
              </div>
              <div style={{marginTop:12}}>
                <Btn size="sm">Open Contact</Btn>
              </div>
              <div className={styles.kpiRow}>
                <div className={styles.kpiCard}>
                  <div className={styles.kpiLabel}>TOTAL DEALS</div>
                  <div className={styles.kpiValue}>{company.analytics?.totalDeals ?? '—'}</div>
                </div>
                <div className={styles.kpiCard}>
                  <div className={styles.kpiLabel}>TOTAL REVENUE</div>
                  <div className={styles.kpiValue}>{company.analytics?.totalRevenue ? `$${company.analytics.totalRevenue.toLocaleString()}` : '—'}</div>
                </div>
                <div className={styles.kpiCard}>
                  <div className={styles.kpiLabel}>ACTIVE LEARNERS</div>
                  <div className={styles.kpiValue}>{company.analytics?.activelearners ?? '—'}</div>
                </div>
              </div>
            </div>

            <Tabs tabs={TAB_LIST} active={tab} onChange={setTab} />

            <div className={styles.tabContent}>

              {tab === 'overview' && (
                <div className={styles.infoGrid}>
                  <div className={styles.overviewGrid}>
                    <InfoCard title="Company Profile Summary">
                      <DetailGrid>
                        <FieldRow label="Company Relationship Type" value={company.relationshipType} />
                        <FieldRow label="Partnership Status"        value={company.partnershipStatus} />
                        <FieldRow label="Primary Business Unit"     value={company.businessUnit} />
                        <FieldRow label="Country Region"            value={company.country} />
                      </DetailGrid>
                    </InfoCard>

                    <InfoCard title="Meeting &amp; MoM Context">
                      <DetailGrid>
                        <FieldRow label="Last Meeting Type"    value={company.meeting?.lastMeetingType || '—'} />
                        <FieldRow label="Meeting Status"       value={company.meeting?.meetingStatus   || '—'} />
                        <FieldRow label="Meeting Outcome"      value={company.meeting?.meetingOutcome  || '—'} />
                        <FieldRow label="Next Action Required" value={company.meeting?.nextAction      || '—'} />
                      </DetailGrid>
                    </InfoCard>
                  </div>

                  <InfoCard title="Activity Timeline">
                    <Timeline items={timelineItems} />
                  </InfoCard>

                  <InfoCard title="Company Health Score">
                    <div className={styles.scoreLabel} style={{marginBottom:8}}>Overall Score — {company.analytics?.score ?? 0}%</div>
                    <div className="scorebar"><span style={{width:`${company.analytics?.score ?? 0}%`}} /></div>
                  </InfoCard>
                </div>
              )}

              {tab === 'proposal' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Proposal Tracking">
                    <DetailGrid>
                      <FieldRow label="Proposal ID"    value={company.proposal?.id || '—'} />
                      <FieldRow label="Status"><span className={`pill ${company.proposal?.status === 'Accepted' ? 'ok' : 'pending'}`}>{company.proposal?.status || '—'}</span></FieldRow>
                      <FieldRow label="Amount"         value={company.proposal?.amount ? `$${company.proposal.amount.toLocaleString()}` : '—'} />
                      <FieldRow label="Sent Date"      value={company.proposal?.sentDate || '—'} />
                      <FieldRow label="Response Due"   value={company.proposal?.responseDue || '—'} />
                      <FieldRow label="Revision Count" value={company.proposal?.revisionCount ?? '—'} />
                    </DetailGrid>
                  </InfoCard>
                  <InfoCard title="Contract / MOA Status">
                    <DetailGrid>
                      <FieldRow label="Contract Type" value={company.contract?.type || '—'} />
                      <FieldRow label="Status"><span className={`pill ${company.contract?.status === 'Fully Signed' ? 'ok' : 'pending'}`}>{company.contract?.status || '—'}</span></FieldRow>
                      <FieldRow label="Juro ID"       value={company.contract?.juroId || '—'} />
                      <FieldRow label="Sent Date"     value={company.contract?.sentDate || '—'} />
                      <FieldRow label="CC Recipients" value={company.contract?.ccRecipients || '—'} />
                    </DetailGrid>
                  </InfoCard>
                </div>
              )}

              {tab === 'onboarding' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Onboarding Readiness">
                    <DetailGrid>
                      <FieldRow label="Status"><span className={`pill ${company.onboarding?.status === 'Scheduled' ? 'info' : company.onboarding?.status === 'Active' ? 'ok' : ''}`}>{company.onboarding?.status || 'Not Started'}</span></FieldRow>
                      <FieldRow label="Session Date"       value={company.onboarding?.sessionDate || '—'} />
                      <FieldRow label="Client Rep"         value={company.onboarding?.clientRep || '—'} />
                      <FieldRow label="Learners Expected"  value={company.onboarding?.learnersExpected} />
                      <FieldRow label="Learners Collected" value={company.onboarding?.learnersCollected} />
                    </DetailGrid>
                  </InfoCard>
                </div>
              )}

              {tab === 'analytics' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Company Analytics">
                    <DetailGrid>
                      <FieldRow label="Health Score"    value={company.analytics?.score} />
                      <FieldRow label="Total Deals"     value={company.analytics?.totalDeals} />
                      <FieldRow label="Total Revenue"   value={company.analytics?.totalRevenue ? `$${company.analytics.totalRevenue.toLocaleString()}` : '—'} />
                      <FieldRow label="Active Learners" value={company.analytics?.activelearners} />
                    </DetailGrid>
                    <div style={{marginTop:14}}>
                      <div className={styles.scoreLabel}>Health Score</div>
                      <div className="scorebar" style={{marginTop:6}}><span style={{width:`${company.analytics?.score}%`}} /></div>
                    </div>
                  </InfoCard>
                </div>
              )}
            </div>
          </section>

          {/* ── RIGHT PANEL ── */}
          <section className={[styles.panel, styles.rightPanel].join(' ')}>
            <PanelHeader title="Company Workflow Console" />
            <div className={styles.dealToolbar}>
              <input
                className={styles.miniInput}
                placeholder="Search workflow cards..."
                value={dealSearch}
                onChange={e => setDealSearch(e.target.value)}
              />
              {['all','proposal','contract','onboarding','analytics'].map(f => (
                <button
                  key={f}
                  className={[styles.dealFilter, dealFilter === f ? styles.dealFilterActive : ''].join(' ')}
                  onClick={() => setDealFilter(f)}
                >
                  {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className={styles.dealList}>
              {filteredCards.length === 0 && <div className={styles.emptyCards}>No workflow cards found.</div>}
              {filteredCards.map((card, i) => (
                <div key={i} className={styles.dealCard}>
                  <div className={styles.dealTop}>
                    <div>
                      <div className={styles.dealName}>{card.title}</div>
                      <div className="subtext">{card.sub}</div>
                    </div>
                    <span className={`pill ${PILL_MAP[card.pill] || 'pending'}`}>{card.pillText}</span>
                  </div>
                  {card.amount && <div className={styles.dealAmount}>{card.amount}</div>}
                  <div className={styles.dealMeta}>
                    {card.fields.map(([k, v]) => (
                      <div key={k} className={styles.dealField}>
                        <div className={styles.dealFieldLabel}>{k}</div>
                        <div className={styles.dealFieldValue}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </div>

      {modal === 'meeting'    && <LogMeetingModal         company={company} onClose={() => setModal(null)} onSubmit={handleUpdate} />}
      {modal === 'proposal'   && <GenerateProposalModal   company={company} onClose={() => setModal(null)} onSubmit={handleUpdate} />}
      {modal === 'docs'       && <UploadDocsModal         company={company} onClose={() => setModal(null)} onSubmit={handleUpdate} />}
      {modal === 'contract'   && <SendContractModal       company={company} onClose={() => setModal(null)} onSubmit={handleUpdate} />}
      {modal === 'onboarding' && <ScheduleOnboardingModal company={company} onClose={() => setModal(null)} onSubmit={handleUpdate} />}
    </div>
  )
}
