import React, { useMemo } from 'react'
import styles from './OpportunityControlCenter.module.css'

function StatGrid({ stats }) {
  return (
    <div className={styles.statsGrid}>
      {stats.map(s => (
        <div key={s.label} className={styles.stat}>
          <div className={styles.statLabel}>{s.label}</div>
          <div className={styles.statValue}>{s.value}</div>
        </div>
      ))}
    </div>
  )
}

export default function OpportunityControlCenter({ opportunities = [] }) {
  const stats = useMemo(() => {
    const o = opportunities

    // ── Bronze ──────────────────────────────────────────────────────────
    const bronze = o.filter(x => x.stage === 'Bronze')
    const bronzeStats = {
      active: bronze.length,
      underReview:    o.filter(x => x.proposal?.status === 'Under Review').length,
      revisionNeeded: o.filter(x => (x.proposal?.revisionCount || 0) > 1).length,
      draftContract:  o.filter(x => x.contract?.status === 'Draft').length,
      ebmFollowUp:    bronze.filter(x => x.proposal?.status === 'Sent' || !x.contract?.juroId).length,
    }

    // ── Silver ──────────────────────────────────────────────────────────
    const silver = o.filter(x => x.stage === 'Silver')
    const silverStats = {
      active: silver.length,
      sentToClient:    o.filter(x => x.contract?.status === 'Sent').length,
      signaturePending: silver.filter(x => x.contract?.status !== 'Fully Signed').length,
      acceptedProposal: o.filter(x => x.proposal?.status === 'Accepted').length,
      reminderDue:      silver.filter(x => x.contract?.status === 'Sent').length,
    }

    // ── Gold ────────────────────────────────────────────────────────────
    const gold = o.filter(x => x.stage === 'Gold')
    const goldStats = {
      active: gold.length,
      invoiceIssued:       o.filter(x => x.payment?.status === 'Issued').length,
      dataCollection:      o.filter(x => (x.onboarding?.learnersCollected || 0) < (x.onboarding?.learnersExpected || 0)).length,
      socScheduled:        o.filter(x => x.onboarding?.status === 'Scheduled').length,
      pendingPaymentVerify: o.filter(x => x.closeStatus === 'Awaiting Payment Verify').length,
    }

    // ── Closed Won Readiness ────────────────────────────────────────────
    const closedWon = o.filter(x => x.stage === 'Closed Won')
    const cwStats = {
      blocked:              gold.filter(x => x.closeStatus !== 'Ready for Close').length,
      paymentProofSubmitted: closedWon.filter(x => x.payment?.status === 'Paid').length,
      financePending:        o.filter(x => x.payment?.status === 'Pending Verification').length,
      learnerLinkPending:    o.filter(x => (x.onboarding?.learnersCollected || 0) < (x.onboarding?.learnersExpected || 0)).length,
      readyToClose:          o.filter(x => x.closeStatus === 'Ready for Close').length,
    }

    return { bronzeStats, silverStats, goldStats, cwStats }
  }, [opportunities])

  const { bronzeStats, silverStats, goldStats, cwStats } = stats

  return (
    <aside className={styles.panel}>
      <div className={styles.header}>Opportunity Control Center</div>

      {/* Bronze Queue */}
      <div className={styles.queue}>
        <div className={styles.queueHead}>
          <div>
            <div className={styles.queueTitle}>Bronze Queue</div>
            <div className={styles.queueDesc}>Proposal follow-up and agreement draft creation</div>
          </div>
          <span className={`${styles.badge} ${styles.info}`}>{bronzeStats.active} active</span>
        </div>
        <StatGrid stats={[
          { label: 'Under Review',   value: bronzeStats.underReview },
          { label: 'Revision Needed', value: bronzeStats.revisionNeeded },
          { label: 'Draft Contract',  value: bronzeStats.draftContract },
          { label: 'EBM Follow-Up',   value: bronzeStats.ebmFollowUp },
        ]} />
      </div>

      {/* Silver Queue */}
      <div className={styles.queue}>
        <div className={styles.queueHead}>
          <div>
            <div className={styles.queueTitle}>Silver Queue</div>
            <div className={styles.queueDesc}>Agreement sent, waiting for client signature</div>
          </div>
          <span className={`${styles.badge} ${styles.pending}`}>{silverStats.active} active</span>
        </div>
        <StatGrid stats={[
          { label: 'Sent to Client',    value: silverStats.sentToClient },
          { label: 'Signature Pending', value: silverStats.signaturePending },
          { label: 'Accepted Proposal', value: silverStats.acceptedProposal },
          { label: 'Reminder Due',      value: silverStats.reminderDue },
        ]} />
      </div>

      {/* Gold Queue */}
      <div className={styles.queue}>
        <div className={styles.queueHead}>
          <div>
            <div className={styles.queueTitle}>Gold Queue</div>
            <div className={styles.queueDesc}>Invoice, learner data collection, SOC onboarding</div>
          </div>
          <span className={`${styles.badge} ${styles.purple}`}>{goldStats.active} active</span>
        </div>
        <StatGrid stats={[
          { label: 'Invoice Issued',         value: goldStats.invoiceIssued },
          { label: 'Data Collection',        value: goldStats.dataCollection },
          { label: 'SOC Scheduled',          value: goldStats.socScheduled },
          { label: 'Pending Payment Verify', value: goldStats.pendingPaymentVerify },
        ]} />
      </div>

      {/* Closed Won Readiness */}
      <div className={styles.queue}>
        <div className={styles.queueHead}>
          <div>
            <div className={styles.queueTitle}>Closed Won Readiness</div>
            <div className={styles.queueDesc}>Deals waiting on payment confirmation and enrollment finalization</div>
          </div>
          <span className={`${styles.badge} ${styles.blocked}`}>{cwStats.blocked} blocked</span>
        </div>
        <StatGrid stats={[
          { label: 'Payment Proof Submitted', value: cwStats.paymentProofSubmitted },
          { label: 'Finance Pending',         value: cwStats.financePending },
          { label: 'Learner Link Pending',    value: cwStats.learnerLinkPending },
          { label: 'Ready to Close',          value: cwStats.readyToClose },
        ]} />
      </div>
    </aside>
  )
}
