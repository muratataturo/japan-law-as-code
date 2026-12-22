import { TaxSumView } from './tax-sum.tsx'
import { automaticChoice } from '../../src/consult/plan/tax-sum.ts'
import { NoticeSource } from './notice-source.tsx'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronRight, MessageCirclePlus, Pencil } from 'lucide-react'
import { Dialog } from '../ui.tsx'
import { focusTopic, type Plan, type Part } from '../../src/consult/plan/index.ts'
import { separateFollowUp } from '../../src/consult/plan/requests.ts'
import { extendConsult, proposeFollowUp, type Suggestion } from '../../src/consult/plan/followup.ts'
import { topicRule } from '../../src/consult/plan/topics.ts'
import { yen } from '../../src/rules/tax.ts'
import type { Revision } from '../../src/consult/plan/insurance-change.ts'
import { salary } from '../../src/consult/salary/model.ts'
import { suggestedGift } from '../../src/consult/plan/gift.ts'
import { formatValue } from '../../src/consult/options.ts'
import { entryField } from '../../src/consult/fields.ts'
import './followup.css'

const money = (n: number) => formatValue(salary.fields.gross, n)
const name = (id: string) => topicRule(id)!.name

function samples(plan: Plan) {
  const known = new Set(plan.items.map((p) => p.session.rule.id))
  const pay = plan.items.find((p) => p.session.rule.id === 'salary')
  const options: string[] = []
  if (pay?.confirmed && pay.session.facts.profile !== 'review') {
    const n = Number(pay.session.facts.gross)
    const delta = n >= 10000000 ? 10000000 : 1000000
    if (n + delta <= 330000000) options.push('年収' + money(n + delta) + 'なら？')
  }
  const alternatives: [target: string, question: string, context?: string[]][] = [
    ['svcqual', '特定継続的役務の期間と金額の条件は？', ['svcquit', 'svcfee', 'svcgoods']],
    ['svcquit', '特定継続的役務を中途解約できる？', ['svcfee', 'svcqual', 'svcgoods']],
    ['svcfee', '特定継続的役務の中途解約料の上限は？', ['svcquit', 'svcqual']],
    ['coolnotice', 'クーリングオフの通知方法は？', ['coolcost', 'visitkind', 'cashsale']],
    ['coolcost', 'クーリングオフの返送料は誰が負担する？', ['coolnotice', 'visitkind', 'cashsale']],
    ['gift', '親から500万円もらった分は？', ['salary', 'income', 'estate', 'allowance']],
    ['designation', '有給を年5日取る必要もありますか？', ['leave']],
    [
      'leave',
      '有給は何日もらえますか？',
      ['break', 'wage', 'designation', 'wage-commission', 'wage-conversion'],
    ],
    ['wage', '最低賃金も確認したい', ['break', 'leave']],
    ['damages', '返済が遅れたら遅延損害金はいくら？', ['interest']],
    ['interest', '借入の利息に上限はある？', ['damages']],
    ['suit', '取消訴訟の期限は？', ['appeal']],
    ['appeal', '審査請求はいつまで？', ['suit']],
    ['estate', '相続税の総額と基礎控除は？', ['inheritance', 'gift', 'allowance']],
    ['inheritance', '法定相続分はどうなる？', ['estate', 'gift', 'allowance']],
    ['mail-return', '通販での返品はできますか？', ['minor', 'cooling', 'cancellation']],
    ['election', '選挙権はいつから？', ['adult', 'marriage']],
    ['registry', '出生届はいつまで？', ['postpartum']],
    ['salary', '給与年収から税金と手取りを知りたい'],
    ['break', '休憩時間は足りていますか？'],
  ]
  for (const [target, q, context] of alternatives) {
    if (!known.has(target) && (!context || context.some((k) => known.has(k)))) options.push(q)
  }
  if (automaticChoice(plan, '合わせるといくら？')) options.unshift('合わせるといくら？')
  const examples = options.slice(0, 2)
  if (
    pay?.confirmed &&
    pay.session.facts.insurance === 0 &&
    Number(pay.session.facts.gross) >= 1_500_000 &&
    (plan.compareGross ?? Infinity) >= 1_500_000
  )
    examples.push('社会保険料控除が年150万円なら？')
  return examples
}

function preview({ session }: Part) {
  const { rule, facts, question } = session
  const fields = Object.keys(facts).map((key) => {
    const field = entryField(rule, key, facts)
    return field.label + ' ' + formatValue(field, facts[key])
  })
  if (rule.id === 'gift' && !fields.length) {
    const candidate = suggestedGift(question)
    if (candidate) return '贈与の候補 ' + money(candidate) + '・区分は未確認'
  }
  return fields.length ? '入力候補　' + fields.join('、') : '必要な条件を順に確認します'
}

