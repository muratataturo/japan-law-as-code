import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  BookOpenCheck,
  CarFront,
  Check,
  ChevronDown,
  Download,
  RotateCcw,
  ShieldCheck,
  Table2,
  TriangleAlert,
} from 'lucide-react'
import { asOf } from '../../src/source.ts'
import {
  scheduleRefs,
  vehicleTypes,
  vehicleCodes,
  vehicleHint,
  type VehicleType,
} from '../../src/traffic-grid.ts'
import { belts, type TrafficLookup, type TrafficSlot } from '../../src/consult/traffic-lookup.ts'
import {
  initialLookup,
  issueTraffic,
  restrictionNote,
  trafficLabels,
  trafficProvisions,
  trafficRow,
  type LookupItem,
  type LookupRequest,
  type TrafficRecord,
  type TrafficRow,
} from '../../src/traffic-record.ts'
import { downloadJson } from '../ui.tsx'
import './traffic-lookup.css'
const cash = (value: number) => value.toLocaleString('ja-JP')
const seatSource = 'https://www.npa.go.jp/bureau/traffic/anzen/seatbelt.html'
const bicycle = '自転車の違反で自動車等の運転免許の点数は付きません。'
const criteria =
  '事故・飲酒・無免許などがない16歳以上の、通常の単独違反を想定した表です。違反の成立や実際の処分は判断しません。'
