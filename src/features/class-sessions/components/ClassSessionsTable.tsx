import { Link } from 'react-router'
import { Badge } from '@/shared/ui'
import { displayTitle } from '../model/classSession'
import { monthHeading, type MonthGroup } from '../model/classSessionList'
import { formatClassStart, formatDurationMinutes } from '../model/time'
import { classSessionPath } from '../paths'
import styles from './ClassSessionsTable.module.css'

export function ClassSessionsTable({ groups }: { groups: readonly MonthGroup[] }) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <caption className="visually-hidden">Tus clases</caption>
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col">Clase</th>
            <th scope="col">Duración</th>
            <th scope="col">Errores</th>
            <th scope="col">Mejoras</th>
            <th scope="col">Pendientes</th>
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group.month}>
            <tr>
              <th scope="colgroup" colSpan={6} className={styles.month}>
                {monthHeading(group)}
              </th>
            </tr>
            {group.items.map(({ session, durationMinutes, ...counts }) => (
              <tr key={session.id}>
                <td className={styles.date}>{formatClassStart(session.startedAt)}</td>
                <td>
                  <Link to={classSessionPath(session.id)} className={styles.link}>
                    {displayTitle(session)}
                  </Link>
                </td>
                <td className={styles.date}>{formatDurationMinutes(durationMinutes)}</td>
                <td>{counts.errorCount}</td>
                <td>{counts.improvementCount}</td>
                <td>
                  {counts.entryCount === 0 ? (
                    <Badge tone="success">Sin errores</Badge>
                  ) : (
                    counts.pendingCount
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}