function RevisionLine({ label, amount }: { label: string; amount: Revision['rows'][number]['tax'] }) {
  const { after, delta } = amount
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <strong>{yen(after)}</strong>
        <span>{delta === 0 ? '変化なし' : yen(Math.abs(delta)) + (delta > 0 ? '増' : '減')}</span>
      </dd>
    </div>
  )
}

function InsuranceChange({ proposal, submit }: { proposal: Revision; submit: () => void }) {
  return (
    <>
      <div className="follow-money">
        <span>{money(proposal.before)}</span>
        <ArrowRight aria-hidden size={18} />
        <b>{money(proposal.amount)}</b>
      </div>
      <p>
        2026年に本人が負担した年額として扱います。保険料そのものは計算しません。
        {proposal.rows.length === 2 ? '両方の年収に同じ控除額を使います。' : null}
      </p>
      {proposal.rows.map(({ gross, tax, balance }) => (
        <section className="follow-delta" key={gross} aria-label={'変更後の試算　年収' + money(gross)}>
          <h4>
            年収{money(gross)} <span>{balance ? '台東区の例' : '地域の税額は保留'}</span>
          </h4>
          <dl>
            <RevisionLine label={balance ? '4税の合計' : '所得税と復興特別所得税の小計'} amount={tax} />
            {balance && <RevisionLine label="年間差引額" amount={balance} />}
          </dl>
        </section>
      ))}
      <button type="button" className="button primary follow-action" onClick={submit}>
        この控除額で再計算する <ArrowRight size={16} />
      </button>
    </>
  )
}

