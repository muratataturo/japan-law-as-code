import { useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Download,
  FileText,
  MessageCircleQuestion,
  SquareArrowOutUpRight,
} from 'lucide-react'
import { formatValue } from '../../src/consult/options.ts'
import type { Comparison9, Grade9, Original9, Part9, Version9 } from '../../checks/external/ninth-grade.ts'
import { base, CopyButton, Dialog, External, downloadJson } from '../ui.tsx'
import {
  type Book9,
  type Study9,
  labels9,
  source9,
  gradingNote,
  tags9,
  outcome9,
  text9,
  topics9,
} from './ninth-data.ts'
import './ninth-record.css'

export function Status9({ grade }: { grade: Grade9 }) {
  const [tone, label] = outcome9(grade)
  return (
    <span className="n9-status" data-tone={tone}>
      {label}
    </span>
  )
}
const stages: Record<string, string> = { ready: '入力の確認', review: '個別確認が必要', paused: '入力を保留' }
const distinct = (a: string[]) => [...new Set(a)]
function Link9({ book, id }: { book: Book9; id: string }) {
  const link = book.laws[id]
  if (!link) return <span>{id}</span>
  const [, number, paragraph] = id.split('.')
  return (
    <a href={'#laws/text/' + link.volume + '/' + number + (paragraph ? '/' + paragraph : '')}>
      {link.title}
      <ArrowUpRight size={14} aria-hidden />
    </a>
  )
}
function Evidence({ actual, primary, t }: { actual: Part9[]; primary: Book9; t?: Original9 }) {
  const rules = distinct([...actual.flatMap((r) => r.rules), ...(t?.rules ?? [])])
  const guides = distinct([...actual.flatMap((r) => r.guides), ...(t?.guides ?? [])])
  if (!rules.length && !guides.length) return null
  return (
    <div className="n9-evidence">
      {rules.map((id) => {
        const rule = primary.rules[id]
        if (!rule) return null
        return (
          <details key={id}>
            <summary>
              <BookOpen size={16} aria-hidden />
              <span>判定の根拠　{rule.name}</span>
              <ChevronDown size={17} aria-hidden />
            </summary>
            <div>
              <p>{rule.scope}</p>
              <div className="n9-law">
                <Link9 book={primary} id={rule.primary} />
              </div>
              <External href={rule.source.url}>e-Govで確認する</External>
              <code>{rule.source.revision}</code>
            </div>
          </details>
        )
      })}
      {guides.map((id) => {
        const guide = primary.guides[id]
        if (!guide) return null
        return (
          <details key={id}>
            <summary>
              <FileText size={16} aria-hidden />
              <span>
                {actual.some((p) => p.guides.includes(id)) ? '表示した案内' : '期待した案内'}　{guide.title}
              </span>
              <ChevronDown size={17} aria-hidden />
            </summary>
            <div>
              <p className="n9-copy">{guide.answer}</p>
              {guide.limit && <p className="n9-note">{guide.limit}</p>}
              <div className="n9-law">
                {guide.refs.map((ref) => (
                  <Link9 key={ref} book={primary} id={ref} />
                ))}
              </div>
              {guide.sources.map((s, i) => (
                <External key={i} href={s.url}>
                  {s.title}
                  {s.locator ? '　' + s.locator : ''}
                </External>
              ))}
            </div>
          </details>
        )
      })}
    </div>
  )
}
function fields(book: Book9, k: string) {
  const rule = book.rules[k]
  return rule?.fields ?? {}
}
function actualText(part: Part9, book: Book9) {
  const names = labels9(book, part)
  if (part.article) names.push('条文を直接表示')
  if (part.prompt) names.push(part.prompt.title)
  return names.length ? names.join(' ／ ') : part.suggestions.length ? '候補のみ' : '判定・案内を表示せず'
}
function targetText(t: Original9, book: Book9) {
  if (t.status === 'outside') return '収録範囲外として保留'
  if (t.status === 'clarify') return '先に確認　' + t.ask!.join('・')
  return labels9(book, t).join(' ／ ')
}
function Response({ p, book }: { p: Part9; book: Book9 }) {
  return (
    <div className="n9-response">
      <b>{actualText(p, book)}</b>
      {p.prompt && p.prompt.options.length > 0 && <p>選択肢　{p.prompt.options.join(' ／ ')}</p>}
      {Object.entries(p.next).map(([r, k]) => (
        <p key={r}>
          <MessageCircleQuestion size={15} aria-hidden />
          次の確認　{fields(book, r)[k]?.label ?? stages[k] ?? k}
        </p>
      ))}
      {p.suggestions.length > 0 && (
        <p>候補　{p.suggestions.map((s) => book.rules[s]?.name ?? s).join(' ／ ')}</p>
      )}
    </div>
  )
}
function RecordPart({
  target: t,
  index,
  data,
  row,
  side,
}: {
  target: Original9
  index: number
  data: Study9
  row: Comparison9
  side: Version9
}) {
  const grade = row.grades[side],
    check = grade.check[index]
  const shown = row[side].filter((p) => p.origin === t.id)
  const source = source9(t)
  const fixed = data.books.candidate,
    book = data.books[side]
  const mismatch = check.fields.filter((v) => v.state !== 'ok')
  const showFields = (list: typeof check.fields) => (
    <div className="n9-fields">
      {list.map((f) => {
        const field = fields(fixed, f.rule)[f.key]
        const format = (v: typeof f.seen) => (v === null ? '空欄' : field ? formatValue(field, v) : String(v))
        return (
          <div key={f.rule + '.' + f.key} data-wrong={f.state !== 'ok'}>
            <span>{field?.label ?? f.key}</span>
            <span>期待　{format(f.expected)}</span>
            <span>実際　{f.state === 'unavailable' ? '未観測' : format(f.seen)}</span>
          </div>
        )
      })}
    </div>
  )
  return (
    <section className="n9-entry">
      <div className="n9-source">
        <b>
          {row.targets.length === 2 ? index + 1 + '件目　' : ''}
          {topics9[t.group]}　{tags9[t.status]}
        </b>
        <External href={source.url}>
          {source.owner}・{source.topic}　{t.position}番目
        </External>
      </div>
      {row.targets.length > 1 && <h3>{t.title}</h3>}
      <div className="n9-duo">
        <div>
          <small>期待した応答</small>
          <b>{targetText(t, fixed)}</b>
          <p>{t.reason}</p>
        </div>
        <div
          data-tone={check.hit || check.clarified || (t.status === 'outside' && grade.clean) ? 'ok' : 'warn'}
        >
          <small>実際の応答</small>
          {shown.length ? (
            shown.map((p, i) => <Response key={i} p={p} book={book} />)
          ) : (
            <b>元の相談に対応付けられませんでした</b>
          )}
        </div>
      </div>
      {t.gap && (
        <p className="n9-gap">
          <strong>残る論点</strong>
          {t.gap}
        </p>
      )}
      {gradingNote(t) && (
        <p className="n9-gap n9-postnote">
          <strong>採点後の注記</strong>
          {gradingNote(t)} 事前の期待値と点数は変更していません。
        </p>
      )}
      {mismatch.length > 0 && showFields(mismatch)}
      {check.fields.length > mismatch.length && (
        <details className="n9-more-fields">
          <summary>
            一致した入力　{check.fields.length - mismatch.length}項目
            <ChevronDown size={16} aria-hidden />
          </summary>
          {showFields(check.fields.filter((x) => x.state === 'ok'))}
        </details>
      )}
      <Evidence actual={shown} primary={book} t={side === 'candidate' ? t : undefined} />
      <details className="n9-hash">
        <summary>
          出典と質問の指紋
          <ChevronDown size={15} aria-hidden />
        </summary>
        <p>質問の位置は抽出順です。ページの見出し番号と異なることがあります。</p>
        <code>
          {t.id}　SHA-256　{t.sha256}
        </code>
        <External
          href={
            base +
            '/blob/' +
            data.report.labels +
            '/checks/external/ninth-' +
            data.side +
            '-labels.jsonl#L' +
            (data.people.findIndex((y) => y.id === t.id) + 1)
          }
        >
          採点前に固定した期待値
        </External>
      </details>
    </section>
  )
}
export default function NinthRecord({
  data,
  row,
  close,
}: {
  data: Study9
  row: Comparison9
  close: () => void
}) {
  const [side, set] = useState<Version9>('candidate')
  const grade = row.grades[side],
    book = data.books[side]
  const unmatched = row[side].filter((p) => !p.origin)
  return (
    <Dialog title={text9(row)} eyebrow={'第9回　質問の要旨　/　' + row.id} close={close} wide>
      <div className="n9-dialog">
        <div className="n9-switch" role="group" aria-label="応答した版">
          {(['candidate', 'reference'] as const).map((v) => (
            <button type="button" key={v} aria-pressed={side === v} onClick={() => set(v)}>
              {v === 'candidate' ? '対象版' : '比較版'} <span>{data.books[v].version.slice(0, 7)}</span>
            </button>
          ))}
          <Status9 grade={grade} />
        </div>
        <div className="n9-rule-label" aria-live="polite">
          <External href={base + '/tree/' + book.version}>
            {side === 'candidate' ? '対象版のコード' : '比較版のコード'}
          </External>
          {grade.direct && !grade.withInputs ? (
            <span>判定・案内は一致しました。入力に差があります。</span>
          ) : (
            grade.status === 'pair' && (
              <span>
                {!grade.available
                  ? '分割できず入力は比較対象外'
                  : grade.changes.length
                    ? '単独時と入力に差があります'
                    : '単独時からの入力変更なし'}
              </span>
            )
          )}
        </div>
        <div key={side}>
          {row.targets.map((t, i) => (
            <RecordPart key={t.id} data={data} target={t} index={i} row={row} side={side} />
          ))}
          {!!unmatched.length && (
            <section className="n9-entry">
              <h3>分割・対応付けに失敗した応答</h3>
              {unmatched.map((p, i) => (
                <Response key={i} p={p} book={book} />
              ))}
              <Evidence actual={unmatched} primary={book} />
            </section>
          )}
        </div>
        <div className="n9-end">
          <a
            href={
              base +
              '/blob/' +
              data.rev +
              '/checks/external/ninth-' +
              data.side +
              '-observed.jsonl#L' +
              (data.items.indexOf(row) + 1)
            }
            target="_blank"
            rel="noreferrer"
          >
            実行ログ
            <SquareArrowOutUpRight size={14} aria-hidden />
          </a>
          <CopyButton value={window.location.href} label="リンクをコピー" />
          <button
            className="button outline"
            type="button"
            onClick={() => downloadJson(data.bundle([row]), 'ask-' + row.id)}
          >
            <Download size={16} aria-hidden />
            この記録を保存
          </button>
        </div>
        <p className="n9-note">
          公的FAQの要旨を表示しています。保存ファイルには、照合に使った判定・案内の情報と両版の応答を含めています。
        </p>
      </div>
    </Dialog>
  )
}
