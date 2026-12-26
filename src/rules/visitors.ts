import { choice, conditionalRule, date, invalid, result, review, type Facts } from '../engine.ts'
import { civilRange, displayDate, lastDay } from './dates.ts'

export const visitorSources = {
  visitorNotice: {
    title: '警察庁　外国免許等関係事務取扱い要領（令和8年1月8日）',
    url: 'https://www.npa.go.jp/laws/notification/koutuu/menkyo/menkyo20260108_059.pdf',
  },
  visitorNpa: {
    title: '警察庁　外国の免許・日本語の翻訳文・上陸からの運転期間',
    url: 'https://www.npa.go.jp/policies/application/license_renewal/have_DL_issed_another_country.html',
  },
  visitorDate: {
    title: '警察庁　国際運転免許証等による運転可能期間の図（1〜2ページ）',
    url: 'https://www.npa.go.jp/policies/application/license_renewal/pdf/HP3monthpicture.pdf',
  },
  visitorQa: {
    title: '警察庁　国際運転免許証での運転と外国免許からの切替え',
    url: 'https://www.npa.go.jp/policies/application/license_renewal/QA.html',
  },
  idpArrival: {
    title: '警視庁　外国発給の国際運転免許証で日本国内を運転する条件',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokusaimenkyo.html',
  },
}
const area = '道路交通'
const access = 'traffic.107_2.1',
  countries = 'trafficOrder.39_4.1',
  translators = 'trafficOrder.39_5.1',
  carry = 'traffic.107_3.1',
  bar = 'traffic.88.1'
