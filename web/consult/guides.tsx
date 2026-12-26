import { PayMethod } from './month-pay.tsx'
import { jobTiming } from '../../src/consult/job-timing.ts'
import { StepsAnswer, StepsBody, hasSteps, hasPoints } from './trade.tsx'
import { ClaimReview } from './life.tsx'
import { claimForms, type ClaimPlan } from '../../src/consult/life-guides.ts'
import { IncidentActions, ReportList } from './incident-result.tsx'
import { ConsumerHelp } from './consumer-help.tsx'
import { workLists, checklistText, type WorkList } from '../../src/consult/workplace-views.ts'
import { useRef, useState, type ReactNode } from 'react'
import { BookOpenText, ChevronDown, Download, Check } from 'lucide-react'
import { type Guide, guideLinks, resolveRef } from '../../src/consult/guides.ts'
import { guideRecord, type GuideRecord } from '../../src/guide-record.ts'
import { loadVolume } from '../volume-loader.ts'
import { downloadJson, External } from '../ui.tsx'
import { sideIncomeChoices, taxYears, taxYearCaption } from '../../src/consult/resident-views.ts'
import { taxSummary, taxSummaryText, type TaxSummaryKey } from '../../src/consult/resident-explanations.ts'
import { ExpenseExamples } from './expenses.tsx'
import { TaxSummary } from './tax-summary.tsx'
import { thresholdIllustration } from '../../src/consult/resident-guides.ts'
import { ticketText, ticketWindows } from '../../src/consult/road-views.ts'
import { officeIssues } from '../../src/consult/street-requests.ts'
import { officeNote, roadOffices } from '../../src/consult/road-infrastructure.ts'
import { FirstYear, NoticeComparison, RefundTiming } from './resident-ledger.tsx'
import './guides.css'
import { hasServiceUpdate, ServiceEvidence, ServiceUpdate } from './portal.tsx'

