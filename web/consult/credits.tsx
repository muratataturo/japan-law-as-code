import { useState } from 'react'
import {
  CalendarDays,
  Check,
  ChevronDown,
  FileSearch,
  Info,
  Mail,
  Plus,
  Equal,
  RotateCcw,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { decide } from '../../src/registry.ts'
import { creditIds } from '../../src/router/credits.ts'
import { pointCertificates, pointReading } from '../../src/rules/credits.ts'
import { External } from '../ui.tsx'
import './credits.css'
export const showCredits = (d: Decision) =>
  creditIds.has(d.rule) && ['met', 'unmet', 'calculated'].includes(d.status)
export function CreditBadge({ d }: { d: Decision }) {
  const isDoc = d.rule === 'pointdoc',
    letter = d.rule === 'pointnotice'
  const Icon = isDoc ? FileSearch : letter ? Mail : CalendarDays
  return (
    <span className="badge blue">
      <Icon size={16} aria-hidden />
      {isDoc ? '記録の調べ方' : letter ? '点数の通知' : d.values.creditTotal ? '2件の試算' : '点数の累積'}
    </span>
  )
}
export function creditSummary(d: Decision) {
  if (d.rule === 'pointdoc')
    return '自動車安全運転センターに申請します。この画面では、本人の点数や記録は照会できません。'
  if (d.rule === 'pointnotice') {
    if (d.values.noticeBasis === 'letter')
      return '安全運転を促す「累積点数通知書」の場合です。出頭や納付、講習など別の書面があれば、その期限と連絡先を確認してください。'
    return 'ここでの前歴は行政処分の前歴です。違反の回数とは異なります。通知の到着や免停の有無は判定しません。'
  }
  return d.values.carryReason === 'conditions'
    ? '今回の点数に、原則として過去3年以内の点数を足します。持ち点から差し引く制度ではありません。'
    : d.values.creditTotal
      ? d.steps.at(-1)?.detail + ' 免停や処分は別の判断です。'
      : '入力した無事故・無違反の期間の直後に、次の違反があったと仮定しています。'
}

const afterNames = { early: '3か月未満', middle: '3か月以上、1年未満', year: '1年以上' } as const
function Window({ reason }: { reason: unknown }) {
  return (
    <div className="pc-windows" aria-label="前回分を加算しない2つの条件">
      <div data-on={reason === 'year'}>
        <div className="pc-interval">
          <span>前回の後</span>
          <b>
            1<small>年以上</small>
          </b>
        </div>
        <p>
          <strong>{reason === 'year' && <Check aria-hidden size={15} />}免許が有効な期間を確認</strong>
          前回の翌日から無事故・無違反・無処分で<span className="pc-unit">1年以上</span>
          。停止中や失効中は数えません。
        </p>
      </div>
      <div data-on={reason === 'quarter'}>
        <div className="pc-interval">
          <span>前回の後</span>
          <b>
            3<small>か月以上</small>
          </b>
        </div>
        <p>
          <strong>{reason === 'quarter' && <Check aria-hidden size={15} />}前回が1〜3点の場合</strong>
          前回の直前まで<span className="pc-unit">2年以上</span>、無事故・無違反・無処分で、前回の後も
          <span className="pc-unit">3か月以上</span>無事故・無違反。
        </p>
      </div>
    </div>
  )
}
const names = { year: '1年以上経過', quarter: '軽微な違反の条件を満たす', add: '前回の点数を加算' }
function Arithmetic({ d, f }: { d: Decision; f: Facts }) {
  const skips = d.values.creditedOld === 0
  return (
    <div className="pc-calc" role="group" aria-label="2件の内訳">
      <span>
        <small>前回分</small>
        <b>
          {skips && (
            <>
              <s>{f.creditOld}</s>
              <i aria-hidden className="pc-next">
                →
              </i>
            </>
          )}
          {d.values.creditedOld}
          <i>点</i>
        </b>
      </span>
      <Plus size={16} aria-hidden />
      <span>
        <small>今回分</small>
        <b>
          {f.creditNew}
          <i>点</i>
        </b>
      </span>
      <Equal size={16} aria-hidden />
      <span>
        <small>合計</small>
        <b>
          {d.values.creditTotal}
          <i>点</i>
        </b>
      </span>
    </div>
  )
}
function Pills({
  label,
  value,
  items,
  choose,
}: {
  label: string
  value: number
  items: string[]
  choose: (v: number) => void
}) {
  return (
    <div role="group" aria-label={label} className="pc-options">
      <span>{label}</span>
      <div>
        {items.map((item, i) => (
          <button key={item} type="button" aria-pressed={i === value} onClick={() => choose(i)}>
            {item}
          </button>
        ))}
      </div>
    </div>
  )
}
const pointLabels = ['1点', '2点', '3点', '4点', '5点']
function Trial() {
  const [prev, setPrev] = useState(1),
    [next, setNext] = useState(2),
    [post, setPost] = useState(1),
    [pre, setPre] = useState(1)
  const facts = {
    creditGoal: 'pair',
    creditScope: 'simple',
    creditOld: prev + 1,
    creditNew: next + 1,
    creditAfter: ['early', 'middle', 'year'][post],
    ...(post === 1 && prev <= 2 ? { creditBefore: pre ? 'clear' : 'short' } : {}),
  }
  const d = decide('pointcarry', facts)
  function reset() {
    setPrev(1)
    setNext(2)
    setPre(1)
    setPost(1)
  }
  return (
    <details className="pc-trial">
      <summary>
        <SlidersHorizontal size={17} aria-hidden />
        2件の例で試す
        <ChevronDown aria-hidden size={16} />
      </summary>
      <div>
        <p>
          有効な免許で別の日に1件ずつ。事故・処分歴・講習・ほかに加算される違反はない例です。ここでの変更は判定ログに残りません。
        </p>
        <Pills label="前回の点数" items={pointLabels} value={prev} choose={setPrev} />
        <Pills
          label="前回の後の無事故・無違反"
          items={['3か月未満', '3か月〜1年未満', '1年以上']}
          value={post}
          choose={setPost}
        />
        {facts.creditBefore && (
          <Pills
            label="前回までの無事故・無違反"
            items={['2年未満', '2年以上']}
            value={pre}
            choose={setPre}
          />
        )}
        <Pills label="今回の点数" items={pointLabels} value={next} choose={setNext} />
        <div className="pc-demo" aria-live="polite" aria-atomic="true">
          <Arithmetic d={d} f={facts} />
          <p>
            {names[d.values.carryReason as keyof typeof names]}。{d.steps.at(-1)?.detail}
          </p>
        </div>
        <button className="pc-reset" type="button" onClick={reset}>
          <RotateCcw size={14} aria-hidden />
          例の最初の条件に戻す
        </button>
      </div>
    </details>
  )
}
function Carry({ d, f, edit }: { d: Decision; f: Facts; edit?: (key: string) => void }) {
  const reason = d.values.carryReason
  const example = reason === 'conditions'
  return (
    <section className="pc-board" aria-label="加算を分ける条件">
      {d.values.creditTotal !== undefined && <Arithmetic d={d} f={f} />}
      {!example && (
        <div className="pc-reason">
          <span>前回の後　{afterNames[f.creditAfter as keyof typeof afterNames]}</span>
          <strong>{names[reason as keyof typeof names]}</strong>
          {reason === 'add' && (
            <p>
              {f.creditAfter === 'early'
                ? 'まだ3か月に届きません。'
                : Number(f.creditOld) > 3
                  ? '前回が3点を超えるため、3か月の扱いは使えません。'
                  : '前回より前の2年間の条件を満たしません。'}
            </p>
          )}
        </div>
      )}
      {example ? (
        <Window reason={reason} />
      ) : (
        <details className="pc-why">
          <summary>
            加算しない条件を見る
            <ChevronDown aria-hidden size={16} />
          </summary>
          <Window reason={reason} />
        </details>
      )}
      <div className="pc-info">
        <Info size={16} aria-hidden />
        <span>
          加算されなくても違反歴は残ります。免許が途中で切れた場合や処分・講習がある場合は個別に確認してください。
        </span>
      </div>
      {example && <Trial />}
      {example && edit && (
        <button type="button" className="pc-edit" onClick={() => edit('creditGoal')}>
          自分の条件で確認する
          <ArrowRight aria-hidden size={16} />
        </button>
      )}
      <External href={pointReading.exclude.url} className="pc-external">
        警視庁で条件を確認
      </External>
    </section>
  )
}
function Notice({ d, f }: { d: Decision; f: Facts }) {
  const key = d.values.noticeBasis
  const rows = [
    ['none', '前歴なし', [4, 5]],
    ['once', '前歴1回', [2, 3]],
  ] as const
  return (
    <section className="pc-board" aria-label="累積点数通知書の対象">
      <div className="pc-letters">
        <div>
          <strong>行政処分</strong>
          <strong>通知される累積点数</strong>
        </div>
        {rows.map(([k, label, amounts]) => (
          <div key={k} data-on={key === k}>
            <b>{label}</b>
            <div>
              {amounts.map((a) => (
                <span key={a} data-on={key === k && f.noticeTotal === a}>
                  {key === k && f.noticeTotal === a && <Check aria-hidden size={13} />}
                  {a}点
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="pc-info">
        <Info size={16} aria-hidden />
        <span>
          {key === 'none' || key === 'once' ? `確認した累積は${f.noticeTotal}点です。` : ''}
          前歴2回以上はこの表にありません。点数の通知だけで処分は確定しません。
        </span>
      </div>
      <External href={pointReading.faq.url} className="pc-external">
        センターの「累積点数通知書」へ
      </External>
    </section>
  )
}
function Documents({ d }: { d: Decision }) {
  const key = d.values.pointCertificate
  const docs = Object.entries(pointCertificates).filter(
    ([k]) => k === key || (key === 'both' && k !== 'clear'),
  )
  return (
    <section className="pc-board" aria-label="確認する記録と申請先">
      <div className="pc-certs">
        {docs.map(([k, item]) => (
          <div key={k}>
            <FileSearch aria-hidden size={22} />
            <div>
              <span>
                {k === 'current' ? '現在の点数' : k === 'history' ? '過去の記録' : '無事故・無違反の期間'}
              </span>
              <strong>{item.name}</strong>
              <p>{item.purpose}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="pc-info">
        <Info size={16} aria-hidden />
        <span>
          自主返納で免許を取り消した後は、これらの証明書を発行できません。氏名や免許証番号はここに入力しないでください。
        </span>
      </div>
      <External href={pointReading.documents.url} className="pc-external">
        申請先と証明書の見本を見る
      </External>
    </section>
  )
}
export function CreditsResult({
  decision: d,
  facts,
  edit,
}: {
  decision: Decision
  facts: Facts
  edit?: (key: string) => void
}) {
  if (!showCredits(d)) return null
  if (d.rule === 'pointcarry') return <Carry d={d} f={facts} edit={edit} />
  if (d.rule === 'pointnotice') return <Notice d={d} f={facts} />
  return <Documents d={d} />
}
