import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Topbar, Btn } from '../components/ui/Shared.jsx'
import styles from './Home.module.css'

const kpis = [
  { k: 'Interest Pax', v: '42' }, { k: 'Leads Pax', v: '27' },
  { k: 'Oppnty Pax', v: '14' }, { k: 'Sales Pax', v: '6' }, { k: 'Forecast Pax', v: '19' },
]
const sopQueue = [
  { title: '48-hour reminder calls', pill: 'pending', pillText: '4 due', meta: [['Task Type','Reminder Call'],['Assigned To','DBD Team'],['Source','Meeting Confirmation SOP'],['Priority','High']] },
  { title: 'Proposal follow-ups', pill: 'info', pillText: '6 active', meta: [['Task Type','Proposal Follow-up'],['Assigned To','EBM / AM'],['Source','Lead to Opportunity'],['Escalation Level','2 pending']] },
  { title: 'Document verification', pill: 'pending', pillText: '3 pending', meta: [['Task Type','Document Request / Review'],['Stage','Bronze In Progress'],['Source','Opportunity Management'],['Owner','Sales Admin']] },
  { title: 'Invoice verification queue', pill: 'alert', pillText: '2 blocked', meta: [['Task Type','Payment Verification'],['Owner','Sales Admin / Finance'],['Source','Gold / Closed Won'],['Risk','Close date delay']] },
]
const pipelineStages = [
  { stage: 'Bronze', count: '7 deals', pill: 'info', desc: 'Proposal sent. Waiting for response, revision handling, or agreement drafting.', health: 68 },
  { stage: 'Silver', count: '4 deals', pill: 'pending', desc: 'Agreement sent. Awaiting signature, onboarding confirmation, or compliance completion.', health: 74 },
  { stage: 'Gold', count: '3 deals', pill: 'purple', desc: 'Signed agreement received. Invoice, learner collection, SOC, and onboarding execution underway.', health: 84 },
]
const meetings = [
  { icon: '📅', title: 'Sales Presentation · 2026-03-10 14:00', sub: 'Rong Wei Toh · 48-hour reminder due today · Meeting Status: Confirmed' },
  { icon: '☎', title: 'Proposal Follow-up · 2026-03-11 09:30', sub: 'Leadership Training Renewal · Review revision notes and client response date.' },
  { icon: '🧾', title: 'Invoice Verification · 2026-03-11 15:00', sub: 'Retail Upskilling Cohort 2026 · Awaiting finance confirmation and payment reference.' },
  { icon: '🎓', title: 'Onboarding Planning · 2026-03-12 11:00', sub: 'Collect remaining learner data and confirm SOC date.' },
]
const railCards = [
  { stage: 'lead', title: 'Meeting Reminder Queue', sub: 'Confirmation, 48-hour, and 2-hour reminder workflow', pill: 'pending', pillText: '4 pending', meta: [['Confirmation Calls','2 due'],['48h Reminders','4 due'],['2h Reminders','1 due later'],['No-Show Flags','0']] },
  { stage: 'lead', title: 'Lead to Opportunity Conversion', sub: 'Proposal sent and Bronze creation status', pill: 'info', pillText: '3 today', meta: [['Ready for Proposal','5'],['Bronze Created','3'],['Follow-Up Needed','2'],['Close Lost Risk','1']] },
  { stage: 'opp', title: 'Stage Progression Monitor', sub: 'Bronze → Silver → Gold sequence', pill: 'purple', pillText: 'Live', meta: [['Bronze','7'],['Silver','4'],['Gold','3'],['Avg Velocity','Fast']] },
  { stage: 'finance', title: 'Invoice & Payment Status', sub: 'Invoice issued, proof received, finance confirmation', pill: 'alert', pillText: '2 blocked', meta: [['Invoices Sent','5'],['Proof Submitted','3'],['Verified','1'],['Outstanding','2']] },
  { stage: 'onboarding', title: 'Learner Data Collection', sub: 'Gold-stage onboarding data completeness', pill: 'pending', pillText: '3 active', meta: [['Learners Expected','32'],['Collected','18'],['CV Missing','6'],['SOC Scheduled','3']] },
]

