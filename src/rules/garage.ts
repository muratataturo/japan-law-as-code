import { choice, integer, result, review, rule, scope, type StepFn } from '../engine.ts'
import { gate } from './applicability.ts'

export const garageSources = {
  cert: {
    title: '警察庁　自動車の保管場所証明申請',
    url: 'https://www.npa.go.jp/bureau/traffic/seibi2/shinsei-todokede/hokanbasyo-shinsei.html',
  },
  file: {
    title: '警察庁　自動車の保管場所届出',
    url: 'https://www.npa.go.jp/bureau/traffic/seibi2/shinsei-todokede/hokanbasyo-todokede.html',
  },
  fit: {
    title: '警視庁　保管場所の要件と使用権原書面',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/hokan/syako_syousai/youken.html',
  },
  office: {
    title: '警視庁　窓口での保管場所証明申請',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/hokan/syako_tetsuzuki/jidousha_syomei.html',
  },
  desk: {
    title: '警視庁　窓口での保管場所届出',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/hokan/syako_tetsuzuki/jidousha_todokede.html',
  },
  kei: {
    title: '大阪府警　軽自動車の保管場所届出',
    url: 'https://www.police.pref.osaka.lg.jp/tetsuduki/shako/kei/12301.html',
  },
  direct: {
    title: '大阪府警　保管場所と使用の本拠の直線距離',
    url: 'https://www.police.pref.osaka.lg.jp/tetsuduki/shako/futsu/3776.html',
  },
  changes: {
    title: '広島県警　合併前の区域と申請方法',
    url: 'https://www.pref.hiroshima.lg.jp/site/police/055-05505-hokan.html',
  },
  region: {
    title: '群馬県警　保管場所手続と適用地域',
    url: 'https://www.police.pref.gunma.jp/28658.html',
  },
}
const s = garageSources
const area = '道路交通'
const meaning = 'storage.2.1',
  secure = 'storage.3.1',
  conditions = 'storageOrder.1.1'
const cert = 'storage.4.1',
  start = 'storage.5.1',
  change = 'storage.7.1',
  business = 'storage.13.1'
const district = 'storage.root_body.2',
  leaving = 'storage.root_body.5',
  entering = 'storage.root_body.6',
  later = 'storage.root_body.7',
  zones = 'storageOrder.root_body.2'
const both =
  'ここでは自家用の登録自動車と四輪の軽自動車に限ります。運送事業用・二輪車などの扱いは管轄の警察署や運輸支局等に確認してください。'
const domestic = scope('車の区分', '自家用の登録車・四輪の軽自動車', '運送事業用・二輪車・その他・不明')
const standard = gate(both, meaning, business, conditions)
const confirmed = (label: string, help: string) =>
  choice(label, { yes: 'はい', no: 'いいえ', unknown: '確認できない' }, help)
const fitUnknown =
  '車の全体が収まり、通行できる道路から無理なく出入りできるか、使用の権原があるかを確かめてください。'
