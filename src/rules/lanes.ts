import { choice, conditionalRule, integer, invalid, result, review, type Facts } from '../engine.ts'
import { handbook } from './manoeuvres.ts'

const area = '道路交通'
export const laneReadings = {
  bus: handbook(45, '路線バスなどの優先と専用通行帯'),
  approaching: handbook(46, 'バスが接近したときと渋滞時の対応'),
  arrow: handbook(57, '交差点の進行方向別の通行区分'),
  trailer: handbook(74, '重い車を牽引するときの通行帯'),
}
const priority = 'traffic.20_2.1',
  designated = 'traffic.20.2',
  busScope = 'trafficOrder.10.1',
  busException = 'traffic.20.3',
  general = 'traffic.20.1',
  caution = 'traffic.70.1'
const arrow = 'traffic.35.1',
  light = 'traffic.18.1',
  two = 'traffic.34.5'
const special = 'traffic.75_8_2.1',
  limited = 'traffic.75_8_2.2',
  freeway = 'traffic.75_8_2.3',
  relief = 'traffic.75_8_2.4',
  gross = 'traffic.51_4.1'
const other = '分からない・別の状況'
const safe = '標識・標示と補助標識を現地で確認し、無理な進路変更はしないでください。'
function stale(f: Readonly<Facts>, unused: readonly string[]) {
  const key = unused.find((k) => f[k] !== undefined)
  if (key) return invalid('選択の変更で不要になった欄を入力から外してください。', key)
}

const busFields = {
  busSign: choice(
    'その時間帯に有効なバスレーンの表示',
    {
      priority: '路線バス等優先',
      only: '路線バス等専用',
      off: '規制の時間外',
      other,
    },
    '「優先」と「専用」では普通車が通行できる条件が異なります。路面の色だけでは区別できません。',
  ),
  busKind: choice(
    'その通行帯を使いたい車両',
    {
      regular: '普通車・大型車・自動二輪など',
      small: '小型特殊自動車',
      light: '原付、または自転車などの軽車両',
      eligible: '指定されたバスなどの対象車両',
      other,
    },
    '路線定期運行の車、通学通園バスなど、規定や標識で対象になる車に限ります。貸切バスや送迎車を一律に含めません。',
  ),
  busReason: choice(
    'その車線を通る必要がある事情',
    {
      plain: '通常の通行',
      required: '左折で寄るなど、法令上そこを通る必要がある',
      forced: '工事などでほかに通る場所がない',
      other,
    },
    '単に空いている、早く曲がりたいというだけの場合は「通常の通行」です。',
  ),
  busFlow: choice(
    '混雑や後方の路線バスなどの状況',
    {
      clear: '接近はなく、来たときに出られる',
      blocked: '入ると混雑で出られなくなる',
      coming: '走行中に後ろから接近してきた',
      other,
    },
    '混雑時にこれから入る場合と、すでに走行している場合を分けます。',
  ),
}
type BusFacts = Partial<Record<keyof typeof busFields, string>>
function busUnused(f: BusFacts): (keyof BusFacts)[] {
  if (f.busSign === 'off' || f.busSign === 'other') return ['busKind', 'busReason', 'busFlow']
  if (
    f.busKind === 'other' ||
    f.busKind === 'light' ||
    f.busKind === 'eligible' ||
    (f.busKind === 'small' && f.busSign === 'only')
  )
    return ['busReason', 'busFlow']
  if (f.busSign === 'only' || (f.busReason && f.busReason !== 'plain')) return ['busFlow']
  return []
}
const buslane = conditionalRule({
  id: 'buslane',
  area,
  name: 'バス優先レーンと専用レーンの通行',
  primary: priority,
  question: 'バス優先レーンを普通車で走っていい？後ろからバスが来たら？',
  scope:
    '路線バス等の優先・専用通行帯の扱いです。停留所からの発進、通行禁止区間、バス専用道路、個別の指定や取締りの当否は別に確認します。',
  fields: busFields,
  reading: [laneReadings.bus, laneReadings.approaching],
  inactive: busUnused,
  inputRefs: () => [priority, designated, busScope, busException],
  run(f, step) {
    const err = stale(f, busUnused(f))
    if (err) return err
    const only = f.busSign === 'only'
    step(
      '優先と専用の違い',
      '有効な標識等で優先通行帯と指定された場合と、専用の通行帯とされた場合で扱いが変わります。',
      priority,
      designated,
    )
    if (f.busSign === 'other') return review('規制の種類と有効な時間帯を確認してください。' + safe)
    if (f.busSign === 'off')
      return result(
        'calculated',
        '指定された時間帯の外です',
        'この時間指定だけでは制限されません。通常の通行帯のルールや、他の指定がないかも確認してください。',
        { busApplies: 0 },
      )
    step(
      '車両の範囲',
      '優先通行帯の義務は対象の路線バス等を除く自動車に適用します。通常の路線バス等専用の指定は小型特殊・原付・軽車両を除きます。',
      busScope,
      priority,
      designated,
      general,
    )
    if (f.busKind === 'other') return review('車両区分と指定の対象を確認してください。' + safe)
    if (f.busKind === 'light' || f.busKind === 'eligible' || (only && f.busKind === 'small'))
      return result(
        'calculated',
        'この通行帯の制限の対象外です',
        '入力した車両と指定の範囲での結論です。他の通行方法や個別の規制は別に確認します。',
        { busApplies: 0 },
      )
    step(
      '例外の確認',
      '他の規定に従いその場所を通る必要があるときや、道路状況などによりやむを得ない場合を確認します。',
      only ? busException : priority,
      'traffic.34.1',
    )
    if (f.busReason === 'other')
      return review('その場所を通らなければならない事情を確認してください。' + safe)
    if (f.busReason !== 'plain')
      return result(
        'calculated',
        '必要な範囲で例外があります',
        '左折に必要な範囲を超えて走り続ける根拠にはなりません。' + safe,
        { busApplies: 1, busException: 1 },
      )
    if (only)
      return result(
        'calculated',
        '専用通行帯を通常の走行には使えません',
        'バスが来ていないだけでは通行できません。' + safe,
        { busApplies: 1, busAvoid: 1 },
      )
    step(
      '後方の接近と混雑',
      '混雑で出られなくなるときは通行を避けます。走行中に路線バス等が後ろから近づいたら、正常な運行を妨げないよう速やかに出ます。',
      priority,
      caution,
    )
    if (f.busFlow === 'other')
      return review('後ろから接近する車と、通行帯から出られる状態かを確認してください。' + safe)
    if (f.busFlow === 'blocked')
      return result(
        'calculated',
        '混雑で出られないときは入れません',
        '後ろから路線バス等が来ても出られなくなるときは、初めから通行しないでください。' + safe,
        { busApplies: 1, busAvoid: 1 },
      )
    if (f.busFlow === 'coming')
      return result('calculated', '正常な運行を妨げないよう速やかに出ます', safe, {
        busApplies: 1,
        busExit: 1,
      })
    return result(
      'calculated',
      '優先の指定だけでは通行は禁止されません',
      '混雑で出られなくなる場合を除きます。後ろから路線バス等が接近したら速やかに譲ります。' + safe,
      { busApplies: 1, busAvoid: 0 },
    )
  },
})

