import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  MessageSquareText,
} from 'lucide-react'
import { capture, inspectJourney, type Reproduced, type Snapshot } from '../../checks/inspect-journey.ts'
import { journeyPath, menu, titles } from './journey-menu.tsx'
import { Article, External, RefLink, StatusBadge, base, github, downloadJson } from '../ui.tsx'
import { RecordView } from './record.tsx'

function Topic({
  item,
  i,
  open,
}: {
  item: Reproduced['segment'][number]
  i: number
  open: (id: string) => void
}) {
  const { name, steps, decision, questionCount } = item
  const value = (k: string) => steps.find((s) => s.key === k)?.value
  const condition =
    item.id === 'salary'
      ? '社会保険料控除' +
        value('insurance') +
        '・' +
        (value('locality')?.includes('台東') ? '台東区の例' : '地域保留')
      : item.id === 'gift'
        ? '一般贈与' + value('general') + '・特例贈与' + value('preferred')
        : item.id === 'designation'
          ? '付与' + value('grant') + '・取得済み' + value('credited')
          : item.id === 'estate'
            ? '課税遺産総額' + value('taxable')
            : item.id === 'income'
              ? '課税所得' + value('taxable')
              : undefined
  return (
    <details className="journey-topic" data-journey-topic={item.id}>
      <summary>
        <span className="journey-number">{i + 1}</span>
        <span className="journey-title">
          <strong>{name}</strong>
          <StatusBadge value={decision.status} />
        </span>
        <b>{decision.headline}</b>
        {condition && <small className="journey-conditions">{condition}</small>}
        <ChevronDown size={18} />
      </summary>
      <div className="journey-conversation">
        <p>{decision.detail}</p>
        <h3>聞き返し {questionCount}問と入力内容</h3>
        <dl>
          {steps.map((step) => (
            <div key={step.key}>
              <dt>
                {step.via && <small>{step.via}</small>}
                {step.label}
              </dt>
              <dd>{step.value}</dd>
            </div>
          ))}
        </dl>
        {decision.status === 'invalid' ? (
          <p className="tax-alert">
            矛盾があるため、このテーマは確定できません。上記の入力は検査用の例です。相談ログにこの回答は含まれません。
          </p>
        ) : (
          <div className="journey-refs">
            {decision.refs.map((id) => (
              <RefLink key={id} id={id} open={open} />
            ))}
          </div>
        )}
        {item.id === 'salary' ? (
          <External href={github('docs/salary.md')}>試算した給与の条件と計算順</External>
        ) : (
          <a className="text-link" href={'#case/' + item.example}>
            この事例の判定画面へ
            <ArrowRight size={14} />
          </a>
        )}
      </div>
    </details>
  )
}

function Walk({ row, ask }: { row: Snapshot; ask: (q: string) => void }) {
  const [result, ready] = useState<Reproduced>()
  const [issue, error] = useState('')
  const [article, open] = useState('')
  useEffect(() => {
    let active = true
    inspectJourney(row, __ENGINE__, __CONSULT__).then(
      (data) => {
        if (active) ready(data)
      },
      (e) => {
        if (active) error(e instanceof Error ? e.message : '照合できませんでした。')
      },
    )
    return () => {
      active = false
    }
  }, [row])
  if (issue)
    return (
      <p role="alert" className="tax-alert">
        {issue}この事例の検査結果は保留です。
      </p>
    )
  if (!result) return <p role="status">質問順と相談ログを照合しています…</p>
  const { record, segment, sample } = result
  return (
    <>
      <div className="journey-question">
        <div>
          <span>
            <MessageSquareText size={16} />
            検査用の質問
          </span>
          <p>{sample.question}</p>
        </div>
        <button type="button" className="button soft" onClick={() => ask(sample.question)}>
          この質問で相談する
          <ArrowRight size={15} />
        </button>
      </div>
      <section className="journey-topics" aria-labelledby="journey-titles">
        <div className="journey-status">
          <h2 id="journey-titles">回答と結果</h2>
          <span role="status">
            <CheckCircle2 size={16} />
            質問順・判定・根拠が一致
          </span>
        </div>
        <p>事例の条件を補った結果です。テーマを開くと、聞き返しと回答を順に読めます。</p>
        {segment.map((item, i) => (
          <Topic key={item.id} i={i} item={item} open={open} />
        ))}
      </section>
      <section className="journey-record" aria-label="再計算した相談ログ">
        <RecordView record={record} />
        <button
          className="button outline"
          type="button"
          onClick={() => downloadJson(record, 'consult-' + row.id)}
        >
          <Download size={16} />
          この相談のログを保存
        </button>
        <p>
          保存したJSONは
          <a className="text-link" href="#logs">
            履歴
          </a>
          から再計算できます。
        </p>
      </section>
      <footer>
        <p>
          {capture.base.startsWith('https://') ? '公開版' : '配信用ビルド'}をブラウザで操作した
          {capture.summary.questions}件、計{capture.summary.turns}
          問の記録から、選択した1件をこの端末で再現しました。質問と回答の表示文は現在のコードで組み立てています。
        </p>
        <div>
          <External href={base + '/tree/' + capture.commit}>検査した版 {capture.commit.slice(0, 7)}</External>
          <External href={github('docs/compound-replay.json')}>全件の検査記録</External>
        </div>
      </footer>
      {article && <Article id={article} close={() => open('')} />}
    </>
  )
}
export default function JourneyView({ id, ask }: { id: string; ask: (q: string) => void }) {
  const row = capture.rows.find((r) => r.id === id)
  const index = menu.indexOf(id)
  const move = (n: number) => journeyPath(menu[(index + n + menu.length) % menu.length])
  return (
    <div className="journey">
      <div className="reading-nav">
        <a className="text-link" href="#results/compound">
          <ArrowLeft size={16} />
          複合質問の検査
        </a>
        <External href={github('docs/compound.md')}>検査の方法</External>
      </div>
      <div className="journey-head">
        <h1>相談を再現する</h1>
        <span>{menu.length}件の検査例</span>
      </div>
      <div className="journey-picker">
        <a className="icon-button" href={move(-1)} aria-label="前の相談例">
          <ChevronLeft size={18} />
        </a>
        <select
          aria-label="再現する相談例"
          value={index < 0 ? '' : id}
          onChange={(e) => {
            location.hash = journeyPath(e.target.value)
          }}
        >
          {index < 0 && (
            <option value="" disabled>
              相談例を選択
            </option>
          )}
          {menu.map((k, i) => (
            <option key={k} value={k}>
              {String(i + 1).padStart(2, '0')}　{titles[k]}
            </option>
          ))}
        </select>
        <a className="icon-button" href={move(1)} aria-label="次の相談例">
          <ChevronRight size={18} />
        </a>
      </div>
      {row && index >= 0 ? (
        <Walk key={id} row={row} ask={ask} />
      ) : (
        <p className="tax-alert" role="alert">
          該当する相談例がありません。別の例を選べます。
        </p>
      )}
    </div>
  )
}
