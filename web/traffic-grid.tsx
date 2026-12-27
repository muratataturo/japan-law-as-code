import { useRef, useState, useLayoutEffect, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Bike,
  BookOpen,
  Bus,
  CarFront,
  Check,
  ChevronsUpDown,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  Gauge,
  Info,
  Search,
  TableProperties,
} from 'lucide-react'
import {
  findTrafficEntry,
  isVehicle,
  pointEntries,
  rateEntries,
  roadTables,
  scheduleRefs,
  searchTraffic,
  tariffAt,
  tariffLink,
  tariffVersion,
  trafficMeaning,
  vehicleCodes,
  vehicleHint,
  vehicleInfo,
  vehicleTypes,
  type PointEntry,
  type RateEntry,
  type TariffCell,
  type TrafficEntry,
  type TrafficMode,
  type VehicleType,
} from '../src/traffic-grid.ts'
import { articleLink } from '../src/provision-index.ts'
import { asOf } from '../src/source.ts'
import { External, PageTitle, github } from './ui.tsx'
import './traffic-grid.css'

const landing = '#laws/traffic'
const cash = (n: number) => n.toLocaleString('ja-JP') + '円'
const plural = (n: number) => n + '件'
const full = (entry: TrafficEntry) => ('group' in entry ? '反則金' : '基礎点数')
function Origin({ path, children }: { path: string; children: ReactNode }) {
  return (
    <a className="tg-law" href={articleLink(path)}>
      <BookOpen size={16} aria-hidden />
      {children}
      <ChevronRight size={15} aria-hidden />
    </a>
  )
}
export function TrafficEntrance({ small = false }: { small?: boolean }) {
  return (
    <a className="tg-entrance" href={landing}>
      <span>
        <TableProperties size={21} aria-hidden />
      </span>
      <span>
        <b>交通違反の点数と反則金</b>
        {!small && <small>違反名で調べる ・ 車種別に比較</small>}
      </span>
      <ChevronRight size={19} aria-hidden />
    </a>
  )
}
function Vehicle({ value, onChange }: { value: VehicleType; onChange: (x: VehicleType) => void }) {
  const Icon = value === 'bike' ? Bike : value === 'large' ? Bus : CarFront
  return (
    <label className="tg-vehicle">
      <Icon aria-hidden size={19} />
      <select
        aria-label="反則金の車種"
        value={value}
        onChange={(e) => {
          const k = e.currentTarget.value
          if (isVehicle(k)) onChange(k)
        }}
      >
        {vehicleCodes.map((v) => (
          <option key={v} value={v}>
            {vehicleTypes[v]}
          </option>
        ))}
      </select>
      <ChevronsUpDown size={15} aria-hidden />
    </label>
  )
}
function LegalNote() {
  return (
    <details className="tg-note">
      <summary>
        <Info size={16} aria-hidden />
        反則金・罰金・点数の違い
        <ChevronDown size={18} aria-hidden />
      </summary>
      <ul>
        <li>
          青切符の対象となる反則行為の金額です。刑事罰の罰金、駐車違反で使用者が納付する放置違反金は別の制度です。
        </li>
        <li>
          点数は違反の種類ごとの基礎点数です。事故の付加点数や過去の違反、酒気帯びとの組合せなどで扱いが変わります。免停・取消しはこの数字だけでは決まりません。
        </li>
        <li>
          同時に複数の種別に当たる場合、施行令別表第二の備考一の1では最も高い点数を使います。複数の金額をそのまま足した請求額も算出しません。
        </li>
        <li>
          16歳未満、必要な免許がない場合、一定の酒気帯び、当該違反で交通事故を起こした場合などは、反則者から除かれます。自転車の違反自体には免許の点数が付きません。危険な違反で停止処分を受ける場合があります。
        </li>
      </ul>
      <div className="tg-links">
        <Origin path="traffic.125.2">反則者の定義</Origin>
        <External href={scheduleRefs.bicycle}>自転車と免許</External>
        <External href={scheduleRefs.period}>点数計算の原則</External>
      </div>
    </details>
  )
}
function CellScore({ cell: c }: { cell: TariffCell }) {
  if (c.restricted) return <span className="tg-none">保留</span>
  if (c.excluded) return <span className="tg-none">区分外</span>
  if (c.vehicle === 'bike') return <span className="tg-none">点数なし</span>
  if (c.score === undefined) return <span className="tg-none">掲載なし</span>
  return <>{c.score}点</>
}
function CellYen({ cell: c }: { cell: TariffCell }) {
  if (c.restricted) return <span className="tg-none">通行不可</span>
  return c.yen === undefined ? <span className="tg-none">掲載なし</span> : <>{cash(c.yen)}</>
}
const examples = ['車間', '速度超過', '信号', '一時停止', 'スマホ', '駐車', 'ウインカー']
function Choices({ mode, term, change }: { mode: TrafficMode; term: string; change: (s: string) => void }) {
  return (
    <div className="tg-tags" role="group" aria-label="よく調べる違反">
      {examples
        .filter((s) => searchTraffic(mode, s).length)
        .map((s) => (
          <button key={s} type="button" aria-pressed={term === s} onClick={() => change(term === s ? '' : s)}>
            {s}
          </button>
        ))}
    </div>
  )
}
function EntryLink({ entry, vehicle }: { entry: TrafficEntry; vehicle: VehicleType }) {
  const tariff = 'group' in entry ? tariffAt(entry, vehicle) : undefined
  return (
    <a className="tg-link" id={'entry-' + entry.code} href={tariffLink(entry, tariff ? vehicle : undefined)}>
      <div>
        <b>{entry.name}</b>
        <span>
          {'group' in entry
            ? '第六 ・ ' + entry.group.ordinal
            : '第二 ・ ' + (entry.part === 1 ? '一般' : '特定') + '違反行為'}
        </span>
      </div>
      <div className="tg-value">
        {tariff ? <CellScore cell={tariff} /> : 'points' in entry ? entry.points + '点' : ''}
      </div>
      {tariff && (
        <div className="tg-value tg-money">
          <CellYen cell={tariff} />
        </div>
      )}
      <ChevronRight size={16} aria-hidden />
    </a>
  )
}
function SmallPrint({ mode, vehicle }: { mode: TrafficMode; vehicle: VehicleType }) {
  return (
    <div className="tg-reading">
      <p>
        {mode === 'fines'
          ? '認定された違反名で引く参考表です。実際の請求額や個々の違反の成否は決めません。'
          : '車種や免許の状態を当てはめる前の、全区分共通の表です。自転車の違反に免許の点数は付きません。'}
      </p>
      {mode === 'fines' && <p>{vehicleHint[vehicle]} 「掲載なし」を0と読み替えないでください。</p>}
      <LegalNote />
    </div>
  )
}