export default function Home() {
  const navigate = useNavigate()
  const [railFilter, setRailFilter] = useState('all')
  const [railSearch, setRailSearch] = useState('')
  const filteredRail = railCards.filter(c => {
    const matchF = railFilter === 'all' || c.stage === railFilter
    const matchS = !railSearch || c.title.toLowerCase().includes(railSearch.toLowerCase())
    return matchF && matchS
  })

  return (
    <div className={styles.page}>
      <Topbar>
        <Btn>Log Meeting</Btn>
        <Btn>Create Follow-Up</Btn>
        <Btn>Send Reminder</Btn>
        <Btn>Send Proposal</Btn>
        <Btn>Issue Invoice</Btn>
        <Btn variant="primary" onClick={() => navigate('/opportunities')}>Create Opportunity</Btn>
        <Btn variant="success">Mark Closed Won</Btn>
      </Topbar>

      <div className={styles.content}>
        <div className={styles.dashLayout}>
          <section className={styles.dashMain}>
            {/* Hero */}
            <section className="panel">
              <div className={styles.hero}>
                <h1 className={styles.heroTitle}>Home Dashboard</h1>
                <div className={styles.statsGrid}>
                  {kpis.map(k => (
                    <div key={k.k} className={styles.stat}>
                      <div className={styles.statK}>{k.k}</div>
                      <div className={styles.statV}>{k.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Analytics row */}
            <div className={styles.grid3}>
              {[
                { title: 'Lead Stage Analytics', items: [['Days in Contact','3.6'],['Days in Interest','5.2'],['Days in Leads','7.9'],['Total Leads','32']] },
                { title: 'Opportunity Stage Analytics', items: [['Days in Bronze','7'],['Days in Silver','2'],['Days in Gold','1'],['Total Amount','20,500,000']] },
                { title: 'Company Analytics', items: [['Total Deals','12'],['Total Revenue','$248K'],['Active Learners','32'],['Last Sync','08:30']] },
              ].map(p => (
                <section key={p.title} className="panel">
                  <div className={styles.panelHeader}><div className={styles.panelTitle}>{p.title}</div></div>
                  <div className={styles.bodyPad}>
                    <div className={styles.miniKpiGrid}>
                      {p.items.map(([k,v]) => (
                        <div key={k} className={styles.miniKpi}>
                          <div className={styles.miniK}>{k}</div>
                          <div className={styles.miniV}>{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              ))}
            </div>

            {/* SOP Queue + Pipeline */}
            <div className={styles.grid2}>
              <section className="panel">
                <div className={styles.panelHeader}><div className={styles.panelTitle}>Today's SOP Queue</div></div>
                <div className={styles.bodyPad}>
                  <div className={styles.listStack}>
                    {sopQueue.map(item => (
                      <div key={item.title} className={styles.listItem}>
                        <div className={styles.listItemTop}>
                          <div className={styles.listItemTitle}>{item.title}</div>
                          <span className={`pill ${item.pill}`}>{item.pillText}</span>
                        </div>
                        <div className={styles.metaGrid}>
                          {item.meta.map(([k,v]) => (
                            <div key={k}>
                              <div className={styles.metaK}>{k}</div>
                              <div className={styles.metaV}>{v}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="panel">
                <div className={styles.panelHeader}><div className={styles.panelTitle}>Pipeline Stage Monitor</div></div>
                <div className={styles.bodyPad}>
                  <div className={styles.listStack}>
                    {pipelineStages.map(p => (
                      <div key={p.stage} className={styles.listItem}>
                        <div className={styles.listItemTop}>
                          <div className={styles.listItemTitle}>{p.stage}</div>
                          <span className={`pill ${p.pill}`}>{p.count}</span>
                        </div>
                        <div className={styles.metaV}>{p.desc}</div>
                        <div>
                          <div className={styles.metaK} style={{ marginBottom: 6 }}>Average health</div>
                          <div className="scorebar"><span style={{ width: `${p.health}%` }} /></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>

            {/* Meetings + Exceptions */}
            <div className={styles.grid2}>
              <section className="panel">
                <div className={styles.panelHeader}><div className={styles.panelTitle}>Upcoming Meetings & Follow-Ups</div></div>
                <div className={styles.bodyPad}>
                  <div className={styles.timeline}>
                    {meetings.map((m, i) => (
                      <div key={i} className={styles.tlItem}>
                        <div className={styles.tlIcon}>{m.icon}</div>
                        <div className={styles.tlCard}>
                          <div className={styles.listItemTop}>
                            <strong style={{ fontSize: 13 }}>{m.title}</strong>
                            <button className={styles.viewBtn}>View</button>
                          </div>
                          <div className="subtext">{m.sub}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="panel">
                <div className={styles.panelHeader}>
                  <div className={styles.panelTitle}>Operational Exceptions</div>
                  <button className={styles.iconBtn}>+</button>
                </div>
                <div className={styles.bodyPad}>
                  <div className={styles.listStack}>
                    {[
                      { title: 'Missing CV before CaLA', pill: 'pending', text: 'Open', desc: 'Request CV during confirmation call, update document tracking, and keep stage unchanged until received.' },
                      { title: 'Payment proof pending finance', pill: 'alert', text: 'Blocked', desc: 'Sales Admin shared proof; finance verification still needed before final Closed Won progression.' },
                    ].map(ex => (
                      <div key={ex.title} className={styles.listItem}>
                        <div className={styles.listItemTop}>
                          <div className={styles.listItemTitle}>{ex.title}</div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <span className={`pill ${ex.pill}`}>{ex.text}</span>
                            <button className={styles.viewBtn}>View</button>
                          </div>
                        </div>
                        <div className={styles.metaV}>{ex.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </section>

          {/* SOP Rail */}
          <aside className={[styles.rail, 'panel'].join(' ')}>
            <div className={styles.panelHeader}><div className={styles.panelTitle}>SOP Control Center</div></div>
            <div className={styles.railFilter}>
              <input className={styles.miniInput} placeholder="Search widgets…" value={railSearch} onChange={e => setRailSearch(e.target.value)} />
              {['all','lead','opp','finance','onboarding'].map(f => (
                <button key={f} className={[styles.filterBtn, railFilter === f ? styles.filterActive : ''].join(' ')} onClick={() => setRailFilter(f)}>
                  {f === 'all' ? 'All' : f === 'opp' ? 'Opp' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className={styles.railList}>
              {filteredRail.map(c => (
                <div key={c.title} className={styles.railCard}>
                  <div className={styles.railCardTop}>
                    <div>
                      <div className={styles.railCardTitle}>{c.title}</div>
                      <div className="subtext">{c.sub}</div>
                    </div>
                    <span className={`pill ${c.pill}`}>{c.pillText}</span>
                  </div>
                  <div className={styles.railMeta}>
                    {c.meta.map(([k,v]) => (
                      <div key={k}>
                        <div className={styles.metaK}>{k}</div>
                        <div className={styles.metaV}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
