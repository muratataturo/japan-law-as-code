import { useId, useLayoutEffect, useState } from 'react'
import { ArrowDownRight, ArrowUpLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Plan } from '../../src/consult/plan/index.ts'
import './topic-navigation.css'

const areas: Record<string, string> = { 道路交通: '交通', 所得税: '税金', 労働: '仕事' }
function fields(plan: Plan, table = false) {
  const list = plan.items.map(
    ({
      session: {
        rule: { area },
      },
    }) => areas[area] ?? area,
  )
  if (table) list.push('交通')
  return [...new Set(list)]
}
export function planHeading(plan: Plan, table = false) {
  const sections = fields(plan, table)
  if (sections.length < 2) {
    if (sections[0] === '交通') return '道路・交通の相談'
    if (sections[0] === '仕事') return '仕事の相談'
    return sections[0] ? sections[0] + 'の相談' : undefined
  }
  const title = sections.join(sections.length === 2 ? 'と' : '・')
  return (title.length > 11 || sections.length > 3 ? sections.length + '分野' : title) + 'の相談'
}
// Short labels are for navigation only. The full, reviewed title remains on
// the destination, and for any topic without a distinct short form.
const compact: Record<string, string> = {
  salary: '年収と税額',
  payfile: '給与の確定申告',
  yearadjust: '年末調整',
  townfile: '住民税の申告',
  sideprofit: '副業の所得',
  onestop: 'ワンストップ',
  fileday: '申告期限',
  respay: '給与天引き',
  resbill: '普通徴収',
  respension: '年金天引き',
  resexit: '退職後の納付',
  resplace: '転居と課税先',
  termnotice: '雇止めの予告',
  termletter: '雇止めの理由証明',
  termcap: '更新上限の説明',
  termrenew: '更新の申込み',
  conversion: '無期転換',
  notice: '解雇予告手当',
  dismissproof: '解雇の理由証明',
  fireamount: '予告手当の金額',
  weekextra: '週の時間外労働',
  hirein: '資格取得の届出',
  hireout: '資格喪失と届出',
  jobqual: '受給資格期間',
  voluntary: '健保の任意継続',
  carlamp: '走行時の点灯',
  parklamp: '駐停車時の灯火',
  lowbeam: '減光と切替え',
  mudsplash: '泥はね防止',
  buslane: 'バスの通行帯',
  arrowlane: '進行方向の指定',
  towlane: 'けん引時の通行帯',
  horn: '警音器の使い方',
  seatbelt: 'シートベルト',
  cyclelamp: '自転車の灯火',
  crossyield: '横断歩道の優先',
}
const palette = ['jade', 'blue', 'amber', 'wine'] as const
const preferred: Record<string, Tone> = { 税金: 'jade', 交通: 'blue', 仕事: 'amber' }
function tones(names: string[]) {
  const used = names.map((name) => preferred[name]).filter(Boolean)
  const available = palette.filter((tone) => !used.includes(tone))
  return new Map(
    names.map((name, i) => [name, preferred[name] ?? available.shift() ?? palette[i % palette.length]]),
  )
}
type Tone = (typeof palette)[number]
export type TopicTarget = { id: string; tone: Tone; selected: boolean }
export function useTopicIndex(plan: Plan, enabled: boolean) {
  const prefix = useId()
  const [location, setLocation] = useState<{ id: string; question: string }>()
  const names = fields(plan)
  const colors = tones(names)
  const show = enabled && (plan.items.length >= 3 || names.length > 1)
  const list = plan.items.map(({ session: { rule } }) => {
    const key = rule.id
    const area = areas[rule.area] ?? rule.area
    const tone = colors.get(area)!
    return {
      key,
      area,
      tone,
      full: rule.name,
      label: compact[key] ?? rule.name,
      id: prefix + '-note-' + key,
      menu: prefix + '-item-' + key,
    }
  })
  const current = location?.question === plan.question ? location.id : undefined
  const selected = list.findIndex((row) => row.key === current)
  function focusNote(id: string) {
    const target = document.getElementById(id)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
  const destination = show && selected >= 0 ? list[selected].id : undefined
  useLayoutEffect(() => {
    if (!destination) return
    focusNote(destination)
  }, [destination])
  function move(n: number, back = false) {
    const row = list[n]
    if (!row) return
    if (back) {
      setLocation(undefined)
      document.getElementById(row.menu)?.focus({ preventScroll: true })
      document.getElementById(prefix + '-index')?.scrollIntoView({ block: 'start', behavior: 'instant' })
    } else if (row.id === destination) {
      focusNote(destination)
    } else setLocation({ id: row.key, question: plan.question })
  }
  const controls = (i: number) =>
    !show || i !== selected ? null : (
      <div className="ask-way-back" role="group" aria-label="ほかの要点へ">
        <button type="button" onClick={() => move(i, true)}>
          <ArrowUpLeft size={16} aria-hidden />
          目次に戻る
        </button>
        <span>
          {i + 1} / {list.length}
        </span>
        <button type="button" aria-label="前の要点" onClick={() => move(i - 1)} disabled={i === 0}>
          <ChevronLeft size={18} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="次の要点"
          onClick={() => move(i + 1)}
          disabled={i + 1 === list.length}
        >
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>
    )
  const index = show && (
    <div className="ask-way" role="group" aria-label="要点の目次" id={prefix + '-index'}>
      <ol>
        {list.map(({ key, id, menu, label, tone, area, full }, i) => (
          <li key={key} data-tone={tone}>
            <button
              type="button"
              id={menu}
              aria-controls={id}
              aria-current={selected === i ? 'location' : undefined}
              onClick={() => move(i)}
              title={full}
            >
              <span className="way-no" aria-hidden>
                {i + 1}
              </span>
              <span className="way-name">
                {names.length > 1 && <span>{area}</span>}
                {list.some((r, k) => k !== i && r.label === label) ? full : label}
              </span>
              <ArrowDownRight size={15} aria-hidden />
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
  return {
    index,
    controls,
    reset: () => setLocation(undefined),
    target: (i: number): TopicTarget | undefined =>
      show ? { id: list[i].id, tone: list[i].tone, selected: i === selected } : undefined,
  }
}
