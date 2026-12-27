import type { Facts } from '../engine.ts'
import { dimensions } from './cycle-inputs.ts'

// kW→W and multiples→% must be exact. Never round a value onto a legal threshold.
function scaled(token: string, places: number) {
  const [whole, fraction = ''] = token.split('.')
  if (fraction.length > places && /[1-9]/.test(fraction.slice(places))) return
  const n = Number(whole + fraction.slice(0, places).padEnd(places, '0'))
  if (Number.isSafeInteger(n)) return n
}
export function measurement(s: string, unit: string) {
  if (unit === 'km/h') {
    const v = /^(?:時速|毎時)?(\d{1,3})(?:kph|km(?:\/[h時]|毎時)?|キロ(?:メートル)?(?:毎時)?)?$/i.exec(s)
    if (v) return Number(v[1])
  }
  if (unit === 'W') {
    const v = /^(?:定格(?:出力)?(?:は|が)?)?(\d{1,7}(?:\.\d+)?)(kW|キロワット|W|ワット)?$/i.exec(s)
    if (v) return scaled(v[1], /^(?:k|キロ)/i.test(v[2] ?? '') ? 3 : 0)
  }
  if (unit === '%') {
    const v = /^(?:人力の)?(\d{1,5}(?:\.\d+)?)(倍|%|パーセント)?$/.exec(s)
    if (v) return scaled(v[1], v[2] === '倍' ? 2 : 0)
  }
}

type Convert = (token: string) => number | undefined
function record(f: Facts, key: string, v: number | undefined, min: number, max: number) {
  if (v !== undefined && v >= min && v <= max) f[key] = v
}
function speed(s: string, top: boolean) {
  if (!top && /平均|最高速|最大速|定格|制限速|規制速|上限速度|航続|走行距離|風速/.test(s)) return
  const match = [
    ...s.matchAll(
      /(?<![\d.,+\-−/])(?:時速\d+(?:\.\d+)?(?:km(?:\/h)?|キロ(?:メートル)?)?|\d+(?:\.\d+)?(?:km\/h|キロ毎時|km毎時))(?![\da-z./]|まで|から|弱|強|と\d|か\d|、\d|より)/gi,
    ),
  ]
  if (match.length !== 1) return
  const v = match[0]
  if (top && !/(?:最高速(?:度)?|最大速度)(?:は|が|:|=|の)?$/.test(s.slice(0, v.index))) return
  if (/(?:\d+(?:\.\d+)?(?:km|キロ)|時速\d+)(?:から|や|と|か|、|又は)(?:時速)?\d+/i.test(s)) return
  return measurement(v[0], 'km/h')
}

