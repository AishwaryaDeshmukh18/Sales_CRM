import React from 'react'
import styles from './Header.module.css'

export default function Header({ onToggleSidebar }) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button className={styles.mobileMenuBtn} onClick={onToggleSidebar}>☰</button>
        <div className={styles.logoWrap}>
          <div className={styles.logoMark}>CLaaS<span className={styles.gold}>2</span>SaaS</div>
          <div className={styles.appLabel}>Kernel Apps</div>
        </div>
      </div>

      <div className={styles.center}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>⌕</span>
          <input className={styles.search} type="text" placeholder="Search contacts, companies, deals, tasks..." />
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.meta}>
          <span className={styles.metaTiny}>Environment</span>
          <span className={styles.metaValue}>ClaaS2SaaS default</span>
        </div>
        <button className={styles.iconBtn} title="Quick create">⊕</button>
        <button className={styles.iconBtn}>🔔</button>
        <button className={styles.iconBtn}>⚙</button>
        <button className={styles.iconBtn} title="SOP exceptions">⚡</button>
        <div className={styles.userBadge}>U</div>
      </div>
    </header>
  )
}
