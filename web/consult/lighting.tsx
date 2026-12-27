import { useId, useState } from 'react'
import {
  BookOpen,
  Check,
  CloudRain,
  CarFront,
  Moon,
  ParkingSquare,
  Sun,
  ArrowUpRight,
  Lightbulb,
} from 'lucide-react'
import { decide } from '../../src/registry.ts'
import { lightingIds } from '../../src/router/lighting.ts'
import { lightingReadings } from '../../src/rules/lighting.ts'
import type { Decision, Facts } from '../../src/engine.ts'
import { External } from '../ui.tsx'
import './lighting.css'

export const showLighting = (d: Decision) => lightingIds.has(d.rule) && d.status === 'calculated'
function tag(d: Decision) {
  const v = d.values
  switch (d.rule) {
    case 'carlamp':
      return v.lampDuty ? '点灯が必要' : 'この条件では対象外'
    case 'parklamp':
      return v.lit ? '点灯済み' : v.parkLamp ? '要点灯' : '対象外・例外'
    case 'lowbeam':
      return v.dimMethod === 'switch'
        ? '上向きを切替え'
        : v.dimMethod === 'dip'
          ? '減光・下向き'
          : v.dimMethod === 'below'
            ? '1万cd以下'
            : '場面の対象外'
    default:
      return v.sprayDuty ? '泥はねを防止' : '対象路面ではない'
  }
}
const icon = (id: string) =>
  id === 'lowbeam' ? Lightbulb : id === 'mudsplash' ? CloudRain : id === 'parklamp' ? ParkingSquare : CarFront
export function LightingBadge({ d }: { d: Decision }) {
  const Pic = icon(d.rule)
  return (
    <span className="badge blue">
      <Pic size={15} aria-hidden />
      {tag(d)}
    </span>
  )
}

type Compare = {
  label: string
  setting: string
  ref: string
  clause: string
  edge?: number
  levels?: string[]
  facts: (n: number) => Facts
  explain: (step: number) => string
}
const street = '一般道',
  fast = '高速道路等'
