import { choice, conditionalRule, integer, result, review, type Facts } from '../engine.ts'
import { visitorSources } from './visitors.ts'

export const swapSources = {
  visitorKanagawa: {
    title: '神奈川県警察　外国免許切替の発給国滞在90日、必要書類と確認',
    url: 'https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83046.html',
  },
  visitorSwitch: {
    title: '警視庁　外国の運転免許証から日本の運転免許証への切替え（東京）',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai05.html',
  },
  visitorNotice: visitorSources.visitorNotice,
}
const { visitorKanagawa, visitorNotice, visitorSwitch } = swapSources
const area = '道路交通'
const act = 'traffic.97_2.3',
  method = 'trafficOrder.34_4.1',
  classRule = 'trafficOrder.34_4.2'
const papers = 'trafficRules.18.1'
const note = '申請の可否や免許の交付は、住所地の運転免許窓口で審査されます。'
const after = '住所、必要書類、適性と運転に支障がないことの確認は別に必要です。'
const swapStay = conditionalRule({
  id: 'swapstay',
  name: '外免切替の免許と発給国での滞在期間',
  question: '外免切替で、免許を取った後の発給国の滞在期間が足りるか確認したい',
  area,
  primary: act,
  reading: [visitorKanagawa, visitorSwitch, visitorNotice],
  scope:
    '日本の第一種免許への切替えによる運転免許試験の一部免除について、相当する外国免許と取得後の滞在を確認します。日数入力は神奈川県警の通算90日の案内に基づく目安です。',
  fields: {
    swapPermit: choice(
      '申請に使う免許の状態',
      {
        domestic: '有効な現地の本免許',
        provisional: '単独で運転できる有効な暫定・試験免許',
        nine: '附属書9に合う有効な現地の免許',
        learner: '指導者の同乗等が必要な練習・仮免許のみ',
        ten: '附属書10の国際運転免許証のみ',
        expired: '失効した免許のみ',
        unknown: 'その他・効力が不明',
      },
      '日本で運転するときに国際免許を使う制度とは別です。原本と免許の効力を確認します。',
    ),
    swapClass: choice(
      '希望する日本の免許',
      {
        first: '外国免許の車種に相当する第一種',
        different: '運転できる車種に該当しない',
        second: '第二種・仮免許だけを希望',
        unknown: '条件付き・対応が不明',
      },
      '限定付き、下位免許、二輪の種類などに迷う場合は、対応する車種を窓口で確認します。',
    ),
    stayBasis: choice(
      '取得後の発給国・地域での滞在',
      {
        count: '証明できる日数を入力（神奈川県警の目安）',
        enough: '通算3か月以上の証明がある',
        short: '通算しても3か月未満',
        unclear: '取得日や滞在の証明が不足・不明',
      },
      'その免許を取った後、免許が有効だった期間のうち、発給国・地域にいた期間を合計します。日本の滞在日数は含みません。',
    ),
    stayDays: integer(
      '証明できる発給国での通算日数',
      '日',
      0,
      40000,
      '神奈川県警は3か月を通算90日として案内しています。別の都道府県での数え方は申請先に確認してください。',
    ),
  },
  inactive({ swapPermit: p, swapClass: c, stayBasis: b, stayDays: d }) {
    const keys: ('swapClass' | 'stayBasis' | 'stayDays')[] = []
    const stop = p !== undefined && p !== 'domestic' && p !== 'provisional' && p !== 'nine'
    if (stop) keys.push('swapClass')
    if (stop || (c && c !== 'first')) keys.push('stayBasis', 'stayDays')
    else if (b !== 'count' && (b || d === undefined)) keys.push('stayDays')
    return keys
  },
  inputRefs: () => [act, classRule, papers],
  run({ swapPermit: p, swapClass: c, stayBasis: b, stayDays: d }, step) {
    step(
      '申請に使う免許',
      '権限のある機関の有効な免許を確認します。警察庁の取扱い要領では単独で運転できる暫定免許等も含まれます。',
      act,
      papers,
    )
    if (p === 'unknown')
      return review('有効性、運転できる車種、条件が分かる外国免許の原本を窓口に提示してください。')
    if (p === 'learner' || p === 'ten' || p === 'expired') {
      const detail =
        p === 'learner'
          ? '有資格者の指導を要する免許だけでは対象になりません。'
          : p === 'ten'
            ? '附属書10の国際免許だけでは現地の免許を確認できません。現地の運転免許証を確認してください。'
            : '発給国での更新などを確認し、有効な免許を用意してください。'
      return result('unmet', '有効な現地の免許を確認できません', detail, {
        covers: 0,
        blockedAt: 'foreignPermit',
      })
    }
    step(
      '日本で希望する免許の種類',
      '対象は外国免許で運転できる車種に相当する第一種免許です。',
      act,
      classRule,
    )
    if (c === 'unknown') return review('外国免許の車両区分・限定・運転できる範囲を確認してください。')
    if (c !== 'first')
      return result(
        'unmet',
        'この試験免除の対象に該当しません',
        '相当する第一種免許を受ける場合の特例です。ほかの方法は住所地の公安委員会に確認してください。',
        { covers: 0, blockedAt: 'correspondingClass' },
      )
    step(
      '発給国で通算する期間',
      '免許取得後に発給国・地域に滞在した期間は通算3か月以上が条件です。免許が有効だった期間と滞在の記録を照合します。',
      classRule,
      papers,
    )
    if (b === 'unclear')
      return review(
        '初回取得日を示す経歴証明や、出入国が確認できる記録などについて、住所地の窓口に相談してください。',
      )
    const values: Facts = {}
    if (b === 'count') {
      values.confirmedDays = d!
      values.stayGap = Math.max(0, 90 - d!)
      step(
        '神奈川県警の案内に照らした目安',
        '証明できる通算' + d + '日と90日を比較します。日本への再上陸の3か月とは別です。',
        classRule,
      )
    }
    if (b === 'short' || (b === 'count' && d! < 90))
      return result(
        'unmet',
        b === 'count' ? '通算90日まであと' + values.stayGap + '日です' : '取得後の滞在が通算3か月未満です',
        (b === 'count' ? '神奈川県警の案内による目安です。' : '') +
          '別の期間や証明方法があれば、住所地の窓口で確認してください。',
        { ...values, covers: 0, blockedAt: 'provenResidence' },
      )
    return result(
      'met',
      b === 'count' ? '通算90日の目安に達しています' : '免許と通算3か月の条件に該当',
      (b === 'count' ? '神奈川県警の案内による目安です。' : '') + after,
      { ...values, covers: 1 },
    )
  },
})

