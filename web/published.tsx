import { readPublished } from './public-data.ts'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpenCheck,
  BookOpenText,
  Check,
  ChevronRight,
  CircleAlert,
  Download,
  FileCheck2,
  FileSearch,
  Fingerprint,
  ListFilter,
  NotebookPen,
  ShieldCheck,
} from 'lucide-react'
import { examples } from '../src/examples/index.ts'
import type { Example } from '../src/examples/types.ts'
import { getRule } from '../src/registry.ts'
import { issue } from '../src/receipt.ts'
import { receiptPath, checkPublication, publicMessages } from '../src/audit-public.ts'
import type { Receipt } from '../src/receipt.ts'
import {
  Article,
  AreaChips,
  CopyButton,
  Dialog,
  Empty,
  External,
  FactList,
  Kind,
  MethodNote,
  DecisionSteps,
  SearchBox,
  SourceNote,
  StatusBadge,
  base,
  downloadJson,
  normal,
} from './ui.tsx'
import { checkExample, ComparisonTable } from './evidence.tsx'
import { ReadingNote } from './field-review.tsx'
import { ContourLines } from './ornament.tsx'

const featured = [
  ['income-nta', '課税所得700万円の本税', '国税庁の計算例'],
  ['cooling-drain', '書面の不備があるとき', '消費生活相談から再構成'],
  ['break-overtime', '8時間を1分超えたら', '自作の境界事例'],
]
export const publicLink = (id: string) => '#logs/public/' + id
const sourceFile = (id: string) => './' + receiptPath(id)

export function SampleShelf() {
  return (
    <section className="sample-shelf" aria-label="公開ログを試す">
      <div className="section-line">
        <h2>
          <FileSearch size={18} />
          公開ログを試す
        </h2>
        <a className="text-link" href={publicLink('income-nta')}>
          {examples.length} 件から選ぶ
          <ChevronRight size={15} />
        </a>
      </div>
      <p>入力から判定と根拠を再計算します。閲覧だけでは履歴に追加されません。</p>
      <div className="shelf-links">
        {featured.map(([id, title, caption]) => (
          <a key={id} href={publicLink(id)}>
            <span>
              {caption}
              <ArrowUpRight size={15} />
            </span>
            <strong>{title}</strong>
          </a>
        ))}
      </div>
    </section>
  )
}

