import { useMemo } from 'react'
import { useTodos } from '../../context/TodoContext'
import styles from './AnalyticsView.module.css'

function StatCard({ icon, iconBg, iconColor, value, valueColor, label, sub, subColor }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statIcon} style={{ background: `var(--${iconBg})` }}>
        <svg viewBox="0 0 24 24" fill="none" stroke={`var(--${iconColor})`} strokeWidth="2" style={{ width: 18, height: 18 }}>
          {icon}
        </svg>
      </div>
      <div className={styles.statNum} style={{ color: valueColor ? `var(--${valueColor})` : 'var(--text)' }}>
        {value}
      </div>
      <div className={styles.statLabel}>{label}</div>
      {sub && <div className={styles.statSub} style={{ color: `var(--${subColor || 'text3'})` }}>{sub}</div>}
    </div>
  )
}

function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className={styles.barList}>
      {data.map(({ label, value, color }) => (
        <div key={label} className={styles.barItem}>
          <div className={styles.barLabel}>{label}</div>
          <div className={styles.barTrack}>
            <div
              className={styles.barFill}
              style={{ width: `${(value / max * 100).toFixed(0)}%`, background: `var(--${color})` }}
            />
          </div>
          <div className={styles.barVal}>{value}</div>
        </div>
      ))}
    </div>
  )
}

function DonutChart({ segments, centerLabel, centerSub }) {
  const R = 55, CX = 65, CY = 65
  const CIRC = 2 * Math.PI * R
  const total = segments.reduce((s, d) => s + d.value, 0)
  let offset = CIRC / 4
  const arcs = segments.map(seg => {
    const len = total > 0 ? CIRC * (seg.value / total) : 0
    const arc = { ...seg, len, offset }
    offset -= len
    return arc
  })

  return (
    <div className={styles.donutSection}>
      <svg viewBox="0 0 130 130" style={{ width: 120, height: 120, flexShrink: 0 }}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--surface3)" strokeWidth="16" />
        {arcs.filter(a => a.len > 0).map((a, i) => (
          <circle
            key={i}
            cx={CX} cy={CY} r={R}
            fill="none"
            stroke={`var(--${a.color})`}
            strokeWidth="16"
            strokeDasharray={`${a.len} ${CIRC - a.len}`}
            strokeDashoffset={a.offset}
            strokeLinecap="round"
            opacity={a.opacity || 1}
          />
        ))}
        <text x={CX} y={CY - 4} textAnchor="middle" fill="var(--text)" fontFamily="Syne,sans-serif" fontSize="20" fontWeight="800">
          {centerLabel}
        </text>
        <text x={CX} y={CY + 13} textAnchor="middle" fill="var(--text3)" fontFamily="DM Sans,sans-serif" fontSize="10">
          {centerSub}
        </text>
      </svg>
      <div className={styles.legendList}>
        {segments.map(seg => (
          <div key={seg.label} className={styles.legendRow}>
            <div className={styles.legendDot} style={{ background: `var(--${seg.color})` }} />
            <span>{seg.label}</span>
            <span className={styles.legendVal}>{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AnalyticsView() {
  const { todos, isOverdue, todayStr } = useTodos()

  const stats = useMemo(() => {
    const total = todos.length
    const done = todos.filter(x => x.completed).length
    const open = total - done
    const overdue = todos.filter(isOverdue).length
    const pinned = todos.filter(x => x.pinned && !x.completed).length
    const rate = total > 0 ? Math.round(done / total * 100) : 0
    const week = Date.now() - 7 * 86400000
    const recentCount = todos.filter(x => x.createdAt > week).length
    const avgDaily = (recentCount / 7).toFixed(1)
    const recurring = todos.filter(x => x.recurring && x.recurring !== 'none').length

    const byPri = { High: 0, Medium: 0, Low: 0 }
    todos.filter(x => !x.completed).forEach(t => { byPri[t.priority] = (byPri[t.priority] || 0) + 1 })

    return { total, done, open, overdue, pinned, rate, recentCount, avgDaily, recurring, byPri }
  }, [todos, isOverdue])

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Analytics Dashboard</h1>
          <p className={styles.sub}>Performance overview of all your tasks</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className={styles.statsGrid}>
        <StatCard
          icon={<><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></>}
          iconBg="blue-bg" iconColor="blue"
          value={stats.total} label="Total Tasks"
          sub={`${stats.avgDaily}/day avg (7d)`} subColor="blue"
        />
        <StatCard
          icon={<><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>}
          iconBg="green-bg" iconColor="green"
          value={stats.done} valueColor="green" label="Completed"
          sub={`${stats.rate}% completion rate`} subColor="green"
        />
        <StatCard
          icon={<><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>}
          iconBg="amber-bg" iconColor="amber"
          value={stats.open} valueColor="amber" label="Open Tasks"
          sub={`${stats.pinned} pinned`} subColor="amber"
        />
        <StatCard
          icon={<><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>}
          iconBg="red-bg" iconColor="red"
          value={stats.overdue} valueColor="red" label="Overdue"
          sub={stats.overdue > 0 ? 'Needs attention!' : 'All clear ✓'} subColor={stats.overdue > 0 ? 'red' : 'green'}
        />
      </div>

      {/* Charts */}
      <div className={styles.chartRow}>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Task Status Overview</h3>
          <DonutChart
            centerLabel={`${stats.rate}%`}
            centerSub="done"
            segments={[
              { label: 'Completed', value: stats.done,              color: 'green'   },
              { label: 'Open',      value: stats.open - stats.overdue, color: 'surface3', opacity: 0.8 },
              { label: 'Overdue',   value: stats.overdue,           color: 'red'     },
              { label: 'Pinned',    value: stats.pinned,            color: 'amber'   },
            ]}
          />
        </div>

        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Open Tasks by Priority</h3>
          <BarChart
            data={[
              { label: 'High',   value: stats.byPri.High,   color: 'red'   },
              { label: 'Medium', value: stats.byPri.Medium, color: 'amber' },
              { label: 'Low',    value: stats.byPri.Low,    color: 'blue'  },
            ]}
          />
          <div className={styles.statsTable}>
            <div className={styles.statsRow}>
              <span>Created this week</span>
              <strong>{stats.recentCount}</strong>
            </div>
            <div className={styles.statsRow}>
              <span>Daily average (7d)</span>
              <strong>{stats.avgDaily}</strong>
            </div>
            <div className={styles.statsRow}>
              <span>Recurring tasks</span>
              <strong>{stats.recurring}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
