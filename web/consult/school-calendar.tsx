import { useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, GraduationCap, HeartHandshake } from 'lucide-react'
import { schoolDraft, schoolConfirm, schoolResult } from '../../src/consult/plan/school.ts'
import type { Plan } from '../../src/consult/plan/index.ts'
import { displayDate } from '../../src/rules/dates.ts'
import './school-calendar.css'

export function SchoolCalendar({
  plan,
  update,
  open,
}: {
  plan: Plan
  update: (next: Plan) => void
  open: (key: string) => void
}) {
  const draft = schoolDraft(plan)
  const result = schoolResult(plan)
  const [born, setBorn] = useState(draft?.born ?? '')
  const [error, setError] = useState('')
  if (result) {
    const rows = [
      [result.elementary, '小学校の就学開始', 'school.17.1'],
      [result.cutoff, '看護等休暇の年齢上限', 'familycare.16_2.1'],
      [result.middle, '中学校の就学開始', 'school.17.2'],
      [result.end, '就学義務の終わり', 'school.17.2'],
    ]
    return (
      <section className="school-calendar" aria-label="就学と看護休暇の年表">
        <div className="school-cover">
          <GraduationCap size={22} />
          <strong>お子さんの節目</strong>
          <span>{displayDate(result.born)}生まれ</span>
        </div>
        <ol>
          {rows.map(([day, title, ref], i) => (
            <li key={title} className={i === 1 ? 'school-cutoff' : ''}>
              <button
                type="button"
                onClick={() => open(ref)}
                aria-label={displayDate(day) + ' ' + title + 'の条文を開く'}
              >
                <i aria-hidden="true">{i === 1 ? <HeartHandshake size={19} /> : <span />}</i>
                <span>
                  <time dateTime={day}>{displayDate(day)}</time>
                  <b>{title}</b>
                </span>
                <BookOpen size={16} />
              </button>
            </li>
          ))}
        </ol>
        <p>標準の学年で進む場合です。各行で根拠条文を開けます。看護等休暇は年齢条件だけを示しています。</p>
      </section>
    )
  }
  if (!draft) return null
  return (
    <form
      className="school-calendar school-start"
      onSubmit={(e) => {
        e.preventDefault()
        try {
          update(schoolConfirm(plan, born, true))
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : '生年月日を確認してください。')
        }
      }}
    >
      <div className="school-cover">
        <CalendarDays size={20} />
        <strong>就学と看護休暇を一緒に確認</strong>
      </div>
      <label>
        お子さんの生年月日
        <input
          type="date"
          required
          value={born}
          onChange={(e) => {
            setBorn(e.target.value)
            setError('')
          }}
        />
      </label>
      <p>小学校を6年で修了する場合です。別のお子さんについては下から個別に確認できます。</p>
      {error && <p role="alert">{error}</p>}
      <button className="school-submit" type="submit" disabled={!born}>
        同じ子の生年月日で確認する <ArrowRight size={16} />
      </button>
    </form>
  )
}
