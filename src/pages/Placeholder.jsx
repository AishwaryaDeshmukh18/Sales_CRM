import React from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './Placeholder.module.css'

export default function Placeholder({ title = 'Coming Soon' }) {
  const navigate = useNavigate()
  return (
    <div className={styles.wrap}>
      <div className={styles.box}>
        <div className={styles.icon}>🚧</div>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.sub}>This page is not yet implemented. It will connect to Laravel API endpoints when the backend is ready.</p>
        <button className={styles.btn} onClick={() => navigate('/')}>← Back to Dashboard</button>
      </div>
    </div>
  )
}