function road(high: boolean, tunnel: boolean): Compare {
  const edge = high ? 200 : 50,
    lightRoad = high ? 'fast' : 'street'
  return {
    label: (tunnel ? '夜の' : '昼の') + (high ? '高速等' : '一般道'),
    setting:
      (high ? '高速自動車国道・自動車専用道路' : street) +
      (tunnel ? ' ／ 夜のトンネル内の照明' : ' ／ 昼間の暗い場所'),
    ref: tunnel ? '18/1' : '19/1',
    clause: tunnel ? '第18条1項' : '第19条',
    edge,
    levels: [edge - 1, edge, edge + 1].map((n) => n + 'm'),
    facts: (n) =>
      tunnel
        ? {
            lightTime: 'night',
            lampTunnel: 'lit',
            lightRoad,
            lampAhead: n,
            ...(n < edge ? { lampVehicle: 'car' } : {}),
          }
        : { lightTime: 'dark', lightRoad, darkRange: n, ...(n <= edge ? { lampVehicle: 'car' } : {}) },
    explain: (k) =>
      tunnel
        ? k < 0
          ? '照明で明瞭に見える距離が' + edge + 'mに届きません。'
          : '照明で前方' + edge + 'mまで明瞭に見える例外です。トンネルを出るときは再確認してください。'
        : k > 0
          ? '視界が' + edge + 'mを超えました。暗いときは早めに点灯してください。'
          : '昼でも、暗くて視界が' + edge + 'm以下なら点灯します。ちょうど' + edge + 'mも含みます。',
  }
}
function stopped(place: 'none' | 'lit' | 'sign' | 'fast'): Compare {
  const motor = place === 'fast'
  const where = {
    none: '照明・器材の例外なし',
    lit: '照明で後方50mから明瞭',
    sign: '夜間用の停止表示器材を適切に設置',
    fast: '所定の停止表示器材を設置',
  }[place]
  return {
    label: { none: '一般道', lit: '照明あり', sign: '表示あり', fast }[place],
    setting: '夜の' + (motor ? '高速道路等' : '一般道') + ' ／ ' + where,
    ref: '18/2',
    clause: '第18条2項',
    edge: 550,
    levels: ['5.49m', '5.50m', '5.51m'],
    facts: (n) => ({
      lightTime: 'night',
      parkType: 'car',
      parkWidth: n,
      ...(n < 550
        ? {}
        : {
            lightRoad: motor ? 'fast' : 'street',
            parkEquip: 'none',
            ...(motor ? {} : { parkPlace: place }),
          }),
    }),
    explain: (k) =>
      k < 0
        ? 'この規定の幅員5.5mに届きません。車が見えるよう、安全を確保してください。'
        : motor
          ? '高速自動車国道・自動車専用道路では停止表示器材を置いても、駐停車時の灯火が必要です。'
          : place === 'none'
            ? '5.5mちょうども対象です。歩道等の区別があれば、車道の幅で比べます。'
            : place === 'lit'
              ? '一般道で後方50mから明瞭に見えるだけの照明があるため、例外に当たります。'
              : '一般道で所定の器材を後ろから来る運転者に見やすく置いた例です。',
  }
}
function dim(kind: 'high' | 'basic' | 'moped'): Compare {
  return {
    label: kind === 'high' ? '上向き' : kind === 'basic' ? '他の装備' : '原付',
    setting:
      '夜の行き違い ／ ' +
      (kind === 'high'
        ? '走行用を点灯、すれ違い用あり'
        : kind === 'basic'
          ? '1号以外の自動車の前照灯'
          : '原付の前照灯'),
    ref: '20/1',
    clause: '第20条',
    edge: 10000,
    levels: ['9,999', '10,000', '10,001'],
    facts: (n) => ({ lightTime: 'night', beamTraffic: 'meet', beamKit: kind, beamCd: n }),
    explain: (k) =>
      k <= 0
        ? '1万カンデラを超える区分に入りません。まぶしさを避ける配慮は引き続き必要です。'
        : kind === 'high'
          ? 'すれ違い用前照灯か前部霧灯をつけて、走行用前照灯を消します。'
          : '前照灯の光度を減じるか、照射方向を下向きにします。',
  }
}
function spray(stage: 'before' | 'slowed' | 'happened'): Compare {
  return {
    label: stage === 'before' ? '通る前' : stage === 'slowed' ? '徐行した' : '人にかかった',
    setting: '水たまりを通る場面',
    ref: '71/1',
    clause: '第71条1号',
    facts: () => ({ spraySurface: 'puddle', sprayWhen: stage }),
    explain: () =>
      stage === 'happened'
        ? '実際の対策や飛散の状況、人への影響の確認が必要です。金額や責任はここでは決まりません。'
        : stage === 'slowed'
          ? '徐行は対策の例です。速度を落としたことだけで、必要な配慮を尽くしたとは決まりません。'
          : '泥よけ器や徐行などで泥や水がかからないようにします。対策はこの2つに限られません。',
  }
}
const sets: Record<string, Compare[]> = {
  carlamp: [road(false, false), road(false, true), road(true, false), road(true, true)],
  parklamp: [stopped('none'), stopped('lit'), stopped('sign'), stopped('fast')],
  lowbeam: [dim('high'), dim('basic'), dim('moped')],
  mudsplash: [spray('before'), spray('slowed'), spray('happened')],
}
function start(id: string, f: Facts) {
  switch (id) {
    case 'carlamp':
      return (f.lightRoad === 'fast' ? 2 : 0) + (f.lampTunnel === 'lit' ? 1 : 0)
    case 'parklamp':
      return f.lightRoad === 'fast' ? 3 : f.parkPlace === 'sign' ? 2 : f.parkPlace === 'lit' ? 1 : 0
    case 'lowbeam':
      return f.beamKit === 'moped' ? 2 : f.beamKit === 'basic' ? 1 : 0
    default:
      return f.sprayWhen === 'slowed' ? 1 : f.sprayWhen === 'happened' ? 2 : 0
  }
}
function Car({
  right = false,
  lit = true,
  soft = false,
}: {
  right?: boolean
  lit?: boolean
  soft?: boolean
}) {
  return (
    <g transform={right ? 'translate(340 87) scale(-.84 .84)' : 'translate(19 89)'}>
      <path d="M-7 8h102" stroke="#162a33" strokeOpacity=".55" strokeWidth="9" strokeLinecap="round" />
      <path
        d="M2 2v-16q1-6 8-7l10-13q3-4 12-4h20q7 0 10 4l15 14 13 3q6 2 6 8v10q-1 4-6 4H8q-6 0-6-3Z"
        fill={right ? '#f0c47a' : '#97ecdc'}
        stroke="#133b43"
        strokeWidth="1.6"
      />
      <path d="M14-21l10-12q2-2 7-2h9v14Zm30-14h9q4 0 7 3l10 11H44Z" fill="#20454e" />
      <path d="M2-9h93v6H2Z" fill="#173743" opacity=".16" />
      <path d="M48-16h6M34-16h3" stroke="#22545d" strokeWidth="2" strokeLinecap="round" />
      <rect x="2" y="-17" width="7" height="7" rx="2" fill={lit ? '#ff694e' : '#56686c'} />
      <path d="M84-17h8l3 3v4h-8l-3-2Z" fill={lit ? '#fffde3' : '#56686c'} />
      {[22, 76].map((x) => (
        <g key={x}>
          <circle cx={x} cy="3" r="10" fill="#152a32" />
          <circle cx={x} cy="3" r="5" fill="#c3d7d7" />
          <circle cx={x} cy="3" r="2.5" fill="#52737c" />
        </g>
      ))}
      {lit && (
        <path
          d={soft ? 'M97-16 121-10M97-9 115 0' : 'M97-17H118M97-11H126'}
          stroke="#fff6be"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      )}
    </g>
  )
}

