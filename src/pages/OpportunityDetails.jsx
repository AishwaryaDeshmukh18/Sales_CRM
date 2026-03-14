import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { opportunityService } from '../services/api.js'
import { Topbar, Btn, Section, FieldRow, QuickActions, Tabs, PanelHeader, InfoCard, DetailGrid, Timeline, Spinner } from '../components/ui/Shared.jsx'
import SendProposalModal    from '../components/modals/SendProposalModal.jsx'
import CreateAgreementModal from '../components/modals/CreateAgreementModal.jsx'
import IssueInvoiceModal    from '../components/modals/IssueInvoiceModal.jsx'
import MarkClosedWonModal   from '../components/modals/MarkClosedWonModal.jsx'
import styles from './OpportunityDetails.module.css'

const QUICK = [
  { letter:'N', label:'Note' }, { letter:'P', label:'Proposal' }, { letter:'C', label:'Contract' },
  { letter:'I', label:'Invoice' }, { letter:'T', label:'Task' },
]
const TAB_LIST = [
  { id: 'overview',  label: 'Overview' },
  { id: 'proposal',  label: 'Proposal & Contract' },
  { id: 'payment',   label: 'Invoice & Payment' },
  { id: 'onboarding',label: 'Onboarding' },
]
const STAGE_PILL = { Bronze:'info', Silver:'pending', Gold:'purple', 'Closed Won':'ok' }
const fmt = v => typeof v === 'number' ? `$${v.toLocaleString()}` : (v || '—')

