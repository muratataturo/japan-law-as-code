import { ChevronRight } from 'lucide-react'
import type { Plan } from '../../src/consult/plan/index.ts'

// These are orientation links before any facts are confirmed. Calculated dates
// and the legal basis always come from a separate, auditable rule evaluation.
type Deadline = { term: string; title: string; start: string }
const periods: Record<string, Deadline> = {
  death: { term: '7日', title: '死亡届（国内）', start: '死亡を知った日を含めて' },
  renounce: { term: '3か月', title: '相続放棄', start: '自分の相続開始を知った時から' },
  lastreturn: { term: '4か月', title: '故人の準確定申告', start: '相続開始を知った日の翌日から' },
  estatefile: { term: '10か月', title: '相続税の申告・納付', start: '自分の相続開始を知った日の翌日から' },
  landheir: { term: '3年', title: '不動産の相続登記', start: '相続開始と所有権取得を知った日から' },
  landdivide: { term: '3年', title: '分割後の追加登記', start: '遺産分割が成立した日から' },
  moveout: { term: '事前', title: '転出届', start: '元の自治体へ、転出前に' },
  movein: { term: '14日', title: '転入届', start: '転入した日の翌日から' },
  movewithin: { term: '14日', title: '転居届', start: '同じ自治体で転居した翌日から' },
  household: { term: '14日', title: '世帯変更届', start: '世帯や世帯主が変わった翌日から' },
  landname: { term: '2年', title: '住所・氏名の変更登記', start: '登記名義人の住所等の変更日から' },
}
export function deadlineIndex(plan: Plan) {
  if (plan.items.length < 3) return
  const rows = plan.items.flatMap(({ session }) => {
    const id = session.rule.id
    const key = id === 'registry' && session.facts.event === 'death' ? 'death' : id
    return Object.hasOwn(periods, key) ? [{ id, ...periods[key] }] : []
  })
  if (rows.length === plan.items.length) return rows
}
export function Deadlines({
  rows,
  choose,
}: {
  rows: (Deadline & { id: string })[]
  choose: (id: string) => void
}) {
  return (
    <nav className="deadline-index" aria-label="手続きごとの原則の期間">
      <div className="deadline-head">
        <b>原則の期間</b>
        <span>選んで日付を確認</span>
      </div>
      <ul>
        {rows.map(({ id, term, title, start }) => (
          <li key={id}>
            <button type="button" data-deadline={id} onClick={() => choose(id)}>
              <strong>{term}</strong>
              <span>
                <b>{title}</b>
                <small>{start}</small>
              </span>
              <ChevronRight size={17} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {rows.some(({ id }) => ['landname', 'landheir', 'landdivide'].includes(id)) && (
        <p>登記の義務化前の相続・変更には経過措置があります。</p>
      )}
    </nav>
  )
}
