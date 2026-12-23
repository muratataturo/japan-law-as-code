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

export const cargoSources = {
  cargoDesk: {
    title: '警視庁　制限外積載・設備外積載・荷台乗車の申請',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/seigengai/seigengai_sekisai.html',
  },
  cargoFiles: {
    title: '神奈川県警　出発地と許可申請の添付書類',
    url: 'https://www.police.pref.kanagawa.jp/tetsuzuki/kotsukankei/mesf1039.html',
  },
  cargoMeasure: {
    title: '奈良県警　積載物の大きさとはみ出しの制限',
    url: 'https://www.police.pref.nara.jp/0000005068.html',
  },
  cargoFuk: {
    title: '福岡県警　分割できない貨物の制限外積載許可',
    url: 'https://www.police.pref.fukuoka.jp/kotsu/kotsukisei/kyoka/010.html',
  },
  cargoNpa: {
    title: '警察庁　自動車の積載制限の見直しと図解',
    url: 'https://www.npa.go.jp/laws/notification/koutuu/kisei/kisei20220217.pdf',
  },
}
const s = cargoSources
const road = '道路交通'
const statutory = 'traffic.57.1',
  permit = 'traffic.57.3',
  office = 'traffic.56.1',
  license = 'traffic.58.2'
const placement = 'traffic.55.1',
  safe = 'traffic.55.2',
  secure = 'traffic.71.1'
const vehicleOrder = 'trafficOrder.22.1',
  mopedOrder = 'trafficOrder.23.1',
  special = 'trafficRules.7_14.1'
const mode = choice('確認する内容', { limit: '上限だけを知りたい', check: '実際の荷物と比べたい' })
const measure =
  '整数のmmで入力します。相談では「1.8m」「35cm」も使えます。測定値の端数を切り捨てないでください。'
const mm = (label: string, min = 0, help = '') => integer(label, 'mm', min, 100000, help + measure)
const display = (v: number) => v.toLocaleString('ja-JP') + 'mm'
const kg = (v: number) => (v / 1000).toLocaleString('ja-JP', { maximumFractionDigits: 3 }) + 'kg'
const details =
  '車両の種類や使用する装置、特別の取扱いを確認できません。車検証等の資料で種類や構造を確認し、出発地を管轄する警察署に相談してください。'
const advisory =
  'この項目だけの判定です。他の寸法、重量、視界・操作、灯火や番号標、安定性、固定方法なども別に確認してください。'
const excess =
  'この状態での運転は一般の制限を超えます。積み方の変更や分割を検討し、分割できない場合は出発地を管轄する警察署に制限外積載の許可を相談してください。'
const primary = [statutory, vehicleOrder, mopedOrder] as const
const hold = (f: Readonly<Facts | { vehicle?: string }>) =>
  f.vehicle === 'review'
    ? {
        reason: 'この車両では個別に確認します。',
        detail: details,
        refs: [...primary] as [string, string, string],
      }
    : undefined
