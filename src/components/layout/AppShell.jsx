import React, { useState, useEffect } from 'react'
import Header from './Header.jsx'
import Sidebar from './Sidebar.jsx'
import styles from './AppShell.module.css'

export default function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleToggle = () => {
    if (window.innerWidth <= 980) setMobileOpen(v => !v)
    else setCollapsed(v => !v)
  }

  const handleLinkClick = () => {
    if (window.innerWidth <= 980) setMobileOpen(false)
  }

  useEffect(() => {
    const handler = (e) => {
      if (window.innerWidth > 980) return
      const sidebar = document.getElementById('sidebar')
      if (sidebar && !sidebar.contains(e.target)) setMobileOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className={styles.shell}>
      <Header onToggleSidebar={handleToggle} />
      <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onLinkClick={handleLinkClick} />
      <main
        className={styles.main}
        style={{ left: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)' }}
      >
        <div className={styles.inner}>{children}</div>
      </main>
    </div>
  )
}