const fitRefs = [secure, conditions, meaning] as const
const garagefit = rule({
  id: 'garagefit',
  area,
  name: '車庫の距離と保管場所の要件',
  question: '自家用車の車庫は使用の本拠から何キロまでで、どの条件を満たす必要がありますか？',
  scope:
    '自家用の登録車・四輪の軽自動車の一般的な確保要件です。直線距離はメートル単位の確定値で入力します。測量結果、権原書類の有効性、証明書が交付されるかは判定しません。',
  primary: conditions,
  reading: [s.fit, s.direct, s.cert],
  fields: {
    applicability: domestic,
    metres: integer(
      '使用の本拠からの直線距離',
      'm',
      0,
      3000000,
      '自宅や事務所など、実際の使用の本拠から車庫までの距離。走行距離やおおよその値を丸めないでください。',
    ),
    offroad: confirmed('道路以外の場所か', '一般の交通に使われている場所も道路に含みます。'),
    access: confirmed(
      '車が通れる道路から支障なく出入りできるか',
      'その車が法令上通行できる道路であることも確認します。',
    ),
    whole: confirmed('車全体を収容できるか', '車体が道路に出ない広さを確認します。'),
    right: confirmed('保管場所として使う権原があるか', '自己所有・賃貸借・使用承諾などを確認します。'),
  },
  inputRefs: () => [...fitRefs],
  incompleteReview: (facts) =>
    standard.hold(facts) ??
    (Object.values(facts).includes('unknown')
      ? { reason: '未確認の要件があります。', detail: fitUnknown, refs: [...fitRefs] }
      : undefined),
  run(f, step) {
    if (f.applicability === 'review') return standard.stop(step)
    step(
      '対象',
      '自家用の登録車または四輪の軽自動車について、道路外の保管場所を確認します。',
      meaning,
      secure,
    )
    if ([f.offroad, f.access, f.whole, f.right].includes('unknown')) {
      step('不足している確認', fitUnknown, conditions)
      return review(fitUnknown)
    }
    const within = f.metres <= 2000
    const rows = [
      ['道路外', f.offroad],
      ['出入り', f.access],
      ['全体の収容', f.whole],
      ['使用権原', f.right],
    ] as const
    step(
      '直線距離',
      f.metres.toLocaleString('ja-JP') + ' m は上限 2,000 m ' + (within ? '以内です。' : 'を超えています。'),
      conditions,
    )
    step(
      '場所と権原',
      rows.map(([name, ok]) => name + 'は' + (ok === 'yes' ? '確認済み' : '条件外')).join('、') + '。',
      secure,
      conditions,
    )
    const failed = rows.filter(([, ok]) => ok === 'no').map(([label]) => String(label))
    if (!within) failed.unshift('使用の本拠からの直線距離')
    const ok = failed.length === 0
    return result(
      ok ? 'met' : 'unmet',
      ok ? '保管場所の一般要件に合います' : '保管場所の要件を満たしていません',
      ok
        ? '車庫証明の申請や届出の要否は、車種・手続・地域で別に確認します。'
        : failed.join('、') + 'が条件に合いません。すべての要件を満たす必要があります。',
      { limit: 2000, distanceOk: Number(within), fits: Number(ok) },
    )
  },
})
const regZone = choice(
  '使用の本拠の地域',
  {
    inside: '証明の適用地域内',
    outside: '証明の適用地域外',
    unknown: '未確認',
  },
  '変更後の使用の本拠で確認します。2000年6月1日の区域で特別区・市・町と政令別表第一の村です。今の市町村名だけでは判断できません。',
)
const lightZone = choice(
  '軽自動車の使用の本拠の地域',
  {
    inside: '軽の届出の適用地域内',
    outside: '軽の届出の適用地域外',
    unknown: '未確認',
  },
  '変更後の使用の本拠で確認します。2000年6月1日の区域で特別区と政令別表第二の市です。登録車の対象地域とは異なります。',
)
const regEvent = choice(
  '登録車の手続・変更内容',
  {
    new: '新規登録',
    base: '使用の本拠を変えて変更登録',
    transfer: '本拠を変えて移転登録',
    parking: '本拠は同じで証明済みの車庫だけ変更',
    same: '本拠も車庫も変えず移転登録',
    review: 'その他・未確認',
  },
  '本拠は車を使う拠点です。名義や住所の表記の変更と区別してください。すでに届出で変更した車庫を再び変える場合も、車庫だけ変更に含めます。',
)
const lightEvent = choice(
  '軽自動車の手続・変更内容',
  {
    start: '初めて運行に使う',
    changed: '届出済みの車庫を変更',
    inward: '適用外から適用地域へ本拠を移し車庫も変更',
    review: 'その他・未確認',
  },
  '名義変更のみ、適用地域の拡大時から使用中の車、届出歴が不明な中古車などは個別確認です。',
)
const areaRefs = [district, zones, leaving] as const
const noZone =
  '使用の本拠が対象地域かを確認してください。合併前の区域や車の区分で対象が異なります。住所の入力は不要です。'
