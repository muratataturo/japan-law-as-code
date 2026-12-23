import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  MessageCircleQuestion,
} from 'lucide-react'
import type { Grade8 } from '../../checks/external/eighth-grade.ts'
import { formatValue } from '../../src/consult/options.ts'
import { Dialog, External, CopyButton, downloadJson } from '../ui.tsx'
import { useEighth, principal, targets, verdict, type Side } from './eighth-data.ts'

export function Status8({ grade }: { grade: Grade8[Side] }) {
  const k = verdict(grade)
  const incomplete = k === 'exact' && grade.fields.some((f) => f.state !== 'correct')
  return (
    <span className="e8-status" data-status={incomplete ? 'part' : k}>
      {incomplete ? '一致・入力に差' : principal[k]}
    </span>
  )
}
const stages: Record<string, string> = { review: '個別確認', paused: '保留', ready: '入力の確認' }
function Article({ code, side }: { code: string; side: Side }) {
  const { details } = useEighth()
  const law = details[side].laws[code]
  if (!law) return <span>{code}</span>
  const [, no, paragraph] = code.split('.')
  return (
    <a className="e8-law" href={'#laws/text/' + law.volume + '/' + no + (paragraph ? '/' + paragraph : '')}>
      {law.title}
      <ArrowUpRight size={14} aria-hidden />
    </a>
  )
}
function Basis({ item, side }: { item: Grade8; side: Side }) {
  const { details, advice } = useEighth()
  const g = item[side],
    r = item.row,
    active = side === 'candidate'
  const rules = [...new Set([...g.row.selected, ...(active ? r.expected : [])])]
  const guides = [...new Set([...g.guides.selected, ...(active ? r.guides : [])])]
  if (!rules.length && !guides.length) return null
  return (
    <section className="e8-basis">
      <h3>
        <BookOpen size={17} aria-hidden />
        判定と案内の根拠
      </h3>
      {rules.map((k) => {
        const rule = details[side].rules[k]
        return (
          <details key={k}>
            <summary>
              <span>
                <small>{g.row.selected.includes(k) ? '開始した判定' : '期待した判定'}</small>
                {rule.name}
              </span>
              <ChevronDown size={16} aria-hidden />
            </summary>
            <div>
              <p>{rule.scope}</p>
              <Article code={rule.primary} side={side} />
              <External href={rule.source.url}>e-Govで原文を読む</External>
              <p className="e8-hash">法令の版　{rule.source.revision}</p>
            </div>
          </details>
        )
      })}
      {guides.map((k) => {
        const guide = advice[side][k]
        return (
          <details key={k}>
            <summary>
              <span>
                <small>{g.guides.selected.includes(k) ? '表示した案内' : '期待した案内'}</small>
                {guide.title}
              </span>
              <ChevronDown size={16} aria-hidden />
            </summary>
            <div>
              <p>{guide.answer}</p>
              <p>{guide.limit}</p>
              {guide.refs.map((code) => (
                <Article key={code} code={code} side={side} />
              ))}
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
    </section>
  )
}

function Parts({ item, side }: { item: Grade8; side: Side }) {
  const { sources8, labelRule, labelGuide, details } = useEighth()
  const group = targets(item.row)
  const shown = item.row[side]
  const steps = shown.observed.parts ?? [shown.observed]
  const score = item[side]
  return (
    <>
      {group.map((t, i) => {
        const reading = shown.parts[i],
          part = steps[i],
          origin = sources8.get(t.id)!
        const belongs = reading?.origin === t.id
        const name = (k: string) => labelRule(k, side)
        const asked = Object.entries(reading?.next ?? {}).map(([id, key]) => [
          id,
          details[side].rules[id]?.fields[key]?.label ?? stages[key] ?? key,
        ])
        const fields = score.fields.filter((f) => f.origin === t.id)
        const other = score.uncovered.filter((f) => f.part === i)
        const official = side === 'candidate'
        return (
          <section className="e8-part" key={t.id}>
            {group.length > 1 && (
              <h3>
                {i + 1}件目　{t.title}
              </h3>
            )}
            {official && (
              <div className="e8-where">
                <span>{t.area}</span>
                <span>
                  {origin.owner}　掲載順 {origin.position}番
                </span>
              </div>
            )}
            <div className="e8-comp">
              <div>
                <b>期待した応答</b>
                {t.expected.map((k) => (
                  <p key={k}>{labelRule(k)}</p>
                ))}
                {t.guides.map((k) => (
                  <p key={k}>{labelGuide(k)}</p>
                ))}
                {!t.expected.length && !t.guides.length && <p>判定や案内を出さずに保留</p>}
              </div>
              <div
                data-warn={
                  !belongs ||
                  !!part?.selected.some((k) => !t.expected.includes(k)) ||
                  !!reading?.guides.some((k) => !t.guides.includes(k))
                }
              >
                <b>{official ? '実際の応答' : '比較版の応答'}</b>
                {!belongs && <p>元の質問への対応を特定できません</p>}
                {part?.selected.map((k) => (
                  <p key={k}>{name(k)}</p>
                ))}
                {reading?.guides.map((k) => (
                  <p key={k}>{labelGuide(k, side)}</p>
                ))}
                {reading?.article && <p>条文の参照</p>}
                {reading && !part?.selected.length && !reading.guides.length && !reading.article && (
                  <p>判定・案内なし</p>
                )}
                {!!part?.suggestions.length && <p>候補のみ　{part.suggestions.map(name).join('、')}</p>}
              </div>
            </div>
            {official && (
              <div className="e8-reason">
                <p>
                  <b>採点理由</b>
                  {t.note}
                </p>
                {t.gap && (
                  <p>
                    <b>未対応</b>
                    {t.gap}
                  </p>
                )}
              </div>
            )}
            <div className="e8-next">
              <MessageCircleQuestion size={17} aria-hidden />
              <div>
                <b>次の確認</b>
                {asked.map(([id, next]) => (
                  <p key={id}>
                    {asked.length > 1 && name(id) + '　'}
                    {next}
                  </p>
                ))}
                {reading?.ask && <p>{reading.ask}</p>}
                {!asked.length && !reading?.ask && <span>専用の聞き返しなし</span>}
              </div>
            </div>
            {!!fields.length && (
              <table className="e8-facts">
                <caption>入力欄の照合</caption>
                <thead>
                  <tr>
                    <th scope="col">確認した条件</th>
                    <th scope="col">期待値</th>
                    <th scope="col">実際の入力</th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((f) => {
                    const field = details.candidate.rules[f.topic].fields[f.key]
                    const str = (v: string | number | null) => (v === null ? '空欄' : formatValue(field, v))
                    return (
                      <tr key={f.topic + '.' + f.key} data-diff={f.state !== 'correct'}>
                        <th scope="row">
                          {field.label}
                          {t.expected.length > 1 && <small>{labelRule(f.topic)}</small>}
                        </th>
                        <td>{str(f.wanted)}</td>
                        <td>
                          {f.state === 'unavailable' ? '判定なし' : str(f.actual)}
                          {f.state === 'wrong' ? '（不一致）' : f.state === 'missing' ? '（未取得）' : ''}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
            {other.map(({ topic, key }) => {
              const field = details[side].rules[topic].fields[key]
              return (
                <p className="e8-other" key={topic + '.' + key}>
                  採点外の入力　{field.label}　{formatValue(field, reading.fields[topic][key])}
                </p>
              )
            })}
            {official && (
              <details className="e8-origin">
                <summary>
                  <span>
                    <FileText size={16} aria-hidden />
                    質問の掲載元と照合記録
                  </span>
                  <ChevronDown size={16} aria-hidden />
                </summary>
                <div>
                  <External href={origin.listing}>
                    {origin.owner}の掲載ページ　上から{origin.position}番目
                  </External>
                  {origin.url !== origin.listing && <External href={origin.url}>掲載元の個別資料</External>}
                  <p className="e8-hash">
                    質問ID　{t.id}
                    <br />
                    質問文のSHA-256　{origin.sha256}
                  </p>
                </div>
              </details>
            )}
          </section>
        )
      })}
      <Basis item={item} side={side} />
    </>
  )
}

export default function Entry8({ item, close }: { item: Grade8; close: () => void }) {
  const { entry8, report8, versions, confirm } = useEighth()
  const { row: r, candidate, reference } = item
  return (
    <Dialog title={r.title} eyebrow={'第8回　質問の要旨　/　' + r.id} wide close={close}>
      <div className="e8-detail">
        <div className="e8-toolbar">
          <Status8 grade={candidate} />
          <div>
            <CopyButton value={location.href} label="リンクをコピー" />
            <button
              className="plain"
              type="button"
              onClick={() =>
                downloadJson(entry8(item), (confirm ? 'question-8-confirm-' : 'question-8-') + r.id)
              }
            >
              <Download size={16} aria-hidden />
              記録を保存
            </button>
          </div>
        </div>
        {candidate.direct && candidate.fields.some((f) => f.state !== 'correct') && (
          <p className="e8-caution">判定・案内は一致しました。入力欄に未取得か誤入力があります。</p>
        )}
        <Parts item={item} side="candidate" />
        <details className="e8-previous">
          <summary>
            <span>
              比較版の記録　
              <Status8 grade={reference} />
            </span>
            <ChevronDown size={17} aria-hidden />
          </summary>
          <Parts item={item} side="reference" />
        </details>
        <div className="e8-commits">
          {(['candidate', 'reference'] as const).map((side) => (
            <a key={side} href={versions(side)} target="_blank" rel="noreferrer">
              {side === 'candidate' ? '対象版' : '比較版'} {report8.pins[side].slice(0, 7)}{' '}
              <ExternalLink size={13} aria-hidden />
            </a>
          ))}
        </div>
        <p className="e8-foot">
          上の応答は検査時の記録です。期待値はAIが採点前に作成しました。判定の法的な正しさや専門家の判断を保証するものではありません。
        </p>
      </div>
    </Dialog>
  )
}