// First compare the issuing authority. A city, nationality or language is not sufficient.
export const swapIssuers = {
  kr: '韓国',
  tw: '台湾',
  au: 'オーストラリア',
  nz: 'ニュージーランド',
  ca: 'カナダ',
  oh: 'オハイオ州',
  or: 'オレゴン州',
  co: 'コロラド州',
  va: 'バージニア州',
  hi: 'ハワイ州',
  md: 'メリーランド州',
  wa: 'ワシントン州',
  in: 'インディアナ州',
  is: 'アイスランド',
  ie: 'アイルランド',
  gb: 'イギリス',
  it: 'イタリア',
  at: 'オーストリア',
  nl: 'オランダ',
  gr: 'ギリシャ',
  ch: 'スイス',
  se: 'スウェーデン',
  es: 'スペイン',
  si: 'スロベニア',
  cz: 'チェコ',
  dk: 'デンマーク',
  de: 'ドイツ',
  no: 'ノルウェー',
  hu: 'ハンガリー',
  fi: 'フィンランド',
  fr: 'フランス',
  be: 'ベルギー',
  pl: 'ポーランド',
  pt: 'ポルトガル',
  mc: 'モナコ',
  lu: 'ルクセンブルク',
  other: '一覧にない発給国・地域・州',
  unknown: '発給元や米国の州が不明',
} as const
export const swapRegions = [
  ['アジア・オセアニア', ['kr', 'tw', 'au', 'nz']],
  ['北米（州は米国）', ['ca', 'oh', 'or', 'co', 'va', 'hi', 'md', 'wa', 'in']],
  [
    'ヨーロッパ',
    [
      'is',
      'ie',
      'gb',
      'it',
      'at',
      'nl',
      'gr',
      'ch',
      'se',
      'es',
      'si',
      'cz',
      'dk',
      'de',
      'no',
      'hu',
      'fi',
      'fr',
      'be',
      'pl',
      'pt',
      'mc',
      'lu',
    ],
  ],
  ['その他', ['other', 'unknown']],
] as const