function useOffice(topic: Guide) {
  const [selection, change] = useState({ road: topic.initialOffice ?? 0, issue: topic.initialIssue ?? 0 })
  return { selection, change }
}
type OfficeState = ReturnType<typeof useOffice>
function guideKey(topic: Guide) {
  return [topic.id, topic.view, topic.initialIssue, topic.initialOffice].join('/')
}
function RoadOffice({ office: { selection, change } }: { office: OfficeState }) {
  const { road: selected, issue: reason } = selection
  return (
    <div className="road-office">
      <label className="office-reason">
        相談したいこと
        <select
          value={reason}
          onChange={(event) => change({ ...selection, issue: Number(event.target.value) })}
        >
          {officeIssues.map(({ label }, index) => (
            <option value={index} key={label}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <p>{officeNote}</p>
      <div role="group" aria-label="道路の種類">
        {roadOffices.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={selected === index}
            onClick={() => change({ ...selection, road: index })}
          >
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite" aria-atomic="true">
        <strong>{roadOffices[selected].detail}</strong>
        <span>{officeIssues[reason].detail}</span>
      </p>
      <small>選んだ項目と相談先、全候補の説明を根拠と一緒に保存できます。</small>
    </div>
  )
}
function SideIncome() {
  const [answer, select] = useState<number>()
  return (
    <div className="side-income">
      <p>副業では、どのように受け取っていますか？</p>
      <div role="group" aria-label="副業の所得区分">
        {sideIncomeChoices.map((c, i) => (
          <button key={c.label} type="button" aria-pressed={answer === i} onClick={() => select(i)}>
            <span aria-hidden="true">{answer === i ? <Check size={15} /> : i + 1}</span>
            <span>
              <b>{c.label}</b>
              <small>{c.hint}</small>
            </span>
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {answer !== undefined && <p>{sideIncomeChoices[answer].detail}</p>}
      </div>
      <small>選び直せます。保存する案内には3通りすべての説明が入ります。</small>
    </div>
  )
}

function WorkPreparation({ name }: { name: WorkList }) {
  const [marked, mark] = useState<number[]>([])
  const { heading, items } = workLists[name]
  return (
    <fieldset className="work-list">
      <legend>{heading}</legend>
      <div>
        {items.map((item, i) => (
          <label key={item}>
            <input
              type="checkbox"
              checked={marked.includes(i)}
              onChange={(e) => mark(e.target.checked ? [...marked, i] : marked.filter((n) => n !== i))}
            />
            <span>{item}</span>
          </label>
        ))}
      </div>
      <small>チェックは任意で、保存されません。</small>
    </fieldset>
  )
}
function Answer({ topic, office }: { topic: Guide; office: OfficeState }) {
  if (topic.id === 'pay-month') return <PayMethod answer={topic.answer} />
  if ('time' in topic)
    return (
      <>
        {topic.answer.split('\n').map((s) => (
          <p key={s}>{s}</p>
        ))}
      </>
    )
  if (topic.id === 'portal-expense' || topic.id === 'etax-receipt') return <ServiceEvidence topic={topic} />
  if (hasServiceUpdate(topic)) return <ServiceUpdate topic={topic} />
  if (topic.id === 'expense-covered') return <ExpenseExamples intro={topic.answer} />
  const key = topic.view ?? topic.id
  if (Object.hasOwn(taxSummary, key))
    return <TaxSummary key={key} name={key as TaxSummaryKey} answer={topic.answer} />
  if (hasSteps(topic)) return <StepsBody topic={topic} />
  if (Object.hasOwn(claimForms, topic.id)) return <ClaimReview key={topic.id} name={topic.id as ClaimPlan} />
  if (topic.view === 'tax-bill-share') return <FirstYear answer={topic.answer} />
  if (topic.id === 'tax-credit-status') return <RefundTiming topic={topic} />
  if (topic.id === 'road-accident') return <IncidentActions />
  if ('consumer' in topic) return <ConsumerHelp key={topic.id} id={topic.id} />
  if (topic.view && Object.hasOwn(workLists, topic.view)) {
    const name = topic.view as WorkList
    return (
      <>
        <p>{topic.answer.replace(checklistText(name), '')}</p>
        <WorkPreparation key={name} name={name} />
      </>
    )
  }
  if (topic.view === 'ticket-overview')
    return (
      <>
        <p>{topic.answer.replace(ticketText, '')}</p>
        <dl className="traffic-periods" aria-label="反則金の納付期限の原則">
          {ticketWindows.map(({ type, from, days }) => (
            <div key={type}>
              <dt>
                <b>{type}</b>
                <span>{from}</span>
              </dt>
              <dd>
                <span>原則</span>
                <strong>{days}</strong>日以内
              </dd>
            </div>
          ))}
        </dl>
      </>
    )
  if (topic.view === 'side-collection') return <SideIncome />
  if (topic.view === 'tax-compare')
    return (
      <>
        <div className="tax-years">
          <b>{taxYears.base}</b>
          <dl aria-label="同じ給与に対する税金の対象年">
            <div>
              <dt>所得税</dt>
              <dd>{taxYears.income}</dd>
            </div>
            <div>
              <dt>住民税</dt>
              <dd>{taxYears.local}</dd>
            </div>
          </dl>
          <p>
            住民税の給与天引きは通常
            <br />
            <strong>{taxYears.payroll}</strong>
          </p>
        </div>
        <p>{topic.answer.replace(taxYearCaption, '')}</p>
      </>
    )
  if (topic.id === 'resident-threshold' && !topic.view)
    return (
      <>
        <p>{thresholdIllustration.profile}</p>
        <dl className="tax-exemption" aria-label="年収の目安と対象年">
          {thresholdIllustration.rows.map((r) => (
            <div key={r.name}>
              <dt>
                <b>{r.name}</b>
                <span>{r.period}</span>
              </dt>
              <dd>
                <strong>{r.amount}</strong>
                <span>{r.why}</span>
              </dd>
            </div>
          ))}
        </dl>
      </>
    )
  return topic.id === 'road-office' ? <RoadOffice office={office} /> : <p>{topic.answer}</p>
}
function SourceGroup({ label, show, children }: { label: string; show: boolean; children: ReactNode }) {
  if (!show) return <>{children}</>
  return (
    <div className="guide-source-group" role="group" aria-label={label}>
      <span aria-hidden="true">{label}</span>
      {children}
    </div>
  )
}
// Keep the official titles and source order. Adjacent citations from the same
// law share a visible title. Each link still has a stand-alone accessible name.
function ArticleLinks({ refs }: { refs: string[] }) {
  const groups: Array<{ law: string; links: ReactNode[] }> = []
  const compact = refs.length >= 3
  for (const ref of refs) {
    const { title, volume, href } = resolveRef(ref)
    const law = volume.title
    const last = groups.at(-1)
    const group = last && last.law === law ? last : { law, links: [] }
    if (group !== last) groups.push(group)
    group.links.push(
      <a key={ref} href={href} title={title}>
        {compact ? (
          <>
            <span className="sr-only">{law} </span>
            {title.slice(law.length).trim()}
          </>
        ) : (
          title
        )}
      </a>,
    )
  }
  return compact ? (
    <>
      {groups.map(({ law, links }, i) => (
        <div className="guide-law-row" key={i}>
          <span aria-hidden="true">{law}</span>
          <div>{links}</div>
        </div>
      ))}
    </>
  ) : (
    <>{groups.flatMap((g) => g.links)}</>
  )
}

function Basis({
  topic,
  preview = false,
  selected,
}: {
  topic: Guide
  preview?: boolean
  selected?: OfficeState
}) {
  const own = useOffice(topic)
  const office = selected ?? own
  const [state, status] = useState<'waiting' | 'done' | 'failed'>()
  async function save() {
    status('waiting')
    try {
      const data = await guideRecord(
        topic.id,
        loadVolume,
        topic.view,
        topic.id === 'road-office' ? office.selection : undefined,
      )
      downloadJson(data, 'guide-' + topic.id)
      status('done')
    } catch {
      status('failed')
    }
  }
  return (
    <div className="guide-basis">
      {!preview && <Answer topic={topic} office={office} />}
      {topic.id === 'road-accident' ? (
        <>
          <ReportList />
          <p className="guide-limit">責任割合の判断は別です。</p>
        </>
      ) : preview && hasSteps(topic) ? null : (
        <p className="guide-limit">{topic.limit}</p>
      )}
      <div className={'guide-links' + (topic.refs.length >= 3 ? ' guide-links-long' : '')}>
        <SourceGroup label="根拠となる条文" show={topic.refs.length >= 3}>
          <ArticleLinks refs={topic.refs} />
        </SourceGroup>
        <SourceGroup
          label={topic.id === 'fraud-card' ? '団体・公的機関の案内' : '公的機関の案内'}
          show={topic.refs.length >= 3 && topic.sources.length > 0}
        >
          {topic.sources.map((s) => {
            const ref = guideLinks[s]
            return (
              <External key={s} href={ref.url}>
                {ref.title}
                {'locator' in ref ? '　' + ref.locator : ''}
              </External>
            )
          })}
        </SourceGroup>
      </div>
      {topic.sources.some((s) => 'locator' in guideLinks[s]) && (
        <p className="guide-limit">掲載箇所を記録しました。リンク先の配信ファイルは未照合です。</p>
      )}
      <div className="guide-save">
        <button type="button" className="text-link" disabled={state === 'waiting'} onClick={save}>
          {state === 'done' ? <Check size={15} /> : <Download size={15} />}
          {state === 'waiting' ? '条文を照合中…' : '案内と根拠を保存'}
        </button>
        <span role="status">
          {state === 'failed' ? (
            '取得に失敗しました。もう一度お試しください。'
          ) : state === 'done' ? (
            <a className="text-link" href="#logs">
              履歴でJSONを照合
            </a>
          ) : (
            '質問文は含みません'
          )}
        </span>
      </div>
    </div>
  )
}
// In a mixed question the answer stays readable while the next input
// and its choices remain in reach. Keep every link and the receipt here.
function GuidePreview({ topic }: { topic: Guide }) {
  const office = useOffice(topic)
  if (topic.id === 'road-accident')
    return (
      <details className="guide aid-brief" data-guide={topic.id}>
        <summary>
          <BookOpenText size={16} aria-hidden="true" />
          <span>
            直ちに停止し、救護と安全確保を
            <br />
            救急は119番、警察は110番
          </span>
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <Basis topic={topic} />
      </details>
    )
  const list = topic.view && Object.hasOwn(workLists, topic.view) ? (topic.view as WorkList) : undefined
  const k = topic.view ?? topic.id
  const tax = Object.hasOwn(taxSummary, k) ? (k as TaxSummaryKey) : undefined
  const lead = tax ? topic.answer.replace(taxSummaryText(tax), '').trim() : ''
  return (
    <article className="guide guide-brief" data-guide={topic.id}>
      <strong>
        <BookOpenText size={16} />
        {topic.title}
      </strong>
      {tax ? (
        lead ? (
          <p>{lead}</p>
        ) : null
      ) : list ? (
        <p>{topic.answer.replace(checklistText(list), '')}</p>
      ) : (
        <Answer topic={topic} office={office} />
      )}
      <details>
        <summary>
          <span>
            {list || tax === 'resident-post' || tax === 'tax-employer'
              ? '確認リストと根拠'
              : tax
                ? '内訳と根拠'
                : '注意点と根拠'}
          </span>
          <small>{topic.refs.length + topic.sources.length}件</small>
          <ChevronDown size={16} />
        </summary>
        {list && <WorkPreparation key={list} name={list} />}
        {tax && <TaxSummary key={tax} name={tax} answer={taxSummaryText(tax)} />}
        <Basis topic={topic} preview selected={office} />
      </details>
    </article>
  )
}

function GuideRow({
  topic: g,
  overview,
  expanded,
  update,
}: {
  topic: Guide
  overview: boolean
  expanded: boolean
  update: () => void
}) {
  const office = useOffice(g)
  const schedule = jobTiming(g.id)
  const snippet = !overview
    ? undefined
    : schedule
      ? schedule[2] + '、' + schedule[1] + '。' + (schedule[3] || '')
      : 'job' in g && hasPoints(g)
        ? g.id === 'job-sick'
          ? g.steps.map(([name]) => name).join('・') + 'で確認する内容が変わります。'
          : g.steps[0][0] + '。' + g.steps[0][1].split('。')[0] + '。'
        : g.id === 'portal-expense'
          ? g.answer.split('\n')[0]
          : hasServiceUpdate(g) || g.id === 'etax-receipt'
            ? g.answer.split('。')[0] + '。'
            : hasPoints(g)
              ? g.steps[0][1]
              : g.id === 'road-office'
                ? roadOffices[office.selection.road].detail
                : [
                      'road-signal',
                      'road-use',
                      'road-occupation',
                      'road-construction',
                      'road-maintenance',
                    ].includes(g.id)
                  ? g.answer.match(/^[^。]+。/)?.[0]
                  : undefined
  return (
    <details
      className={snippet ? 'guide street-brief' : 'guide'}
      data-guide={g.id}
      open={
        overview
          ? g.id === 'road-accident' ||
            g.id === 'road-damage' ||
            g.view === 'tax-compare' ||
            g.view === 'bicycle-definition'
          : expanded || undefined
      }
      onToggle={overview ? update : undefined}
    >
      <summary>
        <BookOpenText size={17} />
        <span>{g.title}</span>
        <ChevronDown size={17} />
        {snippet && <small className="street-snippet">{snippet}</small>}
      </summary>
      <Basis topic={g} selected={office} />
    </details>
  )
}
export function GuideList({
  items,
  expanded = false,
  preview = false,
  headed = false,
}: {
  headed?: boolean
  items: Guide[]
  expanded?: boolean
  preview?: boolean
}) {
  const list = useRef<HTMLDivElement>(null)
  const [allShown, setAllShown] = useState(false)
  if (!items.length) return null
  if (expanded && items.length === 1 && hasSteps(items[0])) {
    const topic = items[0]
    return (
      <StepsAnswer key={topic.id} topic={topic} headed={headed} compact={preview}>
        <Basis topic={topic} preview />
      </StepsAnswer>
    )
  }
  if (preview && expanded && items.length === 1)
    return (
      <div className="guide-list">
        <GuidePreview key={guideKey(items[0])} topic={items[0]} />
      </div>
    )
  const overview =
    items.length > 1 &&
    items.every(
      (g) =>
        'job' in g ||
        'time' in g ||
        'portal' in g ||
        hasServiceUpdate(g) ||
        'street' in g ||
        'road' in g ||
        'employment' in g ||
        'payment' in g ||
        'life' in g ||
        'employer' in g ||
        'occupation' in g ||
        'copies' in g ||
        g.id === 'hours-limits' ||
        /^(resident-|tax-|local-tax-)/.test(g.id),
    )
  const panels = () => Array.from(list.current?.querySelectorAll<HTMLDetailsElement>('details.guide') ?? [])
  const update = () => setAllShown(panels().every((d) => d.open))
  function toggleAll() {
    for (const panel of panels()) panel.open = !allShown
    update()
  }
  return (
    <div ref={list} className="guide-list">
      {items.some((g) => g.view === 'tax-annuity-share') && (
        <NoticeComparison key={items.map((g) => g.view ?? g.id).join(',')} />
      )}
      {overview && (
        <div className="guide-overview">
          <strong>{items.length}件の要点</strong>
          <button type="button" className="text-link" onClick={toggleAll}>
            {allShown ? 'すべて閉じる' : 'すべて開く'}
          </button>
        </div>
      )}
      {items.map((g) => (
        <GuideRow key={guideKey(g)} topic={g} overview={overview} expanded={!!expanded} update={update} />
      ))}
    </div>
  )
}
export function ComparedGuide({ record: r }: { record: GuideRecord }) {
  return (
    <div className="guide-view">
      <p className="verified-probe">案内文・資料情報と収録した根拠が一致しました</p>
      <h3>{r.guidance.title}</h3>
      {r.guidance.timing && <p>{r.guidance.timing.join('　')}</p>}
      {r.office ? (
        <>
          <div className="office-receipt">
            <h4>
              {r.office.category} · {r.office.purpose}
            </h4>
            <p>{r.office.contact}</p>
            <p>{r.office.detail}</p>
          </div>
          <details>
            <summary>ほかの選択肢を含む説明</summary>
            <p>{r.guidance.answer}</p>
          </details>
        </>
      ) : (
        <p>{r.guidance.answer}</p>
      )}
      <p>{r.guidance.limit}</p>
      <small>法令基準日 {r.asOf}　個別事案への当てはまりは確認していません。</small>
      {r.references.map((ref, i) => (
        <details key={i}>
          <summary>
            {ref.title}　{ref.label}
            {ref.requestedParagraph ? ' 第' + ref.requestedParagraph + '項' : ''}
          </summary>
          <p className="hash">法令履歴ID　{ref.revision}</p>
          <External href={ref.url}>e-Govで原文を確認</External>
          {ref.paragraphs.map((p) => (
            <p key={p.number}>
              第{p.number}項　{p.text}
            </p>
          ))}
        </details>
      ))}
      <h4>案内の出典</h4>
      <p>取得時の資料情報をこの版の記録と比較しました。外部サイトの現在の内容までは確認していません。</p>
      {r.sources.map((s) => (
        <div key={s.url}>
          <External href={s.url}>{s.title}</External>
          {'locator' in s ? (
            <p>
              {s.checked} 掲載箇所を確認　{s.locator}。配信ファイルは未照合です。
            </p>
          ) : (
            <>
              <p className="hash">
                {s.checked} 取得　SHA-256　{s.sha256}
              </p>
              {'bodySha256' in s && <p className="hash">末尾の配信用タグを除いたSHA-256　{s.bodySha256}</p>}
            </>
          )}
        </div>
      ))}
    </div>
  )
}
