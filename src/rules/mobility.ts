import { choice, integer, result, review, rule, type StepFn } from '../engine.ts'

const area = '道路交通'
const unknown = '未確認・ほかの条件がある'
export const mobilitySources = {
  assist: {
    title: '警視庁「電動アシスト自転車」と「ペダル付き電動バイク」の違いについて',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/kotsu/jikoboshi/electric_mobility/pedal.html',
  },
  type: {
    title: '警察庁「駆動補助機付自転車に係る型式認定品について」',
    url: 'https://www.npa.go.jp/bureau/traffic/bicycle/katashiki.html',
  },
  kick: {
    title: '警察庁「特定小型原動機付自転車に関する交通ルール等について」',
    url: 'https://www.npa.go.jp/bureau/traffic/anzen/tokuteikogata.html',
  },
  transport: {
    title: '国土交通省「特定小型原動機付自転車について」性能等確認制度',
    url: 'https://www.mlit.go.jp/jidosha/jidosha_fr7_000058.html',
  },
  pedal: {
    title: '警察庁「ペダル付き電動バイクの運転に関する解釈及び留意事項について」1～2ページ',
    url: 'https://www.npa.go.jp/laws/notification/241031newmobility.announcement.pdf#page=1',
  },
}
const assistRef = 'trafficRules.1_3.1'
const smallRef = 'trafficRules.1_2_2.1'
const definitions = 'traffic.2.1'
const light = 'trafficRules.5_6_2.1',
  pace = 'trafficRules.5_6_2.2',
  body = 'trafficRules.5_6_2.3'
const walk = 'traffic.17_2.1'
function hold(step: StepFn, why: string, ref: string, ...refs: string[]) {
  step('結論を保留する理由', why, ref, ...refs)
  return review(why)
}
const powerFields = {
  assistSpeed: integer(
    '走行中の速度',
    'km/h',
    1,
    200,
    '判定したい瞬間の速度です。最高速度や平均速度ではありません。整数で表せない速度は丸めないでください。',
  ),
  assistKind: choice(
    '自転車の種類とけん引',
    {
      ordinary: '一般の二輪など、下の特例以外',
      trailer: '三輪または四輪で、けん引装置付きリヤカーをけん引中',
      review: unknown,
    },
    '特例は、けん引されるための装置が付いたリヤカーを実際にけん引する場合です。',
  ),
}
const assistScope =
  '人の力に対して電動機が加える力の比率を、指定した整数の時速1地点で確認します。総駆動力に対する割合ではありません。車両全体の適合性・公道走行の可否や型式認定は判定しません。'

// The linear segment has width 14 km/h. Preserve fourteenths until
// comparison and reduce only for display. No floating point thresholds.
export function assistNumerator(speed: number, peak: number) {
  return peak * Math.max(0, Math.min(14, 24 - speed))
}
function capAt(speed: number, kind: string, step: StepFn) {
  const peak = kind === 'trailer' ? 3 : 2
  if (speed >= 24) {
    step('補助が終わる速度', `時速${speed}kmは24km以上なので車種を問わず補助はゼロです。`, assistRef)
    return 0
  }
  if (kind === 'review') return
  step(
    '低速域の上限',
    kind === 'trailer'
      ? '三輪・四輪で指定のリヤカーをけん引する場合は人力の3倍です。'
      : 'リヤカーの特例に当たらない場合は人力の2倍です。',
    assistRef,
    definitions,
  )
  step(
    '速度を反映',
    speed < 10
      ? `時速${speed}kmは10km未満なので上限はそのままです。`
      : `時速${speed}kmでは ${peak} × (24 − ${speed}) ÷ 14 で求めます。`,
    assistRef,
  )
  return assistNumerator(speed, peak)
}
export function assistRatio(n: number) {
  const common = [14, 7, 2, 1].find((x) => n % x === 0)!
  return (common === 14 ? String(n / 14) : `${n / common}/${14 / common}`) + '倍'
}
const power = {
  area,
  primary: assistRef,
  reading: [mobilitySources.assist, mobilitySources.type],
  inputRefs: (): [string, string] => [assistRef, definitions],
}
const maximum = rule({
  ...power,
  id: 'assistlimit',
  name: '電動アシストの速度別上限',
  question: '電動アシスト自転車は時速17kmなら人力の何倍まで？',
  scope: assistScope,
  fields: powerFields,
  run({ assistSpeed, assistKind }, step) {
    const cap = capAt(assistSpeed, assistKind, step)
    if (cap === undefined)
      return hold(step, '時速24km未満では、三輪・四輪とリヤカーの特例に当たるかを確認します。', assistRef)
    const limit = assistRatio(cap)
    step('補助力の上限', `人の力を1とすると、補助力の上限は${limit}です。`, assistRef)
    return result(
      'calculated',
      cap === 0 ? 'この速度では補助を加えられません' : `人力の${limit}まで補助できます`,
      'この速度での比率の上限です。電動機の構造や安全性などは別に確認します。',
      { limit },
    )
  },
})
const check = rule({
  ...power,
  id: 'assistcheck',
  name: '電動アシストの実測比率',
  question: '電動アシスト自転車で時速17km、補助力が人力の1.2倍。比率は基準以内？',
  scope: assistScope + ' 比率は整数パーセントで入力できる場合に限ります。端数や測定誤差は切り捨てません。',
  fields: {
    ...powerFields,
    assistPercent: integer(
      '人力に対する実際の補助力',
      '%',
      0,
      10000,
      '補助力 ÷ 人の力 × 100 です。1倍は100%、1.5倍は150%です。',
    ),
  },
  run({ assistSpeed, assistKind, assistPercent }, step) {
    const cap = capAt(assistSpeed, assistKind, step)
    if (cap === undefined)
      return hold(step, '時速24km未満では自転車の種類とリヤカーのけん引状況を確認します。', assistRef)
    const limit = assistRatio(cap)
    const within = 14 * assistPercent <= cap * 100
    step(
      '上限と比較',
      `上限は人力の${limit}です。分数のまま比較すると、${assistPercent} × 14 ${within ? '≦' : '＞'} ${cap} × 100 です。`,
      assistRef,
    )
    return result(
      'calculated',
      within ? 'この速度での補助比率は上限以内です' : 'この速度で補助比率の上限を超えています',
      within
        ? '他の速度や改造のしにくさ、補助の円滑さと安全性は未確認です。'
        : '自転車の基準を満たすと扱わず、車両区分や必要な装備を確認してください。',
      { within: +within, limit },
    )
  },
})

