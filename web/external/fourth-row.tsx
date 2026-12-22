import { ChevronDown, Download, Link2 } from 'lucide-react'
import { topicRule } from '../../src/consult/plan/topics.ts'
import { names } from './entries.tsx'
import { External, downloadJson } from '../ui.tsx'
import { resolveRef } from '../../src/consult/guides.ts'
import type { Advice3 } from '../../checks/external/third-report.ts'
import { pins4, titles4, type Graded4, type Grade4 } from '../../checks/external/fourth-report.ts'

import type { Graded5, pins5 } from '../../checks/external/fifth-report.ts'
import type { Known5 } from '../../checks/external/fifth-known.ts'
import type { Known4 } from '../../checks/external/fourth-known.ts'
import type { Proofs3 } from '../../checks/external/third-known.ts'
export type Replay4Info = {
  pins: { before: string; after: string; initial: string }
  hashes: { initial: string; recheck: string }
  sources: Proofs3
}
export type Guides = { candidate: Advice3; reference: Advice3 }
export const fourthRoot = '#results/unknown/fourth'
export const retryRoot = fourthRoot + '-known'
export const link4 = (x: Graded4) =>
  ('added' in x ? retryRoot : fourthRoot) + '/' + x.sample.section + '/' + x.sample.id
export function state4(a: Grade4) {
  if (a.row.extra.length && !a.row.expected.length) return '誤開始'
  if (a.row.missed.length) return '判定不足'
  if (a.row.extra.length) return '余分な判定'
  if (a.assigned?.topics === false || a.assigned?.guides === false) return '別件の割当'
  if (!a.guides.exact) return '案内の差'
  if (a.article) return '条文を表示'
  if (!a.requested) return '対象外'
  if (a.facts.some((f) => f.state !== 'correct')) return '入力の差'
  return '一致'
}

function Output({
  caption,
  topics,
  guides,
  advice,
  article = false,
  choices = [],
}: {
  caption: string
  topics: string[]
  guides: string[]
  advice: Advice3
  article?: boolean
  choices?: string[]
}) {
  return (
    <div className="fresh-output">
      <strong>{caption}</strong>
      <dl>
        <div>
          <dt>判定</dt>
          <dd>{names(topics)}</dd>
        </div>
        <div>
          <dt>案内</dt>
          <dd>{guides.map((key) => advice[key]?.title ?? key).join(' ／ ') || 'なし'}</dd>
        </div>
        {choices.length > 0 && (
          <div>
            <dt>候補</dt>
            <dd>{names(choices)}（未開始）</dd>
          </div>
        )}
        {article && (
          <div>
            <dt>条文</dt>
            <dd>条文表示に移動</dd>
          </div>
        )}
      </dl>
    </div>
  )
}
function Sources({
  ids,
  advice,
  provided,
  proofs,
}: {
  ids: string[]
  advice: Advice3
  provided: string[]
  proofs?: Proofs3
}) {
  return (
    <>
      {ids.map((id) => {
        const g = advice[id]
        return (
          <details key={id} className="fresh-source">
            <summary>
              <span>
                {provided.includes(id) ? '表示した案内' : '不足した案内'}　{g.title}
              </span>
              <ChevronDown size={15} />
            </summary>
            <p>{g.answer}</p>
            <p>{g.limit}</p>
            <div className="fresh-links">
              {g.refs.map((k) => {
                const r = resolveRef(k)
                return (
                  <a
                    key={k}
                    href={'#laws/text/' + r.volume.key + '/' + r.num + (r.paragraph ? '/' + r.paragraph : '')}
                  >
                    {r.title}
                  </a>
                )
              })}
              {g.sources.map((s) => (
                <External key={s.url} href={s.url}>
                  {s.title}
                </External>
              ))}
            </div>
            {proofs && (
              <div className="check-proofs">
                {g.sources.map((s) => {
                  const proof = proofs[s.url]
                  return (
                    <div key={s.url}>
                      <span>
                        {s.title}　{proof.checked}取得　{proof.bytes.toLocaleString('ja-JP')} バイト
                      </span>
                      <code>SHA-256　{proof.sha256}</code>
                    </div>
                  )
                })}
              </div>
            )}
          </details>
        )
      })}
    </>
  )
}