const noEvent = '新規の使用か、使用の本拠や保管場所にどの変更があるかを、警察署で確認してください。'
const privateGate = gate(both, meaning, business)
function unknown(f: { applicability?: string; event?: string; zone?: string }, ref: string) {
  return (
    privateGate.hold(f) ??
    (f.event === 'review'
      ? { reason: '変更内容を確認できません。', detail: noEvent, refs: [ref, change] as [string, string] }
      : f.zone === 'unknown'
        ? {
            reason: '適用地域を確認できません。',
            detail: noZone,
            refs: [...areaRefs] as [string, string, string],
          }
        : undefined)
  )
}
function outside(step: StepFn, light: boolean) {
  step('適用地域', light ? '軽自動車の届出の適用地域外です。' : '登録車の証明の適用地域外です。', ...areaRefs)
  step(
    '残る要件',
    '証明・届出の適用地域外でも、自動車の保管場所を道路外に確保する義務は残ります。',
    secure,
    conditions,
  )
  return result(
    'unmet',
    light ? 'この地域では軽自動車の届出は対象外です' : 'この地域では車庫証明・変更届は対象外です',
    'この判定は保管場所の手続に限ります。登録手続や車庫自体の確保は別です。',
    { certificate: 0, notice: 0 },
  )
}
function changed(step: StepFn, ref: string) {
  step(
    '変更後の窓口',
    '変更後の保管場所を管轄する警察署長に届け出ます。',
    ref,
    'storageOrder.3.1',
    'storageRules.3.1',
  )
  return result(
    'met',
    '車庫の変更日から15日以内に届出が必要です',
    '新しい車庫の所在地を管轄する警察署に、届出書と必要書類を確認してください。休日等を反映した最終日は計算していません。',
    { certificate: 0, notice: 1, days: 15 },
  )
}
const garageproof = rule({
  id: 'garageproof',
  area,
  name: '登録車の車庫証明と車庫だけの変更',
  question: '普通車の車庫証明が必要なのはいつですか？',
  scope:
    '自家用の登録自動車の新規登録、使用の本拠を変える変更・移転登録、車庫だけの変更等。登録そのものの要否、運送事業用からの転用は扱いません。',
  primary: cert,
  reading: [s.cert, s.file, s.changes, s.office, s.desk],
  fields: {
    applicability: scope('車の区分', '自家用の登録自動車', '軽自動車・運送事業用・その他・不明'),
    event: regEvent,
    zone: regZone,
  },
  inputRefs: () => [cert, change, district, zones],
  incompleteReview: (f) => unknown(f, cert),
  run(f, step) {
    if (f.applicability === 'review') return privateGate.stop(step)
    if (f.event === 'review') return review(noEvent)
    if (f.zone === 'unknown') return review(noZone)
    if (f.zone === 'outside') return outside(step, false)
    step('登録車の地域', '使用の本拠は登録車の適用地域内として確認します。', district, zones)
    step('手続の種類', regEvent.choices[f.event] + 'です。', cert, change)
    if (f.event === 'parking') return changed(step, change)
    if (f.event === 'same')
      return result(
        'unmet',
        'この移転登録では車庫証明・変更届は不要です',
        '使用の本拠も車庫も変わらない場合です。移転登録そのものは別の手続です。',
        { certificate: 0, notice: 0 },
      )
    step(
      '申請先',
      '車庫の位置を管轄する警察署長に証明書の交付、または登録官庁への通知を申請します。',
      'storageOrder.2.1',
      'storageOrder.2.2',
      'storageRules.1.1',
      'storageRules.2.1',
    )
    return result(
      'met',
      '登録に車庫証明が必要です',
      '証明書の提出に代え、警察署長から登録官庁へ通知する方式もあります。車庫だけを変更する場合の届出とは手続が異なります。',
      { certificate: 1, notice: 0 },
    )
  },
})
const garagekei = rule({
  id: 'garagekei',
  area,
  name: '軽自動車の保管場所届出',
  question: '軽自動車で車庫の届出が必要になるのはどんな場合ですか？',
  scope:
    '自家用の四輪軽自動車の新規運行、届出済みの保管場所の変更、適用地域外からの転入で車庫も変える場合を扱います。名義変更だけの場合や運送事業用からの転用等は個別確認です。',
  primary: start,
  reading: [s.file, s.kei, s.desk, s.region],
  fields: {
    applicability: scope('車の区分', '自家用の四輪の軽自動車', '登録車・運送事業用・二輪車・その他・不明'),
    event: lightEvent,
    zone: lightZone,
  },
  inputRefs: () => [start, change, district, zones, entering],
  incompleteReview: (f) => unknown(f, start),
  run(f, step) {
    if (f.applicability === 'review') return privateGate.stop(step)
    if (f.event === 'review') return review(noEvent)
    if (f.zone === 'unknown') return review(noZone)
    if (f.zone === 'outside') {
      if (f.event === 'inward')
        return review(
          '適用地域内への転入と、変更後の適用地域外が両方選ばれています。変更後の使用の本拠を確認してください。',
        )
      return outside(step, true)
    }
    step('軽自動車の地域', '軽自動車について届出の適用地域内として確認します。', district, zones)
    if (f.event === 'start') {
      step(
        '新規の運行',
        '登録車の証明書の提出とは異なり、車庫の所在地を管轄する警察署長への届出が必要です。',
        start,
        'storageOrder.3.1',
        'storageRules.3.1',
      )
      return result(
        'met',
        '軽自動車の保管場所の届出が必要です',
        '新たに運行に使うときの届出です。車庫を変更した場合の15日という期限をこの届出に当てはめません。',
        { certificate: 0, notice: 1 },
      )
    }
    if (f.event === 'inward')
      step(
        '転入と車庫変更',
        '適用地域外から適用地域内に使用の本拠を移し、車庫も変更した場合です。',
        entering,
        'storageOrder.root_body.4',
      )
    else step('届出後の変更', '届出済みの車庫を変更した場合です。', change, later)
    return changed(step, f.event === 'inward' ? entering : change)
  },
})
export const garageRules = [garagefit, garageproof, garagekei]
