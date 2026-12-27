import {
  choice,
  conditionalRule,
  integer,
  invalid,
  result,
  review,
  type Facts,
  type StepFn,
} from '../engine.ts'
import { handbook } from './manoeuvres.ts'

const area = '道路交通'
export const lightingReadings = {
  lamps: handbook(68, '夜間の灯火とすれ違い時の操作'),
  stop: handbook(75, '高速道路で故障したときの表示と灯火'),
  splash: handbook(47, 'ぬかるみや水たまりでの注意'),
  rain: handbook(69, '雨の日の歩行者への配慮'),
}
const duty = 'traffic.52.1',
  adjust = 'traffic.52.2',
  moving = 'trafficOrder.18.1',
  still = 'trafficOrder.18.2',
  trailer = 'trafficOrder.18.3',
  daylight = 'trafficOrder.19.1',
  beam = 'trafficOrder.20.1'
const care = 'traffic.70.1',
  splash = 'traffic.71.1',
  breakdown = 'traffic.75_11.1',
  stopKit = 'trafficOrder.27_6.1'
const other = '別の状況・分からない'
const safety = '暗くなる前から点灯し、見通しに合わせて速度を落としてください。'
const lightTime = choice(
  '時間帯と周囲の暗さ',
  {
    night: '夜間（日没時から日出時まで）',
    dark: '昼間の暗い場所（トンネル・濃霧など）',
    clear: '昼間で、暗い場所に当たらない',
    other,
  },
  '日没前と日出後は、暗さと視界を併せて確認します。トンネルに入ったという情報だけでは決められません。',
)
const lightRoad = choice(
  '道路の種類',
  {
    street: '一般道（高速自動車国道・自動車専用道路以外）',
    fast: '高速自動車国道・自動車専用道路',
    other,
  },
  '自動車専用道路には無料の区間もあります。料金の有無では区別できません。',
)
const darkRange = integer(
  '昼間の暗い場所での視界',
  'm',
  0,
  10000,
  '視界の距離をメートル単位の整数で入力します。前照灯で照らせる距離や車間距離とは違います。境目で丸めないでください。',
)

function stale(f: Readonly<Facts>, unused: readonly string[]) {
  const old = unused.find((key) => f[key] !== undefined)
  if (old) return invalid('選択を変えた後の条件では使わない欄です。値を外してください。', old)
}
type Moment = { lightTime?: string; lightRoad?: string; darkRange?: number }
const distance = (f: Moment) => (f.lightRoad === 'fast' ? 200 : 50)
// Art 19 tests visibility in a dark place by day. Art 18(1) has
// a distinct test for tunnel lighting at night, only during travel.
function period(f: Moment, step: StepFn) {
  if (f.lightTime === 'night') {
    step('日没から日出まで', '夜間に当たります。日中の暗い場所を対象にした視界の条件は使いません。', duty)
    return true
  }
  if (f.lightTime === 'clear') {
    step('夜間以外の場所', '昼間で、視界が限られる暗い場所に当たりません。', duty, daylight)
    return false
  }
  if (f.lightTime !== 'dark' || f.lightRoad === 'other' || f.darkRange === undefined) {
    step('昼夜と見通しを確認', '時間帯、道路の種類、暗さと視界の距離が判定の手掛かりです。', duty, daylight)
    return
  }
  const edge = distance(f),
    dark = f.darkRange <= edge
  step(
    '昼間でも夜間と同じ扱いか',
    `暗い場所での視界は${f.darkRange}m。${edge}m${dark ? '以下なので夜間と同じ扱いです' : 'を超えるため視界の条件を満たしません'}。`,
    duty,
    daylight,
  )
  return dark
}

