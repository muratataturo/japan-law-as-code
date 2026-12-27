import type { Facts, Rule } from '../engine.ts'
import { laneIds, laneQuestion } from '../router/lanes.ts'
const other = ['わからない', '不明', '確認できない']
export const laneReplies: Record<string, Record<string, string[]>> = {
  'buslane.busSign': {
    priority: ['優先', '優先レーン', 'バス優先', '路線バス優先', '優先通行帯'],
    only: ['専用', 'バス専用', '専用レーン', '専用通行帯'],
    off: ['時間外', '規制時間外', '指定時間外'],
    other,
  },
  'buslane.busKind': {
    regular: ['普通の車', '普通車', '乗用車', '大型車', '普通自動車', '自動二輪', '自家用車'],
    small: ['小型特殊', '小型特殊自動車'],
    light: ['原付', '一般原付', '自転車', '軽車両', '特定小型原付'],
    eligible: ['指定されたバス', '対象のバス', '対象の路線バス', '指定対象'],
    other,
  },
  'buslane.busReason': {
    plain: ['特になし', '通常', '特別な理由はない', 'ただの直進', '空いているだけ'],
    required: ['左折で寄る必要がある', '法令上必要', '左折のため必要'],
    forced: ['避けられない工事', '工事でやむを得ない', 'ほかに通れない'],
    other,
  },
  'buslane.busFlow': {
    clear: ['すぐ出られるしバスは来ていない', '接近なしで出られる', '混雑も接近もない'],
    blocked: ['入ると出られない', '渋滞で出られない', '混雑で移れない'],
    coming: ['後ろから来た', 'バスが近づいてきた', '後ろからバスが来ている'],
    other,
  },
  'arrowlane.arrowSign': {
    yes: ['指定あり', '標示あり', '指定がある', '標識で指定', '進行方向別の指定あり'],
    no: ['別の規制', '指定なし', '指定されていない'],
    other,
  },
  'arrowlane.arrowVehicle': {
    motor: ['普通車', '自動車', '二輪車', '大型車', '自動二輪', '普通二輪', '小型特殊'],
    straight: ['原付で直進', '一般原付直進'],
    turn: ['原付で左折', '一般原付で右折', '一般原付で左折', '一般原付で曲がる'],
    cycle: ['自転車', '軽車両', '特定小型原付'],
    other,
  },
  'arrowlane.arrowTwo': {
    yes: ['二段階', '二段階右折', '2段階右折'],
    no: ['小回り', '小回り右折', '二段階ではない'],
    other,
  },
  'arrowlane.arrowWhy': {
    none: ['理由なし', '間違えた', '特になし', 'うっかりした', '曲がり忘れた'],
    emergency: ['緊急車両に譲るため', '救急車に道を譲るため', '緊急自動車の優先'],
    works: ['工事でやむを得ない', '避けられない障害物', '通行不能でやむを得ない'],
    other,
  },
  'arrowlane.arrowMatch': {
    aligned: ['指定どおり', '同じ方向', '一致', '指定に従う'],
    different: ['違う', '別の方向', '指定と違う', '不一致', '従わない'],
    rule: ['原則だけ', 'ルールだけ', '原則を確認'],
    other,
  },
  'towlane.towUnit': {
    equipped: ['両方に構造と装置あり', 'どちらも装置あり', '対象の組み合わせ', '両方とも該当'],
    different: ['対象外', 'ロープ', 'ロープけん引', 'ロープでけん引'],
    other,
  },
  'towlane.towRoad': {
    express: ['高速自動車国道で指定なし', '国道の本線で指定なし', '高速自動車国道指定なし'],
    marked: ['高速自動車国道で指定あり', '高速自動車国道指定あり'],
    dedicated: ['自動車専用道の指定区間', '自動車専用道路の指定区間'],
    outside: ['一般道路', '一般道', '自動車専用道の指定区間外', '指定区間外'],
    other,
  },
  'towlane.towCase': {
    plain: ['通常', '通常走行', '特になし', '普通に走る'],
    slow: ['最低速度未満の車を追い越す', '法定最低速度未満の車の追越し', '最低速度未満の車の追い越し'],
    keep: ['進路変更禁止で維持', '第26条の2第3項で維持'],
    yield: ['第40条第2項で譲る', '緊急自動車に一時譲る'],
    forced: ['工事でやむを得ない', 'やむを得ない道路状況'],
    other,
  },
}
function choose(s: string, values: Record<string, RegExp>) {
  const keys = Object.keys(values).filter((k) => values[k].test(s))
  if (keys.length === 1) return keys[0]
}
const motor =
  /普通(?:車|自動車|乗用車)|軽(?:自動車|乗用車)|大型(?:車|自動車)|中型車|自動二輪|普通二輪|二輪自動車|自家用車|一般車|マイカー|乗用車|軽トラ(?:ック)?|ダンプカー/
