import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { companyService } from '../services/api.js'
import { Topbar, Btn, Pagination } from '../components/ui/Shared.jsx'
import styles from './CompanyList.module.css'

const FILTERS = ['all','Partner Prospect','Client','Alliance']
const PER_PAGE = 10

export default function CompanyList() {
  const navigate = useNavigate()
  const [all, setAll]         = useState([])
  const [search, setSearch]   = useState('')
  const [relFilter, setRelFilter] = useState('all')
  const [page, setPage]       = useState(1)

  useEffect(() => { companyService.getAll().then(setAll) }, [])

  const filtered = useMemo(() => {
    let d = all
    if (search) { const q = search.toLowerCase(); d = d.filter(c => c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q)) }
    if (relFilter !== 'all') d = d.filter(c => c.relationshipType === relFilter || c.businessUnit === relFilter)
    return d
  }, [all, search, relFilter])

  const rows = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE)

  return (
    <div className={styles.page}>
      <Topbar>
        <Btn variant="primary">+ Add Company</Btn>
        <Btn>Filter</Btn>
        <Btn>Export</Btn>
      </Topbar>

      <div className={styles.content}>
        <div className={styles.pageHeader}>
          <h1 className={styles.h1}>Companies</h1>
          <span className={styles.count}>{filtered.length} records</span>
        </div>

        <div className={styles.panel}>
          {/* Filter bar */}
          <div className={styles.filterBar}>
            <div className={styles.searchWrap}>
              <span className={styles.searchIcon}>⌕</span>
              <input className={styles.searchInput} placeholder="Search companies…" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
            <div className={styles.filterBtns}>
              {FILTERS.map(f => (
                <button key={f} className={[styles.filterChip, relFilter === f ? styles.filterChipActive : ''].join(' ')} onClick={() => { setRelFilter(f); setPage(1) }}>
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Relationship</th>
                  <th>Partnership Status</th>
                  <th>Preferred Contact</th>
                  <th>Decision Maker</th>
                  <th>Proposal / MOA</th>
                  <th>Escalation</th>
                  <th>Onboarding</th>
                  <th>Analytics</th>
                  <th>Partner Readiness</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr><td colSpan={10} className={styles.empty}>No companies found.</td></tr>
                )}
                {rows.map(c => (
                  <tr key={c.id} className={styles.row} onClick={() => navigate(`/companies/${c.id}`)}>
                    <td>
                      <div className={styles.companyName}>{c.name}</div>
                      <div className="tiny">{c.email}</div>
                      <div className="tiny">{c.website?.replace('https://','')}</div>
                    </td>
                    <td>
                      <span className="pill info">{c.relationshipType}</span>
                      <div className="tiny" style={{marginTop:6}}>BU: {c.businessUnit}</div>
                    </td>
                    <td>
                      <span className={`pill ${c.partnershipStatus === 'Discovery' ? 'pending' : c.partnershipStatus === 'Qualified' ? 'ok' : 'pending'}`}>{c.partnershipStatus}</span>
                      <div className="tiny" style={{marginTop:6}}>Industry: {c.industry}</div>
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.preferredContact?.name}</div>
                      <div className="tiny">{c.preferredContact?.email}</div>
                      <div className="tiny">{c.preferredContact?.phone}</div>
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.decisionMaker?.name}</div>
                      <div className="tiny">{c.decisionMaker?.title}</div>
                    </td>
                    <td>
                      <span className={`pill ${c.proposal?.status === 'Accepted' ? 'ok' : c.proposal?.status === 'Draft' ? '' : 'pending'}`}>{c.proposal?.status || '—'}</span>
                      {c.proposal?.id && <div className="tiny" style={{marginTop:6}}>Proposal ID: {c.proposal.id}</div>}
                      {c.proposal?.juroId && <div className="tiny">Juro ID: {c.proposal.juroId}</div>}
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.escalationLevel}</div>
                      <div className="tiny">{c.escalationPath}</div>
                    </td>
                    <td>
                      <span className={`pill ${c.onboarding?.status === 'Scheduled' ? 'info' : c.onboarding?.status === 'Active' ? 'ok' : ''}`}>{c.onboarding?.status || 'Not Started'}</span>
                      {c.onboarding?.sessionDate && <div className="tiny" style={{marginTop:6}}>{c.onboarding.sessionDate}</div>}
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.analytics?.totalRevenue ? `$${(c.analytics.totalRevenue/1000).toFixed(0)}K` : '—'}</div>
                      <div className="tiny">{c.analytics?.totalDeals} deals · {c.analytics?.activelearners} active learners</div>
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.analytics?.score}</div>
                      <div className="scorebar" style={{marginTop:4}}><span style={{width:`${c.analytics?.score}%`}} /></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} total={filtered.length} perPage={PER_PAGE} onChange={setPage} />
        </div>
      </div>
    </div>
  )
}
