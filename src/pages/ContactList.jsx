import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { contactService } from '../services/api.js'
import { Topbar, Btn, Pagination } from '../components/ui/Shared.jsx'
import styles from './ContactList.module.css'

const PER_PAGE = 10

export default function ContactList() {
  const navigate = useNavigate()
  const [all, setAll] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)

  useEffect(() => { contactService.getAll().then(setAll) }, [])

  const filtered = useMemo(() => {
    let d = all
    if (search) { const q = search.toLowerCase(); d = d.filter(c => c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q)) }
    if (statusFilter !== 'all') d = d.filter(c => c.cilosStatus === statusFilter)
    return d
  }, [all, search, statusFilter])

  const rows = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE)

  return (
    <div className={styles.page}>
      <Topbar>
        <Btn variant="primary">+ Add Contact</Btn>
        <Btn>Filter</Btn>
        <Btn>Export</Btn>
      </Topbar>

      <div className={styles.content}>
        <div className={styles.pageHeader}>
          <h1 className={styles.h1}>Contacts</h1>
          <span className={styles.count}>{filtered.length} records</span>
        </div>

        <div className={styles.panel}>
          <div className={styles.filterBar}>
            <div className={styles.searchWrap}>
              <span className={styles.searchIcon}>⌕</span>
              <input className={styles.searchInput} placeholder="Search contacts…" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
            <div className={styles.filterBtns}>
              {['all','Interest','Leads','Opportunity','Sales'].map(f => (
                <button key={f} className={[styles.filterChip, statusFilter === f ? styles.filterChipActive : ''].join(' ')} onClick={() => { setStatusFilter(f); setPage(1) }}>
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Contact</th>
                  <th>Company</th>
                  <th>CILOS Status</th>
                  <th>Contact Status</th>
                  <th>Meeting</th>
                  <th>Reminder</th>
                  <th>CV / Docs</th>
                  <th>Follow-Up</th>
                  <th>Engagement</th>
                  <th>Qualification</th>
                  <th>Opportunity Readiness</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && <tr><td colSpan={11} className={styles.empty}>No contacts found.</td></tr>}
                {rows.map(c => (
                  <tr key={c.id} className={styles.row} onClick={() => navigate(`/contacts/${c.id}`)}>
                    <td>
                      <div className={styles.contactName}>{c.name}</div>
                      <div className="tiny">{c.email}</div>
                      <div className="tiny">{c.phone}</div>
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.company}</div>
                      <div className="tiny">{c.title}</div>
                    </td>
                    <td>
                      <span className="pill info">{c.cilosStatus}</span>
                      <div className="tiny" style={{marginTop:6}}>Stage: {c.stage}</div>
                    </td>
                    <td>
                      <span className={`pill ${c.contactStatus.includes('Confirmed') ? 'ok' : 'pending'}`}>{c.contactStatus}</span>
                      <div className="tiny" style={{marginTop:6}}>BU: {c.businessUnit} · {c.region}</div>
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.meeting?.type}</div>
                      <div className="tiny">{c.meeting?.date}</div>
                      <div className="tiny">Mode: {c.meeting?.mode}</div>
                    </td>
                    <td>
                      <span className={`pill ${c.reminder?.hour48 === 'Sent' ? 'ok' : 'pending'}`}>{c.reminder?.hour48 === 'Sent' ? '48h Sent' : '48h Pending'}</span>
                      <div className="tiny" style={{marginTop:6}}>{c.reminder?.hour2 === 'Sent' ? '2h Sent' : '2h Pending'}</div>
                    </td>
                    <td>
                      <span className={`pill ${c.cv?.status === 'CV Complete' ? 'ok' : 'pending'}`}>{c.cv?.status}</span>
                      {c.cv?.lastUpload && <div className="tiny" style={{marginTop:6}}>Last upload: {c.cv.lastUpload}</div>}
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.followUp?.task}</div>
                      <div className="tiny">Assigned: {c.followUp?.assignedTo}</div>
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.engagement}</div>
                      <div className="scorebar" style={{marginTop:4}}><span style={{width:`${c.engagement}%`}} /></div>
                    </td>
                    <td>
                      <div className={styles.cellMain}>{c.qualification}</div>
                      <div className="scorebar" style={{marginTop:4}}><span style={{width:`${c.qualification}%`}} /></div>
                    </td>
                    <td><span className="pill purple">{c.opportunityReadiness}</span></td>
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
