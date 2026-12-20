import { useEffect, useMemo, useState } from 'react'
import {
  BookOpenCheck,
  BookOpen,
  Check,
  ChevronRight,
  Download,
  FileCheck2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import { asOf } from '../../src/source.ts'
import {
  type ActMatch,
  type ArticleIntent,
  type ArticleRequest,
  lawNames,
  lawOrigin,
  resolveLaw,
  volumes,
} from '../../src/consult/articles.ts'
import { getRule } from '../../src/registry.ts'
import { provisionIndex } from '../../src/provision-index.ts'
import { articleRecord, selectArticle, type ArticleSelection } from '../../src/article-record.ts'
import type { VolumeEntry } from '../../src/law-volume.ts'
import { cache, getCatalog } from '../catalog-loader.ts'
import { loadVolume } from '../volume-loader.ts'
import { External, downloadJson } from '../ui.tsx'
import './read-article.css'
const options = volumes.filter((v) => ['civil', 'labor', 'penal', 'traffic', 'constitution'].includes(v.key))

function Excerpt({
  volume,
  q,
  result,
  choose,
  open,
}: {
  volume: VolumeEntry
  q: ArticleRequest
  result: ArticleSelection
  choose: (id: string) => void
  open: (key: string) => void
}) {
  const { article, paragraphs } = result
  const keys = provisionIndex().paragraphs
  const links = new Set<string>()
  for (const p of paragraphs)
    for (const id of keys.get(volume.key + '.' + article.num + '.' + p.number)?.rules ?? []) links.add(id)
  const doc = articleRecord(volume, q, result)
  const [expanded, setExpanded] = useState(false)
  const long = paragraphs.length > 3 || paragraphs.reduce((n, p) => n + p.text.length, 0) > 800
  const shown = expanded || !long ? paragraphs : paragraphs.slice(0, 2)
  const isDeleted = article.paragraphs.length === 1 && article.paragraphs[0].text === '削除'
  return (
    <div className="law-excerpt">
      <div className="law-excerpt-status">
        <span>
          <ShieldCheck size={14} /> 本文照合済み
        </span>
        <time dateTime={asOf}>{asOf.replaceAll('-', '.')} 時点</time>
      </div>
      <h3>
        <span>
          {article.title}
          {q.paragraph ? ' 第' + q.paragraph + '項' : ''}
        </span>
        {article.caption && <b>{article.caption.replace(/^（|）$/g, '')}</b>}
      </h3>
      {q.item && (
        <p className="law-attention">
          号単位の抜粋には対応していません。該当する号を含むか、以下の本文で確認してください。
        </p>
      )}
      {isDeleted && <p className="law-attention">この版では削除と記載されています。</p>}
      {paragraphs.some((p) => p.layout) && (
        <p className="law-attention">
          表・式の配置は簡略化しています。列や数式の対応はe-Govでご確認ください。
        </p>
      )}
      <ol className="law-excerpt-body">
        {shown.map((p) => {
          const key = volume.key + '.' + article.num + '.' + p.number
          const longText = p.text.length > 800 && !expanded
          return (
            <li key={p.number} value={p.number}>
              <span className="law-paragraph">第{p.number}項</span>
              <div>
                <p>{longText ? p.text.slice(0, 480) + '…' : p.text}</p>
                {keys.has(key) && (
                  <button type="button" className="plain law-cite" onClick={() => open(key)}>
                    <BookOpen size={15} />第{p.number}項の根拠と使用例
                    <ChevronRight size={14} />
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {long && (
        <button
          type="button"
          className="plain law-show-rest"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded
            ? '短く表示する'
            : paragraphs.length > shown.length
              ? '残りの本文を表示（全' + paragraphs.length + '項）'
              : '本文を最後まで表示'}
        </button>
      )}
      {article.notes?.map((text, i) => (
        <p className="law-note" key={i}>
          {text}
        </p>
      ))}
      {links.size > 0 && (
        <details className="article-related">
          <summary>この条文を使う判定　{links.size}件</summary>
          <p>選んだテーマで新たに条件を確認します。</p>
          {[...links].map((id) => (
            <button key={id} type="button" onClick={() => choose(id)}>
              {getRule(id)?.name}
              <ChevronRight size={16} />
            </button>
          ))}
        </details>
      )}
      <div className="law-out">
        <External href={doc.url}>e-Govで原文</External>
        <button
          className="plain"
          type="button"
          onClick={() => downloadJson(doc, 'law-' + volume.key + '-' + q.num + '-' + (q.paragraph ?? 'all'))}
        >
          <Download size={15} />
          参照記録
        </button>
      </div>
      <details className="law-metadata">
        <summary>版と照合方法</summary>
        <a href={'#laws/text/' + volume.key + '/' + q.num + (q.paragraph ? '/' + q.paragraph : '')}>
          この条文の固定リンク
        </a>
        <dl>
          <dt>法令履歴ID</dt>
          <dd>{volume.revision}</dd>
          <dt>収録した本則ファイルのSHA-256</dt>
          <dd>{volume.sha256}</dd>
        </dl>
        <p>
          e-Govの本則の読み仮名と項番号を除き、段落や号を整形しました。保存したJSONは
          <a href="#logs">記録の照合</a>で検査できます。
        </p>
      </details>
    </div>
  )
}

type Targets = { choose: (id: string) => void; open: (key: string) => void }
export function LawBlock({ q, act, choose, open }: { q: ArticleRequest; act: ActMatch } & Targets) {
  const [result, setResult] = useState<ArticleSelection | undefined | null>(null)
  const [failure, setFailure] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const volume = act.volume
  useEffect(() => {
    setFailure(false)
    setResult(null)
    if (!volume || q.appendix) return
    let active = true
    loadVolume(volume)
      .then((rows) => {
        if (active) setResult(selectArticle(q, rows))
      })
      .catch(() => {
        if (active) setFailure(true)
      })
    return () => {
      active = false
    }
  }, [volume, q.num, q.paragraph, q.appendix, attempt])
  const warning = q.appendix
    ? '本則と附則は別の条文です。改正附則はe-Govまたは法令索引で対象の法律番号を確認してください。'
    : !volume
      ? '名称と原文へのリンクを収録しています。本文はe-Govで該当する条番号をご確認ください。'
      : failure
        ? '法令本文を取得または照合できませんでした。本文の表示を止めました。'
        : result === undefined
          ? 'この版の本則で指定の条・項を確認できません。番号や枝番号、適用時点をお確かめください。'
          : ''
  return (
    <article className="law-excerpt-box" aria-label={act.title + ' ' + q.title}>
      <header>
        <BookOpenCheck size={19} />
        <strong>{act.title}</strong>
      </header>
      {warning ? (
        <div className="law-fallback">
          <strong>{q.title}</strong>
          <p role={failure ? 'alert' : undefined}>{warning}</p>
          <div className="law-out">
            <External href={lawOrigin(act)}>e-Govで原文</External>
            {failure && (
              <button type="button" className="plain" onClick={() => setAttempt((k) => k + 1)}>
                <RotateCcw size={15} />
                もう一度読み込む
              </button>
            )}
          </div>
        </div>
      ) : result && volume ? (
        <Excerpt
          key={volume.key + q.num + q.paragraph}
          volume={volume}
          q={q}
          result={result}
          choose={choose}
          open={open}
        />
      ) : (
        <p role="status">版と本文を照合しています…</p>
      )}
    </article>
  )
}

function PickLaw({ q, acts, choose, open }: { q: ArticleRequest; acts: ActMatch[] } & Targets) {
  const [picked, setPicked] = useState('')
  const list = acts.length
    ? acts
    : volumes.map((v) => ({ id: v.id, title: v.title, revision: v.revision, volume: v }))
  const act = list.find((x) => x.id === picked)
  if (acts.length === 1) return <LawBlock q={q} act={acts[0]} choose={choose} open={open} />
  if (!acts.length && q.prefix)
    return (
      <div className="law-fallback">
        <strong>{q.title}の法令名を確認できませんでした</strong>
        <p>たとえば「民法第709条」のように正式な法令名と条番号を続けて入力してください。</p>
        <a href="#laws">法令索引で調べる</a>
      </div>
    )
  return (
    <>
      <div className="law-pick">
        <h3>{q.title}はどの法令ですか？</h3>
        {!acts.length && (
          <div>
            {options.map((x) => (
              <button type="button" aria-pressed={picked === x.id} key={x.id} onClick={() => setPicked(x.id)}>
                {picked === x.id && <Check size={15} />}
                {x.title}
              </button>
            ))}
          </div>
        )}
        <label>
          法令名
          <select value={picked} onChange={(e) => setPicked(e.target.value)}>
            <option value="">一覧から選ぶ</option>
            {list.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      {act && <LawBlock key={act.id} q={q} act={act} open={open} choose={choose} />}
    </>
  )
}

export function ArticleAnswer({ intent, choose, open }: { intent: ArticleIntent } & Targets) {
  const [catalog, setCatalog] = useState(cache)
  const [failed, setFailed] = useState(false)
  const names = useMemo(() => lawNames(catalog ?? []), [catalog])
  useEffect(() => {
    if (catalog || intent.revision || intent.unsupported) return
    let active = true
    getCatalog()
      .then((rows) => {
        if (active) setCatalog(rows)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [catalog, intent.revision, intent.unsupported])
  const note = intent.revision
    ? '過去や将来の版はここで特定できません。法令索引からe-Govの改正履歴をご確認ください。'
    : intent.unsupported
      ? '指定を確認できません。範囲を使わず、法令名と条・項を1つずつ、最大6件まで指定してください。'
      : ''
  return (
    <section className="ask-body article-answers" aria-label="条文を確認">
      <div className="article-lead">
        <FileCheck2 size={20} />
        <h2 data-ask-focus={intent.lookup || undefined} tabIndex={-1}>
          条文を読む
        </h2>
      </div>
      {note ? (
        <p className="law-attention">{note}</p>
      ) : (
        <>
          {failed && (
            <p className="law-attention">名称索引を取得できないため略称を確認できない場合があります。</p>
          )}
          {catalog || failed ? (
            intent.requests.map((q, i) => (
              <PickLaw key={i} q={q} acts={resolveLaw(q, names)} choose={choose} open={open} />
            ))
          ) : (
            <p role="status">法令名を調べています…</p>
          )}
        </>
      )}
      <p className="article-foot">
        個別の適用や判例の解釈は含みません。<a href="#laws/text">本則を検索</a>からも条文を探せます。
      </p>
    </section>
  )
}
