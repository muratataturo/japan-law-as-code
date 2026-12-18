import { BookOpen, ChevronDown, Scale } from 'lucide-react'
import { overview } from '../../src/consult/plan/overview.ts'
import { sources } from '../../src/consult/salary/sources.ts'
import { asOf } from '../../src/source.ts'
import { External } from '../ui.tsx'
import './overview.css'

export function Overview({
  ids,
  expanded,
  open,
}: {
  ids: string[]
  expanded: boolean
  open: (key: string) => void
}) {
  return (
    <details className="topic-overview" open={expanded}>
      <summary>
        <span>
          <BookOpen size={16} />
          {ids.length === 1 ? '制度の要点と根拠' : 'テーマごとの要点と根拠'}
        </span>
        <ChevronDown size={16} />
      </summary>
      <div className="topic-notes">
        {ids.map((id) => {
          const info = overview(id)
          return (
            <div key={id} data-overview={id} className="topic-note">
              <h3>{info.name}</h3>
              <p>{info.summary}</p>
              <details className="note-sources">
                <summary aria-label={info.name + 'の根拠'}>
                  根拠
                  <ChevronDown size={13} />
                </summary>
                <div className="topic-links">
                  {info.refs.map((c) => (
                    <button
                      className="plain"
                      type="button"
                      key={c.key}
                      onClick={(e) => {
                        e.currentTarget.focus({ preventScroll: true })
                        open(c.key)
                      }}
                    >
                      <Scale size={13} />
                      {c.label}
                    </button>
                  ))}
                  {id === 'salary' &&
                    [sources.pay, sources.local].map((s) => (
                      <External key={s.url} href={s.url}>
                        {s.title}
                      </External>
                    ))}
                </div>
              </details>
            </div>
          )
        })}
        <p className="topic-date">
          {asOf.replaceAll('-', '.')} 時点の原則です。個別の条件や例外は各テーマを開いて確認してください。
        </p>
      </div>
    </details>
  )
}