const classification = rule({
  id: 'smallmotor',
  area,
  name: '特定小型原付の車体基準',
  question: '電動キックボードは長さ190cm、幅60cm、定格600Wなら特定小型原付になる？',
  primary: smallRef,
  reading: [mobilitySources.kick, mobilitySources.transport],
  scope:
    '道路交通法上の原動機付自転車の候補となる電動車について、特定小型の寸法と構造を確認します。軽車両・移動用小型車・歩行補助車等や、経過措置の対象は除きます。数値の端数は丸めず、型式や仕様が分からない数値には推定値を入れません。',
  fields: {
    motorLength: integer('車体の長さ', 'cm', 1, 9999),
    motorWidth: integer('車体の幅', 'cm', 1, 9999),
    motorWatts: integer(
      '電動機の定格出力',
      'W',
      1,
      1000000,
      '瞬間的な最大出力ではありません。0.60kWは600Wです。',
    ),
    motorTop: integer(
      '構造上の最高速度',
      'km/h',
      1,
      999,
      '最も速い設定やペダルを使う場合も含めます。現に走っている速さとは区別してください。',
    ),
    motorGear: choice(
      '切替・クラッチ・最高速度表示灯',
      {
        ready: '走行中に最高速度の変更不可・クラッチ操作不要・表示灯あり',
        change: '走行中に最高速度の設定を変更できる',
        manual: 'クラッチ操作が必要',
        absent: '基準に合う最高速度表示灯がない',
        review: unknown,
      },
      '最高速度表示灯は保安基準に適合するものを指します。1項目でも満たさなければその項目を選んでください。',
    ),
  },
  inputRefs: () => [smallRef, definitions],
  run({ motorLength, motorWidth, motorWatts, motorTop, motorGear }, step) {
    const size = motorLength <= 190 && motorWidth <= 60
    const drive = motorWatts <= 600 && motorTop <= 20
    step(
      '寸法',
      `長さ${motorLength}cm、幅${motorWidth}cm。長さ190cm・幅60cmの上限${size ? '以内です。' : 'を超えます。'}`,
      smallRef,
    )
    step(
      '電動機と最高速度',
      `定格${motorWatts}W、最高時速${motorTop}km。上限は600Wと時速20kmです。${drive ? '両方を満たします。' : '少なくとも一方が超過しています。'}`,
      smallRef,
    )
    if (size && drive && motorGear === 'review')
      return hold(step, '走行中の最高速度の切替、クラッチ操作、最高速度表示灯の3点を確認します。', smallRef)
    step(
      '装置と機構',
      {
        ready: '切替の制限・クラッチ操作不要の機構・表示灯の3点がそろっています。',
        change: '走行中に最高速度を変更できるため基準から外れます。',
        manual: 'クラッチ操作が必要なため基準から外れます。',
        absent: '最高速度表示灯の条件を満たしません。',
        review: '機構は未確認ですが、数値が既に上限を超えています。',
      }[motorGear],
      smallRef,
      definitions,
    )
    const qualifies = size && drive && motorGear === 'ready'
    return result(
      'calculated',
      qualifies ? '特定小型原付の寸法・構造の条件を満たします' : '特定小型原付の車体基準から外れます',
      qualifies
        ? '保安基準への適合、自賠責、ナンバーなども別に確認してください。'
        : '一般原付や自動車などの区分を確認してください。運転免許が不要とは判断できません。',
      { qualifies: +qualifies },
    )
  },
})