export default function OpportunityDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [opp, setOpp]   = useState(null)   // null = loading, false = not found, object = loaded
  const [tab, setTab]   = useState('overview')
  const [dealF, setDealF]   = useState('all')
  const [dealSearch, setDealSearch] = useState('')
  const [logText, setLogText] = useState('')
  const [modal, setModal] = useState(null) // 'proposal' | 'agreement' | 'invoice' | 'closedwon'

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('crm_opportunities') || '[]')

    // No id in URL — show the first available opportunity
    if (!id) {
      if (stored.length) { setOpp(stored[0]); return }
      opportunityService.getAll().then(r => setOpp(r.data?.[0] ?? false))
      return
    }

    // Check localStorage first — covers newly created opportunities
    const fromStorage = stored.find(o => o.id === id)
    if (fromStorage) { setOpp(fromStorage); return }

    // Fall back to service (covers seed/mock data when localStorage is empty)
    opportunityService.getById(id).then(o => setOpp(o ?? false))
  }, [id])

  const handleUpdate = (updated) => {
    setOpp(updated)
    const stored = JSON.parse(localStorage.getItem('crm_opportunities') || '[]')
    const exists = stored.some(o => o.id === updated.id)
    const next = exists
      ? stored.map(o => o.id === updated.id ? updated : o)
      : [...stored, updated]
    localStorage.setItem('crm_opportunities', JSON.stringify(next))
  }

  if (opp === null) return <Spinner />
  if (opp === false) return <div style={{padding:'40px',textAlign:'center',color:'var(--muted)'}}>Opportunity not found.</div>

  const stageSteps = [
    { label:'Bronze', date: opp.bronzeEntryDate, pill:'info' },
    { label:'Silver', date: opp.silverEntryDate, pill:'pending' },
    { label:'Gold',   date: opp.goldEntryDate,   pill:'purple' },
    { label:'Closed Won', date: opp.stage === 'Closed Won' ? (opp.closeDate || 'Reached') : null, pill:'ok' },
  ]

  return (
    <div className={styles.page}>
      <Topbar>
        <Btn onClick={() => navigate('/opportunities')}>← Back</Btn>
        <Btn onClick={() => setModal('proposal')}>Send Proposal</Btn>
        <Btn onClick={() => setModal('agreement')}>Create Agreement</Btn>
        <Btn onClick={() => setModal('invoice')}>Issue Invoice</Btn>
        <Btn variant="success" onClick={() => setModal('closedwon')}>Closed Won</Btn>
      </Topbar>

      <div className={styles.content}>
        <div className={styles.layout}>

          {/* ── LEFT PANEL ── */}
          <section className={[styles.panel, styles.leftPanel].join(' ')}>
            <div className={styles.profile}>
              <div>
                <h1 className={styles.h1}>{opp.name}</h1>
                <div className="subtext">Opportunity detail page</div>
                <div className="subtext" style={{marginTop:4}}>Deal ID: {opp.id}</div>
              </div>
              <span className={`pill ${STAGE_PILL[opp.stage] || ''}`} style={{alignSelf:'flex-start', flexShrink:0}}>{opp.stage}</span>
            </div>

            <QuickActions items={QUICK} />

            <Section title="Deal Profile" action="Verified">
              <FieldRow label="Deal ID" value={opp.id} />
              <FieldRow label="Deal Name" value={opp.name} />
              <FieldRow label="Pipeline" value={opp.pipeline} />
              <FieldRow label="Deal Stage"><span className={`pill ${STAGE_PILL[opp.stage]||''}`}>{opp.stage}</span></FieldRow>
              <FieldRow label="Deal Amount" value={fmt(opp.value)} />
              <FieldRow label="Contact ID" value={opp.contactId} />
              <FieldRow label="Company ID" value={opp.companyId} />
              <FieldRow label="Owner" value={opp.owner} />
              <FieldRow label="Business Unit" value={opp.businessUnit} />
              <FieldRow label="Expected Close Date" value={opp.closeDate} />
              <FieldRow label="Bronze Entry Date" value={opp.bronzeEntryDate || '—'} />
              <FieldRow label="Silver Entry Date" value={opp.silverEntryDate || '—'} />
              <FieldRow label="Gold Entry Date" value={opp.goldEntryDate || '—'} />
            </Section>

            <Section title="Commercial & Contract Status" action="Edit">
              <FieldRow label="Proposal Status" value={opp.proposal?.status} />
              <FieldRow label="Proposal Tracking ID" value={opp.proposal?.trackingId} />
              <FieldRow label="Sent Date" value={opp.proposal?.sentDate} />
              <FieldRow label="Client Feedback" value={opp.proposal?.clientFeedback} />
              <FieldRow label="Revision Count" value={opp.proposal?.revisionCount} />
              <FieldRow label="Contract Lifecycle ID" value={opp.contract?.lifecycleId || '—'} />
              <FieldRow label="Contract Type" value={opp.contract?.type || '—'} />
              <FieldRow label="Contract Status" value={opp.contract?.status} />
              <FieldRow label="Contract Sent Date" value={opp.contract?.sentDate || '—'} />
              <FieldRow label="Contract Signed Date" value={opp.contract?.signedDate || '—'} />
              <FieldRow label="Juro Contract ID" value={opp.contract?.juroId || '—'} />
              <FieldRow label="Internal Signed By" value={opp.contract?.internalSignedBy || '—'} />
            </Section>

            <Section title="Invoice & Payment Tracking" action="Finance">
              <FieldRow label="Payment Tracking ID" value={opp.payment?.trackingId || '—'} />
              <FieldRow label="Invoice Number" value={opp.payment?.invoiceNumber || '—'} />
              <FieldRow label="Invoice Amount" value={fmt(opp.payment?.invoiceAmount)} />
              <FieldRow label="Invoice Date" value={opp.payment?.invoiceDate || '—'} />
              <FieldRow label="Due Date" value={opp.payment?.dueDate || '—'} />
              <FieldRow label="Payment Status">
                <span className={`pill ${opp.payment?.status === 'Paid' ? 'ok' : opp.payment?.status === 'Issued' ? 'pending' : ''}`}>{opp.payment?.status || 'Not Issued'}</span>
              </FieldRow>
              <FieldRow label="Payment Method" value={opp.payment?.method || '—'} />
            </Section>

            <Section title="Onboarding & Learner Data" action="View">
              <FieldRow label="Onboarding Status">
                <span className={`pill ${opp.onboarding?.status === 'Active' ? 'ok' : opp.onboarding?.status === 'Scheduled' ? 'info' : ''}`}>{opp.onboarding?.status || 'Not Started'}</span>
              </FieldRow>
              <FieldRow label="SOC Date" value={opp.onboarding?.socDate || '—'} />
              <FieldRow label="Learners Expected" value={opp.onboarding?.learnersExpected} />
              <FieldRow label="Learners Collected" value={opp.onboarding?.learnersCollected} />
              <FieldRow label="CV Missing" value={opp.onboarding?.cvMissing} />
            </Section>
          </section>

          {/* ── CENTRE PANEL ── */}
          <section className={[styles.panel, styles.centrePanel].join(' ')}>
            <div className={styles.centreHeader}>
              <div style={{fontWeight:800, fontSize:15}}>{opp.name}</div>
              <div className="subtext">Opportunity detail page · Deal ID: {opp.id}</div>
            </div>
            <Tabs tabs={TAB_LIST} active={tab} onChange={setTab} />

            <div className={styles.tabContent}>
              {tab === 'overview' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Opportunity Lifecycle Snapshot">
                    <DetailGrid>
                      <FieldRow label="Lead to Opportunity Conversion" value={opp.lifecycleSnapshot?.conversionType} />
                      <FieldRow label="Opportunity Type" value={opp.lifecycleSnapshot?.oppType} />
                      <FieldRow label="Current Stage"><span className={`pill ${STAGE_PILL[opp.stage]||''}`}>{opp.stage}</span></FieldRow>
                      <FieldRow label="Stage Entry Date" value={opp.lifecycleSnapshot?.stageEntryDate} />
                      <FieldRow label="Contract Status" value={opp.lifecycleSnapshot?.contractStatus} />
                      <FieldRow label="Invoice Status" value={opp.lifecycleSnapshot?.invoiceStatus} />
                      <FieldRow label="Number of Learners" value={opp.lifecycleSnapshot?.numLearners} />
                      <FieldRow label="SOC Date" value={opp.lifecycleSnapshot?.socDate} />
                      <FieldRow label="SOC Status" value={opp.lifecycleSnapshot?.socStatus} />
                      <FieldRow label="Onboarding Status" value={opp.lifecycleSnapshot?.onboardingStatus} />
                      <FieldRow label="Revenue Type" value={opp.lifecycleSnapshot?.revenueType} />
                      <FieldRow label="Win Probability" value={opp.lifecycleSnapshot?.winProbability} />
                    </DetailGrid>
                    <div style={{marginTop:14}}>
                      <div className={styles.scoreLabel}>Deal Health Score</div>
                      <div className="scorebar" style={{marginTop:6}}><span style={{width:`${opp.analytics}%`}} /></div>
                    </div>
                  </InfoCard>

                  <InfoCard title="Activity Timeline">
                    <Timeline items={opp.activities || []} />
                    <div className={styles.logBox}>
                      <textarea
                        className={styles.logInput}
                        placeholder="Log an activity note…"
                        value={logText}
                        onChange={e => setLogText(e.target.value)}
                        rows={2}
                      />
                      <Btn size="sm" onClick={() => setLogText('')}>+ Log Activity</Btn>
                    </div>
                  </InfoCard>

                  {/* Stage progression */}
                  <InfoCard title="Stage Progression">
                    <div className={styles.stageProgress}>
                      {stageSteps.map((s, i) => (
                        <div key={s.label} className={[styles.stageStep, s.date ? styles.stageReached : styles.stagePending].join(' ')}>
                          <div className={styles.stageNode}>{i+1}</div>
                          <div className={styles.stageInfo}>
                            <span className={`pill ${s.date ? s.pill : ''}`}>{s.label}</span>
                            <div className="tiny" style={{marginTop:4}}>{s.date || 'Not yet reached'}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </InfoCard>
                </div>
              )}

              {tab === 'proposal' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Proposal Tracking">
                    <DetailGrid>
                      <FieldRow label="Status"><span className={`pill ${opp.proposal?.status==='Accepted'?'ok':'pending'}`}>{opp.proposal?.status||'—'}</span></FieldRow>
                      <FieldRow label="Tracking ID" value={opp.proposal?.trackingId||'—'} />
                      <FieldRow label="Sent Date" value={opp.proposal?.sentDate||'—'} />
                      <FieldRow label="Client Feedback" value={opp.proposal?.clientFeedback||'—'} />
                      <FieldRow label="Revision Count" value={opp.proposal?.revisionCount??'—'} />
                    </DetailGrid>
                  </InfoCard>
                  <InfoCard title="Contract Lifecycle">
                    <DetailGrid>
                      <FieldRow label="Status"><span className={`pill ${opp.contract?.status==='Fully Signed'?'ok':opp.contract?.status==='Sent'?'pending':''}`}>{opp.contract?.status||'—'}</span></FieldRow>
                      <FieldRow label="Contract Type" value={opp.contract?.type||'—'} />
                      <FieldRow label="Lifecycle ID" value={opp.contract?.lifecycleId||'—'} />
                      <FieldRow label="Juro ID" value={opp.contract?.juroId||'—'} />
                      <FieldRow label="Sent Date" value={opp.contract?.sentDate||'—'} />
                      <FieldRow label="Signed Date" value={opp.contract?.signedDate||'—'} />
                      <FieldRow label="Internal Signed By" value={opp.contract?.internalSignedBy||'—'} />
                    </DetailGrid>
                  </InfoCard>
                </div>
              )}

              {tab === 'payment' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Invoice & Payment">
                    <DetailGrid>
                      <FieldRow label="Invoice Number" value={opp.payment?.invoiceNumber||'—'} />
                      <FieldRow label="Invoice Amount" value={fmt(opp.payment?.invoiceAmount)} />
                      <FieldRow label="Invoice Date" value={opp.payment?.invoiceDate||'—'} />
                      <FieldRow label="Due Date" value={opp.payment?.dueDate||'—'} />
                      <FieldRow label="Payment Status"><span className={`pill ${opp.payment?.status==='Paid'?'ok':opp.payment?.status==='Issued'?'pending':''}`}>{opp.payment?.status||'Not Issued'}</span></FieldRow>
                      <FieldRow label="Payment Method" value={opp.payment?.method||'—'} />
                      <FieldRow label="Tracking ID" value={opp.payment?.trackingId||'—'} />
                    </DetailGrid>
                  </InfoCard>
                </div>
              )}

              {tab === 'onboarding' && (
                <div className={styles.infoGrid}>
                  <InfoCard title="Onboarding & Learner Data">
                    <DetailGrid>
                      <FieldRow label="Status"><span className={`pill ${opp.onboarding?.status==='Active'?'ok':opp.onboarding?.status==='Scheduled'?'info':''}`}>{opp.onboarding?.status||'Not Started'}</span></FieldRow>
                      <FieldRow label="SOC Date" value={opp.onboarding?.socDate||'—'} />
                      <FieldRow label="Learners Expected" value={opp.onboarding?.learnersExpected} />
                      <FieldRow label="Learners Collected" value={opp.onboarding?.learnersCollected} />
                      <FieldRow label="CV Missing" value={opp.onboarding?.cvMissing} />
                    </DetailGrid>
                    <div style={{marginTop:14}}>
                      <div className={styles.scoreLabel}>Collection Progress</div>
                      <div className="scorebar" style={{marginTop:6}}>
                        <span style={{width:`${Math.round((opp.onboarding?.learnersCollected/opp.onboarding?.learnersExpected)*100)||0}%`}} />
                      </div>
                    </div>
                  </InfoCard>
                </div>
              )}
            </div>
          </section>

          {/* ── RIGHT PANEL ── */}
          <section className={[styles.panel, styles.rightPanel].join(' ')}>
            <PanelHeader title="Opportunity Control Center" />
            <div className={styles.dealToolbar}>
              <input className={styles.miniInput} placeholder="Search cards..." value={dealSearch} onChange={e => setDealSearch(e.target.value)} />
              {['all','proposal','payment','onboarding'].map(f => (
                <button key={f} className={[styles.dealFilter, dealF===f?styles.dealFilterActive:''].join(' ')} onClick={() => setDealF(f)}>
                  {f==='all'?'All':f.charAt(0).toUpperCase()+f.slice(1)}
                </button>
              ))}
            </div>
            <div className={styles.dealList}>
              {[
                { stage:'proposal', title:'Proposal Status', sub:'SalesDB_Proposal-Tracking', pill: opp.proposal?.status==='Accepted'?'ok':'pending', pillText: opp.proposal?.status||'—', fields:[['Tracking ID',opp.proposal?.trackingId||'—'],['Sent Date',opp.proposal?.sentDate||'—'],['Revision Count',opp.proposal?.revisionCount??'—'],['Client Feedback',opp.proposal?.clientFeedback||'—']] },
                { stage:'proposal', title:'Contract Lifecycle', sub:'SalesDB_Contract-Lifecycle', pill: opp.contract?.status==='Fully Signed'?'ok':'pending', pillText: opp.contract?.status||'—', fields:[['Type',opp.contract?.type||'—'],['Juro ID',opp.contract?.juroId||'—'],['Sent Date',opp.contract?.sentDate||'—'],['Signed Date',opp.contract?.signedDate||'—']] },
                { stage:'payment', title:'Invoice & Payment', sub:'SalesDB_Payment-Tracking', pill: opp.payment?.status==='Paid'?'ok':'pending', pillText: opp.payment?.status||'Not Issued', amount: fmt(opp.payment?.invoiceAmount), fields:[['Invoice #',opp.payment?.invoiceNumber||'—'],['Invoice Date',opp.payment?.invoiceDate||'—'],['Due Date',opp.payment?.dueDate||'—'],['Method',opp.payment?.method||'—']] },
                { stage:'onboarding', title:'Onboarding Readiness', sub:'SalesDB_Onboarding-Tracking', pill: opp.onboarding?.status==='Active'?'ok':'info', pillText: opp.onboarding?.status||'Not Started', fields:[['SOC Date',opp.onboarding?.socDate||'—'],['Learners Exp.',opp.onboarding?.learnersExpected],['Collected',opp.onboarding?.learnersCollected],['CV Missing',opp.onboarding?.cvMissing]] },
              ]
                .filter(c => dealF==='all' || c.stage===dealF)
                .filter(c => !dealSearch || c.title.toLowerCase().includes(dealSearch.toLowerCase()))
                .map((card, i) => (
                  <div key={i} className={styles.dealCard}>
                    <div className={styles.dealTop}>
                      <div>
                        <div className={styles.dealName}>{card.title}</div>
                        <div className="subtext">{card.sub}</div>
                      </div>
                      <span className={`pill ${card.pill}`}>{card.pillText}</span>
                    </div>
                    {card.amount && <div className={styles.dealAmount}>{card.amount}</div>}
                    <div className={styles.dealMeta}>
                      {card.fields.map(([k,v]) => (
                        <div key={k}>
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

      {modal === 'proposal'  && <SendProposalModal    opportunity={opp} onClose={() => setModal(null)} onSubmit={handleUpdate} />}
      {modal === 'agreement' && <CreateAgreementModal opportunity={opp} onClose={() => setModal(null)} onSubmit={handleUpdate} />}
      {modal === 'invoice'   && <IssueInvoiceModal    opportunity={opp} onClose={() => setModal(null)} onSubmit={handleUpdate} />}
      {modal === 'closedwon' && <MarkClosedWonModal   opportunity={opp} onClose={() => setModal(null)} onSubmit={handleUpdate} />}
    </div>
  )
}