const driveFields = {
  lightTime,
  lampTunnel: choice(
    '夜間に走行する場所',
    {
      road: 'トンネルの外、または照明のないトンネル',
      lit: '照明があるトンネルの中',
      other,
    },
    '夜間は明るい市街地も原則点灯です。照明による例外はトンネルの中だけです。',
  ),
  lightRoad,
  darkRange,
  lampAhead: integer(
    '夜のトンネル内で照明により前方が明瞭に見える距離',
    'm',
    0,
    10000,
    'トンネル照明の下で明瞭に見える距離を入力します。車のヘッドライトの照射距離は使いません。',
  ),
  lampVehicle: choice(
    '走行中の車両とけん引の状態',
    {
      car: '通常の自動車（けん引なし）',
      pull: 'ほかの車両をけん引する自動車',
      drawn: 'ほかの車両にけん引される自動車',
      moped: '原動機付自転車（けん引なし）',
      other,
    },
    '路線バスなどの室内照明灯、尾灯の故障、特殊な装備は「別の状況」で確認します。自転車の灯火は別に扱います。',
  ),
}
type Drive = Moment & { lampTunnel?: string; lampAhead?: number; lampVehicle?: string }
function driveUnused(f: Drive) {
  const skip: (keyof typeof driveFields)[] = []
  const day = f.lightTime === 'dark',
    night = f.lightTime === 'night',
    tunnel = night && f.lampTunnel === 'lit'
  if (f.lightTime && !night) skip.push('lampTunnel')
  if (f.lightTime && !day && (!night || (f.lampTunnel && !tunnel))) skip.push('lightRoad')
  if ((f.lightTime && !day) || f.lightRoad === 'other') skip.push('darkRange')
  if ((f.lightTime && !night) || (f.lampTunnel && f.lampTunnel !== 'lit') || f.lightRoad === 'other')
    skip.push('lampAhead')
  if (
    f.lightTime === 'clear' ||
    f.lightTime === 'other' ||
    (night && f.lampTunnel === 'other') ||
    f.lightRoad === 'other' ||
    (f.lightRoad &&
      ((day && f.darkRange !== undefined && f.darkRange > distance(f)) ||
        (tunnel && f.lampAhead !== undefined && f.lampAhead >= distance(f))))
  )
    skip.push('lampVehicle')
  return skip
}
const carlamp = conditionalRule({
  id: 'carlamp',
  area,
  name: '走行中の点灯義務とトンネルの照明',
  primary: duty,
  question: '昼間の暗いトンネルで車のライトをつけるのは視界何メートルから？',
  scope:
    '道路を走行する自動車と原付の点灯義務です。自転車、室内照明が必要な乗合自動車、灯火の故障・保安基準や常時点灯の装備、取締りは別途確認します。',
  fields: driveFields,
  reading: [lightingReadings.lamps],
  inactive: driveUnused,
  inputRefs: () => [duty, moving, daylight, trailer],
  run(f, step) {
    const err = stale(f, driveUnused(f))
    if (err) return err
    const time = period(f, step)
    if (time === undefined) return review('時間帯と道路の状況を確認してください。' + safety)
    if (!time) return result('calculated', '昼間の点灯義務の条件に当たりません', safety, { lampDuty: 0 })
    if (f.lightTime === 'night') {
      if (f.lampTunnel === 'other' || f.lightRoad === 'other') {
        step('トンネル照明の例外', '道路の種類と、照明でどこまで明瞭に見えるかを確認します。', moving)
        return review('夜間の照明による例外を判定できません。' + safety)
      }
      if (f.lampTunnel === 'lit' && f.lampAhead !== undefined) {
        const edge = distance(f),
          exception = f.lampAhead >= edge
        step(
          'トンネル内の照明',
          `照明で明瞭に見える距離は前方${f.lampAhead}m。必要な${edge}mに${exception ? '達しています' : '届きません'}。`,
          moving,
        )
        if (exception)
          return result(
            'calculated',
            '照明のあるトンネルの例外です',
            'この区間を通行する場合の例外です。消灯を勧めるものではありません。出口では再び夜間の条件を確認してください。',
            { lampDuty: 0 },
          )
      } else
        step('夜間の走行場所', 'トンネルの外や照明のないトンネルでは、照明による例外を使いません。', moving)
    }
    step(
      '灯火の種類',
      '自動車は保安基準により設けられる前照灯・車幅灯・尾灯・番号灯など、原付は前照灯と尾灯が対象です。',
      moving,
    )
    if (!f.lampVehicle || f.lampVehicle === 'other')
      return review(
        '点灯が必要な時間・場所です。車種や装備、故障の有無に応じて必要な灯火を確認してください。' + safety,
      )
    const pull = f.lampVehicle === 'pull',
      drawn = f.lampVehicle === 'drawn',
      moped = f.lampVehicle === 'moped'
    if (pull || drawn)
      step(
        'けん引時の例外',
        pull ? 'けん引する側は尾灯と番号灯が除かれます。' : 'けん引される側は前照灯が除かれます。',
        trailer,
      )
    const lamps = moped
      ? '前照灯・尾灯'
      : pull
        ? '前照灯・車幅灯'
        : drawn
          ? '車幅灯・尾灯・番号灯'
          : '前照灯・車幅灯・尾灯・番号灯'
    return result('calculated', '走行中は点灯が必要です', lamps + 'を点灯してください。' + safety, {
      lampDuty: 1,
      head: +!drawn,
      side: +!moped,
      tail: +!pull,
      plate: +(!pull && !moped),
    })
  },
})