function StreetScene({
  id,
  mode,
  delta,
  caption,
}: {
  id: string
  mode: number
  delta: number
  caption: string
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const park = id === 'parklamp',
    mud = id === 'mudsplash',
    beam = id === 'lowbeam',
    tunnel = id === 'carlamp' && mode % 2 === 1
  const night = beam || park || tunnel
  const symbol = park
    ? '車道幅'
    : mud
      ? '歩行者のそば'
      : beam
        ? 'すれ違い'
        : tunnel
          ? '照明の下で明瞭な距離'
          : '暗い場所の視界'
  const left = park ? 8 : 118,
    right = park ? 348 : 290 + delta * 24
  return (
    <svg className="li-scene" role="img" viewBox="0 0 360 134" aria-label={symbol + 'の模式図。' + caption}>
      <defs>
        <linearGradient id={uid + 'sky'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#112a3d' : '#749b9f'} />
          <stop offset="1" stopColor={night ? '#35616c' : '#e6f3ed'} />
        </linearGradient>
        <linearGradient id={uid + 'light'}>
          <stop offset="0" stopColor="#fff4b5" stopOpacity=".92" />
          <stop offset="1" stopColor="#fff4b5" stopOpacity=".03" />
        </linearGradient>
        <linearGradient id={uid + 'fog'}>
          <stop offset="0" stopColor="#d9ede9" stopOpacity=".03" />
          <stop offset=".96" stopColor="#d9ede9" stopOpacity=".9" />
        </linearGradient>
      </defs>
      <rect width="360" height="94" fill={`url(#${uid}sky)`} />
      {tunnel ? (
        <g>
          <path d="M0 3H360M0 12H360M0 51H360" stroke="#16333e" strokeWidth="5" />
          {[31, 118, 205, 292].map((x) => (
            <g key={x}>
              <path d={`M${x} 16 h25 l34 70h-94Z`} fill="#ffefb9" opacity=".13" />
              <rect x={x} y="13" width="25" height="5" rx="2" fill="#fff3bc" />
            </g>
          ))}
        </g>
      ) : (
        <>
          {night && <path d="M299 11a13 13 0 1 0 19 16a14 14 0 0 1-19-16" fill="#fff6cf" />}
          <path
            d="M0 60Q32 35 76 45T161 42Q224 13 270 45T360 34V87H0Z"
            fill={night ? '#183744' : '#64868b'}
          />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
            <g key={k} transform={`translate(${k * 44 - 13} ${42 + ((k * 11) % 24)})`}>
              <rect y="0" width="37" height="42" fill={night ? '#15303b' : '#4e747c'} />
              {[4, 14, 24].map((x) => (
                <path
                  key={x}
                  d={`M${x} 6h5v5h-5Z M${x} 17h5v5h-5Z`}
                  fill={night && k % 3 ? '#ffd597' : '#8bb1ad'}
                  opacity={x === 14 ? 0.45 : 0.8}
                />
              ))}
            </g>
          ))}
        </>
      )}
      <path d="M0 81H360V134H0Z" fill="#30464f" />
      <path d="M0 82H360" stroke="#cadaD5" strokeWidth="3" />
      <path d="M0 103H360" stroke="#d4dfde" strokeWidth="1.5" strokeDasharray="16 13" opacity=".48" />
      {park ? (
        <g>
          <path d="M0 90h91m163 0h106" stroke="#d5e4de" strokeWidth="2" strokeDasharray="20 9" />
          <g transform="translate(45 6)">
            <Car lit={false} />
          </g>
          {(mode === 2 || mode === 3) && (
            <g strokeLinejoin="round">
              <path d="M15 99l15-27 15 27Z" stroke="#ff8563" strokeWidth="4" fill="#19343b" />
              <path d="M27 93l3-6 3 6Z" fill="#ffe9bd" />
            </g>
          )}
          {mode === 1 && (
            <>
              <path d="M189 87V27h-34" fill="none" stroke="#cad9db" strokeWidth="3" />
              <path d="M149 30h15l36 56H84Z" fill="#fff0bd" opacity=".23" />
              <rect x="146" y="26" width="21" height="5" rx="2" fill="#fff0bd" />
            </>
          )}
          {/* Width is shown in a separate cross-section, never along the travel direction. */}
          <rect x="228" y="9" width="122" height="94" rx="9" fill="#142d39" stroke="#9fbab9" />
          <path d="M235 23H343V92H235Z" fill="#48626b" />
          <path d="M244 23V92M334 23V92" stroke="#cad9d5" strokeWidth="4" />
          <path d="M289 23V92" stroke="#cad9d5" strokeWidth="2" strokeDasharray="7 6" />
          <path
            d="M251 56H327M257 50l-6 6 6 6M321 50l6 6-6 6"
            fill="none"
            stroke="#fff4ac"
            strokeWidth="2.5"
          />
        </g>
      ) : (
        <>
          <path
            d={beam ? 'M113 72L260 93H164L113 80Z' : 'M113 72L292 52V99L113 80Z'}
            fill={`url(#${uid}light)`}
          />
          <Car soft={beam} />
          {beam && <Car right soft />}
        </>
      )}
      {mud ? (
        <g>
          <path d="M111 99q28-5 52-2t72 2q10 7-66 6t-58-6" fill="#91c6d0" />
          <path d="M158 100h18m5 1h13M125 100h7" stroke="#f4fbfa" strokeWidth="2" strokeLinecap="round" />
          <g stroke="#17323a" strokeWidth="5" strokeLinecap="round">
            <circle cx="290" cy="44" r="5" fill="#ffe8b1" />
            <path d="M290 55v17l-9 19m9-19 9 19m-10-32-9 9m10-9 11 9" fill="none" />
            <path d="M290 56v15" strokeWidth="10" stroke="#ffbc73" />
          </g>
          {Array.from({ length: 32 }, (_, i) => (
            <path
              key={i}
              d={`M${(i * 43 + 7) % 367} ${(i * 17 + 22) % 60}l-4 8`}
              stroke="#f2f8fe"
              strokeWidth="1.35"
              opacity=".53"
            />
          ))}
        </g>
      ) : null}
      {!night && !mud && <rect x="120" width="240" height="102" fill={`url(#${uid}fog)`} />}
      {id === 'carlamp' && (
        <>
          <path d={`M${right} 34V110`} stroke="#fef7cd" strokeWidth="2.2" strokeDasharray="4 3" />
          <path d={`M${right - 4} 28h8l-4 7Z`} fill="#fef7cd" />
          <path d={`M${left} 108v11m0-5H${right}m0-6v11`} fill="none" stroke="#f3f7de" strokeWidth="1.8" />
        </>
      )}
      <text
        x={park ? 290 : 180}
        y={park ? 124 : beam || mud ? 124 : 130}
        textAnchor="middle"
        fontWeight="650"
        fontSize="14"
        fill="#f3f9f8"
      >
        {symbol}
      </text>
      <text x="12" y="125" fontSize="13" fill="#c7d9dd">
        模式図
      </text>
    </svg>
  )
}