const age = rule({
  id: 'smallage',
  area,
  name: '特定小型原付の運転年齢',
  question: '特定小型原付は16歳で免許がなくても運転できる？',
  primary: 'traffic.64_2.1',
  reading: [mobilitySources.kick],
  scope:
    '特定小型原付の運転者本人について、運転時の満年齢を確認します。個別の車体認定、利用サービスの約款や運転者の健康状態などは対象外です。',
  fields: {
    smallClass: choice('車両区分の確認', {
      small: '特定小型原動機付自転車と確認済み',
      other: '一般原付・自動車など別の区分',
      review: unknown,
    }),
    riderAge: integer('運転者の満年齢', '歳', 0, 130),
  },
  inputRefs: () => ['traffic.64_2.1', 'traffic.84.1'],
  run({ smallClass, riderAge }, step) {
    if (smallClass !== 'small')
      return hold(
        step,
        smallClass === 'other'
          ? '一般原付や自動車などには、この年齢の判定を適用できません。'
          : '車体表示・型式などで特定小型原付に該当することを確認します。',
        definitions,
        smallRef,
        'traffic.84.1',
      )
    step(
      '免許の対象',
      '特定小型原付の運転には、一般原付・自動車に必要な運転免許は不要です。',
      'traffic.84.1',
      definitions,
    )
    const eligible = riderAge >= 16
    step(
      '年齢の境界',
      `運転時に満${riderAge}歳で、16歳${eligible ? '以上です。' : '未満です。'}`,
      'traffic.64_2.1',
    )
    return result(
      'calculated',
      eligible ? '特定小型原付の年齢条件を満たします' : '16歳未満は特定小型原付を運転できません',
      eligible
        ? '年齢条件と運転免許の要否だけを確認しています。車両の装備、通行場所なども確認してください。'
        : '保護者の許可があっても運転はできません。',
      { eligible: +eligible },
    )
  },
})

const path = rule({
  id: 'smallwalk',
  area,
  name: '特定小型原付の歩道通行',
  question: '特定小型原付なら、時速6kmで歩道を走れる？',
  primary: walk,
  reading: [mobilitySources.kick],
  scope:
    '特定小型原付と確認した車両に乗り、道路に沿って歩道を通る場合です。横断、押し歩き、路側帯や年齢の要件は別に確認します。',
  fields: {
    slowMode: choice(
      '歩道通行中の表示と速度制限',
      {
        limited: '表示灯が点滅し、構造上時速6kmを超えられない',
        faster: '点滅していても時速6kmを超えられる',
        dark: '最高速度表示灯が点滅していない',
        review: unknown,
      },
      '基準に合う最高速度表示灯の点滅が必要です。運転者が速度を抑えるだけでは足りません。',
    ),
    safeBody: choice(
      '側車・けん引・遠隔操作と車体',
      {
        ready: '側車・けん引・遠隔操作機能なし、ブレーキと突起の条件も適合',
        tow: '側車付き、またはほかの車両をけん引中',
        remote: '遠隔操作で通行させることができる',
        hard: 'ブレーキの操作が困難、または危険な突起あり',
        review: unknown,
      },
      '走行中にブレーキを容易に操作でき、歩行者に危害を及ぼすおそれのある鋭利な突起がないことが必要です。',
    ),
    walkPermit: choice('歩道通行の指定と指示', {
      yes: '通行可の標識等があり、警察官等の禁止指示なし',
      no: '通行を認める標識等がない',
      directed: '警察官等から歩道通行を禁じられた',
      review: unknown,
    }),
  },
  inputRefs: () => [walk, light, pace, body],
  run({ slowMode, safeBody, walkPermit }, step) {
    step(
      '表示と速度',
      {
        limited: '点滅と構造上の時速6km制限の両方を満たします。',
        faster: '構造上の上限が時速6kmを超えます。',
        dark: '最高速度表示灯が点滅していません。',
        review: '表示または速度制限が未確認です。',
      }[slowMode],
      light,
      pace,
      walk,
    )
    step(
      '車体と使い方',
      {
        ready: '側車・けん引・遠隔操作と車体の条件を満たします。',
        tow: '側車付きまたは他車のけん引で特例から外れます。',
        remote: '遠隔操作ができる車両は特例から外れます。',
        hard: 'ブレーキまたは突起の条件を満たしません。',
        review: '側車などの条件を確認できません。',
      }[safeBody],
      walk,
      body,
    )
    step(
      '通行場所',
      {
        yes: '通行可の指定があり、禁止の指示はありません。',
        no: '通行可の指定がありません。',
        directed: '警察官等の禁止指示があります。',
        review: '標識等または警察官等の指示が未確認です。',
      }[walkPermit],
      walk,
    )
    const blocked =
      slowMode === 'faster' ||
      slowMode === 'dark' ||
      (safeBody !== 'ready' && safeBody !== 'review') ||
      walkPermit === 'no' ||
      walkPermit === 'directed'
    if (!blocked && [slowMode, safeBody, walkPermit].includes('review'))
      return hold(
        step,
        '特例の要件をすべて確認できるまでは歩道を走行できると判断できません。',
        walk,
        light,
        pace,
        body,
      )
    if (blocked) {
      step(
        '通行の原則',
        '特例が使えないため、車道と区別された歩道を走り続けることはできません。',
        'traffic.17.1',
        walk,
      )
      return result(
        'calculated',
        'この条件では歩道を走行できません',
        '実際の速度を落とすだけでは歩道通行の条件はそろいません。',
        { permitted: 0 },
      )
    }
    step(
      '歩行者優先',
      '中央から車道寄りを徐行し、歩行者を妨げるときは一時停止します。通行指定部分があればそこを通ります。',
      'traffic.17_2.2',
    )
    return result(
      'calculated',
      '特例の歩道通行の条件を満たします',
      '歩行者優先です。普通自転車通行指定部分に歩行者がおらず、通ろうとしていないときは、状況に応じた安全な速度と方法で通れます。',
      { permitted: 1 },
    )
  },
})