const parkFields = {
  lightTime,
  parkType: choice(
    '駐停車する車両',
    {
      car: '普通車・大型車など（下の除外車種以外の自動車）',
      exempt: '大型自動二輪・普通自動二輪・小型特殊自動車',
      other,
    },
    '原付や自転車についてはこの規定から結論を出しません。',
  ),
  parkWidth: integer(
    '駐停車する道路の幅員',
    'cm',
    1,
    100000,
    '歩道や路側帯と車道の区別がある道路では車道だけの幅員です。5.5mは550cmです。片側一車線の幅や、駐車後に残る幅と区別します。',
  ),
  lightRoad,
  darkRange,
  parkEquip: choice(
    '駐停車中につけている灯火',
    {
      none: 'どれもつけていない',
      hazard: '非常点滅表示灯（ハザード）または尾灯',
      parking: '保安基準に適合する駐車灯',
      other,
    },
    'スモールランプだけで、保安基準に適合する駐車灯だとは判定できません。',
  ),
  parkPlace: choice(
    '一般道の照明や後方への表示',
    {
      none: '照明や器材の条件を満たさない',
      lit: '照明で後方50mから車が明瞭に見える',
      sign: '規定の夜間用停止表示器材か適合する警告反射板を見やすく設置',
      other,
    },
    '器材は後ろから来る自動車の運転者に見やすい位置が条件です。昼間用だけの器材は含みません。',
  ),
}
type Park = Moment & { parkType?: string; parkWidth?: number; parkEquip?: string; parkPlace?: string }
function parkUnused(f: Park) {
  const skip: (keyof typeof parkFields)[] = []
  if (f.lightTime === 'clear' || f.lightTime === 'other')
    return ['parkType', 'parkWidth', 'lightRoad', 'darkRange', 'parkEquip', 'parkPlace'] as const
  if (f.parkType && f.parkType !== 'car')
    return ['parkWidth', 'lightRoad', 'darkRange', 'parkEquip', 'parkPlace'] as const
  if (f.parkWidth !== undefined && f.parkWidth < 550)
    return ['lightRoad', 'darkRange', 'parkEquip', 'parkPlace'] as const
  if (f.lightTime === 'night' || f.lightRoad === 'other') skip.push('darkRange')
  const hold =
    f.lightRoad === 'other' ||
    (f.lightTime === 'dark' && f.lightRoad && f.darkRange !== undefined && f.darkRange > distance(f))
  if (hold) skip.push('parkEquip')
  if (hold || f.lightRoad === 'fast' || (f.parkEquip && f.parkEquip !== 'none')) skip.push('parkPlace')
  return skip
}
const stopped = '駐停車できる場所か、故障時の表示や安全確保が別に必要かは、この判定に含みません。'
const parklamp = conditionalRule({
  id: 'parklamp',
  area,
  name: '夜間・濃霧での駐停車とハザード',
  primary: still,
  question: '夜に路上駐車するとき、ハザードや尾灯をつける義務は？',
  scope:
    '自動車が道路に駐車・停車する場合の灯火です。渋滞・信号待ち中の合図や、取り付けた灯火の保安基準への適合は扱いません。' +
    stopped,
  fields: parkFields,
  reading: [lightingReadings.lamps, lightingReadings.stop],
  inactive: parkUnused,
  inputRefs: () => [still, duty, daylight, breakdown, stopKit],
  run(f, step) {
    const err = stale(f, parkUnused(f))
    if (err) return err
    const outside = (headline: string) =>
      result(
        'calculated',
        headline,
        'この駐停車時の規定についての結果です。周囲から見えるようにしてください。' + stopped,
        { parkLamp: 0 },
      )
    if (f.lightTime === 'clear' || f.lightTime === 'other') {
      period(f, step)
      step('駐停車時の灯火', '夜間と、それに準ずる昼間の暗い場所が対象です。', still)
      return f.lightTime === 'clear'
        ? outside('昼間の暗い場所の条件に当たりません')
        : review('時間帯と明るさを確認してください。' + stopped)
    }
    step('車両の範囲', '自動車のうち、大型・普通自動二輪車と小型特殊自動車を除く規定です。', still)
    if (!f.parkType || f.parkType === 'other') return review('車種を確認してください。' + stopped)
    if (f.parkType === 'exempt') return outside('この駐停車時の灯火規定から除かれる車種です')
    if (f.parkWidth === undefined) return review('歩道等の区別に応じた幅員を確認してください。')
    const wide = f.parkWidth >= 550
    step(
      '幅員が5.5m以上か',
      `対象の幅は${f.parkWidth}cm。550cm${wide ? '以上です' : '未満です'}。歩道や路側帯と車道の区別がある場合は車道幅で比べます。`,
      still,
    )
    if (!wide) return outside('この規定の幅員5.5mに届きません')
    const time = period(f, step)
    if (time === undefined || f.lightRoad === 'other')
      return review('道路の種類と視界を確認してください。' + stopped)
    if (!time) return outside('昼間の視界の条件に当たりません')
    const fast = f.lightRoad === 'fast'
    step(
      '道路の種類',
      fast
        ? '高速自動車国道・自動車専用道路では、照明や表示器材による一般道の例外を使いません。故障時の停止表示も別途必要な場合があります。'
        : '一般道では、照明で後方50mから明瞭に見える場合や、所定の表示器材等を見やすく置いた場合も例外です。',
      still,
      ...(fast ? [breakdown, stopKit] : f.parkPlace === 'sign' ? [stopKit] : []),
    )
    if (f.parkEquip === 'other' || f.parkPlace === 'other')
      return review('つけた灯火の種類、照明と表示器材の条件を確認してください。' + stopped)
    step(
      '灯火の選択',
      '非常点滅表示灯または尾灯をつけます。基準に適合する駐車灯をつけているときは例外です。',
      still,
    )
    if (f.parkEquip === 'parking') return outside('基準に適合する駐車灯で例外に当たります')
    if (f.parkEquip === 'hazard')
      return result(
        'calculated',
        'ハザードまたは尾灯を点灯中です',
        'この規定が求める点灯をしています。' +
          (fast ? '' : '一般道で例外になるかは確認していません。') +
          stopped,
        fast ? { parkLamp: 1, lit: 1 } : { lit: 1 },
      )
    if (!fast && f.parkPlace === 'lit') return outside('後方50mからの照明の例外に当たります')
    if (!fast && f.parkPlace === 'sign') return outside('一般道の停止表示器材等の例外に当たります')
    return result(
      'calculated',
      'ハザードまたは尾灯を点灯してください',
      '基準に適合する駐車灯でも対応できます。' +
        (fast ? '高速道路では停止表示器材を置いても灯火の代わりになりません。' : '') +
        stopped,
      { parkLamp: 1, lit: 0 },
    )
  },
})