const headings: Record<string, string> = {
  carlamp: '昼の視界と夜の照明を比べる',
  parklamp: '幅員5.5mと例外の条件',
  lowbeam: '光度が1万カンデラを超えたら？',
  mudsplash: '泥や水を飛ばさないために',
}
function CompareLight({ d, f }: { d: Decision; f: Facts }) {
  const id = d.rule,
    drive = id === 'carlamp',
    park = id === 'parklamp',
    beam = id === 'lowbeam',
    mud = id === 'mudsplash'
  const modeList = sets[id],
    Pic = icon(id)
  const [mode, select] = useState(() => start(id, f))
  const view = modeList[mode]
  const [offset, shift] = useState(() => {
    const value = drive ? (f.lampAhead ?? f.darkRange) : park ? f.parkWidth : f.beamCd
    if (typeof value !== 'number' || !view.edge) return 0
    const delta = value - view.edge
    return Math.abs(delta) === 1 ? delta : 0
  })
  const number = (view.edge ?? 0) + offset
  const given = view.facts(number)
  const demo = decide(id, given)
  const exact =
    Object.keys(given).length === Object.keys(f).length && Object.keys(given).every((k) => given[k] === f[k])
  const source = mud
    ? lightingReadings.splash
    : park && mode === 3
      ? lightingReadings.stop
      : lightingReadings.lamps
  const title = (mud ? '道路交通法' : '施行令') + view.clause
  const condition = drive ? (mode % 2 ? '照明で明瞭な距離' : '視界') : park ? '道路の幅員' : '光度（cd）'
  const caption = view.setting + (view.levels ? '、' + condition + ' ' + view.levels[offset + 1] : '')
  const key = drive
    ? '普通車・けん引なし'
    : park
      ? '普通車・消灯中'
      : beam
        ? '妨げるおそれあり'
        : '運転者の注意'
  const ref = '#laws/text/' + (mud ? 'traffic/' : 'trafficOrder/') + view.ref
  return (
    <section aria-label="相談とは別の比較例" className="li-panel">
      <header>
        <span>
          <Pic size={15} aria-hidden />
          比較例
        </span>
        <span>{key}</span>
      </header>
      <h3>{headings[id]}</h3>
      <div role="group" aria-label="場面を比べる" className="li-select" data-count={modeList.length}>
        {modeList.map((item, i) => (
          <button
            type="button"
            key={item.label}
            aria-pressed={mode === i}
            onClick={() => {
              select(i)
              shift(0)
            }}
          >
            {drive && (i % 2 ? <Moon aria-hidden size={15} /> : <Sun aria-hidden size={15} />)}
            {item.label}
          </button>
        ))}
      </div>
      <div className="li-inside">
        <div className="li-chart">
          <StreetScene id={id} mode={mode} delta={offset} caption={caption} />
          {view.levels && (
            <>
              <div className="li-unit">
                <span>{condition}</span>
                <small>
                  {beam
                    ? '1万を超えるか'
                    : park
                      ? '5.5m以上'
                      : view.edge + 'm' + (mode % 2 ? 'まで明瞭' : '以下')}
                </small>
              </div>
              <div role="group" className="li-level" aria-label={condition + 'を比べる'}>
                {view.levels.map((label, i) => (
                  <button
                    type="button"
                    key={label}
                    aria-pressed={i === offset + 1}
                    onClick={() => shift(i - 1)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div aria-live="polite" aria-atomic="true" className="li-story">
          <p>{view.setting}</p>
          <strong>{demo.headline}</strong>
          <p>{view.explain(offset)}</p>
          <div className="li-ref">
            <a href={ref}>
              {title} <ArrowUpRight size={14} aria-hidden />
            </a>
            <External href={source.url}>
              <BookOpen size={14} aria-hidden />
              教則 {mud ? 47 : park && mode === 3 ? 75 : 68}頁
            </External>
          </div>
        </div>
      </div>
      <footer>
        {exact ? (
          <span>
            <Check size={15} aria-hidden />
            この例は判定条件と一致
          </span>
        ) : null}
        比較例の変更は回答やログに影響しません。
      </footer>
    </section>
  )
}
export function LightingResult({ d, f }: { d: Decision; f: Facts }) {
  if (!lightingIds.has(d.rule) || !['calculated', 'review'].includes(d.status)) return null
  return <CompareLight d={d} f={f} key={d.rule + JSON.stringify(f)} />
}