function FactReading({ fact: f }: { fact: Grade4['facts'][number] }) {
  const field = topicRule(f.topic)?.fields[f.key]
  const render = (value: unknown) => {
    if (value === undefined) return '未取得'
    const raw = String(value)
    return field?.type === 'choice' && Object.hasOwn(field.choices, raw) ? field.choices[raw] : raw
  }
  return (
    <p className="fresh-reason">
      <strong>入力欄　{field?.label ?? f.key}</strong>
      <br />
      期待　{render(f.wanted)}
      <br />
      読取　{render(f.actual)}
    </p>
  )
}

function directSource(sample: Graded4['sample'] | Graded5['sample']) {
  if (sample.tag === 'paired') return
  if (sample.section === 'hokkaido')
    return { url: 'https://www.police.pref.hokkaido.lg.jp/', title: '北海道警察のトップへ' }
  return {
    url: sample.source.url,
    title: (sample.section === 'cycle' ? '越谷市公式ホームページ' : sample.source.owner) + 'で原問を見る',
  }
}
export function Row4({
  item,
  meta,
  fifth,
  opened,
  advice,
  index,
  onToggle,
}: {
  item: Graded4 | Known4 | Graded5 | Known5
  fifth?: { title: string; root: string; pins: typeof pins5 }
  meta?: Replay4Info
  opened: boolean
  advice: Guides
  index: ReadonlyMap<string, Graded4 | Graded5>
  onToggle: () => void
}) {
  const { sample, after, before } = item
  const { id, title } = sample
  const entryLink = (row: Graded4 | Graded5) =>
    (fifth?.root ?? ('added' in row ? retryRoot : fourthRoot)) +
    '/' +
    row.sample.section +
    '/' +
    row.sample.id
  const origin = directSource(sample)
  const re = 'added' in item ? item : undefined
  const status = re?.recovered
    ? '判定を追加'
    : re?.added.length
      ? '追加案内'
      : re?.followups.length
        ? '聞き返し'
        : re?.stopped
          ? '誤開始を解消'
          : re?.after.noDirect
            ? '回答なし'
            : state4(after)
  const ours = sample.candidate
  const records = [...new Set([...after.guides.selected, ...sample.guides])]
  const direct = sample.tag !== 'paired'
  const save = () =>
    downloadJson(
      {
        ...(meta && re
          ? {
              format: fifth ? 'jp-law-ask-fifth-known-item/v1' : 'jp-law-ask-fourth-known-item/v1',
              ...(fifth ? { originalPins: fifth.pins } : {}),
              pins: meta.pins,
              hashes: meta.hashes,
              followups: re.followups,
              ungraded: re.added,
              proofs: Object.fromEntries(
                records.flatMap((k) => advice.candidate[k].sources.map((s) => [s.url, meta.sources[s.url]])),
              ),
            }
          : fifth
            ? { format: 'jp-law-ask-fifth-item/v1', ...fifth.pins }
            : { format: 'jp-law-ask-fourth-item/v1', ...pins4 }),
        observation: sample,
        guides: {
          reference: Object.fromEntries(before.guides.selected.map((key) => [key, advice.reference[key]])),
          candidate: Object.fromEntries(records.map((key) => [key, advice.candidate[key]])),
        },
      },
      (fifth ? 'fifth-' : 'fourth-') + (meta ? 'known-' : '') + id,
    )
  const tone = re
    ? re.added.length
      ? 'warn'
      : re.recovered || re.stopped || (after.direct && after.requested)
        ? 'ok'
        : 'quiet'
    : status === '一致'
      ? 'ok'
      : status === '対象外'
        ? 'quiet'
        : status === '案内の差'
          ? 'warn'
          : 'bad'
  return (
    <article className={'fresh-entry' + (opened ? ' raised' : '')}>
      <h3>
        <button type="button" onClick={onToggle} aria-expanded={opened} aria-controls={'detail-' + id}>
          <span className={'fresh-state ' + tone}>{status}</span>
          <span className="fresh-text">
            <small>
              {fifth?.title ??
                (Object.hasOwn(titles4, sample.section)
                  ? titles4[sample.section as keyof typeof titles4]
                  : sample.section)}
              　{sample.id}
            </small>
            {title}
          </span>
          <ChevronDown size={18} aria-hidden />
        </button>
      </h3>
      <div className="fresh-entry-body" id={'detail-' + id} hidden={!opened}>
        {opened && (
          <>
            {re && (
              <div className="review-delta">
                {re.stopped && (
                  <p>
                    初見では「{names(before.row.selected)}
                    」を誤って始めました。再検査ではこの判定を始めていません。
                  </p>
                )}
                {re.recovered && <p>初見で不足した「{names(before.row.missed)}」を選びました。</p>}
                {fifth && !!before.guides.missed.length && after.guides.exact && (
                  <p>初見で不足した案内を{before.guides.missed.length}件表示できました。</p>
                )}
                {fifth && after.noDirect && !re.followups.length && !after.row.suggestions.length && (
                  <p>個別の判定、案内、条文、聞き返しのいずれも出ませんでした。</p>
                )}
                {!!re.added.length && (
                  <p>新しい案内が{re.added.length}件あります。事前の期待になく、内容の正しさは未採点です。</p>
                )}
                {re.followups.map((x) => (
                  <div key={x.part}>
                    <strong>{x.prompt}</strong>
                    <div>
                      {x.choices.map((c) => (
                        <span key={c}>{c}</span>
                      ))}
                    </div>
                  </div>
                ))}
                {sample.id === 'police-31' && (
                  <p>
                    車と歩行者の通行方向の理由を尋ねています。自転車を前提にした聞き返しは、質問とずれています。
                  </p>
                )}
                <a href={(fifth ? '#results/unknown/fifth' : fourthRoot) + '/' + sample.section + '/' + id}>
                  同じ質問の初見記録を見る
                </a>
              </div>
            )}
            <div className="fresh-compare">
              <Output
                caption="事前の期待"
                topics={sample.expected}
                guides={sample.guides}
                advice={advice.candidate}
              />
              <Output
                caption={re ? '再検査の結果' : '対象版の結果'}
                topics={after.row.selected}
                guides={after.guides.selected}
                advice={advice.candidate}
                choices={after.row.suggestions}
                article={after.article}
              />
            </div>
            {direct && sample.note && <p className="fresh-reason">{sample.note}</p>}
            {!after.requested && (
              <p>
                この設問には、直接答えられる判定・案内を事前に指定していません。開始しないことだけで相談が解決したとはみなしません。
              </p>
            )}
            {after.facts.map((f) => (
              <FactReading fact={f} key={f.topic + f.key} />
            ))}
            {!direct && (
              <div className="fresh-parts">
                <h4>別件ごとの割り当て</h4>
                <p>
                  判定 {after.assigned?.topics ? '一致' : '不一致'}　案内{' '}
                  {after.assigned?.guides ? '一致' : '不一致'}
                </p>
                {sample.parts.map((part, i) => {
                  const r = ours.routes[i],
                    p = ours.observed.parts?.[i]
                  return (
                    <div key={part.id}>
                      <a href={entryLink(index.get(part.id)!)}>
                        {i + 1}件目　{part.title}
                      </a>
                      <div className="fresh-compare">
                        <Output
                          caption="事前の期待"
                          topics={part.expected}
                          guides={part.guides}
                          advice={advice.candidate}
                        />
                        {r && p ? (
                          <Output
                            caption={re ? '再検査の結果' : '対象版の結果'}
                            topics={p.selected}
                            guides={r.guides}
                            advice={advice.candidate}
                            article={r.article}
                            choices={p.suggestions}
                          />
                        ) : (
                          <p>この件に分けられませんでした。</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            <Sources
              ids={records}
              advice={advice.candidate}
              provided={after.guides.selected}
              proofs={meta?.sources}
            />
            <details className="fresh-source">
              <summary>
                {meta ? '初見' : '旧版'}の結果と照合情報
                <ChevronDown size={15} />
              </summary>
              <Output
                caption={(meta?.pins.before ?? fifth?.pins.reference ?? pins4.reference).slice(0, 7)}
                topics={before.row.selected}
                guides={before.guides.selected}
                advice={advice.reference}
                choices={before.row.suggestions}
                article={before.article}
              />
              {direct && (
                <>
                  <p>
                    {sample.source.owner}　{sample.source.position}番　質問のSHA-256
                  </p>
                  <code>{sample.source.sha256}</code>
                </>
              )}
            </details>
            <div className="fresh-links fresh-actions">
              {origin && <External href={origin.url}>{origin.title}</External>}
              <a href={entryLink(item)}>
                <Link2 size={15} />
                この記録
              </a>
              <button type="button" onClick={save}>
                <Download size={15} />
                記録を保存
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  )
}