const { visitorNpa, visitorDate, visitorQa, idpArrival, visitorNotice } = visitorSources
export const translatedLicences = {
  swiss: 'スイス',
  german: 'ドイツ',
  french: 'フランス',
  belgian: 'ベルギー',
  monaco: 'モナコ',
  taiwan: '台湾',
} as const
const localScope = 'スイス・ドイツ・フランス・ベルギー・モナコ・台湾'
const next = '日本への上陸日、証書の有効期間、車種・用途、年齢や処分の有無、原本の携帯も確認してください。'
const visitDocs = conditionalRule({
  id: 'visitdocs',
  area,
  name: '外国の免許で日本を運転するための証書',
  question: '日本で運転したい。外国の免許と日本語の翻訳文か、国際運転免許証が必要？',
  primary: access,
  reading: [visitorNpa, visitorQa, idpArrival, visitorNotice],
  scope:
    '日本の免許を使わず、外国で得た免許で日本を運転するための書類の種類を確認します。発給元や原本の真正、具体的な運転可否、外免切替の審査は対象外です。',
  fields: {
    visitorPaper: choice(
      '日本で使う証書の種類',
      {
        international: '国際運転免許証',
        foreign: '外国・地域の運転免許証（現地の免許）',
        issuedHere: '日本発給の国外運転免許証',
        other: 'その他・種類が不明',
      },
      '現地の運転免許証の翻訳と、条約に基づく国際運転免許証は別の手続です。',
    ),
    visitorForm: choice(
      '国際運転免許証の発給元と様式',
      {
        geneva: 'ジュネーブ条約の締約国等・附属書10の様式を確認済み',
        annex9: 'ジュネーブ条約の締約国等・附属書9の様式を確認済み',
        vienna: 'ウィーン条約等の様式のみ',
        nonparty: 'ジュネーブ条約の締約国等ではない',
        unknown: '発給権限・様式が不明',
      },
      '発給国だけで決めず、原本の条約名・様式と発給機関を確かめます。',
    ),
    visitorState: choice(
      '現地免許の発給国・地域',
      { ...translatedLicences, other: '上記以外の国・地域', unknown: '確認できない' },
      '国籍や現在の住所ではなく、運転免許証を発給した国・地域を選びます。',
    ),
    translator: choice(
      '添付する日本語訳の作成者',
      {
        authority: '免許の発給権限を持つ行政庁等',
        consulate: '発給国の領事機関',
        jaf: '日本自動車連盟（JAF）',
        zip: 'ジップラス',
        support: '訪日運転者支援協会',
        taa: '台湾日本関係協会',
        adac: 'ドイツ自動車連盟（ADAC）',
        unlisted: '自己翻訳・外国の法定翻訳家だけ',
        missing: '翻訳文がない',
        unknown: 'その他・確認できない',
      },
      '該当する免許について正式に作成された日本語訳を原本と一緒に使います。',
    ),
  },
  inactive({ visitorPaper: p, visitorState: c }) {
    const inactive: string[] = []
    if (p !== 'international') inactive.push('visitorForm')
    if (p !== 'foreign') inactive.push('visitorState')
    if (p !== 'foreign' || !c || c === 'other' || c === 'unknown') inactive.push('translator')
    return inactive as ('visitorForm' | 'visitorState' | 'translator')[]
  },
  inputRefs: () => [access, countries, translators],
  run({ visitorPaper: p, visitorForm: t, visitorState: c, translator: x }, step) {
    if (p === 'issuedHere') {
      step('発給した国', '日本の公安委員会が発給した国外運転免許証は除かれます。', access, 'traffic.107_7.1')
      return result(
        'unmet',
        '日本発給の国外運転免許証は日本では使えません',
        '有効な日本の免許など、国内での運転に使える免許を確認してください。',
        { covers: 0 },
      )
    }
    if (p === 'other') {
      step('証書の特定', '発給国・条約名や免許の種類が分かりません。', access)
      return review('原本の表紙と発給機関を住所地等の運転免許窓口で確認してください。')
    }
    if (p === 'international') {
      step('発給元と様式', 'ジュネーブ条約に基づく発給と同条約の附属書9または10の様式が必要です。', access)
      if (t === 'unknown')
        return review('原本の様式と発給機関を確認してください。締約国名だけでは判断できません。')
      if (t === 'annex9')
        return result(
          'met',
          '附属書9の発給元と様式の条件に該当',
          '発給国・地域が定める免許の期間を確認します。' + next,
          { termPaper: 'annex9' },
        )
      if (t !== 'geneva')
        return result(
          'unmet',
          t === 'vienna'
            ? 'ウィーン条約等の様式だけでは使えません'
            : 'この発給元の国際運転免許証は対象外です',
          '他に、日本の免許や政令で定める外国免許と日本語訳を使用できるかを確認してください。',
          { covers: 0 },
        )
      return result('met', '国際運転免許証の発給元と様式の条件に該当', next, { termPaper: 'idp' })
    }
    step('現地の運転免許証', localScope + 'の免許が対象です。', access, countries)
    if (!c || c === 'unknown') return review('免許を発給した国や地域を確認してください。')
    if (c === 'other')
      return result(
        'unmet',
        '現地の免許と翻訳文だけでは対象外です',
        '国際運転免許証を使う場合は、ジュネーブ条約に基づく発給と様式を別に確認します。',
        { covers: 0 },
      )
    const place = translatedLicences[c]
    step(
      '日本語訳の作成者',
      place + 'の免許について政令が認める作成者の日本語訳を添付します。',
      translators,
      access,
    )
    if (!x || x === 'unknown' || (c === 'taiwan' && x === 'consulate'))
      return review('免許の発給元と翻訳文の作成者の対応を、運転免許窓口で確認してください。')
    if (
      x === 'missing' ||
      x === 'unlisted' ||
      (x === 'taa' && c !== 'taiwan') ||
      (x === 'adac' && c !== 'german')
    ) {
      return result(
        'unmet',
        x === 'missing' ? '指定された作成者の日本語訳が必要です' : 'その翻訳文だけでは条件を満たしません',
        place +
          'の免許を対象とする発給行政庁等や、国家公安委員会が指定した法人などによる日本語訳を添付してください。',
        { covers: 0 },
      )
    }
    if (x === 'taa' || x === 'adac')
      step(
        '免許に対応する作成者',
        x === 'taa'
          ? '台湾の免許について台湾日本関係協会が作成。'
          : 'ドイツの免許についてドイツ自動車連盟が作成。',
        translators,
      )
    return result('met', place + 'の免許と日本語訳の組み合わせに該当', next, { termPaper: 'local' })
  },
})

const periodLimits = ['civil.138.1', 'civil.141.1', 'civil.143.1', 'civil.143.2'] as const
const datesScope = '1800年から2200年までの実在する日付で試算します。'
const normalScope =
  '有効な原本、車種、所持者の条件も別に確認してください。証書により短い期限があればそちらが優先です。'