function ChooseLog({ close }: { close: () => void }) {
  const [q, setQ] = useState(''),
    [area, setArea] = useState('')
  const subset = examples.filter((e) => {
    const rule = getRule(e.rule)!
    return (
      (!area || area === rule.area) &&
      normal([rule.name, e.id, e.title, e.source?.title].join(' ')).includes(normal(q))
    )
  })
  return (
    <Dialog title="公開ログを選ぶ" eyebrow={'公開事例 ' + examples.length + ' 件'} close={close} wide>
      <div className="dialog-content">
        <SearchBox value={q} setValue={setQ} placeholder="事例・出典・ログIDで検索" />
        <AreaChips area={area} onChange={setArea} />
        <div className="record-choices">
          {subset.map((e) => (
            <a href={publicLink(e.id)} key={e.id} onClick={close}>
              <div>
                <span>{getRule(e.rule)?.name}</span>
                <strong>{e.title}</strong>
              </div>
              <Kind e={e} />
              <ChevronRight size={16} />
            </a>
          ))}
          {!subset.length && (
            <Empty title="該当する公開ログがありません" detail="分野や検索する語を変えてください。" />
          )}
        </div>
      </div>
    </Dialog>
  )
}
type PublicProps = { id: string; save: (r: Receipt) => void; saved: string[] }
type Result = { ok: true; receipt: Receipt } | { ok: false; message: string }
async function fetchSample(e: Example, signal: AbortSignal): Promise<Result> {
  let raw: unknown
  if (import.meta.env.DEV) {
    // Vite dev does not run the static-site exporter.
    raw = await issue(e.rule, e.facts, __ENGINE__, e.id)
  } else {
    try {
      raw = await readPublished(receiptPath(e.id), signal)
    } catch (error) {
      if (error instanceof SyntaxError) return { ok: false, message: publicMessages.invalid }
      throw error
    }
  }
  const { result } = await checkPublication(e, raw, __ENGINE__)
  if (result !== 'match') return { ok: false, message: publicMessages[result] }
  return { ok: true, receipt: raw as Receipt }
}
export function PublicLog({ id, save, saved }: PublicProps) {
  const example = examples.find((e) => e.id === id)
  const [result, setResult] = useState<Result>()
  const [picker, setPicker] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!example) return
    const c = new AbortController()
    setResult(undefined)
    fetchSample(example, c.signal)
      .then((value) => {
        if (!c.signal.aborted) setResult(value)
      })
      .catch(() => {
        if (!c.signal.aborted)
          setResult({
            ok: false,
            message: '公開ログを取得できませんでした。接続を確認し、再度お試しください。',
          })
      })
    return () => c.abort()
  }, [example, attempt])
  if (!example)
    return (
      <div className="panel empty">
        <h1>この公開ログは見つかりません</h1>
        <a className="text-link" href="#logs">
          判定履歴に戻る
        </a>
      </div>
    )
  return (
    <div className="public-log">
      <div className="probe-nav">
        <a href="#logs">
          <ArrowLeft size={16} />
          判定履歴
        </a>
        <button className="plain" type="button" onClick={() => setPicker(true)}>
          <ListFilter size={16} />
          公開ログを選ぶ
        </button>
      </div>
      <div className="record-heading">
        <h1>公開ログ</h1>
        <span className="record-id">{example.id}</span>
      </div>
      {!result ? (
        <p role="status" className="generating">
          ログを取得し、判定と根拠を照合しています…
        </p>
      ) : result.ok ? (
        <Reading
          example={example}
          receipt={result.receipt}
          save={save}
          saved={saved.includes(result.receipt.sha256)}
        />
      ) : (
        <div role="alert" className="panel empty">
          <CircleAlert size={28} />
          <h2>照合を完了できませんでした</h2>
          <p>{result.message}</p>
          <button type="button" className="button soft" onClick={() => retry(attempt + 1)}>
            再試行
          </button>
        </div>
      )}
      {picker && <ChooseLog close={() => setPicker(false)} />}
    </div>
  )
}
function Reading({
  example: e,
  receipt: r,
  save,
  saved,
}: {
  example: Example
  receipt: Receipt
  save: PublicProps['save']
  saved: boolean
}) {
  const [ref, setRef] = useState(''),
    [failure, setFailure] = useState(false)
  const { decision: d, rows, matches } = checkExample(e)
  const url = new URL(publicLink(e.id), location.href)
  url.search = ''
  const command = 'node scripts/law.ts example ' + e.id + ' | node scripts/law.ts verify -'
  return (
    <>
      <section className="paper-lead">
        <ContourLines />
        <div className="record-metadata">
          <Kind e={e} />
          <span>{getRule(e.rule)!.name}</span>
        </div>
        <h2>{e.title}</h2>
        <p className="record-peek">{d.headline}</p>
        <div className="record-check" role="status">
          <ShieldCheck size={18} />
          {import.meta.env.DEV
            ? '開発用のログを生成して照合しました。'
            : '配信中の JSON と再計算した判定・根拠が一致しました。'}
        </div>
        <div className="seal" aria-hidden="true">
          <FileCheck2 size={36} strokeWidth={1.55} />
          <span>照合済</span>
        </div>
      </section>
      <div className="record-tools">
        <div className="actions">
          <button
            className="button primary"
            type="button"
            onClick={() => {
              try {
                save(r)
                location.hash = saved ? 'logs' : 'logs/review'
              } catch {
                setFailure(true)
              }
            }}
          >
            <Bookmark size={16} />
            {saved ? '保存済みの履歴を開く' : '保存してレビュー'}
          </button>
          <button className="button outline" type="button" onClick={() => downloadJson(r, e.id)}>
            <Download size={16} />
            判定 JSON
          </button>
        </div>
        <CopyButton label="公開リンクをコピー" value={url.href} />
      </div>
      {failure && <p role="alert">端末に保存できませんでした。JSON をダウンロードして保管できます。</p>}
      <div className="probe-grid">
        <section className="panel input-log">
          <h2>
            <NotebookPen size={18} />
            入力した事実
          </h2>
          <FactList id={e.rule} facts={e.facts} />
          <a className="text-link" href={'#results/consult/' + e.id}>
            相談での聞き返しを確認
          </a>
          <a className="text-link" href={'#case/' + e.id}>
            判定画面で条件を変える
            <ChevronRight size={16} />
          </a>
          {e.source ? (
            <SourceNote example={e} />
          ) : (
            <p className="small muted test-origin">公開プロジェクトで作成した設例です。</p>
          )}
          <ReadingNote id={e.id} />
          <div className="record-scope">
            <h3>適用範囲</h3>
            <p>{r.record.scope}</p>
          </div>
          <div className="record-hash">
            <h3>
              <Fingerprint size={16} />
              判定ログの SHA-256
            </h3>
            <p className="hash">{r.sha256}</p>
            <CopyButton label="ハッシュをコピー" value={r.sha256} />
          </div>
        </section>
        <section className="panel outcome-log">
          <div className="section-line">
            <h2>
              <BookOpenCheck size={18} />
              再計算の結果
            </h2>
            <StatusBadge value={d.status} />
          </div>
          <h3 className="record-headline">{d.headline}</h3>
          <p className="decision-detail">{d.detail}</p>
          {!matches && (
            <p role="alert" className="red-text">
              再計算結果が設例の期待値と一致しません。
            </p>
          )}
          <ComparisonTable rows={rows} />
          {rows.length === 1 && (
            <p className="small muted">この事例では判定の種類だけを期待値と照合しています。</p>
          )}
          <h3 className="basis-title">
            <BookOpenText size={16} />
            判定の流れと根拠
          </h3>
          <DecisionSteps data={d} open={setRef} />
          <div className="foot-line">
            <a href={'#results/rule/' + e.rule} className="text-link">
              同じルールの検査を見る
              <ChevronRight size={15} />
            </a>
            <span className="small muted">法令基準日　{d.asOf}</span>
          </div>
        </section>
      </div>
      <section className="panel probe-source">
        <div className="section-line">
          <h2>
            <Check size={17} />
            同じ判定ログを再現
          </h2>
          <CopyButton label="コマンドをコピー" value={command} />
        </div>
        <p className="small muted">同じ版のリポジトリで次のコマンドを実行します。</p>
        <pre tabIndex={0}>{command}</pre>
        <div className="probe-links">
          <External href={base + '/tree/' + __COMMIT__}>コード {__COMMIT__.slice(0, 7)}</External>
          {!import.meta.env.DEV && <External href={sourceFile(e.id)}>配信中の JSON</External>}
        </div>
        <details>
          <summary>判定ログの全文</summary>
          <pre tabIndex={0}>{JSON.stringify(r, null, 2)}</pre>
        </details>
        <MethodNote text="照合は公開データと同じ入力を再計算した結果です。入力の真偽や法的な結論の妥当性は、出典や条文を参照して個別に検討してください。" />
      </section>
      {ref && <Article id={ref} close={() => setRef('')} />}
    </>
  )
}