const moped = /一般(?:原付|原動機付自転車)|新基準原付|50cc(?:の)?原付/
const cycle = /(?<!原動機付|原動機付き)自転車|軽車両|特定小型(?:原付|原動機付自転車)/
const equipment = /小型特殊(?:自動車)?/
const unclear =
  /どっち|どちらか|だったか|かどうか|かもしれ|のどちら|なら(?:どう)?違う|か分から|不明|わから|未確認|知らな|か忘れ|か覚えて|ではな|でなく|じゃな/
function busFacts(q: string) {
  const f: Facts = {}
  const kind = choose(q, {
    regular: motor,
    small: equipment,
    light: /自転車|軽車両|(?:一般|特定小型|新基準)?原付/,
    eligible: /指定(?:を受けた|対象の|された)(?:路線)?バス(?:を運転|で通行|で走行)/,
  })
  if (kind && !/自転車(?:専用|道|と歩行者)|バスと(?:普通車|自転車|原付)/.test(q)) f.busKind = kind
  if (/(?:指定|規制|通行禁止)時間外|規制の時間外/.test(q)) return { busSign: 'off' }
  const sign = choose(q, { priority: /優先/, only: /専用/ })
  if (sign && !/何時|規制の?時間帯|時間内か|曜日/.test(q)) f.busSign = sign
  if (kind === 'light' || kind === 'eligible' || (kind === 'small' && sign === 'only')) return f
  const reason = choose(q, {
    plain: /通常の(?:通行|走行)|特別な事情(?:は|が)?ない|単に空いてい/,
    required: /左折(?:の)?ため(?:に)?(?:左端|左側|そこ)に寄る必要|法令上(?:そこを)?通る必要/,
    forced: /工事.{0,12}(?:やむを得ない|そこしか通れない|他に通れる場所がない)/,
  })
  if (reason) f.busReason = reason
  if (sign !== 'only' && (!reason || reason === 'plain')) {
    const flow = choose(q, {
      clear: /混雑も接近もな|接近(?:がなく|はなく|なしで)(?:、)?(?:すぐ)?出られる/,
      blocked: /(?:渋滞|混雑|入ったら|入ると).{0,12}(?:出られな|抜け出せな|出れな|他の車線に移れな)/,
      coming:
        /後(?:ろ|方)から(?:路線)?バス(?:等)?(?:が|に)?(?:来た|来て|接近|近づ)|(?:路線)?バス(?:等)?が後(?:ろ|方)から(?:来た|来て|近づ|接近)/,
    })
    if (flow) f.busFlow = flow
  }
  return f
}
function arrowFacts(q: string) {
  const f: Facts = {}
  const line =
    /(右折|左折|直進)(専用|用)?(?:の)?(?:車線|レーン|通行帯)(?:から|を|で|のまま|からの|での|なのに)(?:そのまま|うっかり|間違えて|誤って)?(直進|まっすぐ|真っ直ぐ|左折|右折|[左右]に曲が)/.exec(
      q,
    )
  if (/指定(?:は|が)?(?:ない|なし)|標示も標識もない/.test(q)) return { arrowSign: 'no' }
  if (
    /指定(?:あり|がある|されている)|進行方向別の?(?:車両)?通行区分がある|(?:直進|右折|左折)専用(?:の)?(?:レーン|車線|通行帯)/.test(
      q,
    )
  )
    f.arrowSign = 'yes'
  const travel = line?.[3]
    ?.replace(/まっすぐ|真っ直ぐ/, '直進')
    .replace('右に曲が', '右折')
    .replace('左に曲が', '左折')
  const v = choose(q, { motor, small: equipment, moped, cycle })
  if (v === 'cycle') return { ...f, arrowVehicle: 'cycle' }
  if (v === 'motor' || v === 'small') f.arrowVehicle = 'motor'
  if (v === 'moped') {
    const own = q.replace(
      /(?:二|2)段階(?:右折)?|小回り右折|(?:左折|右折|直進)(?:専用|用)?(?:の)?(?:レーン|車線|通行帯)/g,
      '',
    )
    const dir = choose(travel ?? own, { straight: /直進|真っ直ぐ|まっすぐ/, turn: /[左右]折|曲が/ })
    if (dir) f.arrowVehicle = dir
    if (dir === 'turn') {
      const how = choose(q, {
        yes: /(?:二|2)段階右折(?:の|する|が必要な|が指定された)(?:場所|交差点)/,
        no: /小回り右折(?:の|する|が指定された)(?:場所|交差点)/,
      })
      if (how) f.arrowTwo = how
      if (how === 'yes') return f
    }
  }
  const why = choose(q, {
    none: /うっかり|間違え(?:て|た)|曲がり忘れ|特別な事情(?:が|は)?な[いく]|特になし/,
    emergency: /緊急自動車に(?:進路|道)を譲るため/,
    works: /(?:工事|損壊).{0,10}やむを得ず/,
  })
  if (why) f.arrowWhy = why
  if (!why || why === 'none') {
    if (line?.[2] === '専用' && travel && !/(?:兼用|両方|どっちも|または|又は|か直進|だけじゃない)/.test(q))
      f.arrowMatch = travel === line[1] ? 'aligned' : 'different'
    else if (/指定(?:された方向)?と(?:違う|異なる)(?:方|向き|進路)|指定に従わず/.test(q))
      f.arrowMatch = 'different'
    else if (/指定どおりに進|標示と同じ方向に進/.test(q)) f.arrowMatch = 'aligned'
    else if (/原則(だけ|を|も)|ルールだけ|通行方法を知り/.test(q)) f.arrowMatch = 'rule'
  }
  return f
}
// Empty weight, payload and the weight of the lead vehicle have different
// legal meanings. Read a number only when the towed vehicle and the gross
// measure are explicit, and preserve out-of-range integers for validation.
function trailerWeight(q: string) {
  if (
    /積載|自重|空車|(?<!速度)未満|以下|以上|超え|超の|くらい|ほど|約[0-9]|[0-9]余り|[0-9](?:kg|キロ|トン|t)?(?:から|〜|~|－|-)[0-9]|(?<!被)牽引する車の?車両総重量|牽引側|けん引側|引く側|引っ張る側|合計|連結(?:後|時)|それぞれ/.test(
      q,
    )
  )
    return
  const value = Array.from(
    q.matchAll(/([+-]?(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\.[0-9]+)?)(kg|キログラム|キロ|t|トン)/g),
  )
  if (value.length !== 1) return
  const m = value[0]
  const before = q.slice(0, m.index)
  const after = q.slice((m.index ?? 0) + m[0].length)
  if (
    /(?:[0-9.,]|約|およそ|マイナス|[‐−])$/.test(before.replace(/(?:車両)?総重量(?:は|が|の|:|で)?$/, '')) ||
    /^(?:未満|以下|以上|より|超|前後|台|未確定|はない|弱|強|[a-z])/.test(after)
  )
    return
  if (!/(?:車両)?総重量(?:は|が|の|:|で)?$/.test(before)) return
  if (
    !/(?:トレーラー?|被(?:牽引|けん引|けんいん)車|(?:牽引|けん引|けんいん)される車)(?:の|は|が|で|、)?(?:車両)?総重量(?:は|が|の|:|で)?$/.test(
      before,
    ) &&
    !/^(?:ちょうど)?(?:の)?(?:キャンピング)?(?:トレーラー?|被(?:牽引|けん引|けんいん)車)/.test(after)
  )
    return
  const [whole, rest = ''] = m[1].replaceAll(',', '').split('.')
  const scale = m[2] === 't' || m[2] === 'トン' ? 3 : 0
  if (whole.startsWith('-') || rest.slice(scale).replaceAll('0', '')) return
  const n = Number(whole + rest.slice(0, scale).padEnd(scale, '0'))
  if (Number.isSafeInteger(n)) return n
}
function trailerFacts(q: string) {
  const f: Facts = {}
  if (/ロープで(?:故障車を)?(?:牽引|けん引|けんいん)|ロープ(?:牽引|けん引|けんいん)/.test(q))
    return { towUnit: 'different' }
  if (
    /対象の(?:自動車|普通車).{0,9}両方(?:の車)?に(?:けん引|牽引)の?(?:ための)?構造(?:と|・)装置(?:あり|がある)/.test(
      q,
    )
  )
    f.towUnit = 'equipped'
  const gross = trailerWeight(q)
  if (gross !== undefined) {
    f.trailerGross = gross
    if (gross <= 750) return f
  }
  const road = choose(q, {
    express: /高速自動車国道の本線(?:車道)?.{0,10}指定(?:は|が)?(?:なし|ない)/,
    marked: /高速自動車国道の本線(?:車道)?.{0,10}指定(?:あり|がある)/,
    dedicated: /自動車専用道(?:路)?の指定区間(?:の|で|、)?本線(?:車道)?/,
    outside: /自動車専用道(?:路)?の指定区間外/,
  })
  if (road) f.towRoad = road
  if (road === 'outside') return f
  const why = choose(q, {
    plain: /通常(?:の)?走行|特別な事情(?:は|が)?ない/,
    slow: /(?:法定の?)?最低速度(?:に達しない|に達していない|未満の)(?:自動車|車)を追い?越(?:し|す|せ)/,
    yield: /第?40条第?2項に従(?:い|って)緊急自動車に.{0,4}譲/,
    keep: /第?26条の2第?3項に従(?:い|って).{0,7}維持/,
    forced: /工事でやむを得ず/,
  })
  if (why) f.towCase = why
  return f
}
export function laneFacts(rule: Rule, text: string): Facts | undefined {
  if (!laneIds.has(rule.id)) return
  const label = text.normalize('NFKC').toLowerCase().replace(/\s/g, '')
  if (rule.id === 'towlane' && /\d\s+\d/.test(text.normalize('NFKC'))) return {}
  if (rule.id === 'towlane' && /^けん引される車の車両総重量は/.test(label)) {
    const w = trailerWeight(label)
    return w === undefined ? {} : { trailerGross: w }
  }
  const q = laneQuestion(text, rule.id)
  if (!q || unclear.test(q)) return {}
  if (rule.id === 'towlane') return trailerFacts(q)
  if (rule.id === 'buslane') return busFacts(q)
  return arrowFacts(q)
}