const limit = '最初の12項目まで表示しています。残りは質問を分けてください。'
function Source({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={14} aria-hidden />
    </a>
  )
}
function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="tl-alert">
      <TriangleAlert aria-hidden size={18} />
      <div>
        <b>{title}</b>
        <p>{children}</p>
      </div>
    </div>
  )
}
const hints: Record<string, string> = {
  警音器吹鳴義務違反: '鳴らす決まりのある場所で鳴らさなかった',
  警音器使用制限違反: '危険を避ける必要などがないのに鳴らした',
  初心運転者等保護義務違反: 'マークを付けた車に幅寄せ・割込みをした',
  初心運転者標識表示義務違反: '自分が表示すべきマークを付けなかった',
  自転車制動装置不良: '自転車のブレーキの不具合',
  '自動車等整備不良（制動装置等）': '自動車・原付などのブレーキの不具合',
  '自動車等整備不良（尾灯等）': '自動車・原付などの尾灯の不具合',
  軽車両整備不良: '整備不良の軽車両。自転車の制動装置は別の行も確認',
  '妨害運転（交通の危険のおそれ）': '通行を妨げる目的で、交通の危険を生じさせるおそれのある方法で違反した',
  '妨害運転（著しい交通の危険）': '高速道路で相手を停止させるなど、著しい危険を生じさせた',
}
function Provisions() {
  const chapters = trafficProvisions()
  return (
    <details className="tl-proof tl-provisions">
      <summary>
        <BookOpenCheck aria-hidden size={16} />
        対象になる人と算定の条文
        <ChevronDown size={16} aria-hidden />
      </summary>
      <div className="tl-detail">
        {chapters.map((x, i) => (
          <details key={x.key}>
            <summary>
              {['反則行為', '反則者と除外事由', '反則金とは', '反則行為の種別と金額', '違反行為の点数'][i]}
              <ChevronDown aria-hidden size={14} />
            </summary>
            <p>
              <Source href={x.url}>{x.label}</Source>
            </p>
            <p>{x.text}</p>
          </details>
        ))}
      </div>
    </details>
  )
}
function Proof({ row }: { row: TrafficRow }) {
  if (!row.entry) return null
  const fee = 'source' in row ? row.source : undefined
  const points = 'points' in row ? row.points : undefined
  return (
    <details className="tl-proof">
      <summary>
        <BookOpenCheck size={16} aria-hidden />
        根拠と原表を見る
        <ChevronDown size={16} aria-hidden />
      </summary>
      <div className="tl-detail">
        {row.meaning && (
          <p>
            <b>{row.meaning.title}</b>
            {row.meaning.text}
          </p>
        )}
        {fee ? (
          <p>
            <b>反則金</b>
            <Source href={fee.link}>
              別表第六　{fee.name}・{fee.vehicleGroup}
            </Source>
            {fee.police && (
              <>
                <br />
                <Source href={fee.police.url}>
                  警視庁{fee.police.kind === 'parking' ? ' 駐車違反の表' : ' 反則金表'}　{fee.police.row}行{' '}
                  {fee.police.column}列
                </Source>
                {'mark' in fee.police
                  ? '　＊（対象外）'
                  : 'thousandYen' in fee.police
                    ? '　' + fee.police.thousandYen + '千円'
                    : ''}
              </>
            )}
          </p>
        ) : (
          !points && <Source href={row.entry.link}>{row.entry.name}の掲載箇所</Source>
        )}
        {points && (
          <p>
            <b>基礎点数</b>
            <Source href={points.link}>別表第二　{points.name}</Source>
            {points.police.map((p) => (
              <span key={p.row}>
                <br />
                <Source href={p.url}>
                  警視庁 点数表　{p.row}行 {p.column}列
                </Source>
                　{p.points}点
              </span>
            ))}
          </p>
        )}
        {row.entry.name.startsWith('警音器') && (
          <Source href="https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=53">
            警察庁　警音器を鳴らす場所
          </Source>
        )}
        {row.entry.name.startsWith('初心運転者') && (
          <Source href="https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=49">
            警察庁　初心運転者などの保護
          </Source>
        )}
        {row.entry.name.startsWith('妨害運転') && (
          <Source href="https://www.npa.go.jp/bureau/traffic/anzen/aori.html">警察庁　妨害運転の区分</Source>
        )}
        {row.entry.name === '座席ベルト装着義務違反' && (
          <Source href={seatSource}>警察庁　後部座席での着用義務</Source>
        )}
        {row.vehicle === 'bike' && <Source href={scheduleRefs.bicycle}>警察庁　自転車のよくある質問</Source>}
        <p className="tl-small">行と列は収録したデータの先頭を1とします。見出しを除きます。</p>
      </div>
    </details>
  )
}
function Amounts({ row }: { row: TrafficRow }) {
  if (row.status === 'motorway')
    return <p>高速道路に通行できない車種です。この欄の金額・点数は示しません。</p>
  if (row.status === 'excluded') return <p>選んだ車種はこの表の対象外です。0円という意味ではありません。</p>
  if (row.status === 'rear-local')
    return (
      <p>
        後部座席での違反にこの基礎点数を使うのは高速道路に限ります。一般道でもシートベルトは着用してください。
      </p>
    )
  if (row.status === 'check-vehicle')
    return <p>車種と座席の条件を確認してください。この点数の適用を保留します。</p>
  if (row.status === 'bicycle') return <p>{bicycle}</p>
  if (row.status === 'seat')
    return <p>後部座席の場合、高速自動車国道・自動車専用道路と一般道で取扱いが変わります。</p>
  if (row.status === 'vehicle' || row.status === 'choice' || row.status === 'held') return null
  const money = row.status === 'tariff' ? row.yen : undefined
  const bike = row.vehicle === 'bike'
  return (
    <>
      <dl className="tl-metrics">
        <div>
          <dt>反則金</dt>
          <dd>
            {money !== undefined ? (
              <>
                <strong>{cash(money)}</strong>円
              </>
            ) : (
              <span>点数表のみ</span>
            )}
          </dd>
        </div>
        <div>
          <dt>基礎点数</dt>
          <dd>
            {row.points ? (
              <>
                <strong>{row.points.points}</strong>点
              </>
            ) : (
              <span>{bike ? '免許点数なし' : '対応行なし'}</span>
            )}
          </dd>
        </div>
      </dl>
      {bike ? (
        <p className="tl-small">{bicycle}</p>
      ) : !row.points ? (
        <p className="tl-small">対応する基礎点数の行を確認できません。0点とは扱いません。</p>
      ) : money === undefined ? (
        <p className="tl-small">
          基礎点数の行を参照しています。反則金や罰金の有無・額はここから決まりません。
        </p>
      ) : null}
    </>
  )
}
function Vehicles({ value, select }: { value?: VehicleType; select: (v: VehicleType) => void }) {
  return (
    <div className="tl-vehicles" role="group" aria-label="車種を選ぶ">
      {vehicleCodes.map((v) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => select(v)}>
          {vehicleTypes[v]}
        </button>
      ))}
    </div>
  )
}
function VehicleChoice({ item, update }: { item: LookupItem; update: (item: LookupItem) => void }) {
  const [editing, setEditing] = useState(false)
  const v = item.vehicle
  const select = (vehicle: VehicleType) => {
    update({ ...item, vehicle })
  }
  if (!v || editing)
    return (
      <div className="tl-field">
        <p>
          <b>どの車種の欄を見ますか？</b>
        </p>
        <Vehicles
          value={v}
          select={(vehicle) => {
            setEditing(true)
            select(vehicle)
          }}
        />
        <p className="tl-small">
          {v ? vehicleHint[v] : '軽自動車は普通車、中型車・準中型車は大型車を選びます。'}
        </p>
        {v && (
          <button type="button" className="tl-close" onClick={() => setEditing(false)}>
            車種の選択を閉じる
          </button>
        )}
      </div>
    )
  return (
    <button
      className="tl-car"
      type="button"
      onClick={() => setEditing(true)}
      aria-label={vehicleTypes[v] + 'の選択を変更'}
    >
      <CarFront size={16} aria-hidden />
      {vehicleTypes[v]}
      <ChevronDown size={16} aria-hidden />
    </button>
  )
}
function Row({
  item,
  row,
  slot,
  change,
  index,
}: {
  item: LookupItem
  row: TrafficRow
  slot?: TrafficSlot
  change?: (item: LookupItem) => void
  index: number
}) {
  const active = !!change && row.status !== 'held'
  const clarify = active && (!slot?.exact || item.codes.length > 1)
  const belt = row.entry?.name === '座席ベルト装着義務違反'
  const title = clarify ? '「' + slot?.label + '」' : (row.entry?.name ?? '種別の候補')
  return (
    <section className="tl-row" aria-label={title}>
      <div className="tl-head">
        <span className="tl-index" aria-hidden>
          {String(index + 1).padStart(2, '0')}
        </span>
        <h3>{title}</h3>
        {!active && item.vehicle && <span className="tl-static">{vehicleTypes[item.vehicle]}</span>}
      </div>
      {clarify && change ? (
        <div className="tl-field">
          <p>{row.options.length === 1 ? '次の違反名で表を見ますか？' : 'どの違反名を調べますか？'}</p>
          <div className="tl-options">
            {row.options.map((opt) => (
              <button
                key={opt.code}
                type="button"
                aria-pressed={item.code === opt.code}
                onClick={() => change({ ...item, code: opt.code })}
              >
                <span>
                  {opt.name}
                  {hints[opt.name] && <small>{hints[opt.name]}</small>}
                </span>
                {item.code === opt.code && <Check size={17} aria-hidden />}
              </button>
            ))}
          </div>
        </div>
      ) : (
        !row.entry && <p>未選択　{row.options.map((o) => o.name).join('、')}</p>
      )}
      {active && change && item.code?.startsWith('f') && <VehicleChoice item={item} update={change} />}
      {active && change && belt && row.status !== 'bicycle' && row.status !== 'check-vehicle' && (
        <div className="tl-field">
          <p>
            <b>どの席で、どの道路ですか？</b>
          </p>
          <div className="tl-options">
            {(Object.keys(belts) as (keyof typeof belts)[]).map((seat) => (
              <button
                type="button"
                key={seat}
                aria-pressed={item.seat === seat}
                onClick={() => change({ ...item, seat })}
              >
                {belts[seat]}
              </button>
            ))}
          </div>
        </div>
      )}
      {!active && item.seat && <p>{belts[item.seat]}</p>}
      {!active && row.status === 'vehicle' && <p>車種の選択待ち</p>}
      <div className="tl-result" aria-live="polite" aria-atomic="true">
        <Amounts row={row} />
      </div>
      <Proof row={row} />
    </section>
  )
}
// Each conversation screen owns its own choices while it is reachable in
// this tab. Identical question text in two independent cases is never a key.
const selections = new WeakMap<object, LookupRequest>()
function Lookup({ source, owner }: { source: TrafficLookup; owner?: object }) {
  const [request, setRequest] = useState(() => (owner && selections.get(owner)) || initialLookup(source))
  useEffect(() => {
    if (owner) selections.set(owner, request)
  }, [owner, request])
  const [error, setError] = useState(false)
  const note = restrictionNote(request)
  const edited = JSON.stringify(request) !== JSON.stringify(initialLookup(source))
  function update(flags: Partial<LookupRequest>) {
    setError(false)
    setRequest({ ...request, ...flags })
  }
  async function save() {
    try {
      const file = await issueTraffic(request)
      downloadJson(file, 'traffic-' + file.sha256.slice(0, 10))
    } catch {
      setError(true)
    }
  }
  return (
    <>
      {!note && <p className="tl-caption">{criteria}</p>}
      {note ? (
        <Note title={note.title}>
          {note.reason}{' '}
          {request.restriction === 'minor' && <Source href={scheduleRefs.bicycle}>警察庁の説明</Source>}
        </Note>
      ) : (
        request.criminal !== 'none' && (
          <Note title="こちらは反則金の表です">刑事罰の罰金額を示すものではありません。</Note>
        )
      )}
      {!request.readTariff && !request.restriction && (
        <button className="tl-accept" type="button" onClick={() => update({ readTariff: true })}>
          反則金・基礎点数の表を見る
        </button>
      )}
      {request.truncated && <p>{limit}</p>}
      {request.items.length > 1 && !note && (
        <p className="tl-separate">各項目を別々に参照します。合算はしません。</p>
      )}
      <div className="tl-rows">
        {request.items.map((item, i) => (
          <Row
            key={i}
            index={i}
            item={item}
            slot={source.slots[i]}
            row={trafficRow(item, !!note)}
            change={(change) => update({ items: request.items.map((x, k) => (i === k ? change : x)) })}
          />
        ))}
      </div>
      <Provisions />
      <div className="tl-actions">
        <button type="button" onClick={save}>
          <Download size={16} aria-hidden />
          参照ログを保存
        </button>
        {edited && (
          <button
            type="button"
            onClick={() => {
              setError(false)
              setRequest(initialLookup(source))
            }}
          >
            <RotateCcw size={15} aria-hidden />
            選択を戻す
          </button>
        )}
        <a href="#laws/traffic">
          表全体を見る
          <ArrowUpRight size={14} aria-hidden />
        </a>
      </div>
      {error && <p role="alert">保存できませんでした。もう一度お試しください。</p>}
      <p className="tl-small">
        質問文を除き、候補・選択・原表の出典をJSONで保存します。<a href="#logs">履歴</a>で照合できます。
      </p>
    </>
  )
}
export function TrafficPanel({
  source,
  owner,
  primary = false,
}: {
  source: TrafficLookup
  owner?: object
  primary?: boolean
}) {
  if (primary)
    return (
      <section className="tl-panel" aria-label="交通違反の原表">
        <div className="tl-label">
          <Table2 size={17} aria-hidden />
          道路交通法施行令<span>{asOf.replaceAll('-', '.')} 基準</span>
        </div>
        <h2 data-ask-focus tabIndex={-1}>
          反則金と基礎点数
        </h2>
        <Lookup key={JSON.stringify(source)} source={source} owner={owner} />
      </section>
    )
  return (
    <details className="tl-panel tl-compact">
      <summary>
        <Table2 size={20} aria-hidden />
        <span>
          <b>反則金と基礎点数を確認</b>
          <small>{source.slots.map((x) => x.label).join('・')}</small>
        </span>
        <ChevronDown size={18} aria-hidden />
      </summary>
      <div className="tl-label">
        道路交通法施行令<span>{asOf.replaceAll('-', '.')} 基準</span>
      </div>
      <Lookup key={JSON.stringify(source)} source={source} owner={owner} />
    </details>
  )
}
export function TrafficReview({ file }: { file: TrafficRecord }) {
  const { request, note, rows } = file.record
  return (
    <section className="tl-panel tl-reviewed">
      <p className="verified-probe">
        <ShieldCheck size={18} aria-hidden />
        {trafficLabels.match}
      </p>
      <div className="tl-label">
        交通違反の原表<span>{file.record.asOf} 基準</span>
      </div>
      {note ? <Note title={note.title}>{note.reason}</Note> : <p>{criteria}</p>}
      {request.truncated && <p>{limit}</p>}
      {request.criminal !== 'none' && <p>刑事罰の金額は対象外です。</p>}
      <div className="tl-rows">
        {rows.map((row, i) => (
          <Row key={i} item={request.items[i]} row={row} index={i} />
        ))}
      </div>
      <Provisions />
      <p className="tl-small">
        保存した選択と原表の一致を照合しました。質問文の解釈・本人の事実関係・作成者は確認できません。
      </p>
    </section>
  )
}
