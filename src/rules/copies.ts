import { choice, conditionalRule, invalid, result, review, rule, type Facts } from '../engine.ts'

export const copiesSources = {
  copyFAQ: {
    title: '文京区　住民票・除票の記載と各種証明の違い',
    url: 'https://www.city.bunkyo.lg.jp/b013/p000301.html',
  },
  copyWide: {
    title: '文京区　住所地以外での住民票の交付',
    url: 'https://www.city.bunkyo.lg.jp/b013/p000200.html',
  },
  copyLocal: {
    title: '文京区　住民票の写し・除票の窓口と請求できる人',
    url: 'https://www.city.bunkyo.lg.jp/b013/p000198/index.html',
  },
  copyKiosk: {
    title: '文京区　コンビニ交付の対象と利用時間',
    url: 'https://www.city.bunkyo.lg.jp/b013/p000250.html',
  },
  copyFamily: {
    title: '文京区　戸籍証明書等の広域交付',
    url: 'https://www.city.bunkyo.lg.jp/b013/p007524.html',
  },
  copyPurpose: {
    title: '文京区　第三者請求の理由と確認書類',
    url: 'https://www.city.bunkyo.lg.jp/b013/p000199.html',
  },
  copyShizu: {
    title: '静岡市　広域交付で受け取れる住民票と記載できる項目',
    url: 'https://www.city.shizuoka.lg.jp/s8436/s013606.html',
  },
  copyNara: {
    title: '奈良市　転出や死亡による除票と請求資格',
    url: 'https://www.city.nara.lg.jp/soshiki/17/129694.html',
  },
}
const s = copiesSources
const area = '暮らし'
const now = 'resident.12.1',
  identity = 'resident.12.3',
  agent = 'resident.12.4',
  options = 'resident.12.5'
const items = 'resident.7.1',
  away = 'resident.12_4.1',
  application = 'resident.12_3.1',
  extra = 'resident.12_3.7',
  finding = 'resident.12_3.8'
const removed = 'resident.15_4.1',
  petition = 'resident.15_4.3',
  replaces = 'resident.15_4.5'
const family = 'registry.10.1',
  network = 'registry.120_2.1',
  restriction = 'registry.120_2.2'
const limit =
  '一般の個人向け窓口手続です。公用・職務上請求、支援措置、特別な記録の取扱いは窓口で確認してください。'
const caution =
  '実際の交付は市区町村の確認を経ます。氏名・住所・個人番号や本人確認書類の画像はここに入力しないでください。'
const advice = '記録の種類、請求する資格、必要な表示を市区町村に確認してください。' + caution
const askCity = (key: string, ...refs: string[]) => ({
  reason: 'この条件については市区町村に確認します。',
  detail: advice,
  refs: [key, ...refs] as [string, ...string[]],
})
const needReason = (r?: string, c?: string) =>
  c === 'other' || (c === 'house' && r !== undefined && r !== 'current' && r !== 'review')