function FollowUpDialog({
  plan,
  apply,
  close,
  independent,
}: {
  plan: Plan
  apply: (p: Plan) => void
  close: () => void
  independent: (text: string) => void
}) {
  const [text, edit] = useState('')
  const [proposal, show] = useState<Suggestion>()
  const [selected, select] = useState<string[]>([])
  const [error, report] = useState('')
  const input = useRef<HTMLTextAreaElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const present = plan.items.map((i) => i.session.rule.id)
  const quick = samples(plan)
  useEffect(() => {
    if (proposal) title.current?.focus()
    else input.current?.focus({ preventScroll: true })
  }, [proposal])
  function propose(value: string) {
    const p = proposeFollowUp(plan, value)
    report('')
    edit(value)
    select(p.kind === 'topics' ? p.added : [])
    show(p)
  }
  function submit(ids: string[]) {
    try {
      apply(extendConsult(plan, text, ids))
    } catch (e) {
      report(e instanceof Error ? e.message : '条件を確認してください。')
    }
  }
  const open = (id: string) => apply(focusTopic(plan, id))
  return (
    <Dialog title="続けて質問する" eyebrow="同じ相談に追加" close={close}>
      <div className="dialog-content follow">
        {!proposal ? (
          <>
            <p>
              {plan.items.some((p) => p.session.rule.id === 'salary' && p.confirmed)
                ? '年収の比較や控除額の変更、別のテーマの追加ができます。反映する前に内容を確認します。'
                : 'これまでの回答を残して、別のテーマを追加できます。追加する前に内容を確認します。'}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                propose(text)
              }}
            >
              <label htmlFor="follow-question">追加の質問</label>
              <textarea
                id="follow-question"
                ref={input}
                value={text}
                aria-describedby="follow-length"
                aria-invalid={text.length > 300}
                rows={3}
                placeholder={quick[0] ? '例　' + quick[0] : '続いて確認したいことを入力'}
                onChange={(e) => edit(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === 'Enter' &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing &&
                    e.nativeEvent.keyCode !== 229
                  ) {
                    e.preventDefault()
                    if (text.trim() && text.length <= 300) propose(text)
                  }
                }}
              />
              <div className="follow-submit">
                <span id="follow-length">
                  {text.length} / 300文字{text.length > 300 ? '・300文字以内にしてください' : ''}
                </span>
                <button type="submit" className="button primary" disabled={!text.trim() || text.length > 300}>
                  内容を確認 <ArrowRight size={16} />
                </button>
              </div>
            </form>
            {quick.length > 0 && (
              <section className="follow-examples" aria-label="追加の質問例">
                <h3>こんな聞き方もできます</h3>
                {quick.map((q) => (
                  <button type="button" key={q} onClick={() => propose(q)}>
                    <span>{q}</span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </section>
            )}
            <p className="follow-privacy">氏名や住所など、本人が特定できる情報は入力しないでください。</p>
          </>
        ) : (
          <>
            <div className="follow-quote">
              <p>{text}</p>
              <button
                type="button"
                className="plain"
                onClick={() => {
                  show(undefined)
                  report('')
                }}
              >
                <Pencil size={14} />
                書き直す
              </button>
            </div>
            <h3 tabIndex={-1} ref={title}>
              {proposal.kind === 'sum'
                ? 'この内訳をまとめに表示しますか？'
                : proposal.kind === 'insurance'
                  ? '年間の社会保険料控除を変更しますか？'
                  : proposal.kind === 'compare'
                    ? '年収だけを変えて比較しますか？'
                    : proposal.kind === 'topics'
                      ? proposal.added.length
                        ? '追加するテーマ'
                        : 'すでに相談にあるテーマ'
                      : '質問の内容を確認してください'}
            </h3>
            {proposal.kind === 'sum' ? (
              <>
                <TaxSumView sum={proposal.sum} />
                <button className="button primary follow-action" type="button" onClick={() => submit([])}>
                  この合計を表示する <ArrowRight size={16} />
                </button>
              </>
            ) : proposal.kind === 'compare' ? (
              <>
                <div className="follow-money">
                  <span>{money(proposal.before)}</span>
                  <ArrowRight size={18} />
                  <b>{money(proposal.gross)}</b>
                </div>
                <p>
                  2026年分の給与。社会保険料控除{money(proposal.insurance)}・
                  {proposal.locality ? '台東区の例' : '地域の税額は保留'}
                  。元の試算と同じ前提で年収だけを変えます。
                </p>
                {proposal.replaced !== undefined && (
                  <p>現在の比較先（{money(proposal.replaced)}）を入れ替えます。</p>
                )}
                <button type="button" className="button primary follow-action" onClick={() => submit([])}>
                  この条件で比較する <ArrowRight size={16} />
                </button>
              </>
            ) : proposal.kind === 'insurance' ? (
              <InsuranceChange proposal={proposal} submit={() => submit([])} />
            ) : proposal.kind === 'topics' ? (
              <>
                {proposal.next.notices.map((n, i) => (
                  <p className="follow-note" key={i}>
                    {n}
                    <NoticeSource text={n} />
                  </p>
                ))}
                {proposal.existing.length > 0 && (
                  <>
                    <p>
                      すでにあるテーマの入力は変わりません。条件を変えるときは該当するテーマを開いてください。
                    </p>
                    {proposal.existing.map((id) => (
                      <button className="follow-existing" type="button" key={id} onClick={() => open(id)}>
                        {name(id)}を開く
                        <ChevronRight size={16} />
                      </button>
                    ))}
                  </>
                )}
                {proposal.added.length > 0 && (
                  <>
                    {proposal.next.items
                      .filter((p) => proposal.added.includes(p.session.rule.id))
                      .map((part) => {
                        const id = part.session.rule.id
                        const checked = selected.includes(id)
                        return (
                          <label className="follow-field" key={id}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                select(checked ? selected.filter((k) => k !== id) : [...selected, id])
                              }
                            />
                            <span>
                              <strong>{name(id)}</strong>
                              <small>{preview(part)}</small>
                            </span>
                          </label>
                        )
                      })}
                    <button
                      className="button primary follow-action"
                      type="button"
                      disabled={!selected.length}
                      onClick={() => submit(selected)}
                    >
                      {selected.length}件を追加して続ける <ArrowRight size={16} />
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                <p>{proposal.reason}</p>
                {separateFollowUp(text) && (
                  <button
                    type="button"
                    className="button primary follow-action"
                    onClick={() => {
                      close()
                      independent(separateFollowUp(text)!)
                    }}
                  >
                    別件として開く <ArrowRight size={16} />
                  </button>
                )}
                {proposal.possible.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="follow-existing"
                    onClick={() => (present.includes(id) ? open(id) : submit([id]))}
                  >
                    {name(id)}を{present.includes(id) ? '開く' : '追加'}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="plain follow-cancel" type="button" onClick={close}>
              変更せずに戻る
            </button>
          </>
        )}
      </div>
    </Dialog>
  )
}

export function FollowUp({
  plan,
  update,
  independent,
}: {
  plan: Plan
  update: (p: Plan) => void
  independent: (text: string) => void
}) {
  const [open, toggle] = useState(false)
  return (
    <>
      <button className="follow-trigger" type="button" aria-haspopup="dialog" onClick={() => toggle(true)}>
        <MessageCirclePlus size={19} />
        続けて質問する
        <ChevronRight size={16} />
      </button>
      {open && (
        <FollowUpDialog
          independent={independent}
          plan={plan}
          close={() => toggle(false)}
          apply={(p) => {
            toggle(false)
            update(p)
          }}
        />
      )}
    </>
  )
}