const arrowFields = {
  arrowSign: choice(
    '交差点の手前で、車線ごとの進行方向が指定されていますか',
    {
      yes: '標識・標示による指定がある',
      no: '指定はない・別の規制',
      other,
    },
    '進行方向別通行区分の指定を扱います。交差点全体の指定方向外進行禁止とは異なります。',
  ),
  arrowVehicle: choice('車両と進み方', {
    motor: '自動車・自動二輪など',
    straight: '一般原付で直進',
    turn: '一般原付で右左折',
    cycle: '自転車などの軽車両・特定小型原付',
    other,
  }),
  arrowTwo: choice(
    'その交差点は、一般原付の右折が二段階の場所ですか',
    {
      yes: '二段階右折の場所',
      no: '小回り右折の場所',
      other,
    },
    '一般原付で左折する場合も、この交差点での右折方法を確認します。',
  ),
  arrowWhy: choice(
    '指定に従えない事情',
    {
      none: '特になし',
      emergency: '緊急自動車の優先に従うため',
      works: '道路工事や損壊などでやむを得ない',
      other,
    },
    '車線を間違えたり、曲がり忘れたりしただけの場合は「特になし」です。',
  ),
  arrowMatch: choice(
    '進みたい方向と車線の指定',
    {
      aligned: 'その方向への指定がある',
      different: '車線の指定と違う方向に進みたい',
      rule: '指定に従う原則を知りたい',
      other,
    },
    '直進のみの車線で左折したい場合は「違う方向」です。',
  ),
}
type ArrowFacts = Partial<Record<keyof typeof arrowFields, string>>
function arrowUnused(f: ArrowFacts): (keyof ArrowFacts)[] {
  if (f.arrowSign && f.arrowSign !== 'yes') return ['arrowVehicle', 'arrowTwo', 'arrowWhy', 'arrowMatch']
  if (f.arrowVehicle === 'other' || f.arrowVehicle === 'cycle') return ['arrowTwo', 'arrowWhy', 'arrowMatch']
  if (f.arrowVehicle === 'turn' && (f.arrowTwo === 'yes' || f.arrowTwo === 'other'))
    return ['arrowWhy', 'arrowMatch']
  const skip: (keyof ArrowFacts)[] = []
  if (f.arrowVehicle && f.arrowVehicle !== 'turn') skip.push('arrowTwo')
  if (f.arrowWhy && f.arrowWhy !== 'none') skip.push('arrowMatch')
  return skip
}
const arrowlane = conditionalRule({
  id: 'arrowlane',
  area,
  name: '交差点の進行方向別通行区分',
  primary: arrow,
  question: '交差点で直進専用レーンから左折できる？',
  scope:
    '車両通行帯があり、交差点で進行する方向ごとに通行区分の指定がある道路を扱います。現場の表示の効力や他の規制、違反の成否は別に確認します。',
  fields: arrowFields,
  reading: [laneReadings.arrow],
  inactive: arrowUnused,
  inputRefs: () => [arrow, light, two, 'traffic.40.1'],
  run(f, step) {
    const err = stale(f, arrowUnused(f))
    if (err) return err
    step(
      '進行方向別通行区分',
      '車両通行帯が設けられた道路で、標識等により進む方向ごとに通行区分が指定された場合が対象です。',
      arrow,
    )
    if (f.arrowSign === 'other')
      return review('進行方向別通行区分か、道路全体に対する規制かを確認してください。' + safe)
    if (f.arrowSign === 'no')
      return result(
        'calculated',
        '第35条の指定を前提にできません',
        '右左折方法や指定方向外進行禁止などの別の規定を確認してください。',
        { arrowApplies: 0 },
      )
    step(
      '車両と右左折の例外',
      '特定小型原付と軽車両は対象外です。一般原付は二段階右折が必要な交差点での左折・右折が除かれます。',
      arrow,
      light,
      two,
    )
    if (f.arrowVehicle === 'other' || f.arrowTwo === 'other')
      return review('車両区分と一般原付の右折方法に関する指定を確認してください。')
    if (f.arrowVehicle === 'cycle' || f.arrowTwo === 'yes')
      return result(
        'calculated',
        '第35条の進行方向別指定の対象外です',
        '進み方が自由になるわけではありません。左端に寄る方法や二段階右折など、その車両の通行方法を確認してください。',
        { arrowApplies: 0 },
      )
    step(
      '緊急車両や障害による例外',
      '緊急自動車の優先に従うため、または道路の損壊・工事などの障害でやむを得ないときは例外があります。',
      arrow,
      'traffic.40.1',
      'traffic.40.2',
    )
    if (f.arrowWhy === 'other')
      return review('緊急自動車の優先や工事などでやむを得ない事情があるかを確認してください。')
    if (f.arrowWhy !== 'none')
      return result('calculated', '指定に従う義務には例外があります', '必要な範囲に限ります。' + safe, {
        arrowApplies: 1,
        arrowException: 1,
      })
    step(
      '車線と進む方向',
      '指定された通行区分に従います。進路変更の可否や交差点に進入できるかは別の確認です。',
      arrow,
      'traffic.26_2.2',
      'traffic.26_2.3',
    )
    if (f.arrowMatch === 'other')
      return review('進行したい方向と、その通行帯に適用される指定を確認してください。' + safe)
    if (f.arrowMatch === 'different')
      return result(
        'unmet',
        'その車線から指定外の方向へは進めません',
        '曲がりたいだけでは例外になりません。' + safe,
        { arrowApplies: 1, arrowFollows: 0 },
      )
    if (f.arrowMatch === 'aligned')
      return result('met', 'その方向は車線の指定と一致します', '信号や他の規制も確認してください。' + safe, {
        arrowApplies: 1,
        arrowFollows: 1,
      })
    return result('calculated', '進む方向に合う通行帯に従います', safe, { arrowApplies: 1 })
  },
})