const request = conditionalRule({
  id: 'copyrequest',
  area,
  name: '住民票・除票の写しを請求する資格',
  question: '別世帯の家族や代理人でも住民票の写しを請求できますか？',
  primary: now,
  scope: '現在の住民票を備える市区町村、または除票を保存する市区町村での申請経路を確かめます。' + limit,
  reading: [s.copyLocal, s.copyPurpose, s.copyNara],
  fields: {
    record: choice('確認したい記録', {
      current: '現在の住民票',
      former: '転出・改製などの除票（本人は存命）',
      dead: '亡くなった人の除票',
      review: '種類が不明・特別な取扱い',
    }),
    caller: choice(
      'どの立場で請求するか',
      {
        self: '記録に載っている本人',
        house: '本人と同一世帯の人・除票なら当時の世帯員',
        agent: '請求権者から依頼を受け、委任状等を提示',
        other: '別世帯の親族や第三者（代理権なし）',
        review: '関係や代理権が不明・特別な請求',
      },
      '住民登録上の世帯で判断します。同居や親族関係だけでは決まりません。除票は当時の同一世帯だけでは本人請求になりません。',
    ),
    purpose: choice(
      '第三者として必要な理由',
      {
        right: '自分の権利行使・義務履行に必要',
        public: '国や自治体の機関に提出するため必要',
        reason: 'その他の具体的な正当な理由',
        search: '挨拶・人探しだけ',
        review: '必要な理由が不明',
      },
      '理由の種類だけを選びます。相手の氏名や連絡先、契約の内容は入力不要です。',
    ),
  },
  inactive: (f) => (needReason(f.record, f.caller) ? [] : ['purpose']),
  inputRefs: () => [now, agent, removed, application, petition],
  incompleteReview: (f) =>
    f.record === 'review' || f.caller === 'review' ? askCity(now, removed) : undefined,
  run(f, step) {
    const archived = f.record !== 'current'
    if (f.record === 'review' || f.caller === 'review') return review(advice)
    if (f.record === 'dead' && f.caller === 'self')
      return invalid('亡くなった人と、窓口で請求する人の関係を確認してください。', 'caller', 'record')
    if (!needReason(f.record, f.caller) && f.purpose !== undefined)
      return invalid('第三者の申出として扱う場合だけ理由を選択してください。', 'caller', 'purpose')
    step(
      '請求できる範囲',
      archived
        ? '除票の本人請求はその記録の本人に限られます。当時の同一世帯員はそれだけでは請求できません。'
        : '本人と住民票上の同一世帯員は自分の資格で請求できます。',
      archived ? removed : now,
    )
    if (f.caller === 'agent') {
      if (f.record === 'dead')
        return review(
          '死亡した人の生前の委任状だけで手続できるとは判断しません。自分の立場で必要な理由と資料を窓口に確認してください。',
        )
      step(
        '代理権を証明',
        '窓口に来る人の本人確認に加え、委任状などで代理権を証明します。',
        identity,
        agent,
        ...(archived ? [replaces] : []),
      )
      return result(
        'calculated',
        '代理権を証明して請求する手続です',
        '請求権者からの委任内容や本人確認書類、個人番号等のある証明書の交付方法を請求先で確かめてください。' +
          caution,
        { ownRequest: 0, byAgent: 1, byPetition: 0 },
      )
    }
    if (f.caller === 'self' || (f.caller === 'house' && !archived)) {
      step(
        '窓口での本人確認',
        '窓口に来る人が誰かを証明する書類を提示します。',
        identity,
        ...(archived ? [replaces] : []),
      )
      return result(
        'calculated',
        archived ? '除票に記載された本人として請求します' : '本人・同一世帯員の請求に当たります',
        '窓口で本人確認書類を提示します。' + caution,
        { ownRequest: 1, byAgent: 0, byPetition: 0 },
      )
    }
    const ref = archived ? petition : application
    step(
      '第三者の申出',
      '権利行使・義務履行、行政機関への提出、その他の正当な理由があり、市区町村が相当と認めることが必要です。',
      ref,
    )
    if (!f.purpose || f.purpose === 'review') return review(advice)
    if (f.purpose === 'search')
      return result(
        'unmet',
        '人探しだけでは交付を受けられません',
        '転居先を知りたい、挨拶状を送りたいという事情だけでは、ここで扱う第三者の申出の理由になりません。' +
          caution,
        { ownRequest: 0, byAgent: 0, byPetition: 0 },
      )
    const evidence =
      f.purpose === 'right'
        ? '権利・義務の内容と必要性を示す契約書など'
        : f.purpose === 'public'
          ? '提出先と提出が必要な事情を示す資料'
          : '具体的な目的と使い方、必要性を示す資料'
    step(
      '利用目的と書類',
      evidence + 'を窓口で示します。',
      'resident.12_3.4',
      'resident.12_3.5',
      ...(archived ? [replaces] : []),
    )
    return result(
      'calculated',
      '第三者の申出として市区町村が審査します',
      evidence + 'を準備します。交付の可否は未確定です。' + caution,
      { ownRequest: 0, byAgent: 0, byPetition: 1 },
    )
  },
})