const swapCheck = conditionalRule({
  id: 'swapcheck',
  name: '外免切替で必要な知識・技能の確認',
  area,
  primary: act,
  question: '外免切替で知識確認と技能確認は免除になる？',
  scope:
    '神奈川県警の公表一覧で、発給機関による知識・技能確認の特例を照合します。国・地域・州の指定や手続の例外は変更され得ます。申請先で最新の取扱いを確認してください。',
  reading: [visitorKanagawa, visitorNotice, visitorSwitch],
  fields: {
    swapIssuer: choice(
      '免許を発給した国・地域・州',
      swapIssuers,
      '国籍や住所ではなく免許の発給元を選びます。米国は州ごとに扱いが異なります。',
    ),
    swapSpecial: choice(
      '過去の日本の免許や特例',
      {
        general: '初回の一般の申請・特例なし',
        previous: '以前の日本の免許を再び希望',
        retry: '知識確認を通過し、技能を再申請',
        special: '在日米軍許可証・対象の国際競技など',
        unknown: '特例の有無が不明',
      },
      '過去の免許の種類・限定、再申請の経緯によって扱いが変わる場合があります。',
    ),
  },
  inactive: ({ swapIssuer: s }) => (s === 'in' || s === 'other' ? [] : ['swapSpecial']),
  inputRefs: () => [act, method, classRule],
  run({ swapIssuer: s, swapSpecial: k }, step) {
    step(
      'どの確認が必要か',
      '法令に基づく通常の学科試験・技能試験の免除と、その前提となる知識・技能確認は別です。',
      act,
      method,
      classRule,
    )
    if (s === 'unknown') return review('発給国・地域を確認してください。米国の場合は州名も必要です。')
    const name = swapIssuers[s!]
    const skill = s === 'other',
      knowledge = skill || s === 'in'
    step(
      '神奈川県警の公表一覧',
      (s === 'other' ? '発給元の特例一覧にない場合' : name + '発給の免許') +
        'として確認します。国籍では判定しません。',
      method,
    )
    if (knowledge && k !== 'general') {
      const why =
        k === 'retry'
          ? '前回の知識確認日から6か月以内の再申請で知識確認を省略できる場合があります。前回の結果を窓口で確認してください。'
          : k === 'previous'
            ? '過去の日本の免許の種類や限定が一致するか確認が必要です。'
            : '特例の適用を裏付ける資料を用意し、免許窓口で確認してください。'
      return review(why)
    }
    return result(
      'calculated',
      !knowledge
        ? '知識・技能の両方が免除の対象です'
        : !skill
          ? '技能のみ免除の対象です'
          : '原則、知識と技能の確認が必要です',
      (s === 'in' ? 'インディアナ州の免許は知識確認が必要です。' : '') +
        '経歴の確認や適性試験は別に必要です。' +
        note,
      { knowledgeNeeded: Number(knowledge), skillNeeded: Number(skill) },
    )
  },
})

const swapMarks = conditionalRule({
  id: 'swapmarks',
  name: '外免切替の正解数と実技点の基準',
  question: '外免切替で知識確認は50問中45問正解、技能確認は70点。基準に達している？',
  area,
  primary: act,
  reading: [visitorNotice, visitorKanagawa],
  scope:
    '警察庁の取扱い要領にある令和7年10月以降の通常の知識確認と実技の基準です。入力した項目だけを比較します。免除、特例、合否通知や免許交付を判定しません。',
  fields: {
    swapPart: choice('比べたい結果', {
      knowledge: '知識確認（50問）',
      skill: '技能確認（100点）',
      both: '知識と技能を順に確認',
    }),
    swapCorrect: integer(
      '50問中の正解数',
      '問',
      0,
      50,
      '文章形式の50問で、制限時間は30分以内です。正答率ではなく正解数を入力します。',
    ),
    swapScore: integer(
      '技能確認の得点',
      '点',
      0,
      100,
      '100点満点です。減点の合計ではなく確認を受けた結果の点数を入力します。',
    ),
  },
  inactive({ swapPart: k, swapCorrect: n }) {
    if (k === 'skill') return ['swapCorrect']
    if (k === 'knowledge' || (k === 'both' && n !== undefined && n < 45)) return ['swapScore']
    return []
  },
  inputRefs: () => [act, method],
  run({ swapPart: k, swapCorrect: n, swapScore: v }, step) {
    const scores: Facts = {}
    if (k !== 'skill') {
      scores.correctGap = Math.max(0, 45 - n!)
      step('知識確認は50問中45問以上', '制限時間30分以内の文章形式です。正解は' + n + '問です。', act, method)
      if (n! < 45)
        return result(
          'unmet',
          '正解があと' + scores.correctGap + '問必要です',
          '知識確認の基準に届かないため、この手順では技能確認に進みません。',
          { ...scores, covers: 0 },
        )
    }
    if (k !== 'knowledge') {
      scores.skillGap = Math.max(0, 70 - v!)
      step('技能確認は100点中70点以上', '実技の得点は' + v + '点です。', act, method)
      if (v! < 70)
        return result(
          'unmet',
          '技能確認であと' + scores.skillGap + '点必要です',
          '再申請では前回の知識確認日と結果を窓口へ伝えてください。',
          { ...scores, covers: 0 },
        )
    }
    return result(
      'met',
      k === 'both'
        ? '知識と技能の両方が基準に達しています'
        : k === 'knowledge'
          ? '知識確認の基準に達しています'
          : '技能確認の基準に達しています',
      '入力した項目だけの比較です。' + note,
      { ...scores, covers: 1 },
    )
  },
})

export const exchangeRules = [swapStay, swapCheck, swapMarks]
