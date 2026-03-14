import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { opportunityService } from '../services/api.js'
import { Topbar, Btn, Pagination, SummaryCard } from '../components/ui/Shared.jsx'
import OpportunityControlCenter from '../components/OpportunityControlCenter.jsx'
import CreateOpportunityModal from '../components/modals/CreateOpportunityModal.jsx'
import SendProposalModal      from '../components/modals/SendProposalModal.jsx'
import CreateAgreementModal   from '../components/modals/CreateAgreementModal.jsx'
import IssueInvoiceModal      from '../components/modals/IssueInvoiceModal.jsx'
import MarkClosedWonModal     from '../components/modals/MarkClosedWonModal.jsx'
import styles from './OpportunityList.module.css'

const PER_PAGE = 10
const STAGE_PILL = { Bronze:'info', Silver:'pending', Gold:'purple', 'Closed Won':'ok', 'Closed Lost':'alert' }
const fmt = v => typeof v === 'number' ? `$${v.toLocaleString()}` : '—'
const fmtK = v => v >= 1000000 ? `$${(v/1000).toFixed(0)}K` : v >= 1000 ? `$${(v/1000).toFixed(0)}K` : fmt(v)

export default function OpportunityList() {
  const navigate = useNavigate()
  const [all, setAll]               = useState([])
  const [loaded, setLoaded]         = useState(false)
  const [search, setSearch]         = useState('')
  const [stageF, setStageF]         = useState('all')
  const [contractF, setContractF]   = useState('all')
  const [paymentF, setPaymentF]     = useState('all')
  const [page, setPage]             = useState(1)

  const [showCreateOpp, setShowCreateOpp]         = useState(false)
  const [showSendProposal, setShowSendProposal]   = useState(false)
  const [showCreateAgreement, setShowCreateAgreement] = useState(false)
  const [showIssueInvoice, setShowIssueInvoice]   = useState(false)
  const [showMarkClosedWon, setShowMarkClosedWon] = useState(false)

  // On mount: restore from localStorage, fall back to service
  useEffect(() => {
    const saved = localStorage.getItem('crm_opportunities')
    if (saved) {
      try { setAll(JSON.parse(saved)); setLoaded(true); return } catch {}
    }
    opportunityService.getAll().then(r => { setAll(r.data); setLoaded(true) })
  }, [])

  // Persist every change to localStorage (after initial load)
  useEffect(() => {
    if (loaded) localStorage.setItem('crm_opportunities', JSON.stringify(all))
  }, [all, loaded])

  const addOpportunity = (newOpp) => setAll(prev => [newOpp, ...prev])
  const updateOpportunity = (updated) => setAll(prev => prev.map(o => o.id === updated.id ? updated : o))

  const filtered = useMemo(() => {
    let d = all
    if (search)          { const q = search.toLowerCase(); d = d.filter(o => o.name.toLowerCase().includes(q) || o.company.toLowerCase().includes(q) || (o.contact || '').toLowerCase().includes(q)) }
    if (stageF !== 'all')    d = d.filter(o => o.stage === stageF)
    if (contractF !== 'all') d = d.filter(o => o.contract?.status === contractF)
    if (paymentF !== 'all')  d = d.filter(o => o.payment?.status === paymentF)
    return d
  }, [all, search, stageF, contractF, paymentF])

  const rows = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE)
  const resetPage = () => setPage(1)

  const handleReset = () => {
    setSearch(''); setStageF('all'); setContractF('all'); setPaymentF('all'); setPage(1)
  }
  const isFiltered = search || stageF !== 'all' || contractF !== 'all' || paymentF !== 'all'

  const byStage = s => all.filter(o => o.stage === s)
  const stageTotal = s => byStage(s).reduce((a, o) => a + (o.value || 0), 0)
  const forecastTotal = ['Bronze','Silver','Gold'].reduce((a, s) => a + stageTotal(s), 0)

  const KPI_CARDS = [
    { key: 'Bronze',     label: 'Bronze',     value: byStage('Bronze').length,     sub: fmt(stageTotal('Bronze')) },
    { key: 'Silver',     label: 'Silver',     value: byStage('Silver').length,     sub: fmt(stageTotal('Silver')) },
    { key: 'Gold',       label: 'Gold',       value: byStage('Gold').length,       sub: fmt(stageTotal('Gold')) },
    { key: 'Closed Won', label: 'Closed Won', value: byStage('Closed Won').length, sub: null },
    { key: 'forecast',   label: 'Forecast Value', value: fmtK(forecastTotal),      sub: null, noFilter: true },
  ]

  return (
    <div className={styles.page}>
      <Topbar>
        <Btn variant="primary" onClick={() => setShowCreateOpp(true)}>Create Opportunity</Btn>
        <Btn onClick={() => setShowSendProposal(true)}>Send Proposal</Btn>
        <Btn onClick={() => setShowCreateAgreement(true)}>Create Agreement</Btn>
        <Btn onClick={() => setShowIssueInvoice(true)}>Issue Invoice</Btn>
        <Btn variant="success" onClick={() => setShowMarkClosedWon(true)}>Mark Closed Won</Btn>
      </Topbar>

      <div className={styles.content}>
        <div className={styles.pageHeader}>
          <h1 className={styles.h1}>Opportunities</h1>
          <span className={styles.count}>{filtered.length} records</span>
        </div>

        {/* KPI Summary Strip */}
        <div className={styles.summaryStrip}>
          {KPI_CARDS.map(card => (
            <SummaryCard
              key={card.key}
              label={card.label}
              value={card.value}
              sub={card.sub}
              active={!card.noFilter && stageF === card.key}
              onClick={card.noFilter ? undefined : () => { setStageF(stageF === card.key ? 'all' : card.key); resetPage() }}
            />
          ))}
        </div>

        {/* Main layout: table + control center */}
        <div className={styles.layout}>
          <div className={styles.mainContent}>
            <div className={styles.panel}>
              {/* Filter bar */}
              <div className={styles.filterBar}>
                <div className={styles.searchWrap}>
                  <span className={styles.searchIcon}>⌕</span>
                  <input
                    className={styles.searchInput}
                    placeholder="Search by deal name, company or contact…"
                    value={search}
                    onChange={e => { setSearch(e.target.value); resetPage() }}
                  />
                </div>
                <select className={styles.miniSelect} value={stageF} onChange={e => { setStageF(e.target.value); resetPage() }}>
                  <option value="all">All Stage</option>
                  {['Bronze','Silver','Gold','Closed Won','Closed Lost'].map(s => <option key={s}>{s}</option>)}
                </select>
                <select className={styles.miniSelect} value={contractF} onChange={e => { setContractF(e.target.value); resetPage() }}>
                  <option value="all">All Contract</option>
                  {['Not Started','Draft','Sent','Fully Signed'].map(s => <option key={s}>{s}</option>)}
                </select>
                <select className={styles.miniSelect} value={paymentF} onChange={e => { setPaymentF(e.target.value); resetPage() }}>
                  <option value="all">All Payment</option>
                  {['Not Issued','Issued','Pending Verification','Paid'].map(s => <option key={s}>{s}</option>)}
                </select>
                {isFiltered && (
                  <button className={styles.resetBtn} onClick={handleReset}>✕ Reset</button>
                )}
              </div>

              {/* Table */}
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Opportunity</th>
                      <th>Stage</th>
                      <th>Contact / Company</th>
                      <th>Proposal</th>
                      <th>Contract</th>
                      <th>Payment</th>
                      <th>Onboarding</th>
                      <th>Learner Data</th>
                      <th>Analytics</th>
                      <th>Close Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 && <tr><td colSpan={10} className={styles.empty}>No opportunities found.</td></tr>}
                    {rows.map(o => (
                      <tr key={o.id} className={styles.row} onClick={() => navigate(`/opportunities/${o.id}`)}>
                        <td>
                          <div className={styles.dealName}>{o.name}</div>
                          <div className="tiny">Deal ID: {o.id}</div>
                          <div className="tiny">{fmt(o.value)} · Exec: {o.owner}</div>
                        </td>
                        <td>
                          <span className={`pill ${STAGE_PILL[o.stage] || ''}`}>{o.stage}</span>
                          <div className="tiny" style={{marginTop:6}}>
                            {o.stage} Entry: {o[`${o.stage.toLowerCase()}EntryDate`] || o.bronzeEntryDate || '—'}
                          </div>
                        </td>
                        <td>
                          <div className={styles.cellMain}>{o.contact}</div>
                          <div className="tiny">{o.company}</div>
                        </td>
                        <td>
                          <span className={`pill ${o.proposal?.status === 'Accepted' ? 'ok' : o.proposal?.status === 'Under Review' ? 'pending' : ''}`}>
                            {o.proposal?.status || '—'}
                          </span>
                          {o.proposal?.trackingId && <div className="tiny" style={{marginTop:6}}>Proposal ID: {o.proposal.trackingId}</div>}
                        </td>
                        <td>
                          <span className={`pill ${o.contract?.status === 'Fully Signed' ? 'ok' : o.contract?.status === 'Sent' ? 'pending' : ''}`}>
                            {o.contract?.status || '—'}
                          </span>
                          {o.contract?.juroId && <div className="tiny" style={{marginTop:6}}>Juro ID: {o.contract.juroId}</div>}
                        </td>
                        <td>
                          <span className={`pill ${o.payment?.status === 'Paid' ? 'ok' : o.payment?.status === 'Issued' ? 'pending' : ''}`}>
                            {o.payment?.status || 'Not Issued'}
                          </span>
                          {o.payment?.invoiceNumber && <div className="tiny" style={{marginTop:6}}>{o.payment.invoiceNumber}</div>}
                        </td>
                        <td>
                          <span className={`pill ${o.onboarding?.status === 'Active' ? 'ok' : o.onboarding?.status === 'Scheduled' ? 'info' : ''}`}>
                            {o.onboarding?.status || 'Not Started'}
                          </span>
                          {o.onboarding?.socDate && <div className="tiny" style={{marginTop:6}}>SOC: {o.onboarding.socDate}</div>}
                        </td>
                        <td>
                          <div className={styles.cellMain}>{o.onboarding?.learnersCollected} / {o.onboarding?.learnersExpected}</div>
                          <div className="tiny">{o.onboarding?.learnersCollected < o.onboarding?.learnersExpected ? 'Data collection active' : 'Complete'}</div>
                        </td>
                        <td>
                          <div className={styles.cellMain}>{o.analytics}</div>
                          <div className="scorebar" style={{marginTop:4}}><span style={{width:`${o.analytics}%`}} /></div>
                        </td>
                        <td>
                          <span className={`pill ${o.closeStatus === 'Ready for Close' ? 'ok' : 'pending'}`}>{o.closeStatus}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} total={filtered.length} perPage={PER_PAGE} onChange={setPage} />
            </div>
          </div>

          <OpportunityControlCenter opportunities={all} />
        </div>
      </div>

      {showCreateOpp       && <CreateOpportunityModal onClose={() => setShowCreateOpp(false)}        onAdd={addOpportunity} />}
      {showSendProposal    && <SendProposalModal      onClose={() => setShowSendProposal(false)}    opportunities={all} onSubmit={updateOpportunity} />}
      {showCreateAgreement && <CreateAgreementModal   onClose={() => setShowCreateAgreement(false)} opportunities={all} onSubmit={updateOpportunity} />}
      {showIssueInvoice    && <IssueInvoiceModal      onClose={() => setShowIssueInvoice(false)}    opportunities={all} onSubmit={updateOpportunity} />}
      {showMarkClosedWon   && <MarkClosedWonModal     onClose={() => setShowMarkClosedWon(false)}   opportunities={all} onSubmit={updateOpportunity} />}
    </div>
  )
}