const entry = rule({
  id: 'copyentry',
  area,
  name: '住民票の続柄・本籍・個人番号の表示',
  question: '住民票に本籍や続柄、個人番号を載せられますか？',
  primary: options,
  reading: [s.copyFAQ, s.copyShizu, s.copyNara],
  scope:
    '住民票の写しの記載項目を1つずつ確認します。本人等が請求できることや、必要な情報が記録されていることを前提にします。外国人住民の固有の記載は扱いません。' +
    limit,
  fields: {
    channel: choice('どの請求か', {
      ordinary: '住所地で本人・同一世帯員が請求',
      wide: '住所地以外での住民票の広域交付',
      former: '転出等の除票を本人が請求',
      other: '現在の住民票を第三者が申出',
      past: '除票を第三者が申出（遺族など）',
      review: '記録や請求区分が不明',
    }),
    mark: choice(
      '表示を希望する項目',
      {
        relation: '世帯主の氏名・続柄',
        domicile: '本籍・筆頭者',
        number: '個人番号（マイナンバー）',
        code: '住民票コード',
      },
      '表示したい項目の種類だけを選びます。番号そのものは入力しません。',
    ),
  },
  inputRefs: () => [items, options, away, extra, replaces],
  incompleteReview: (f) => (f.channel === 'review' ? askCity(options, removed) : undefined),
  run(f, step) {
    if (f.channel === 'review') return review(advice)
    const third = f.channel === 'other' || f.channel === 'past',
      old = f.channel === 'past' || f.channel === 'former'
    const name = {
      relation: '世帯主の氏名・続柄',
      domicile: '本籍・筆頭者',
      number: '個人番号',
      code: '住民票コード',
    }[f.mark]
    const secret = f.mark === 'number' || f.mark === 'code'
    step(
      '記録と写し',
      name + 'が記録にあっても、常に写しに表示されるわけではありません。',
      items,
      options,
      ...(old ? [replaces] : []),
    )
    if (third) {
      step(
        '通常の第三者申出',
        secret
          ? '個人番号と住民票コードは追加の申出から除かれます。'
          : '基礎証明事項に含まれない項目は、必要性を別に申し出ます。',
        old ? petition : application,
        extra,
        finding,
        ...(old ? [replaces] : []),
      )
      if (secret)
        return result(
          'unmet',
          '第三者の申出では' + name + 'を載せられません',
          old
            ? '遺族や元の同一世帯員も、本人以外の立場では番号入りの除票の写しは受け取れません。' + caution
            : caution,
          { specify: 0, additionalReview: 0 },
        )
      return result(
        'calculated',
        '追加の記載には市区町村の審査が必要です',
        name + 'が利用目的に必要な理由と資料を、第三者の申出時に示してください。' + caution,
        { specify: 0, additionalReview: 1 },
      )
    }
    if (f.channel === 'wide') {
      step('広域交付の省略事項', '戸籍の表示は広域交付の記載対象から除かれます。', away, items)
      if (f.mark === 'domicile')
        return result(
          'unmet',
          '広域交付では本籍・筆頭者を載せられません',
          '住所地の市区町村で、本籍・筆頭者の記載を希望して請求してください。' + caution,
          { specify: 0, additionalReview: 0 },
        )
    }
    step(
      '記載を指定',
      '提出先で必要な記載を確かめて、請求時に指定します。',
      f.channel === 'wide' ? away : old ? removed : now,
      ...(old ? [replaces] : []),
    )
    return result(
      'met',
      name + 'の記載を希望できます',
      name +
        'の記載が必要と窓口で伝えてください。' +
        (secret ? '提出先が番号を受け取れるか事前に確認します。' : '') +
        caution,
      { specify: 1, additionalReview: 0 },
    )
  },
})
// Stop at the first inapplicable requirement. Do not collect any document numbers.
const photo = choice(
  '窓口での本人確認',
  {
    valid: '条件を満たす有効な顔写真付き公的証明書を提示',
    none: '必要な顔写真付き証明書を提示できない',
    review: '書類が対象か不明',
  },
  '運転免許証・マイナンバーカードなどが例です。暗証番号や証明書の画像・番号はここに入力しないでください。',
)
const unavailable = '住所地への郵送請求など、別の方法を住所地の市区町村に確認してください。'
const familyOffice = '本籍地での請求方法と、必要な書類を本籍地の市区町村に確認してください。'
const wrongEntry = () =>
  invalid(
    '選んだ手続では、その先の条件は使いません。証明書の種類と請求者を見直してください。',
    'paper',
    'who',
    'photo',
  )