function after(step: StepFn, pass: boolean) {
  if (!pass)
    step(
      '制限を超える場合',
      '分割できない貨物は出発地警察署長の許可を受けた範囲に限ります。申請だけでは運転できません。運転中は許可証を携帯します。',
      statutory,
      permit,
      office,
      license,
    )
  step(
    '別に確認する事項',
    '設備のある場所に積み、運転や車の安定を妨げないこと、荷物の転落や飛散の防止も確認します。',
    placement,
    safe,
    secure,
  )
}
const over = '制限外の許可の可否、道路法の特殊車両通行手続や道路標識に基づく通行の可否は判定しません。'
const body = choice(
  '車両と測る場所',
  {
    car: '四輪自動車などの車体',
    bike: '側車のない自動二輪車の乗車・積載装置',
    moped: '原動機付自転車の積載装置',
    review: '自転車・牽引・側車付き・不明など',
  },
  '二輪車は車体全体と積載装置を取り違えないでください。貨物と荷台を含めた車全体の長さではありません。',
)
function cargoAxis(wide: boolean) {
  const name = wide ? '幅' : '長さ',
    one = wide ? '左' : '前',
    two = wide ? '右' : '後'
  return conditionalRule({
    id: wide ? 'loadwidth' : 'loadlength',
    area: road,
    name: '積載物の' + name + 'と' + one + two + 'へのはみ出し',
    question: wide
      ? '車に積んだ荷物は左右にどれだけはみ出せますか？'
      : 'トラックより長い荷物を積むとき、前後にどこまではみ出せますか？',
    primary: vehicleOrder,
    reading: [s.cargoNpa, s.cargoMeasure, s.cargoDesk],
    scope:
      '一つの荷物または一体に計測した全体の' +
      name +
      'と、' +
      one +
      two +
      'それぞれのはみ出しを確認します。' +
      over,
    fields: {
      vehicle: body,
      mode,
      base: mm('車体または装置の' + name, 1, '四輪車は車体、二輪車と原付は該当する装置を測ります。'),
      extent: mm('積載物全体の' + name, 1, '積んだ状態で' + one + two + '方向の端から端までを測ります。'),
      first: mm(one + 'へのはみ出し', 0, 'はみ出さなければ0です。'),
      second: mm(two + 'へのはみ出し', 0, 'はみ出さなければ0です。'),
    },
    inputRefs: () => [...primary],
    inactive: (f) => (f.mode === 'limit' ? ['extent', 'first', 'second'] : []),
    incompleteReview: hold,
    run(f, step) {
      if (f.vehicle === 'review') return review(details)
      if (f.base === undefined) return review(details)
      const car = f.vehicle === 'car',
        basis = f.vehicle === 'moped' ? mopedOrder : vehicleOrder
      const edge = car ? '車体' : '装置'
      // The inequality is checked at integer millimetres. Only the largest permitted integer is floored.
      const sizeLimit = car ? Math.floor((f.base * 6) / 5) : f.base + 300
      const protrusionLimit = car ? Math.floor(f.base / 10) : wide ? 150 : 300
      step(
        '積載物の' + name,
        edge +
          'の' +
          name +
          display(f.base) +
          (car ? 'の1.2倍' : 'に300mmを加えた値') +
          'まで。整数mmでは' +
          display(sizeLimit) +
          '以下です。',
        statutory,
        basis,
      )
      step(
        one + two + 'のはみ出し',
        one +
          'と' +
          two +
          'を別に比較します。各側の上限は' +
          (car ? edge + 'の' + name + 'の1割、整数mmで' : '') +
          display(protrusionLimit) +
          'です。',
        basis,
      )
      const limits = { sizeLimit, protrusionLimit }
      if (f.mode === 'limit') {
        if (f.extent !== undefined || f.first !== undefined || f.second !== undefined)
          return invalid(
            '実測値を指定する場合は「実際の荷物と比べたい」を選択してください。',
            'mode',
            'extent',
            'first',
            'second',
          )
        return result(
          'calculated',
          name +
            'は' +
            display(sizeLimit) +
            'まで、' +
            one +
            two +
            'は各' +
            display(protrusionLimit) +
            'まで',
          '整数mmで測る場合の上限です。全体と片側の両方を確認します。' + advisory,
          limits,
        )
      }
      if (f.extent === undefined || f.first === undefined || f.second === undefined) return review(details)
      const projected = f.base + f.first + f.second
      if (
        f.extent < f.first + f.second ||
        f.extent > projected ||
        (f.first > 0 && f.second > 0 && f.extent !== projected)
      )
        return invalid(
          '同じ軸で測った全体と両端のはみ出しが一致しません。両端が出ているときは車体・装置と両端の合計を確認してください。',
          'base',
          'extent',
          'first',
          'second',
        )
      const whole = f.extent <= sizeLimit,
        begin = f.first <= protrusionLimit,
        end = f.second <= protrusionLimit
      const pass = whole && begin && end
      step(
        '実測値',
        name +
          display(f.extent) +
          '、' +
          one +
          display(f.first) +
          '、' +
          two +
          display(f.second) +
          '。' +
          (pass
            ? 'すべて上限以内です。'
            : '超過した箇所は' +
              [!whole ? name : '', !begin ? one : '', !end ? two : ''].filter(Boolean).join('・') +
              'です。'),
        statutory,
        basis,
      )
      after(step, pass)
      return result(
        pass ? 'met' : 'unmet',
        pass
          ? name + 'と' + one + two + 'のはみ出しは一般の範囲内です'
          : name + 'または' + one + two + 'のはみ出しが制限を超えます',
        pass ? advisory : excess,
        { ...limits, withinSize: Number(whole), withinFirst: Number(begin), withinSecond: Number(end) },
      )
    },
  })
}

