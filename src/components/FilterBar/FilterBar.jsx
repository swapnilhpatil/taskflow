import styles from './FilterBar.module.css'

export default function FilterBar({ filter }) {
  return (
    <div className={styles.bar}>
      <div className={styles.group}>
        <label className={styles.label}>Priority</label>
        <select className={styles.select} value={filter.priority} onChange={e => filter.setPriority(e.target.value)}>
          <option value="all">All</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className={styles.group}>
        <label className={styles.label}>Status</label>
        <select className={styles.select} value={filter.status} onChange={e => filter.setStatus(e.target.value)}>
          <option value="all">All</option>
          <option value="open">Open</option>
          <option value="done">Completed</option>
        </select>
      </div>

      <div className={styles.group}>
        <label className={styles.label}>From</label>
        <input
          type="date"
          className={styles.select}
          value={filter.dateFrom}
          onChange={e => filter.setDateFrom(e.target.value)}
        />
      </div>

      <div className={styles.group}>
        <label className={styles.label}>To</label>
        <input
          type="date"
          className={styles.select}
          value={filter.dateTo}
          onChange={e => filter.setDateTo(e.target.value)}
        />
      </div>

      <button className={styles.clearBtn} onClick={filter.clearFilters}>Clear</button>
    </div>
  )
}