const towFields = {
  towUnit: choice(
    'けん引する車と、けん引される車の組合せ',
    {
      equipped: '対象の自動車で、構造・装置のあるトレーラーをけん引',
      different: 'ロープでのけん引など、対象外・別の組合せ',
      other,
    },
    'けん引のための構造・装置を備える大型・中型・準中型・普通または大型特殊自動車と、けん引されるための構造・装置がある車が対象です。',
  ),
  trailerGross: integer(
    'けん引される車の車両総重量',
    'kg',
    1,
    200000,
    '車検証の「車両総重量」です。空車時の車両重量や積載量、けん引する側の重さとは区別してください。',
  ),
  towRoad: choice(
    '車両通行帯がある本線車道の種類',
    {
      express: '高速自動車国道・特別な通行区分指定なし',
      marked: '高速自動車国道・通行区分の指定あり',
      dedicated: '自動車専用道路・標識等で指定された区間',
      outside: '自動車専用道路の指定外区間・一般道路など',
      other,
    },
    '「高速道路」という呼び方や料金だけでは区別できません。合流車線などは「分からない・別の状況」を選んでください。',
  ),
  towCase: choice(
    '左端の第一通行帯や指定された通行帯を離れる事情',
    {
      plain: '通常の走行',
      slow: '法定の最低速度に達していない自動車を追い越す',
      keep: '第26条の2第3項により今の通行帯を維持',
      yield: '第40条第2項に従って緊急自動車に一時譲る',
      forced: '道路状況などによりやむを得ない',
      other,
    },
    '前の車が自分より遅いだけで、最低速度に達していないとは扱いません。',
  ),
}
type TowFacts = { towUnit?: string; trailerGross?: number; towRoad?: string }
function towUnused(f: TowFacts): (keyof typeof towFields)[] {
  if (f.towUnit && f.towUnit !== 'equipped') return ['trailerGross', 'towRoad', 'towCase']
  if (f.trailerGross !== undefined && f.trailerGross <= 750) return ['towRoad', 'towCase']
  if (f.towRoad === 'outside' || f.towRoad === 'other') return ['towCase']
  return []
}
const towlane = conditionalRule({
  id: 'towlane',
  area,
  name: 'トレーラーをけん引する車の本線車道の通行帯',
  primary: special,
  question: '高速道路でトレーラーをけん引するときはどの車線を走る？',
  scope:
    '車両通行帯がある本線車道の通行区分だけを調べます。進入・追越しの可否、けん引免許や車両の保安基準は別の確認です。総重量は1～200,000kg（整数）の範囲で比較します。',
  fields: towFields,
  reading: [laneReadings.trailer],
  inactive: towUnused,
  inputRefs: () => [special, gross, limited, freeway, relief],
  run(f, step) {
    const err = stale(f, towUnused(f))
    if (err) return err
    step(
      'けん引車と被けん引車',
      'けん引する車の種類と両方の構造・装置を確認します。故障車をロープなどで引く場面にはこの試算を使えません。',
      special,
      gross,
    )
    if (f.towUnit !== 'equipped' || f.trailerGross === undefined)
      return review('けん引する車の種類と構造、けん引される車の構造と車両総重量を確認してください。')
    step(
      '車両総重量',
      'けん引される側の車両総重量は' +
        f.trailerGross.toLocaleString('ja-JP') +
        'kg。750kgを超えることが必要です。',
      gross,
      special,
    )
    if (f.trailerGross <= 750)
      return result(
        'calculated',
        '重被牽引車の通行帯の特則は対象外です',
        '750kgちょうども含め、通常の通行帯の規定などを別に確認します。けん引や通行自体の適法性は判定しません。',
        { towHeavy: 0 },
      )
    step(
      '道路と指定区間',
      '高速自動車国道の本線車道では通行区分の指定があればその指定、なければ左から第1通行帯です。自動車専用道路は指定区間の本線車道で左から第1通行帯です。',
      limited,
      freeway,
    )
    if (f.towRoad === 'other')
      return review('道路の区分、標識等による指定、車両通行帯のある本線車道かを確認してください。')
    if (f.towRoad === 'outside')
      return result(
        'calculated',
        '指定された本線車道の特則の対象外です',
        '一般の車両通行帯や通行区分の指定に従ってください。',
        { towHeavy: 1, towSpecial: 0 },
      )
    const applies = { towHeavy: 1, towSpecial: 1 }
    step(
      '例外と追越しの位置',
      '最低速度未満の自動車を追い越す場合などに例外があります。この追越しには直近の右側の通行帯を使います。',
      relief,
      'traffic.23.1',
      'traffic.75_4.1',
      'traffic.26_2.3',
      'traffic.40.2',
    )
    if (f.towCase === 'other')
      return review('例外に当たるか判断できません。単に前の車が遅い場合は追越しの例外と決められません。')
    if (f.towCase === 'slow')
      return result(
        'calculated',
        'この追越しでは直近の右側の通行帯です',
        '法令上適用される最低速度に達しない自動車が対象です。追越し禁止や危険がある場合は追い越せません。',
        { ...applies, towRight: 1 },
      )
    if (f.towCase !== 'plain')
      return result(
        'calculated',
        'その事情の範囲では例外があります',
        'この場合も他の規制を確認してください。' + safe,
        { ...applies, towException: 1 },
      )
    if (f.towRoad === 'marked')
      return result(
        'calculated',
        '指定された車両通行帯を通行します',
        '高速自動車国道の本線車道で通行区分の指定がある場合です。' + safe,
        { ...applies, towDesignated: 1 },
      )
    return result(
      'calculated',
      '左から第1通行帯を通行します',
      '車両通行帯がある本線車道についての結果です。路肩は含みません。' + safe,
      { ...applies, towFirst: 1 },
    )
  },
})
export const laneRules = [buslane, arrowlane, towlane]