const visitPeriod = conditionalRule({
  id: 'visitperiod',
  area,
  name: '日本での国際免許等の上陸日と運転期間',
  question: '外国で発給された国際運転免許証で日本ではいつまで運転できる？再入国したら？',
  primary: access,
  reading: [visitorNpa, visitorDate, idpArrival, visitorNotice],
  scope:
    '日本で使える種類の外国の証書について、今回の上陸以後の期間の上限を試算します。日本での日付を使います。原本の効力や実際の運転は別に確認します。外免切替の滞在日数計算には使えません。',
  fields: {
    landingKind: choice(
      '今回の日本への上陸',
      {
        first: '初めての上陸',
        unlisted: '以前にも上陸・出国時に住民基本台帳への記録なし',
        listed: '住民登録があり、出国の確認・再入国許可などで出国',
        unknown: '出国時の登録や手続が分からない・その他',
      },
      '出国の確認、再入国許可（みなしを含む）、難民旅行証明書の交付を受けた場合が対象です。国籍だけでは決まりません。',
    ),
    continuousAway: choice(
      '直前の出国から今回の上陸まで',
      { short: '3か月未満', long: '3か月以上', unknown: '境界や日付が不明' },
      '出国ごとに見ます。複数の旅行を合算しません。日数しか分からないときや境界に迷うときは「不明」を選んでください。',
    ),
    priorLanding: choice(
      'それ以前に起算できる上陸日',
      {
        known: '前に起算できる上陸日が分かる',
        none: '起算できる上陸日がない',
        unknown: '記録を確認できていない',
      },
      '短期間の再上陸が続いたら、除外されない最後の上陸日まで戻ります。',
    ),
    arrived: date('今回の上陸日', '旅券や出入国記録で確認します。入国予定日での試算もできます。'),
    lastEffective: date('以前の起算できる上陸日', '短期の再上陸を除いて最後に起算できた日です。'),
    termPaper: choice(
      '期間を確認する証書',
      {
        idp: '国際運転免許証（附属書10・発給から1年）',
        annex9: '国際運転免許証（附属書9・発給国の期限）',
        local: '対象の外国・地域の免許と日本語訳',
        unknown: '種類や期限が不明',
      },
      '原本の記載を確認してください。様式を特定できなければ「種類や期限が不明」を選びます。',
    ),
    issuedAbroad: date('国際運転免許証の発給日', '海外の現地免許の取得日とは別です。'),
    printedEnd: date(
      '発給国・地域が定める免許の有効最終日',
      '日本語訳の作成日ではありません。期限のないもの、期限が不明なものは窓口にご確認ください。',
    ),
  },
  inactive({ landingKind: k, continuousAway: g, priorLanding: p, termPaper: t, issuedAbroad, printedEnd }) {
    const inactive: (
      | 'continuousAway'
      | 'priorLanding'
      | 'arrived'
      | 'lastEffective'
      | 'termPaper'
      | 'issuedAbroad'
      | 'printedEnd'
    )[] = []
    const short = k === 'listed' && g === 'short'
    if (k !== 'listed') inactive.push('continuousAway')
    if (!short) inactive.push('priorLanding')
    if (!short || p !== 'known') inactive.push('lastEffective')
    const noStart =
      k === 'unknown' || (k === 'listed' && g === 'unknown') || (short && (p === 'none' || p === 'unknown'))
    if (noStart) inactive.push('termPaper')
    if (noStart || t === 'unknown') inactive.push('arrived', 'lastEffective')
    if (noStart || (t !== 'idp' && (t || !issuedAbroad))) inactive.push('issuedAbroad')
    if (noStart || (t !== 'local' && t !== 'annex9' && (t || !printedEnd))) inactive.push('printedEnd')
    return [...new Set(inactive)]
  },
  inputRefs: () => [access, ...periodLimits],
  run(f, step) {
    const { landingKind: k, continuousAway: g, priorLanding: p, termPaper: t } = f
    const short = k === 'listed' && g === 'short'
    if (k === 'unknown' || (k === 'listed' && g === 'unknown') || (short && p === 'unknown')) {
      step('入出国履歴', '登録状況・出国方法・一度の出国期間と、以前の起算日を確認します。', access)
      return review(
        '再上陸が新しい起算日になるかを確認できません。出入国記録と原本を運転免許窓口で確認するまで運転を控えてください。',
      )
    }
    if (short) {
      step(
        '短期の再上陸',
        '対象の出国から3か月未満なので、今回の上陸では1年間の起算日は更新されません。',
        access,
      )
      if (p === 'none')
        return result(
          'unmet',
          '運転期間の起算日がありません',
          '以前の起算日がなく、今回の上陸も起算できません。現に有効な外国の証書があってもこの特例では運転できません。',
          { covers: 0 },
        )
    } else
      step(
        '起算する上陸',
        k === 'first'
          ? '初めての上陸です。'
          : k === 'unlisted'
            ? '出国時に住民基本台帳への記録がない前提で今回の上陸を使います。'
            : '対象の出国が3か月以上続いたため、今回の上陸を使います。',
        access,
      )
    if (t === 'unknown')
      return review(
        '国際運転免許証は附属書10なら発給日から1年、附属書9なら発給国・地域が定める期限です。原本の様式が分からない場合は運転免許窓口で確認してください。',
      )
    const arrival = f.arrived!,
      first = short ? f.lastEffective! : arrival
    const intl = t === 'idp'
    const paper = intl ? f.issuedAbroad! : f.printedEnd!
    if (!civilRange(arrival) || !civilRange(first) || !civilRange(paper)) return review(datesScope)
    if (short && first >= arrival)
      return invalid('以前の起算日は今回の上陸より前の日にしてください。', 'lastEffective', 'arrived')
    const landEnd = lastDay(first, 12)
    const paperEnd = intl ? lastDay(paper, 12) : paper
    step(
      '上陸日の上限',
      displayDate(first) + 'を含む暦の1年で、' + displayDate(landEnd) + 'までです。',
      access,
      ...periodLimits,
    )
    step(
      '証書の上限',
      intl
        ? '附属書10の発給日' + displayDate(paper) + 'から1年で、' + displayDate(paperEnd) + 'までです。'
        : (t === 'annex9' ? '附属書9の発給国等が定める期限は' : '現地の免許の有効最終日は') +
            displayDate(paperEnd) +
            'です。',
      access,
      ...(intl ? periodLimits : []),
    )
    const through = landEnd < paperEnd ? landEnd : paperEnd
    const values: Facts = { first, landEnd, paperEnd, through }
    if (through < arrival) {
      step(
        '今回の上陸前に満了',
        (landEnd === paperEnd ? '両方の' : landEnd < paperEnd ? '上陸からの' : '証書の') +
          '期間が今回の上陸日より前に満了しています。',
        access,
      )
      return result(
        'unmet',
        '今回の上陸後に期間は残っていません',
        '2つの上限のうち早い日は' + displayDate(through) + 'です。この証書での運転は控えてください。',
        values,
      )
    }
    if (intl && paper > through) {
      step('発給前に満了', '証書の発給よりも前に、上陸日からの期間が終わっています。', access)
      return result(
        'unmet',
        '発給時には上陸からの期間が満了しています',
        '新しい証書を得ても、起算する上陸日は変わりません。',
        { covers: 0 },
      )
    }
    if (intl && paper > arrival)
      step(
        '上陸後の発給',
        '後から証書を得ても、上陸日からの期間は延びません。未所持の間は運転できません。',
        access,
      )
    step(
      '両方を満たす上限',
      landEnd === paperEnd
        ? '両方が同日に満了します。'
        : (landEnd < paperEnd ? '上陸日からの1年' : '証書の有効期間') + 'が先に終わります。',
      access,
    )
    return result(
      'calculated',
      '期間の上限は' + displayDate(through) + 'です',
      (intl && paper > arrival
        ? '上陸後の発給でも起算日は変わりません。証書の入手前は運転できません。'
        : '') + normalScope,
      values,
    )
  },
})

