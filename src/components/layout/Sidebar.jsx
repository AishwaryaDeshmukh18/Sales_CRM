import React from 'react'
import { NavLink } from 'react-router-dom'
import styles from './Sidebar.module.css'

const navGroups = [
  {
    id: 'sales',
    icon: '◔',
    label: 'Sales',
    links: [
      { to: '/',             icon: '⌂',  label: 'Home',             end: true },
      { to: '/contacts',     icon: '👤', label: 'Contact List' },
      { to: '/companies',        icon: '🏢', label: 'Company List' },
      { to: '/company-details',  icon: '🏛', label: 'Company Details' },
      { to: '/opportunities',        icon: '💼', label: 'Opportunity List' },
      { to: '/opportunity-details',  icon: '🤝', label: 'Opportunity Details' },
      { to: '/pipeline',     icon: '📊', label: 'Pipeline' },
      { to: '/csv-import',   icon: '⤓', label: 'CSV Import' },
    ],
  },
  {
    id: 'marketing',
    icon: '⚙',
    label: 'Marketing',
    links: [
      { to: '/email', icon: '✉', label: 'Email' },
      { to: '/leads', icon: '◎', label: 'Lead' },
      { to: '#',      icon: '☎', label: 'Place Holder' },
    ],
  },
  {
    id: 'helpdesk',
    icon: '◉',
    label: 'Helpdesk',
    links: [
      { to: '#', icon: '⌁', label: 'Issue Ticketing' },
      { to: '#', icon: '⧉', label: 'Knowledge Base' },
      { to: '#', icon: '✦', label: 'AI Assistant' },
    ],
  },
]

export default function Sidebar({ collapsed, mobileOpen, onLinkClick }) {
  const cls = [
    styles.sidebar,
    collapsed   ? styles.collapsed   : '',
    mobileOpen  ? styles.mobileOpen  : '',
  ].filter(Boolean).join(' ')

  return (
    <aside className={cls} id="sidebar">
      <div className={styles.scroll}>
        {navGroups.map(group => (
          <div key={group.id} className={styles.group}>
            <div className={styles.groupTitle}>
              <div className={styles.groupTitleLeft}>
                <span className={styles.icon}>{group.icon}</span>
                <span className={styles.groupTitleText}>{group.label}</span>
              </div>
              <span className={styles.caret}>⌄</span>
            </div>
            <div className={styles.links}>
              {group.links.map(link => (
                <NavLink
                  key={link.to + link.label}
                  to={link.to}
                  end={link.end}
                  onClick={onLinkClick}
                  className={({ isActive }) =>
                    [styles.link, isActive ? styles.active : ''].filter(Boolean).join(' ')
                  }
                >
                  <span className={styles.icon}>{link.icon}</span>
                  <span className={styles.navText}>{link.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>
    </aside>
  )
}