const dimFields = {
  lightTime,
  lightRoad,
  darkRange,
  beamTraffic: choice(
    'ほかの車両等との位置関係と妨げのおそれ',
    {
      meet: '行き違うときに妨げるおそれがある',
      behind: '直後を走行し、妨げるおそれがある',
      none: '行き違う場面でも直後を走る場面でもない',
      safe: '行き違い・直後の走行だが、妨げるおそれはない',
      other,
    },
    '車間距離が何メートルなら一律に対象、とは扱いません。相手の視界を妨げるおそれも確認してください。',
  ),
  beamKit: choice(
    '点灯中の前照灯と装備',
    {
      high: '自動車の走行用前照灯を使用中で、すれ違い用前照灯か前部霧灯を装備',
      basic: 'その組み合わせ以外の自動車の前照灯',
      moped: '原付の前照灯',
      trolley: 'トロリーバス',
      other,
    },
    '保安基準に定める装備を想定します。前照灯の光度や装備が不明な場合は「別の状況・分からない」を選びます。',
  ),
  beamCd: integer(
    '点灯中の前照灯の光度',
    'cd',
    1,
    1000000,
    '単位はカンデラです。ルーメンやワット、照射距離から換算しません。光度が不明なら前の装備の質問で「分からない」を選んでください。',
  ),
}
type Dim = Moment & { beamTraffic?: string; beamKit?: string }
function dimUnused(f: Dim) {
  const skip: (keyof typeof dimFields)[] = []
  if (f.lightTime === 'clear' || f.lightTime === 'other')
    return ['lightRoad', 'darkRange', 'beamTraffic', 'beamKit', 'beamCd'] as const
  if (f.lightTime === 'night') skip.push('lightRoad', 'darkRange')
  else if (f.lightRoad === 'other') skip.push('darkRange')
  const off =
    f.lightRoad === 'other' ||
    (f.lightTime === 'dark' && f.lightRoad && f.darkRange !== undefined && f.darkRange > distance(f))
  if (off) skip.push('beamTraffic')
  const stop = off || (f.beamTraffic && f.beamTraffic !== 'meet' && f.beamTraffic !== 'behind')
  if (stop) skip.push('beamKit')
  if (stop || f.beamKit === 'trolley' || f.beamKit === 'other') skip.push('beamCd')
  return skip
}
const courtesy =
  '相手をまぶしくさせないよう早めに下向きに切り替え、見える範囲で安全に止まれる速度に落としてください。'