const visitUse = conditionalRule({
  id: 'visituse',
  area,
  name: '国際免許等で日本を運転する用途と携帯',
  question: '外国の国際免許で日本のタクシーや運転代行に使える？証書は携帯が必要？',
  primary: access,
  reading: [visitorNpa, visitorQa],
  scope:
    '有効な外国発給の証書があり、運転期間内であることが前提です。用途・車種の指定・処分・証書の携帯を確認します。年齢や個別の許可、国際協定、処分の執行や罰則は別に確認します。',
  fields: {
    drivePurpose: choice('日本で運転する目的', {
      private: '自家用・私用のレンタカー',
      passenger: '旅客自動車運送事業で乗客を運ぶ',
      tow: '旅客運送事業で乗客を乗せた旅客用車両を牽引',
      agent: '運転代行で顧客の普通車を運転',
      unknown: 'その他の業務・目的が不明',
    }),
    markScope: choice(
      '運転する車両との対応',
      {
        yes: 'この車両が指定や条件の範囲内',
        no: 'この車両は認められていない',
        unknown: '指定が不明・確認中',
      },
      '証書で認められた種類、重量・座席や限定条件を確認します。',
    ),
    accessBan: choice(
      '日本での欠格事由・処分',
      {
        clear: '第88条第1項第2〜4号に当たらないと確認済み',
        banned: '国際免許等による国内の運転禁止・仮禁止中',
        other: '拒否・取消し・停止等の影響がある、または不明',
      },
      '日本の免許の拒否・保留、取消しや効力停止、国際運転免許証等での運転禁止などを確認します。',
    ),
    visitCarry: choice('運転時に携帯する証書', {
      original: '有効な原本と、該当する場合は所定の日本語訳',
      copy: 'コピーやスマホの画像だけ',
      missing: '原本を携帯しない',
      unknown: '確認できない',
    }),
  },
  inactive({ drivePurpose: p, markScope: m, accessBan: b }) {
    if (p && p !== 'private') return ['markScope', 'accessBan', 'visitCarry']
    if (m && m !== 'yes') return ['accessBan', 'visitCarry']
    if (b && b !== 'clear') return ['visitCarry']
    return []
  },
  inputRefs: () => [access, carry, bar],
  run({ drivePurpose: p, markScope: m, accessBan: b, visitCarry: v }, step) {
    step(
      '運転の目的',
      '旅客自動車運送事業での旅客の運送・旅客用車両の牽引や、代行運転普通自動車の運転は特例の対象外です。',
      access,
    )
    if (p === 'unknown') return review('業務の実態と車両の用途を確認してください。')
    if (p !== 'private')
      return result(
        'unmet',
        p === 'agent' ? '顧客の普通車の代行運転には使えません' : '旅客運送事業のこの用途には使えません',
        'この特例により日本の運転免許を受けずに運転することはできません。',
        { covers: 0 },
      )
    step('証書で認められた車両', '証書で運転できるとされている自動車等に限ります。', access)
    if (m === 'unknown') return review('指定欄や翻訳文と車検証の種類・重量・乗車定員を照合してください。')
    if (m === 'no')
      return result(
        'unmet',
        '証書で認められた車両の範囲外です',
        '有効な国際運転免許証等でも、指定や条件の外の車両には使えません。',
        { covers: 0 },
      )
    step(
      '欠格事由',
      '第88条第1項第2号から第4号に該当する人は除かれます。',
      access,
      bar,
      'traffic.107_5.1',
      'traffic.107_5.2',
      'traffic.107_5.10',
    )
    if (b === 'banned')
      return result(
        'unmet',
        '運転禁止中はこの特例を使えません',
        '処分の範囲と期間を公安委員会で確認してください。',
        { covers: 0 },
      )
    if (b !== 'clear')
      return review(
        '処分の種類・期間を運転免許窓口で確認してください。外国の免許を持っていることだけで国内の処分は解除されません。',
      )
    step(
      '携帯と提示',
      '運転するときは該当する証書を携帯し、道路交通法第67条第1項・第2項による警察官の提示要求に応じます。',
      carry,
      'traffic.95.2',
      'traffic.67.1',
      'traffic.67.2',
    )
    if (v === 'unknown') return review('証書の原本と、翻訳文が必要な場合はその添付を確認してください。')
    if (v !== 'original')
      return result(
        'unmet',
        '運転前に証書の原本を用意してください',
        'コピーや画像だけでは携帯の条件を満たしません。原本の持ち忘れと免許の効力は分けて確認します。',
        { covers: 0 },
      )
    return result(
      'met',
      '確認した用途・車種・処分・携帯の条件に該当',
      '運転できるという最終判断はできません。証書の有効性と日本での運転期間、年齢条件なども別に確認してください。',
      { covers: 1 },
    )
  },
})
export const visitorRules = [visitDocs, visitPeriod, visitUse]