const height = conditionalRule({
  id: 'loadheight',
  area: road,
  name: '積載物の高さと積む場所の地上高',
  question: 'トラックに積める荷物の高さは地上から何メートルまでですか？',
  primary: vehicleOrder,
  reading: [s.cargoMeasure, s.cargoFiles],
  scope:
    '一般の積載制限と、公安委員会が対象車両・道路について定めた高さを確認済みの場合を扱います。道路標識・橋・トンネルの通行高さは別です。' +
    over,
  fields: {
    vehicle: choice(
      '車両と高さの区分',
      {
        car: '通常の四輪車など（指定・下記の例外なし）',
        mini: '三輪の普通車・軽四輪などの府令該当車',
        bike: '側車のない自動二輪車・小型特殊自動車',
        moped: '原動機付自転車',
        designated: '公安委員会による特別な高さの指定を確認済み',
        review: '区分や指定が不明・その他',
      },
      '普通車でも長さ3.40m以下、幅1.48m以下、高さ2.00m以下で、内燃機関の場合は総排気量0.660L以下なら府令の対象です。指定は道路名だけで判断しません。',
    ),
    designated: integer(
      '公安委員会が定めた高さ',
      'mm',
      3800,
      4100,
      'その車両・道路に適用される値です。未確認の場合は区分を選び直してください。',
    ),
    mode,
    bed: mm(
      '地面から積載面までの高さ',
      0,
      '荷台など、実際に荷物を置く面までを測ります。原付は積載装置を測ります。',
    ),
    height: mm('荷物自体の高さ', 1, '積載面から一番高いところまでを測ります。'),
  },
  inactive: (f) => [
    ...(f.vehicle === 'designated' ? [] : ['designated' as const]),
    ...(f.mode === 'limit' ? ['height' as const] : []),
  ],
  inputRefs: () => [...primary, special],
  incompleteReview: hold,
  run(f, step) {
    if (f.vehicle === 'review') return review(details)
    if (f.vehicle !== 'designated' && f.designated !== undefined)
      return invalid(
        '特別な高さを使うには指定の有無と車両の区分を確認してください。',
        'vehicle',
        'designated',
      )
    const totalLimit =
      f.vehicle === 'designated'
        ? f.designated
        : f.vehicle === 'car'
          ? 3800
          : f.vehicle === 'mini'
            ? 2500
            : 2000
    if (totalLimit === undefined || f.bed === undefined) return review(details)
    const basis = f.vehicle === 'moped' ? mopedOrder : vehicleOrder
    step(
      '地上からの高さ',
      display(totalLimit) + 'が上限です。公安委員会の指定や小型の普通自動車の区分に注意します。',
      statutory,
      basis,
      ...(basis === vehicleOrder ? [special] : []),
    )
    if (f.bed > totalLimit)
      return invalid(
        '積載面だけで上限を超えています。区分、道路の指定、測定位置を確認してください。',
        'bed',
        'vehicle',
      )
    const loadLimit = totalLimit - f.bed
    step(
      '積載面の高さを引く',
      display(totalLimit) + ' − ' + display(f.bed) + ' ＝ ' + display(loadLimit) + '。',
      basis,
    )
    const limits = { totalLimit, loadLimit }
    if (f.mode === 'limit') {
      if (f.height !== undefined)
        return invalid('荷物の高さがあるときは実測値の確認を選んでください。', 'mode', 'height')
      return result(
        'calculated',
        '荷物自体の高さの上限は' + display(loadLimit) + 'です',
        '積載面からの高さです。地面からの上限は' + display(totalLimit) + 'です。' + advisory,
        limits,
      )
    }
    if (f.height === undefined) return review(details)
    const overall = f.bed + f.height,
      pass = overall <= totalLimit
    step(
      '荷物の上端',
      display(f.bed) +
        ' ＋ ' +
        display(f.height) +
        ' ＝ ' +
        display(overall) +
        '。上限' +
        display(totalLimit) +
        'と比較します。',
      basis,
      statutory,
    )
    after(step, pass)
    return result(
      pass ? 'met' : 'unmet',
      pass ? '積載物の高さは制限の範囲内です' : '積載物の高さが制限を超えます',
      pass ? advisory : excess,
      { ...limits, overall },
    )
  },
})
const mass = conditionalRule({
  id: 'loadmass',
  area: road,
  name: '積載物の重量と最大積載量',
  question: '原付やバイクの荷物の重さは何キロまでですか？',
  primary: statutory,
  reading: [s.cargoMeasure, s.cargoDesk, s.cargoFiles],
  scope:
    '最大積載重量の記録・記載がある一般の車両と、政令に定める一部の車両の積載重量だけを扱います。特定普通自動車等、条約上の締約国登録自動車、牽引の可否は扱いません。',
  fields: {
    vehicle: choice(
      '積載物を載せる車両',
      {
        car: '車検証等の最大積載重量を使う一般の自動車',
        bike: '乗車・積載装置を備えた側車なしの自動二輪車',
        moped: '積載装置を備えた原動機付自転車',
        trailer: '原付に牽引されるリヤカーの積載分',
        micro: '積載装置を備えたミニカー',
        small: '積載装置を備えた小型特殊自動車',
        review: '特定普通自動車等・記載なし・不明など',
      },
      '車両総重量と最大積載重量は異なります。車検証等の記載や装置と区分を確認します。',
    ),
    capacity: integer(
      '車検証などの最大積載重量',
      'kg',
      1,
      500000,
      '検査証、保安基準適合標章、軽自動車届出済証の最大積載重量をkg単位で確認します。記載がない場合は区分を選び直してください。',
    ),
    mode,
    weight: integer(
      '載せる荷物の合計重量',
      'g',
      1,
      500000000,
      '重さの合計をgで入力します。相談では「30.5kg」「1.5t」も使えます。',
    ),
  },
  inactive: (f) => [
    ...(f.vehicle === 'car' ? [] : ['capacity' as const]),
    ...(f.mode === 'limit' ? ['weight' as const] : []),
  ],
  inputRefs: () => [...primary],
  incompleteReview: hold,
  run(f, step) {
    if (f.vehicle === 'review') return review(details)
    if (f.vehicle !== 'car' && f.capacity !== undefined)
      return invalid('車検証の数値を他の車種の上限に流用できません。', 'vehicle', 'capacity')
    const limit =
      f.vehicle === 'car'
        ? f.capacity
        : f.vehicle === 'bike'
          ? 60
          : f.vehicle === 'moped'
            ? 30
            : f.vehicle === 'trailer'
              ? 120
              : f.vehicle === 'micro'
                ? 90
                : 700
    if (limit === undefined) return review(details)
    const basis = f.vehicle === 'moped' || f.vehicle === 'trailer' ? mopedOrder : vehicleOrder
    const grams = limit * 1000
    step(
      '最大積載重量',
      (f.vehicle === 'car'
        ? '車検証等の値'
        : f.vehicle === 'trailer'
          ? '原付に牽引されるリヤカーだけの重量制限'
          : '政令の車両区分') +
        'は' +
        kg(grams) +
        'です。',
      statutory,
      basis,
    )
    if (f.mode === 'limit') {
      if (f.weight !== undefined)
        return invalid('荷物の重量があるときは実測値の確認を選んでください。', 'mode', 'weight')
      return result(
        'calculated',
        '積載重量の上限は' + kg(grams) + 'です',
        '積載装置の耐荷重や車両の仕様、積載方法も確認してください。',
        { weightLimit: grams },
      )
    }
    if (f.weight === undefined) return review(details)
    const pass = f.weight <= grams
    step(
      '積載する重量',
      kg(f.weight) + 'を' + kg(grams) + 'と比較します。端数を切り捨てません。',
      statutory,
      basis,
    )
    step('積載方法', '視野を妨げないこと、転落・飛散防止なども確認します。', placement, safe, secure)
    return result(
      pass ? 'met' : 'unmet',
      pass ? '積載物の重量は上限以内です' : '積載重量の制限を超えます',
      pass
        ? advisory
        : 'この量を積んだまま運転せず、積載量や車両を変更してください。寸法の制限外許可で重量超過まで認められるとは限りません。',
      { weightLimit: grams, excessWeight: Math.max(0, f.weight - grams) },
    )
  },
})
export const cargoRules = [cargoAxis(false), cargoAxis(true), height, mass]