const lowbeam = conditionalRule({
  id: 'lowbeam',
  area,
  name: '対向車・前車とハイビームの切替え',
  question: '夜に対向車とすれ違うときは、ハイビームを下向きにする？',
  primary: adjust,
  scope:
    '自動車・原付・トロリーバスの灯火の操作です。法定の操作条件を扱います。装備の適合、常に上向きにする義務の有無や、事故の過失割合を決めません。',
  fields: dimFields,
  reading: [lightingReadings.lamps],
  inactive: dimUnused,
  inputRefs: () => [adjust, beam, duty, daylight, care],
  run(f, step) {
    const err = stale(f, dimUnused(f))
    if (err) return err
    const time = period(f, step)
    step(
      '行き違いと前車の直後',
      '夜間または夜間と同じ扱いの昼間に、行き違いか直後の走行で他の車両等の交通を妨げるおそれがある場合が対象です。',
      adjust,
    )
    step('周囲への配慮', '灯火の操作の規定と別に、道路や交通の状況に応じた安全な運転が必要です。', care)
    if (time === undefined) return review('時間帯や道路の見通しを確認してください。' + courtesy)
    if (!time || f.beamTraffic === 'none' || f.beamTraffic === 'safe')
      return result('calculated', 'この灯火操作の場面に当たりません', courtesy, { dimSituation: 0 })
    if (f.beamTraffic === 'other')
      return review('位置関係とほかの車両等への妨げのおそれを確認してください。' + courtesy)
    step(
      '車種と光度',
      '自動車・原付は点灯中の前照灯の光度が1万カンデラを超える場合を区別します。トロリーバスにはこの境目を使いません。',
      beam,
    )
    if (f.beamKit === 'other')
      return review(
        '装備と点灯中の光度を確認できないため、省令上の装備に対応する操作の特定を保留します。' + courtesy,
      )
    if (f.beamKit !== 'trolley') {
      if (f.beamCd === undefined) return review('点灯中の光度を確認してください。' + courtesy)
      step(
        '光度の比較',
        `点灯中は${f.beamCd}cd。10,000cdを${f.beamCd > 10000 ? '超えます' : '超えません'}。`,
        beam,
      )
      if (f.beamCd <= 10000)
        return result(
          'calculated',
          '1万カンデラを超える区分には入りません',
          '上向きのままでよいという判定ではありません。' + courtesy,
          { dimSituation: 1, dimMethod: 'below' },
        )
    }
    if (f.beamKit === 'high') {
      step(
        '施行令20条1号',
        '走行用前照灯をつけ、すれ違い用前照灯または前部霧灯を備える場合の操作です。',
        beam,
      )
      return result(
        'calculated',
        '上向きから切り替えてください',
        'すれ違い用前照灯か前部霧灯のいずれかをつけ、走行用前照灯を消します。灯火をすべて消さないでください。',
        { dimSituation: 1, dimMethod: 'switch' },
      )
    }
    const item = f.beamKit === 'trolley' ? 4 : f.beamKit === 'moped' ? 3 : 2
    step('施行令20条' + item + '号', 'この区分は、前照灯の光度を減じるか照射方向を下向きにします。', beam)
    return result('calculated', '減光するか、下向きにしてください', courtesy, {
      dimSituation: 1,
      dimMethod: 'dip',
    })
  },
})

