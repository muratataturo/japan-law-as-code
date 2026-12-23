import { useState } from 'react'
import { ChevronDown, Search, MapPin, Check, Minus, Clock3, Moon, Warehouse } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { areaFor, categories, oldPlaces } from '../../src/rules/garage-districts.ts'
import './roadside.css'

type Reply = (value: string) => void
const districtsByPrefecture = Array.from(new Set(oldPlaces.map((p) => p.prefecture)))
const usage: Record<string, string> = {
  garageproof: '登録車の証明について、使用の本拠',
  garagekei: '軽の届出について、使用の本拠',
  roadtime: '保管場所法11条について、道路上の行為地',
}
function AreaRows({ registered, light, road }: { registered: boolean; light: boolean; road: boolean }) {
  const rows = [
    ['登録車の証明', registered],
    ['軽の届出', light],
    ['路上保管・長時間駐車', road],
  ] as const
  return (
    <ul className="district-rows">
      {rows.map(([k, v]) => (
        <li key={k}>
          <span>{k}</span>
          <b data-within={v}>
            {v ? <Check /> : <Minus />}
            {v ? '地域内' : '地域外'}
          </b>
        </li>
      ))}
    </ul>
  )
}
function Finder({ rule, reply }: { rule: string; reply: Reply }) {
  const [filter, setFilter] = useState('')
  const [district, setDistrict] = useState('')
  const query = filter.normalize('NFKC').replace(/\s/g, '')
  const matches = oldPlaces.filter((p) => p.label.includes(query))
  const zone = areaFor(district)
  const lookup = rule === 'garagearea'
  const specific =
    zone && (rule === 'garageproof' ? zone.registered : rule === 'garagekei' ? zone.light : zone.road)
  return (
    <div className="district-finder">
      <strong>
        <MapPin size={17} />
        2000年6月1日当時の一覧
      </strong>
      <p>
        {lookup
          ? '別表第一の31村・別表第二の247市を検索できます。都道府県名や当時の市村名だけを入力してください。'
          : usage[rule] +
            'を調べます。現在の市名だけで判断できない場合は、当時の区域を警察署に確認してください。'}
      </p>
      <label className="district-search">
        <Search size={17} />
        <input
          type="search"
          autoComplete="off"
          maxLength={30}
          value={filter}
          placeholder="例　新潟県、大里村"
          aria-label="当時の都道府県、市、村で絞り込む"
          onChange={(e) => {
            setFilter(e.target.value)
            setDistrict('')
          }}
        />
        <span aria-live="polite">{matches.length}件</span>
      </label>
      <label className="district-options">
        <select
          value={lookup ? '' : district}
          aria-label="当時の区域を一覧から選ぶ"
          onChange={(e) => {
            const next = e.target.value
            if (lookup && next) reply(next)
            else setDistrict(next)
          }}
        >
          <option value="">当時の区域を選ぶ</option>
          <optgroup label="区域を確認済みの場合">
            {Object.entries(categories).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </optgroup>
          {districtsByPrefecture.map((pref) => {
            const names = matches.filter((p) => p.prefecture === pref)
            return names.length ? (
              <optgroup key={pref} label={pref}>
                {names.map((p) => (
                  <option value={p.label} key={p.label}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
            ) : null
          })}
        </select>
        <ChevronDown size={18} />
      </label>
      {query && !district && matches.length < 5 && matches.length > 0 && (
        <div className="district-picks">
          {matches.map((m) => (
            <button
              type="button"
              key={m.label}
              onClick={() => (lookup ? reply(m.label) : setDistrict(m.label))}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      {!matches.length && !district ? (
        <p role="status" className="district-warning">
          一覧に一致する市・村がありません。合併前の名称や当時の区域が未確認なら「当時の区域が不明」を選んでください。検索だけで地域外とは決まりません。
        </p>
      ) : district ? null : (
        <p>
          町・特別区は区域の種類で選びます。別表にない市・村は、当時の名称を確認してから選択してください。
        </p>
      )}
      {!lookup && zone && (
        <div className="district-found" aria-live="polite">
          <strong>{zone.basis}</strong>
          <AreaRows {...zone} />
          <p>
            この回答では地域の内外を記録します。区域名も含めて検証するには「車庫証明の適用地域」の判定を使います。
          </p>
          <button
            className="button primary"
            type="button"
            onClick={() => reply(specific ? 'inside' : 'outside')}
          >
            {specific ? '適用地域内' : '適用地域外'}として回答
          </button>
        </div>
      )}
      {!lookup && district === 'unknown' && (
        <button type="button" className="button" onClick={() => reply('unknown')}>
          未確認として回答
        </button>
      )}
    </div>
  )
}
export function DistrictHelp({ rule, name, reply }: { rule: string; name: string; reply: Reply }) {
  if (rule === 'garagearea' && name === 'district') return <Finder rule={rule} reply={reply} />
  if (name !== 'zone' || !Object.hasOwn(usage, rule)) return null
  return (
    <details className="district-tools">
      <summary>
        <MapPin size={17} />
        対象地域を一覧で確認する
        <ChevronDown size={16} />
      </summary>
      <Finder key={rule} rule={rule} reply={reply} />
    </details>
  )
}
const display = (m: number) => String(Math.floor(m / 60)) + '時間' + (m % 60 ? (m % 60) + '分' : '')
export function RoadsideResult({ d, facts }: { d: Decision; facts: Facts }) {
  if (d.rule === 'garagearea' && d.status === 'calculated') {
    return (
      <section className="district-board" aria-label="適用地域の比較">
        <strong>2000年6月1日の区域で照合</strong>
        <AreaRows
          registered={d.values.registeredZone === 1}
          light={d.values.lightZone === 1}
          road={d.values.roadZone === 1}
        />
        <p>手続は使用の本拠、路上保管と長時間駐車は道路の場所で決まります。</p>
      </section>
    )
  }
  if (d.rule !== 'roadtime' || d.values.applies !== 1) return null
  if (d.values.storage === 1)
    return (
      <div className="district-board">
        <strong>
          <Warehouse size={18} />
          保管場所としての使用
        </strong>
        <p>車庫代わりにした場合は時間の長さを問いません。</p>
      </div>
    )
  const hasNight = Object.hasOwn(d.values, 'afterDark')
  return (
    <section className="district-board" aria-label="長時間駐車の時間基準">
      <div className="road-clock">
        <Clock3 />
        <span>
          連続した駐車<strong>{display(Number(facts.minutes))}</strong>
        </span>
        <b data-reached={d.values.long === 1}>{d.values.long ? '12時間以上' : '12時間未満'}</b>
      </div>
      {hasNight ? (
        <div className="road-clock">
          <Moon />
          <span>
            日没から日出まで<strong>{display(Number(facts.night))}</strong>
          </span>
          <b data-reached={d.values.afterDark === 1}>{d.values.afterDark ? '8時間以上' : '8時間未満'}</b>
        </div>
      ) : (
        <p>
          {d.values.long
            ? '連続12時間以上で該当するため、夜間の時間は判定していません。'
            : '駐車全体が8時間未満のため夜間の内訳は不要です。'}
        </p>
      )}
    </section>
  )
}