const pedal = rule({
  id: 'pedaluse',
  area,
  name: 'モペットのペダル走行と運転免許',
  question: 'モペットで電源を切ってペダルだけで走るのも運転？',
  primary: definitions,
  reading: [mobilitySources.pedal, mobilitySources.assist, mobilitySources.kick],
  scope:
    'モーターとペダル等を備えた自動車または原付について、道路交通法上の運転と日本の運転免許の要否を確認します。基準に適合する電動アシスト自転車や道路外、免許の特例、事故の刑事責任は対象外です。',
  fields: {
    pedalClass: choice(
      'モーターとペダルがある車両の区分',
      { licensed: '一般原付または自動車', small: '特定小型原付と確認済み', review: unknown },
      '最高速度や定格出力など、販売者や型式の情報で区分を確認します。',
    ),
    pedalMotion: choice('道路上での使い方', {
      human: 'ペダルだけで走行（電源オフや電池切れを含む）',
      motor: 'モーターを使って乗車走行',
      coast: '乗って操作し、下り坂を一時的に惰性走行',
      push: '降りて押して歩く',
      review: unknown,
    }),
  },
  inputRefs: () => [definitions, 'traffic.84.1', 'traffic.64.1'],
  run({ pedalClass, pedalMotion }, step) {
    if (pedalMotion === 'push' || pedalMotion === 'review')
      return hold(
        step,
        pedalMotion === 'push'
          ? '押し歩きは車体、けん引の有無などを含めて歩行者扱いになるかを別に確認します。'
          : '乗車中の操作と走行状況を確認します。',
        definitions,
        'traffic.2.3',
      )
    step(
      '運転に当たるか',
      {
        human: 'モーターを使わず、ペダルだけで走行した場合も運転に含みます。',
        motor: '乗ってモーターを使い走行するのは運転です。',
        coast: '乗って車両を操作しながら一時的に惰性で走行する場合も運転です。',
      }[pedalMotion],
      definitions,
    )
    if (pedalClass === 'review')
      return hold(
        step,
        '運転に当たりますが、免許の要否は車両区分の確認が必要です。',
        definitions,
        'traffic.84.1',
        smallRef,
      )
    const licensed = pedalClass === 'licensed'
    step(
      '免許の要否',
      licensed
        ? '一般原付や自動車には区分に合う運転免許が必要です。'
        : '特定小型原付には運転免許は不要ですが、16歳未満は運転できません。',
      'traffic.84.1',
      licensed ? 'traffic.64.1' : 'traffic.64_2.1',
    )
    return result(
      'calculated',
      licensed ? '運転に当たり、対応する免許が必要です' : '運転に当たりますが、特定小型原付は免許不要です',
      '使い方だけで車両区分は変わりません。公道での装備や年齢なども確認してください。',
      { driving: 1, licensed: +licensed },
    )
  },
})

export const mobilityRules = [maximum, check, classification, age, path, pedal]