const widePerson = (who?: string) => who === 'self' || who === 'house'
const familyPerson = (who?: string) => who === 'self' || who === 'spouse' || who === 'line'
const familyPaper = (paper?: string) => paper === 'full' || paper === 'archive' || paper === 'original'

export function copyHidden(id: string, f: Readonly<Partial<Record<string, string | number>>>) {
  const paper = String(f.paper),
    who = String(f.who)
  const ok = id === 'copywide' ? paper === 'current' : familyPaper(paper)
  if (!ok) return ['who', 'photo'] as const
  if (!(id === 'copywide' ? widePerson(who) : familyPerson(who))) return ['photo'] as const
  return [] as const
}
const hasHidden = (id: string, f: Readonly<Facts>) => copyHidden(id, f).some((k) => f[k] !== undefined)
const wide = conditionalRule({
  id: 'copywide',
  area,
  name: '住民票の写しの広域交付',
  question: '別の市区町村で住民票の写しを取れますか？',
  primary: away,
  scope: '住所地以外の市区町村で、住基ネットを使って住民票の写しを請求する場合の要件です。' + limit,
  reading: [s.copyWide, s.copyShizu, s.copyFAQ],
  fields: {
    paper: choice('住所地以外で必要な証明', {
      current: '現在の住民票の写し（本籍の表示は不要）',
      domicile: '本籍・筆頭者付きの住民票',
      removed: '転出・死亡などの除票',
      extract: '住民票記載事項証明書',
      review: '不明・その他',
    }),
    who: choice(
      '実際に窓口へ行く人',
      {
        self: '現在の住民票の本人',
        house: '住民票上の同一世帯員',
        agent: '委任状を持つ代理人',
        other: '別世帯の親族・第三者',
        review: '不明・その他',
      },
      '家族であっても住民票の世帯が分かれている場合があります。',
    ),
    photo,
  },
  inactive: (f) => copyHidden('copywide', f),
  inputRefs: () => [away, now, removed],
  incompleteReview: (f) => (f.paper === 'review' || f.who === 'review' ? askCity(away) : undefined),
  run(f, step) {
    if (hasHidden('copywide', f)) return wrongEntry()
    if (f.paper === 'review' || f.who === 'review' || f.photo === 'review') return review(advice)
    const paper = f.paper === 'current'
    step(
      '住基ネットで扱う証明',
      '住所地以外では戸籍の表示を省いた現在の住民票の写しを扱います。除票と記載事項証明は別です。',
      away,
      items,
      now,
      removed,
    )
    if (!paper)
      return result(
        'unmet',
        f.paper === 'domicile'
          ? '本籍入りの住民票は広域交付の対象外です'
          : 'この証明は住民票の広域交付の対象外です',
        f.paper === 'removed' ? '除票を保存している市区町村に請求します。' : unavailable,
        { widePossible: 0 },
      )
    step('窓口に来る人', '本人または同一世帯員が直接請求します。代理人や第三者の申出は扱いません。', away)
    if (!widePerson(f.who))
      return result('unmet', 'この立場では住民票の広域交付を請求できません', unavailable, { widePossible: 0 })
    step(
      '本人確認',
      '所定の本人確認書類を提示します。窓口や時間は交付地で確かめます。',
      away,
      'resident.12_4.6',
    )
    return f.photo === 'valid'
      ? result(
          'met',
          '住民票の広域交付の基本条件を満たします',
          '本籍と筆頭者は省略されます。交付地の窓口・手数料・利用できる時間を確認してください。' + caution,
          { widePossible: 1 },
        )
      : result('unmet', '広域交付に必要な本人確認書類が不足しています', unavailable, { widePossible: 0 })
  },
})

