import React from 'react'
import styles from './Shared.module.css'

/* ── Topbar ────────────────────────────────────────────────────────── */
export function Topbar({ children }) {
  return (
    <div className={styles.topbar}>
      <div className={styles.topbarRow}>{children}</div>
    </div>
  )
}

/* ── Btn ───────────────────────────────────────────────────────────── */
export function Btn({ children, variant = '', size = '', onClick, type = 'button', disabled }) {
  const cls = [styles.btn, variant ? styles[variant] : '', size ? styles[size] : ''].filter(Boolean).join(' ')
  return <button type={type} className={cls} onClick={onClick} disabled={disabled}>{children}</button>
}

/* ── FieldRow ──────────────────────────────────────────────────────── */
export function FieldRow({ label, value, children }) {
  return (
    <div className={styles.field}>
      <div className={styles.label}>{label}</div>
      <div className={styles.value}>{children ?? (value !== undefined && value !== null ? value : '—')}</div>
    </div>
  )
}

/* ── Section (left-panel section with title + optional action) ─────── */
export function Section({ title, action, children }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>{title}</div>
        {action && <span className={styles.linkAction}>{action}</span>}
      </div>
      <div className={styles.fieldList}>{children}</div>
    </div>
  )
}

/* ── QuickActions bar ──────────────────────────────────────────────── */
export function QuickActions({ items }) {
  return (
    <div className={styles.quickActions}>
      {items.map(item => (
        <div key={item.label} className={styles.qa}>
          <div className={styles.circle}>{item.letter}</div>
          {item.label}
        </div>
      ))}
    </div>
  )
}

/* ── Tabs ──────────────────────────────────────────────────────────── */
export function Tabs({ tabs, active, onChange }) {
  return (
    <div className={styles.tabs}>
      {tabs.map(t => (
        <div
          key={t.id}
          className={[styles.tab, active === t.id ? styles.tabActive : ''].join(' ')}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </div>
      ))}
    </div>
  )
}

/* ── PanelHeader ───────────────────────────────────────────────────── */
export function PanelHeader({ title, children }) {
  return (
    <div className={styles.panelHeader}>
      <div className={styles.panelTitle}>{title}</div>
      {children && <div className={styles.panelHeaderRight}>{children}</div>}
    </div>
  )
}

/* ── InfoCard (right panel cards) ─────────────────────────────────── */
export function InfoCard({ title, children }) {
  return (
    <div className={styles.infoCard}>
      <div className={styles.infoCardHead}>{title}</div>
      <div className={styles.infoCardBody}>{children}</div>
    </div>
  )
}

/* ── DetailGrid (2-col field grid inside info cards) ───────────────── */
export function DetailGrid({ children }) {
  return <div className={styles.detailGrid}>{children}</div>
}

/* ── SummaryStrip ──────────────────────────────────────────────────── */
export function SummaryCard({ label, value, sub, active, onClick }) {
  return (
    <button className={[styles.summaryCard, active ? styles.summaryCardActive : ''].join(' ')} onClick={onClick}>
      <div className={styles.summaryLabel}>{label}</div>
      <div className={styles.summaryValue}>{value}</div>
      {sub && <div className={styles.summarySub}>{sub}</div>}
    </button>
  )
}

/* ── Timeline ──────────────────────────────────────────────────────── */
export function Timeline({ items }) {
  return (
    <div className={styles.timeline}>
      {items.map((item, i) => (
        <div key={i} className={styles.timelineItem}>
          <div className={styles.timelineIcon}>{item.icon}</div>
          <div className={styles.timelineCard}>
            <strong>{item.title}</strong>
            <div className="subtext" style={{ marginTop: 4 }}>{item.note}</div>
            <div className="tiny" style={{ marginTop: 6 }}>{item.date}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Pagination ────────────────────────────────────────────────────── */
export function Pagination({ page, total, perPage, onChange }) {
  const totalPages = Math.ceil(total / perPage)
  if (totalPages <= 1) return null
  return (
    <div className={styles.pagination}>
      <button className={styles.pageBtn} disabled={page <= 1} onClick={() => onChange(page - 1)}>‹ Prev</button>
      <span className={styles.pageInfo}>Page {page} of {totalPages} &nbsp;·&nbsp; {total} records</span>
      <button className={styles.pageBtn} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next ›</button>
    </div>
  )
}

/* ── LoadingSpinner ────────────────────────────────────────────────── */
export function Spinner() {
  return (
    <div className={styles.spinnerWrap}>
      <div className={styles.spinner} />
    </div>
  )
}
