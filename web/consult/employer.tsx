import { CalendarDays, FileCheck2, Info } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { employerIds } from '../../src/router/employer.ts'
import { dayAfter, weekday } from '../../src/rules/dates.ts'
import { holidayOn } from '../../src/rules/holidays.ts'
import './employer.css'

function DateLabel({ day }: { day: string }) {
  const [year, month, date] = day.split('-')
  return (
    <time dateTime={day}>
      <small>{year}年</small>
      {Number(month)}月{Number(date)}日<span>（{'日月火水木金土'[weekday(day)]}）</span>
    </time>
  )
}
function CountDays({ first }: { first: string }) {
  return (
    <details className="filing-count">
      <summary>10日間をカレンダーで確認</summary>
      <ol>
        {Array.from({ length: 10 }, (_, i) => {
          const day = dayAfter(first, i)
          const wk = weekday(day),
            md = day.slice(-5)
          const off =
            holidayOn(day)?.name || (md < '01-04' || md > '12-28' ? '年末年始' : wk % 6 === 0 ? '土日' : '')
          return (
            <li data-off={off ? 'yes' : undefined} key={day}>
              <span>{i + 1}日目</span>
              <time dateTime={day}>
                {Number(day.slice(5, 7))}/{Number(day.slice(-2))}
              </time>
              <span>
                {'日月火水木金土'[wk]}
                {off ? '・休' : ''}
              </span>
            </li>
          )
        })}
      </ol>
      <p>
        途中の休日も数えます。「休」は行政機関の休日です。10日目が休日のときだけ、次の開庁日へ繰り越します。
      </p>
    </details>
  )
}
export function EmployerResult({ d, f }: { d: Decision; f: Facts }) {
  if (!employerIds.has(d.rule) || d.status !== 'calculated') return null
  const v = d.values,
    id = d.rule
  if (id === 'jobletter') {
    const initial = v.attach !== undefined
    return (
      <section className="filing-panel document-flow" aria-label="離職に関する書類">
        <h3>
          <FileCheck2 size={19} aria-hidden />
          どこで、何を用意するか
        </h3>
        <ol>
          <li>
            <span>事業主</span>
            <strong>離職証明書</strong>
            <p>
              {initial
                ? v.attach
                  ? '資格喪失届に添付します。'
                  : '証明書の添付は省略できます。資格喪失届は提出します。'
                : v.provide
                  ? '本人からの請求に応じて交付します。'
                  : '提出済みのため、ここでの交付義務はありません。'}
            </p>
          </li>
          <li>
            <span>ハローワーク</span>
            <strong>離職票</strong>
            <p>
              {initial && v.attach === 0
                ? '後から必要になったら、元の事業主に離職証明書を求めます。'
                : '資格喪失の確認を経て本人に交付します。'}
            </p>
          </li>
        </ol>
      </section>
    )
  }
  const social = id === 'hirein' || id === 'hireout',
    leaving = f.basis === 'leaving'
  const rows: [string, string][] = []
  if (leaving) rows.push(['退職日', String(f.eventDay)])
  if (social) {
    rows.push([id === 'hirein' ? '資格取得日' : '資格喪失日', String(v.event)])
  } else if (v.acquired) rows.push(['資格取得日', String(v.acquired)])
  else {
    rows.push([id === 'jobshift' ? '転勤日' : '資格喪失日', String(v.lost ?? f.eventDay)])
    rows.push(['1日目', String(v.firstDay)])
  }
  if (!social && v.nominal !== v.deadline) rows.push([v.acquired ? '翌月10日' : '10日目', String(v.nominal)])
  if (!social) rows.push([v.nominal === v.deadline ? '提出期限' : '休日明けの期限', String(v.deadline)])
  return (
    <section className="filing-panel" aria-label={social ? '暦日上の5日目の比較' : '届出期限の数え方'}>
      <h3>
        <CalendarDays size={19} aria-hidden />
        {social
          ? '5日目はどちらになる？'
          : id === 'jobenter'
            ? '資格取得の翌月10日が原則'
            : id === 'jobshift'
              ? '転勤日の翌日から10日'
              : '資格喪失日の翌日から10日'}
      </h3>
      <ol className="filing-line">
        {rows.map(([label, day]) => (
          <li key={label}>
            <span>{label}</span>
            <DateLabel day={day} />
          </li>
        ))}
      </ol>
      {social ? (
        <>
          <div className="filing-options">
            <div>
              <strong>初日を含める</strong>
              <span>期間が午前0時から始まる場合</span>
              <DateLabel day={String(v.included)} />
            </div>
            <div>
              <strong>初日を含めない</strong>
              <span>翌日を1日目とする場合</span>
              <DateLabel day={String(v.excluded)} />
            </div>
          </div>
          <p className="filing-note">
            <Info size={16} aria-hidden />
            いずれも休日の調整前です。提出先への確認が必要です。
          </p>
        </>
      ) : (
        <>
          {typeof v.firstDay === 'string' && <CountDays first={v.firstDay} />}
          <p className="filing-note">
            <Info size={16} aria-hidden />
            {id === 'jobshift'
              ? '転勤後の事業所を管轄するハローワークに提出します。'
              : id === 'jobexit'
                ? '会社の届出期限です。本人に離職票が届く日は別です。'
                : '月の途中で取得した場合も翌月10日が基準です。'}
          </p>
        </>
      )}
    </section>
  )
}
