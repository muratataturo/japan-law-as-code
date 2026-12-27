import { emergency } from '../../src/consult/immediate.ts'
import { missingDetails, needsPicture } from '../../src/consult/missing-details.ts'
import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowLeft, Check, Layers2, Pencil } from 'lucide-react'
import { clarify } from '../../src/consult/clarify.ts'
import { guidesFor } from '../../src/consult/guides.ts'
import { articleIntent } from '../../src/consult/articles.ts'
import { isComplete } from '../../src/consult/plan/index.ts'
import { trafficLookup } from '../../src/consult/traffic-lookup.ts'
import { readRequests } from '../../src/consult/plan/requests.ts'
import type { Conversation, Screen } from './index.tsx'
import './requests.css'

type Group = { kind: 'requests'; question: string; cases: Conversation[]; index: number }
export type { Group }
function title(s: Screen): [string, string] {
  if (s.kind === 'dialog') return [s.session.rule.name, s.shown ? '確認済み' : '条件を確認']
  if (s.kind === 'plan') {
    const topics = s.plan.items.map((x) => x.session.rule.name)
    return [topics.join('・'), s.plan.items.every(isComplete) ? '確認済み' : '条件を確認']
  }
  if (s.kind === 'choose') {
    const priority = emergency(s.question)
    if (priority === 'tail-danger') return ['あおり運転への対応', '先に確認']
    if (priority)
      return [priority.startsWith('fraud-') ? '送金や不審な連絡への対応' : '救護・緊急通報', '先に確認']
    if (articleIntent(s.question)?.lookup) return ['条文の確認', '条文を読む']
    const table = trafficLookup(s.question)
    if (table) return ['交通違反の原表', table.slots.length + '項目']
    const guides = guidesFor(s.question)
    const check = (!guides.length || guides.some((g) => g.id === 'shift-change')) && clarify(s.question)
    if (check) return ['前提を選ぶ', '選択待ち']
    if (guides.length && needsPicture(s.question)) return ['図についての案内', '補足待ち']
    if (guides.length) return ['制度と手続の案内', '案内' + guides.length + '件']
    const missing = !s.matches.length ? missingDetails(s.question) : undefined
    if (missing)
      return [
        missing.retain?.topic === 'workEnd'
          ? '出勤の指示'
          : missing.retain?.topic === 'people'
            ? '人間関係'
            : '質問の補足',
        '補足待ち',
      ]
    return [s.matches.length ? 'テーマの候補' : '範囲を確認', s.matches.length ? '選択待ち' : '未判定']
  }
  return s.kind === 'requests' ? [s.cases.length + '件の相談', '別件'] : ['質問の編集', '編集中']
}
function quote(s: Screen): string {
  if (s.kind === 'dialog') return s.session.question
  if (s.kind === 'plan') return s.plan.question
  if (s.kind === 'entry') return s.text
  return s.question
}
function firstPriority(cases: Conversation[]) {
  const urgent = cases.map(({ current }) =>
    current.kind === 'choose' ? emergency(current.question) : undefined,
  )
  const injury = urgent.findIndex((id) => id === 'road-accident' || id === 'emergency-119')
  return injury >= 0 ? injury : Math.max(0, urgent.findIndex(Boolean))
}

export function openQuestions(text: string): Screen {
  const cases = readRequests(text).map(({ initial }) => ({ current: initial, past: [] }))
  return cases.length === 1
    ? cases[0].current
    : { kind: 'requests', question: text, cases, index: firstPriority(cases) }
}
export function addIndependent(conversation: Conversation, text: string): Group {
  const { current } = conversation
  const cases: Conversation[] = readRequests(text).map(({ initial }) => ({ current: initial, past: [] }))
  return {
    kind: 'requests',
    question: quote(current) + '。別件で、' + text,
    cases: [conversation, ...cases],
    index: 1 + firstPriority(cases),
  }
}
export function GroupView({
  group,
  past,
  set,
  children,
}: {
  group: Group
  past: Screen[]
  set: (next: Conversation) => void
  children: (c: Conversation, set: (next: Conversation) => void) => ReactNode
}) {
  const { index, cases } = group
  const next = (group: Group) => set({ current: group, past })
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    panel.current
      ?.querySelector<HTMLButtonElement>('button[aria-pressed=true]')
      ?.scrollIntoView({ block: 'nearest' })
    panel.current
      ?.querySelector<HTMLButtonElement>('button[aria-pressed=true]')
      ?.focus({ preventScroll: true })
  }, [index])
  function change(c: Conversation) {
    if (c.current.kind === 'entry' && !c.current.text && !c.past.length) {
      set(c)
      return
    }
    const updated = cases.slice()
    if (c.current.kind === 'requests') {
      updated.splice(index, 1, ...c.current.cases)
      const question = updated.map((p) => quote(p.current)).join('。別件で、')
      next({ ...group, cases: updated, index: index + c.current.index, question })
      return
    }
    updated[index] = c
    next({ ...group, cases: updated })
  }
  const canRewrite = group.question.length <= 300
  return (
    <>
      <div className="ask-cases" ref={panel}>
        <div className="ask-cases-head">
          <strong>
            <Layers2 size={17} />
            {cases.length}件に分けて確認
          </strong>
          {canRewrite ? (
            <button
              className="text-link"
              onClick={() =>
                set({ current: { kind: 'entry', text: group.question }, past: [...past.slice(-23), group] })
              }
            >
              <Pencil size={14} />
              全体を書き直す
            </button>
          ) : (
            past.length > 0 && (
              <button
                className="text-link"
                onClick={() => set({ current: past.at(-1)!, past: past.slice(0, -1) })}
              >
                <ArrowLeft size={14} />
                元の相談に戻る
              </button>
            )
          )}
        </div>
        <p>送信した回答は件ごとに残ります。金額や年齢を別件に引き継ぎません。</p>
        <div role="group" aria-label="別件の切り替え">
          {cases.map(({ current }, i) => {
            const [label, state] = title(current)
            return (
              <button
                key={i}
                type="button"
                aria-pressed={index === i}
                onClick={() => next({ ...group, index: i })}
              >
                <span className="case-number">{i + 1}</span>
                <span className="case-label">
                  <b>{label}</b>
                  <span>
                    {current.kind === 'choose' && emergency(current.question)?.startsWith('fraud-')
                      ? '質問文は開いた後で確認できます'
                      : quote(current)}
                  </span>
                </span>
                <span className="case-state">
                  {state === '確認済み' && <Check size={13} />}
                  {state}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div key={index} className="case-current">
        {children(cases[index], change)}
      </div>
    </>
  )
}