const registry = conditionalRule({
  id: 'familywide',
  area,
  name: '戸籍証明書の広域交付',
  question: '本籍地以外で親の戸籍謄本を請求できますか？',
  primary: network,
  scope:
    '本籍地以外の指定市区町村で、住民票の広域交付とは別に戸籍証明書等を請求する場合の基本条件です。' + limit,
  reading: [s.copyFamily, s.copyFAQ],
  fields: {
    paper: choice(
      '本籍地以外で必要な証明',
      {
        full: '広域交付に対応した戸籍謄本（全部事項証明）',
        archive: '対応している除籍謄本',
        original: '対応している改製原戸籍謄本',
        extract: '抄本・個人事項証明',
        history: '戸籍の附票',
        unsupported: '広域交付に未対応の戸籍・除籍',
        review: '種類や対応が不明',
      },
      '一部のコンピューター化されていない記録など、対象外の戸籍があります。',
    ),
    who: choice(
      '窓口で請求する人と対象者',
      {
        self: '対象の戸籍に記載された本人・そこから除かれた本人',
        spouse: '対象者の配偶者',
        line: '対象者の直系親族（親・子・祖父母・孫など）',
        other: '記載者との関係が兄弟姉妹などに限られる人',
        agent: '委任を受けた代理人',
        mail: '郵送で請求',
        review: '関係や請求方法が不明',
      },
      '同じ戸籍に自分自身も載っている場合や、記載された親の子として請求できる場合は、その資格を選択してください。',
    ),
    photo,
  },
  inactive: (f) => copyHidden('familywide', f),
  inputRefs: () => [family, network, restriction],
  incompleteReview: (f) =>
    f.paper === 'review' || f.who === 'review' ? askCity(network, family) : undefined,
  run(f, step) {
    if (hasHidden('familywide', f)) return wrongEntry()
    if (f.paper === 'review' || f.who === 'review' || f.photo === 'review') return review(advice)
    step(
      '証明書の種類',
      '対応する戸籍・除籍の全部事項証明や改製原戸籍謄本が対象です。抄本や戸籍の附票は含みません。',
      network,
      'registry.12_2.1',
      'resident.20.1',
    )
    if (!familyPaper(f.paper))
      return result(
        'unmet',
        f.paper === 'history'
          ? '戸籍の附票はこの広域交付の対象外です'
          : 'この証明は戸籍の広域交付の対象外です',
        familyOffice,
        { widePossible: 0 },
      )
    step(
      '請求資格と来庁',
      '本人、配偶者、直系尊属・直系卑属が窓口へ出向きます。委任状による代理・郵送は対象外です。',
      family,
      'registry.12_2.1',
      restriction,
    )
    if (!familyPerson(f.who))
      return result('unmet', 'この立場・方法では戸籍の広域交付を利用できません', familyOffice, {
        widePossible: 0,
      })
    step(
      '本人確認',
      '窓口に来た請求者ご自身が、官公署発行の顔写真付き本人確認書類を提示します。',
      'registry.10_3.1',
      restriction,
    )
    return f.photo === 'valid'
      ? result(
          'met',
          '戸籍の広域交付の基本条件を満たします',
          '請求先で対応状況、手数料や受付時間を確認してください。調査や取り寄せに時間がかかる場合があります。' +
            caution,
          { widePossible: 1 },
        )
      : result('unmet', '戸籍の広域交付に必要な本人確認書類が不足しています', familyOffice, {
          widePossible: 0,
        })
  },
})
export const copiesRules = [request, entry, wide, registry]