const sprayFields = {
  spraySurface: choice(
    '車両で通行する路面',
    {
      puddle: '水たまり',
      mud: 'ぬかるみ',
      dry: 'どちらでもない',
      other,
    },
    '自動車、原付、自転車などを運転する人が対象です。単に雨が降っているというだけでは決められません。',
  ),
  sprayWhen: choice('確認したいこと', {
    before: 'これから通るときに必要な対策',
    slowed: '徐行したり泥よけを付けたりすれば十分か',
    happened: 'すでに人に泥や水がかかった',
    other,
  }),
}
type Spray = { spraySurface?: string }
const sprayUnused = (f: Spray) =>
  f.spraySurface === 'other' || f.spraySurface === 'dry' ? ['sprayWhen' as const] : []
const mudsplash = conditionalRule({
  id: 'mudsplash',
  area,
  name: '水たまり・ぬかるみでの泥はね防止',
  primary: splash,
  question: '車で水たまりを通るとき、泥はねを防ぐには徐行が必要？',
  scope:
    '道路を通行する運転者の飛散防止に関する義務です。故意・過失や個別の違反、損害賠償、クリーニング代は判断しません。',
  fields: sprayFields,
  reading: [lightingReadings.splash, lightingReadings.rain],
  inactive: sprayUnused,
  inputRefs: () => [splash, care],
  run(f, step) {
    const err = stale(f, sprayUnused(f))
    if (err) return err
    step('71条1号の路面', 'ぬかるみ・水たまりを通行する車両等の運転者が対象です。', splash)
    if (f.spraySurface === 'other') return review('水たまりやぬかるみを通行する状況か確認してください。')
    if (f.spraySurface === 'dry') {
      step('安全運転の義務', 'どちらの路面でもないときも、周囲に危害を及ぼさないように運転します。', care)
      return result(
        'calculated',
        'この泥はね防止規定の路面に当たりません',
        '路面や歩行者との距離に合わせて安全に運転してください。',
        { sprayDuty: 0 },
      )
    }
    const precautions =
      '泥よけ器を付けたり徐行したりして、泥や汚水を飛ばして他人に迷惑を及ぼさないようにします。'
    step('対策と目的', precautions + '方法は例示です。', splash)
    if (f.sprayWhen === 'happened' || f.sprayWhen === 'other')
      return review(
        precautions +
          '実際の対策、飛散の状況、人への影響を確認してください。違反の成立や賠償の要否はここでは判定できません。',
      )
    return result(
      'calculated',
      f.sprayWhen === 'slowed'
        ? '徐行したことだけでは決まりません'
        : '泥や水をはねないようにする義務があります',
      precautions + '徐行と泥よけ器は対策の例で、常に両方が必須という規定ではありません。',
      { sprayDuty: 1 },
    )
  },
})
export const lightingRules = [carlamp, parklamp, lowbeam, mudsplash]