export function mobilityFacts(id: string, s: string, cm: Convert): Facts {
  const f: Facts = {}
  if (
    /[±+−-]\d|\d[-－÷/]\d|別の(?:車|自転車)|複数台|[二2]台|友達と|友人と|より(?:大き|小さ|速|遅)|四捨五入/.test(
      s,
    )
  )
    return f
  if (id === 'assistlimit' || id === 'assistcheck') {
    record(f, 'assistSpeed', speed(s, false), 1, 200)
    if (/(?:二|2)輪(?!駆動)/.test(s) && !/[三四34]輪|リヤカー|リアカー|けん引|牽引/.test(s))
      f.assistKind = 'ordinary'
    if (
      id === 'assistcheck' &&
      !/総駆動力|合計|電池|残量|充電|勾配|傾斜|割引|パワーアップ|増加|アップ|重さ|出力比|比べる|の例/.test(s)
    ) {
      const matches = [...s.matchAll(/(?<![\d.,+\-−/])\d+(?:\.\d+)?(?:倍|%|パーセント)/g)]
      if (
        matches.length === 1 &&
        /(?:人(?:力|の力)|補助(?:力|比率|率)?|アシスト(?:力|比率|率)?)(?:に対し(?:て)?|の|が|は|=|:|で|を){0,2}\d+(?:\.\d+)?(?:倍|%|パーセント)|\d+(?:\.\d+)?(?:倍|%|パーセント)(?:の)?(?:補助|アシスト)/.test(
          s,
        ) &&
        !/(?:倍|%|パーセント)(?:まで|から|より|か\d|と\d)/.test(s)
      )
        record(f, 'assistPercent', measurement(matches[0][0], '%'), 0, 10000)
    }
  }
  if (id === 'smallmotor') {
    const d = dimensions(s, cm)
    if (d.longCm) f.motorLength = d.longCm
    if (d.wideCm) f.motorWidth = d.wideCm
    if (
      !/最大出力|ピーク|バッテリー|充電器/.test(s) &&
      s.match(/(?:\d)(?:k?W|(?:キロ)?ワット)/gi)?.length === 1
    ) {
      const watts =
        /(?:定格(?:出力)?)(?:は|が|:|=|の)?(\d+(?:\.\d+)?(?:k?W|(?:キロ)?ワット))(?![a-z.\d]|から|まで|強|弱|より)/i.exec(
          s,
        )
      if (watts) record(f, 'motorWatts', measurement(watts[1], 'W'), 1, 1000000)
    }
    record(f, 'motorTop', speed(s, true), 1, 999)
  }
  if (id === 'smallage') {
    const ages = [...s.matchAll(/(?<![\d./])(\d{1,3})[歳才]/g)]
    if (
      ages.length === 1 &&
      !/両親|祖父|祖母|母親|父親|同乗|親子|友人|友達|兄弟|姉妹|何[歳才]|[歳才](?:から|まで|と\d|か\d|、\d)|\d+(?:か|と|、)\d+[歳才]/.test(
        s,
      )
    )
      record(f, 'riderAge', Number(ages[0][1]), 0, 130)
    if (
      /特定小型原(?:付|動機付自転車)(?:と|であることを)確認済み/.test(s) &&
      !/一般原付|に該当|車両区分は|他の|異なる/.test(s)
    )
      f.smallClass = 'small'
  }
  // Neither the current speed nor the name of a "sidewalk mode" proves
  // that the limiter, flashing indicator, body and signs meet the tests.
  if (id === 'smallwalk') {
    if (
      /(?:最高速度)?表示灯(?:は|が)?点滅(?:していない|しない)(?:状態|まま|場合|ので|[。?、]|$)/.test(s) &&
      !/点滅している|点滅する/.test(s)
    )
      f.slowMode = 'dark'
    if (
      /(?:通行可|通行を認める)(?:の)?標識(?:等)?(?:が|は)?(?:ない|なし)(?:歩道|場合|ので|[。?、]|$)/.test(
        s,
      ) &&
      !/標識(?:等)?(?:が|は)?ある/.test(s)
    )
      f.walkPermit = 'no'
  }
  if (id === 'pedaluse' && !/使わ|できる|走れる|乗れる|専用|可能|やめ|した後|てから|次に|たあと/.test(s)) {
    const items = [
      [
        /ペダル(?:だけ|のみ)(?:を|で|の)?(?:こ[いぐ]|漕[いぐ]|走|乗|運転|通行)|人力(?:のみ|だけ)(?:で)?(?:走|漕|こぐ)/,
        'human',
      ],
      [/モーター(?:のみ|だけ)?(?:を使って|で)(?:乗|走|運転)/, 'motor'],
      [/(?:降り|おり)て(?:車両を)?押して歩/, 'push'],
      [/惰性(?:で|走行)/, 'coast'],
    ] as const
    const hits = items.filter(([re]) => re.test(s))
    if (hits.length === 1) f.pedalMotion = hits[0][1]
  }
  return f
}
const kinds = {
  ordinary: ['二輪', '2輪', '二輪車', '一般の二輪', '普通の二輪', '二輪自転車', '2輪車'],
  trailer: ['三輪でけん引装置付きリヤカーをけん引中', '四輪でけん引装置付きリヤカーをけん引中'],
}
export const mobilityReplies: Record<string, Record<string, string[]>> = {
  'assistcheck.assistKind': kinds,
  'assistlimit.assistKind': kinds,
  'smallage.smallClass': {
    small: ['特定小型原付', '特定小型原動機付自転車', '特定小型原付と確認済み'],
    other: ['一般原付', '一般原動機付自転車', '自動車'],
  },
  'smallmotor.motorGear': {
    ready: ['変更不可でクラッチ不要、表示灯あり'],
    change: ['走行中に変更できる', '走行中も切替可能'],
    manual: ['クラッチ操作が必要', 'クラッチが必要'],
    absent: ['表示灯なし', '最高速度表示灯がない'],
  },
  'smallwalk.slowMode': {
    limited: ['点滅し構造上6km/h以下', '点滅かつ構造上時速6km以下'],
    faster: ['点滅するが6km/hを超える'],
    dark: ['点滅しない', '点滅なし', '点滅していない'],
  },
  'smallwalk.safeBody': {
    ready: ['側車・けん引・遠隔操作なし、ブレーキと突起の基準も満たす'],
    tow: ['側車付き', 'けん引中', '牽引中'],
    remote: ['遠隔操作可能'],
    hard: ['ブレーキ操作が困難', '危険な突起あり'],
  },
  'smallwalk.walkPermit': {
    yes: ['通行可の標識あり、禁止指示なし'],
    no: ['通行可の標識なし', '標識等なし'],
    directed: ['警察官から通行禁止の指示あり'],
  },
  'pedaluse.pedalClass': {
    licensed: ['一般原付', '自動車', '一般原動機付自転車'],
    small: ['特定小型原付', '特定小型原動機付自転車'],
  },
  'pedaluse.pedalMotion': {
    human: ['ペダルだけ', 'ペダルのみ', '人力のみ', 'ペダルだけで走行'],
    motor: ['モーターで走行', 'モーターだけで走行'],
    coast: ['乗って惰性走行', '乗って坂道を惰性で下る'],
    push: ['降りて押して歩く', '降りて押し歩き'],
  },
}