function PointProof({ entry: p, standalone = false }: { entry: PointEntry; standalone?: boolean }) {
  const Heading = standalone ? 'h2' : 'h3'
  const ords = p.police
  return (
    <div className="tg-proof">
      <Heading>基礎点数の行</Heading>
      <p>
        施行令 別表第二 ・ {p.part === 1 ? '一　一般違反行為' : '二　特定違反行為'} ・ {p.row}行目
      </p>
      <div className="tg-raw">
        <span>{p.name}</span>
        <strong>{p.points}点</strong>
      </div>
      {ords.length > 0 ? (
        <div className="tg-proof-status">
          <Check aria-hidden size={17} />
          <span>警視庁の点数表 {ords.join('・')}行目と一致</span>
        </div>
      ) : (
        <p>警視庁の点数表に同名の行はありません。施行令の値です。</p>
      )}
      <div className="tg-links">
        <Origin path="trafficOrder.33_2.3">別表第二を参照する条文</Origin>
        <External href={scheduleRefs.points}>点数一覧表</External>
      </div>
    </div>
  )
}
function FineProof({ cell: c }: { cell: TariffCell }) {
  const row = c.check
  return (
    <div className="tg-proof">
      <h3>反則金の行</h3>
      <p>
        施行令 別表第六 ・ {c.entry.group.ordinal} ・ {c.entry.name}
      </p>
      {c.restricted && (
        <p>
          以下は原表の記載です。この車種での高速道路の通行や、個別の反則金の適用を認めるものではありません。
        </p>
      )}
      {c.source && !c.excluded && (
        <div className="tg-raw">
          <span>{c.source.vehicle}</span>
          <strong>{c.source.amount}</strong>
        </div>
      )}
      {row ? (
        <div className="tg-proof-status">
          {c.corroborated ? <Check size={17} aria-hidden /> : <Info size={17} aria-hidden />}
          <span>
            警視庁の{row.set === 'fines' ? '反則金表' : '駐停車表'} {row.ordinal}行目 ・ {row.column + 1}列目
            {c.excluded ? 'は「＊」です。' : c.corroborated ? 'の ' + row.value + '千円と一致' : 'を要確認'}
          </span>
        </div>
      ) : (
        <p>この車種に対応する警視庁の照合行がありません。施行令のみの参照です。</p>
      )}
      <div className="tg-links">
        <Origin path="trafficOrder.45.1">反則金の額を定める条文</Origin>
        <External href={scheduleRefs.fines}>反則金一覧表</External>
      </div>
    </div>
  )
}
function ProofFooter() {
  return (
    <details className="tg-note tg-evidence">
      <summary>
        <ClipboardCheck size={17} aria-hidden />
        照合した資料と範囲
        <ChevronDown size={17} aria-hidden />
      </summary>
      <p>
        施行令の反則行為{tariffVersion.names}種類のうち{tariffVersion.matched}
        種類について、警視庁のCSVの数値と照合しました。環状交差点の3種類には対応行がありません。行番号は見出しを除いたデータ行の順です。
      </p>
      <div className="tg-verify">
        {(['fines', 'parking', 'points'] as const).map((k) => (
          <div key={k}>
            <div>
              <External href={roadTables.police[k].url}>
                {k === 'fines' ? '反則金' : k === 'parking' ? '駐停車' : '基礎点数'} CSV
              </External>
              <b>
                {k === 'fines'
                  ? tariffVersion.rateCells + 'セル'
                  : k === 'parking'
                    ? tariffVersion.parkingCells + 'セル'
                    : tariffVersion.pointRows + '行'}
              </b>
            </div>
            <code>SHA-256 {roadTables.police[k].sha256}</code>
          </div>
        ))}
      </div>
      <p>
        金額表の「＊」は対象の車種に数値の掲載がない印です。基礎点数は通常の点数欄を照合し、併記された酒気帯び点数の列は照合に含めていません。
      </p>
      <div className="tg-links">
        <External href={scheduleRefs.order}>道路交通法施行令</External>
        <External href={scheduleRefs.statute}>道路交通法</External>
        <External href={github('docs/traffic-tables.md')}>検算手順</External>
        <External href={github('data/traffic-tables.json')}>固定データ</External>
      </div>
      <dl>
        {[
          ['道路交通法', roadTables.act.revision],
          ['施行令', roadTables.law.revision],
          ['照合データ SHA-256', tariffVersion.sha256],
        ].map(([title, code]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>
              <code>{code}</code>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
function ByVehicle({ entry, vehicle }: { entry: RateEntry; vehicle: VehicleType }) {
  const c = tariffAt(entry, vehicle)
  return (
    <>
      <div className="tg-answer" aria-label="参照した金額と基礎点数" role="group" aria-live="polite">
        <span>{vehicleTypes[vehicle]} ・ 表の区分</span>
        <div>
          <div>
            <span>反則金</span>
            <strong>
              <CellYen cell={c} />
            </strong>
          </div>
          <div>
            <span>基礎点数</span>
            <strong>
              <CellScore cell={c} />
            </strong>
          </div>
        </div>
        <p>
          {c.restricted
            ? '高速道路を通行できません。この組合せには表の金額や点数を適用しません。'
            : c.excluded
              ? 'この車種の金額を当てはめません。違反名と車両の区分を確かめてください。'
              : vehicleHint[vehicle]}
        </p>
        {!c.excluded && !c.restricted && c.score === undefined && vehicle !== 'bike' && (
          <p>別表第二に対応する基礎点数の行がありません。0点という判定ではありません。</p>
        )}
      </div>
      {c.highway && (
        <div className="tg-motorway">
          <span>高速道路の通行制限</span>
          <p>
            自転車、一般原付、ミニカーや小型二輪車（125cc以下など）は通行できません。
            高速自動車国道では、構造上または牽引のため時速50km以上で走れない自動車も通行できません。
          </p>
          <div className="tg-links">
            <External href={scheduleRefs.express}>警察庁 教則 71頁</External>
            <External href={scheduleRefs.entry}>国土交通省の案内</External>
          </div>
        </div>
      )}
      <section className="tg-compare" aria-label="車種ごとの比較">
        <div>
          <h2>車種ごとの違い</h2>
          <span>車種を選んで比較</span>
        </div>
        <div className="tg-th">
          <span>車種</span>
          <span>点数</span>
          <span>反則金</span>
        </div>
        {vehicleCodes.map((v) => {
          const cell = tariffAt(entry, v)
          return (
            <a key={v} aria-current={vehicle === v ? 'true' : undefined} href={tariffLink(entry, v)}>
              <span>
                {vehicle === v && <Check size={14} aria-hidden />}
                {vehicleTypes[v]}
              </span>
              <span>
                <CellScore cell={cell} />
              </span>
              <span>
                <CellYen cell={cell} />
              </span>
            </a>
          )
        })}
        <p>
          「掲載なし」や「区分外」を0円・0点と扱いません。道路や車種によって、そもそも走行や運転ができない場合があります。
        </p>
      </section>
      <LegalNote />
      <section className="tg-proofs" aria-label="参照した根拠">
        <h2>
          <FileCheck2 size={20} aria-hidden />
          根拠と照合結果
        </h2>
        <FineProof cell={c} />
        {c.points ? (
          <PointProof entry={c.points} />
        ) : vehicle === 'bike' && !c.restricted ? (
          <External href={scheduleRefs.bicycle}>警察庁 ・ 自転車と運転免許</External>
        ) : null}
        <details className="tg-note">
          <summary>
            <TableProperties size={17} aria-hidden />
            法令にある金額の読み方
            <ChevronDown size={17} aria-hidden />
          </summary>
          <p>道路交通法の別表第二には金額の上限があります。実際に参照する金額は施行令の別表第六です。</p>
          <p>{vehicleInfo(vehicle)}</p>
          <div className="tg-links">
            <Origin path="traffic.125.3">反則金の定義</Origin>
            <External href={scheduleRefs.statute}>道路交通法 別表第二</External>
          </div>
        </details>
      </section>
    </>
  )
}

function Focus({ entry, vehicle }: { entry: TrafficEntry; vehicle: VehicleType }) {
  const meaning = trafficMeaning(entry)
  return (
    <div className="tg-view">
      <a className="tg-back" href={landing}>
        <ArrowLeft size={16} aria-hidden />
        検索結果に戻る
      </a>
      <span className="tg-kicker">
        {full(entry)}の参照 ・ {asOf} 時点
      </span>
      <h1>{entry.name}</h1>
      {meaning && (
        <details className="tg-note tg-definition">
          <summary>
            この違反の定義
            <ChevronDown size={17} aria-hidden />
          </summary>
          <p>{meaning.text}</p>
          <small>{meaning.title}</small>
        </details>
      )}
      {'group' in entry ? (
        <ByVehicle entry={entry} vehicle={vehicle} />
      ) : (
        <>
          <div className="tg-answer">
            <span>{entry.part === 1 ? '一般' : '特定'}違反行為の基礎点数</span>
            <strong>{entry.points}点</strong>
            <p>個人の累積点数や処分の判定はしません。自転車の違反に免許の点数は付きません。</p>
          </div>
          <PointProof entry={entry} standalone />
          <LegalNote />
        </>
      )}
      <ProofFooter />
    </div>
  )
}
export function TrafficGrid({ fragment }: { fragment: string }) {
  const [mode, changeMode] = useState<TrafficMode>('fines')
  const [vehicle, select] = useState<VehicleType>('car')
  const [query, set] = useState('')
  const [count, show] = useState(14)
  const previous = useRef('')
  const resultsRef = useRef<HTMLElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const jumpToResults = () => {
    const panel = resultsRef.current
    if (!panel) return
    const el = panel.querySelector<HTMLElement>('.tg-link,.tg-empty button') ?? panel
    el.focus({ preventScroll: true })
    panel.scrollIntoView({ block: 'start' })
  }
  const [, , id, kind, ...rest] = fragment.split('/')
  const entry = id ? findTrafficEntry(id) : undefined
  const active = kind && isVehicle(kind) ? kind : vehicle
  const bad =
    rest.length > 0 ||
    (id !== undefined && !entry) ||
    (kind !== undefined && (!isVehicle(kind) || !entry || !('group' in entry)))
  useLayoutEffect(() => {
    if (entry && !bad) {
      previous.current = entry.code
      changeMode('group' in entry ? 'fines' : 'points')
      if (kind && isVehicle(kind)) select(kind)
    } else if (!bad && previous.current) {
      const target = document.getElementById('entry-' + previous.current)
      if (target) {
        target.focus({ preventScroll: true })
        target.scrollIntoView({ block: 'center' })
      }
      previous.current = ''
    }
  }, [entry, bad, kind])
  const results = searchTraffic(mode, query)
  const values = mode === 'fines'
  const otherMode = values ? 'points' : 'fines'
  const alternative = results.length ? 0 : searchTraffic(otherMode, query).length
  const change = (s: string) => {
    set(s)
    show(14)
  }
  if (bad)
    return (
      <div className="traffic-grid">
        <a href={landing} className="tg-back">
          <ArrowLeft aria-hidden size={17} />
          一覧へ
        </a>
        <h1>この表の行が見つかりません</h1>
      </div>
    )
  if (entry)
    return (
      <div className="traffic-grid">
        <Focus entry={entry} vehicle={active} />
      </div>
    )
  return (
    <div className="traffic-grid">
      <a href="#laws" className="tg-back">
        <ArrowLeft aria-hidden size={17} />
        法令索引
      </a>
      <PageTitle title="交通違反の点数と反則金">
        <span className="tg-kicker">{asOf} 時点</span>
      </PageTitle>
      <a href="#results/traffic" className="tg-back">
        質問ごとに金額と保留の理由を確認する <ArrowRight size={16} aria-hidden />
      </a>
      <section className="tg-filters" aria-label="違反を探す">
        <div className="tg-modes" role="group" aria-label="参照する別表">
          {(['fines', 'points'] as const).map((k) => (
            <button
              type="button"
              aria-pressed={mode === k}
              onClick={() => {
                changeMode(k)
                show(14)
              }}
              key={k}
            >
              {k === 'fines' ? <CarFront size={17} aria-hidden /> : <Gauge size={17} aria-hidden />}
              <span>{k === 'fines' ? '反則金と点数' : '基礎点数'}</span>
              <small>{k === 'fines' ? rateEntries.length : pointEntries.length}</small>
            </button>
          ))}
        </div>
        <div className="tg-bar">
          <div className="tg-query">
            <label>
              <Search aria-hidden size={19} />
              <input
                type="search"
                ref={inputRef}
                enterKeyHint="search"
                onKeyDown={(event) => {
                  if (
                    event.key === 'Enter' &&
                    !event.nativeEvent.isComposing &&
                    event.nativeEvent.keyCode !== 229
                  ) {
                    event.preventDefault()
                    jumpToResults()
                  }
                }}
                aria-label="違反名やキーワードで絞り込む"
                maxLength={96}
                value={query}
                onChange={(e) => change(e.target.value)}
                placeholder="車間、スピード違反、赤信号…"
              />
            </label>
            {query.trim() && (
              <button
                type="button"
                onClick={jumpToResults}
                aria-label={'検索結果へ移動 ' + plural(results.length)}
              >
                {plural(results.length)}
                <ArrowDown size={15} aria-hidden />
              </button>
            )}
          </div>
          {values && <Vehicle value={vehicle} onChange={select} />}
        </div>
        <Choices mode={mode} term={query} change={change} />
        <SmallPrint mode={mode} vehicle={vehicle} />
      </section>
      <section className="tg-list" ref={resultsRef} tabIndex={-1} aria-label="検索結果" data-mode={mode}>
        <div className="tg-count">
          <h2>{values ? vehicleTypes[vehicle] + 'の反則金表' : '基礎点数表'}</h2>
          <span role="status">{plural(results.length)}</span>
          {query && (
            <button type="button" onClick={() => change('')}>
              絞り込みを解除
            </button>
          )}
        </div>
        {!results.length ? (
          <div className="tg-empty">
            <Search size={22} aria-hidden />
            <h3>一致する違反名がありません</h3>
            <p>
              {alternative
                ? '同じ条件で、もう一方の表に該当する行があります。'
                : '短い語や正式名称で検索し直してください。'}
            </p>
            <button
              type="button"
              onClick={() => {
                if (alternative) {
                  changeMode(otherMode)
                  show(14)
                  requestAnimationFrame(jumpToResults)
                } else {
                  change('')
                  inputRef.current?.focus()
                }
              }}
            >
              {alternative
                ? (values ? '基礎点数' : '反則金') + 'の' + plural(alternative) + 'を見る'
                : '条件を消して検索し直す'}
              <ArrowRight size={16} aria-hidden />
            </button>
          </div>
        ) : (
          <>
            <div className="tg-columns">
              <span>違反の種類</span>
              <span>点数</span>
              {values && <span>反則金</span>}
            </div>
            {results.slice(0, count).map((e) => (
              <EntryLink key={e.code} entry={e} vehicle={vehicle} />
            ))}
            {results.length > count && (
              <button className="tg-more" type="button" onClick={() => show(count + 20)}>
                次の{Math.min(results.length - count, 20)}件を表示
                <ChevronDown aria-hidden size={17} />
              </button>
            )}
          </>
        )}
      </section>
      <ProofFooter />
    </div>
  )
}
