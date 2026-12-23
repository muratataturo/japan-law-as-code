import { choice, conditionalRule, result, review, rule } from '../engine.ts'

export const licenceSources = {
  reader: {
    title: '警察庁　読み取りアプリの機能と確認項目（13ページ）',
    url: 'https://www.npa.go.jp/bureau/traffic/FAQ20250301.pdf#page=13',
  },
  consent: {
    title: '警察庁　住所変更ワンストップの開始と同意（6ページ）',
    url: 'https://www.npa.go.jp/bureau/traffic/FAQ20250301.pdf#page=6',
  },
  present: {
    title: '山口県警察　交通違反・事故の際の免許証の提示',
    url: 'https://www.pref.yamaguchi.lg.jp/site/police/10080.html',
  },
  find: {
    title: '滋賀県警察　再交付後に以前の免許証が見つかった場合',
    url: 'https://www.pref.shiga.lg.jp/police/pa24/16047.html',
  },
  myOffice: {
    title: '警察庁　マイナンバーカードと運転免許証の一体化',
    url: 'https://www.npa.go.jp/bureau/traffic/r4kaisei_main.html',
  },
  replace: {
    title: '警視庁　運転免許証の再交付',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/saikofu01.html',
  },
  renewLost: {
    title: '警視庁　紛失等による再交付と更新を同時に行う場合',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/koshin/saikofu02.html',
  },
  address: {
    title: '警視庁　免許の住所・氏名などが変わったとき',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/kisai00.html',
  },
  return: {
    title: '警察庁　自主返納と運転経歴証明書',
    url: 'https://www.npa.go.jp/policies/application/license_renewal/jishuhennou.html',
  },
  partial: {
    title: '警察庁　運転免許の一部取消し',
    url: 'https://www.npa.go.jp/policies/application/license_renewal/partial_revocation.html',
  },
  returnTokyo: {
    title: '警視庁　運転免許証の自主返納と運転経歴証明書',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/korei/henno_keireki.html',
  },
  proofLapse: {
    title: '警視庁　失効後の運転経歴証明書等の手続',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/jisyu_hennou/shikko_kohu.html',
  },
  pin: {
    title: '警視庁　ICカード免許証の暗証番号の照会と解除',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/menkyo_annai/ic.html',
  },
  provision: {
    title: '警視庁　やむを得ない理由がなく失効から6か月以内',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/shikko01.html',
  },
  forgot: {
    title: '警視庁　やむを得ない理由がなく失効から6か月を超え1年以内',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/shikko03.html',
  },
  after: {
    title: '警視庁　やむを得ない理由があり失効から6か月を超え3年以内',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/shikko05.html',
  },
  post: {
    title: '大阪府警察　更新連絡書の発送時期と予約',
    url: 'https://www.police.pref.osaka.lg.jp/sodan/faq/kotsu/menkyo_yoyaku/10566.html',
  },
  card: {
    title: '警視庁　マイナ免許証に関する質問',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/faq/koutuanzen/mynumber.html',
  },
  lapse: {
    title: '警視庁　運転免許の有効期限を過ぎた方へ',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/',
  },
}
const g = licenceSources
const area = '道路交通'
const scope = '日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。'
const unsure = '別の状況・確認できない'
const desk = '住所地の運転免許センターで確認してください。'
const noDrive = '有効な免許証等を携帯できない間は運転しないでください。'
const expired = '失効した免許では運転できません。'
const duty = 'traffic.95.1'
const show = 'traffic.95.2'
const card = 'traffic.95_2.7'
const inspect = 'traffic.95_2.8'
const update = 'traffic.94.1'
const reissue = 'traffic.94.2'
const apply = 'traffic.104_4.1'
const cancel = 'traffic.104_4.2'
const lower = 'traffic.104_4.3'
const replacement = 'trafficOrder.39_2_3.1'
const voluntary = 'trafficOrder.39_2_4.1'
const history = 'traffic.105_2.1'
const historyOrder = 'trafficOrder.39_2_6.1'
const lost = 'traffic.106_3.1'
const erase = 'traffic.106_4.1'
const exam = 'traffic.97.1'
const exemption = 'traffic.97_2.1'
const excluded = 'trafficOrder.34_3.2'
const exception = 'trafficOrder.34_3.3'
const vehicle = choice(
  '運転する乗り物',
  {
    auto: '自動車・バイク・一般原付',
    bicycle: '自転車（ペダル式）',
    small: '特定小型原付と確認済み',
    unclear: unsure,
  },
  '電動キックボードやペダル付き電動バイクは、車両区分を先に確認してください。',
)
const licenceForm = choice(
  '現在の免許証の持ち方',
  {
    paper: '従来の免許証のみ',
    both: '従来の免許証とマイナ免許証の2枚',
    my: 'マイナ免許証のみ',
    unclear: unsure,
  },
  'マイナ免許証は、免許情報を記録したマイナンバーカードです。',
)
const notMotor = 'この乗り物には自動車等の免許証の規定は適用されません'
const nonMotor = '本人確認や違反時の対応は別の問題です。乗り物の実際の区分を確認してください。'
const liccarry = conditionalRule({
  id: 'liccarry',
  area,
  name: '運転時の免許証の携帯',
  primary: duty,
  reading: [g.myOffice, g.card, g.reader],
  question: '運転中は免許証を携帯する必要がある？マイナ免許証の画面だけでいい？',
  scope:
    scope +
    '該当する車種の有効な免許がある前提で、道路で運転する際の携帯義務のみを確認します。免許の有効性や運転の可否の判定は含みません。',
  fields: {
    vehicle,
    carried: choice(
      '運転時に手元にあるもの',
      {
        paper: '有効な従来の免許証の原本',
        my: '免許情報を記録したマイナ免許証の現物',
        both: '両方の現物',
        image: '写真・コピー・スマホの表示だけ',
        blank: '免許情報がないマイナンバーカードだけ',
        none: 'どちらもない・紛失・自宅に忘れた',
        unclear: unsure,
      },
      'スマートフォンに取り込んだマイナンバーカードと、免許情報の入ったカードの現物を区別します。',
    ),
  },
  inactive: ({ vehicle: v }) => (v && v !== 'auto' ? ['carried'] : []),
  inputRefs: () => [duty, 'traffic.84.1', card],
  run({ vehicle: v, carried: c }, step) {
    step('携帯義務の対象', '自動車と一般原動機付自転車を運転する場合に必要です。', 'traffic.84.1', duty)
    if (!v || v === 'unclear') return review('車種が確認できるまでは運転を控え、' + desk)
    if (v !== 'auto') return result('calculated', notMotor, nonMotor, { required: 0 })
    step(
      '免許証と同じ扱いになるもの',
      'マイナ免許証は携帯義務の対象となる免許証とみなされます。免許情報を画面に表示しただけでは足りません。',
      card,
      duty,
    )
    if (!c || c === 'unclear') return review(noDrive + desk)
    const ok = c === 'paper' || c === 'my' || c === 'both'
    return result(
      'calculated',
      ok ? '免許証の携帯要件を満たします' : '免許証の携帯要件を満たしません',
      ok
        ? '2枚持ちでも、運転時の携帯は該当する有効な現物のどちらか1枚で足ります。停止処分や運転条件は別途確認してください。'
        : noDrive + 'アプリや写真だけでは代用できません。',
      { required: 1, carried: +ok },
    )
  },
})
const licshow = conditionalRule({
  id: 'licshow',
  area,
  name: '警察官に対する免許証の提示',
  primary: show,
  reading: [g.present, g.myOffice, g.reader],
  question: '交通違反や事故で警察官に免許証を見せてと言われた。提示義務は？',
  scope:
    scope +
    '運転している場面での道路交通法67条に基づく求めだけを扱います。職務質問全般や個々の警察活動の適法性は判断しません。',
  fields: {
    vehicle,
    demand: choice(
      '誰がどんな理由で提示を求めましたか？',
      {
        article: '警察官が道路交通法67条1項か2項で求めたと確認済み',
        incident: '警察官から、交通事故や同条2項に当たる違反を理由に',
        private: '警察官以外の個人・店舗などから',
        none: '提示を求められていない',
        unclear: unsure,
      },
      '無免許や酒気帯び運転等と認めた場合の1項と、ほかの違反や事故の場合の2項を区別します。根拠が不明なら最後の選択肢を選んでください。',
    ),
    need: choice('運転を続けさせてよいか確認する必要があると警察官が認めたか', {
      yes: '必要と認めたことを確認済み',
      no: 'そのような必要はないと明示された',
      unclear: unsure,
    }),
  },
  inactive: ({ vehicle: v, demand: d }) =>
    v && v !== 'auto' ? ['demand', 'need'] : d && d !== 'incident' ? ['need'] : [],
  inputRefs: () => [show, 'traffic.84.1', 'traffic.67.1', 'traffic.67.2', card, inspect],
  run({ vehicle: v, demand: d, need: n }, step) {
    step(
      '運転中の提示',
      '自動車等を運転している免許保有者に対する警察官の求めを確認します。',
      show,
      'traffic.84.1',
    )
    if (!v || v === 'unclear') return review('車両区分と確認を求められた理由を確認してください。')
    if (v !== 'auto') return result('unmet', notMotor, nonMotor, { presentation: 0 })
    step(
      '求めの根拠',
      '67条1項は無免許運転や酒気帯び運転等と認める場合、2項は他の違反や事故で運転継続の可否を確認する必要があると認める場合です。',
      'traffic.67.1',
      'traffic.67.2',
    )
    if (!d || d === 'unclear' || (d === 'incident' && n !== 'yes'))
      return review(
        '交通違反という言葉だけで決められません。安全な場所で警察官に求めの理由を確認してください。',
      )
    if (d === 'none' || d === 'private')
      return result(
        'unmet',
        'この条文の警察官への提示義務には該当しません',
        '運転時の携帯義務やほかの本人確認の手続は別に確認してください。',
        { presentation: 0 },
      )
    step(
      'カードの確認',
      'マイナ免許証を提示し、警察官から免許情報の確認に必要な措置を求められたときは応じます。警察の専用端末で読み取るため、提示のために自分のアプリを用意する必要はありません。',
      card,
      inspect,
    )
    return result(
      'met',
      '警察官に免許証を提示する義務があります',
      'マイナ免許証の現物も提示に使えます。免許証番号や暗証番号をこの画面に書かないでください。',
      { presentation: 1 },
    )
  },
})

const licreissue = conditionalRule({
  id: 'licreissue',
  area,
  name: '運転免許証の再交付事由',
  primary: reissue,
  reading: [g.replace, g.renewLost, g.card],
  question: '免許証を失くした。再交付は申請できる？写真やICチップの破損は？',
  scope:
    scope +
    '有効な従来の免許証を持っていた場合の再交付事由です。マイナ免許証のみの場合は、別の交付・記録の手続を案内します。',
  fields: {
    form: choice('紛失・破損などの前の保有状況', {
      paper: '従来の免許証のみ',
      both: '従来の免許証とマイナ免許証の2枚',
      my: 'マイナ免許証のみ',
      inactive: '免許が失効・取消し・停止中',
      unclear: unsure,
    }),
    reason: choice(
      '従来の免許証を再交付する理由',
      {
        lost: '紛失・盗難・焼失など',
        damage: '汚れ・破損',
        ic: 'ICチップの記録が壊れたと確認済み',
        update: '住所・氏名等の変更届出済み、または備考欄に記載あり',
        photo: '免許証の写真を変更したい',
        condition: '免許に条件が付いた・条件が変わった',
        other: '列挙された理由のほか、公安委員会が相当と認めた',
        unclear: unsure,
      },
      '暗証番号の誤入力によるロックだけでは記録が壊れたとは限りません。',
    ),
  },
  inactive: ({ form: f }) => (f && f !== 'paper' && f !== 'both' ? ['reason'] : []),
  inputRefs: () => [reissue, 'trafficRules.21.1', 'traffic.95_2.11', 'traffic.107.1'],
  run({ form: f, reason: r }, step) {
    step(
      '交付と再交付の区別',
      '対象は従来の免許証です。マイナンバーカードの紛失や記録の手続は区別します。',
      reissue,
      'traffic.95_2.11',
    )
    if (f === 'my') {
      step(
        'マイナ免許証のみを紛失したとき',
        '免許自体が有効であれば、従来の免許証の交付申請も選択肢です。',
        'traffic.107.1',
        'traffic.95_2.11',
      )
      return review(
        'カードの利用停止と再発行の手続を取り、再び警察で免許情報を記録します。運転が必要なときは先に従来の免許証の交付を相談してください。' +
          noDrive,
      )
    }
    if (f !== 'paper' && f !== 'both') return review('有効な免許の種類が確認できるまで運転を控え、' + desk)
    step(
      '再交付事由',
      '紛失・滅失・汚損・破損、記録の毀損、変更届のほか、条件の変更や写真の変更などを確認します。',
      reissue,
      'trafficRules.21.1',
    )
    if (!r || r === 'unclear') return review('状況が再交付事由に当たるかは' + desk + noDrive)
    return result(
      'met',
      '従来の免許証の再交付を申請できる事由です',
      '住所地を管轄する公安委員会への申請です。必要書類、更新と同時の手続、受け取りまでの扱いは窓口で確認してください。' +
        noDrive,
      { request: 1 },
    )
  },
})
const licfound = rule({
  id: 'licfound',
  area,
  name: '従来の運転免許証の返納義務',
  primary: lost,
  reading: [g.find, g.myOffice, g.replace, g.lapse],
  question: '免許証の再交付後に前の免許証を発見。古い免許証は返納する？',
  scope:
    scope + '従来の免許証の原本の返納義務です。免許を自分から取り消してほしいと申請する自主返納とは別です。',
  fields: {
    situation: choice('手元にある従来の免許証の状況', {
      replaced: '再交付を受けた後、なくした免許証が見つかった',
      before: '再交付の申請前に見つかった。免許も免許証も有効',
      lapsed: '免許が失効した',
      revoked: '免許が取り消された',
      spent: '免許証の有効期間が満了したが免許は失効していない',
      unclear: '再交付の申請中・その他・不明',
    }),
  },
  run({ situation: s }, step) {
    step(
      '速やかな返納',
      '取消し・失効・再交付後の旧証の発見・有効期間満了では、住所地を管轄する公安委員会に返納します。',
      lost,
    )
    if (s === 'unclear') return review('旧証かどうかを確認し、申請中の場合は交付窓口へ連絡してください。')
    if (s === 'before')
      return result(
        'unmet',
        '再交付後に発見した場合の返納義務には当たりません',
        '紛失や盗難を届けている場合は発見を連絡し、届出先で必要な手続を確認してください。',
        { surrender: 0 },
      )
    return result(
      'met',
      s === 'replaced' ? '見つかった旧免許証を速やかに返納します' : '従来の免許証を速やかに返納します',
      '住所地を管轄する公安委員会への返納です。古い免許証を使って運転しないでください。',
      { surrender: 1 },
    )
  },
})
const licerasure = conditionalRule({
  id: 'licerasure',
  area,
  name: 'マイナ免許証の免許情報の抹消義務',
  primary: erase,
  reading: [g.card, g.myOffice],
  question: '免許が失効したら、マイナ免許証の免許情報も消す必要がある？',
  scope:
    scope +
    '免許情報を記録したカードの提示と記録の抹消を受ける義務を確認します。カードそのものの返納義務、保有方法の任意変更や一部取消しの手続は対象外です。',
  fields: {
    event: choice('免許情報に関する事情', {
      revoked: '免許の取消し',
      expired: '免許の失効',
      suspended: '道路交通法106条の4第1項2号の効力停止に該当',
      ended: '免許情報記録だけが有効期間満了',
      other: '上記のいずれもなし',
      unclear: unsure,
    }),
    kept: choice(
      '法令に基づいてカードを返納済みか',
      {
        yes: '法令上の返納はしていない',
        surrendered: '同項ただし書により法定の返納先へ返納した',
        unclear: unsure,
      },
      'カードを紛失した場合や単なる保有状況の変更は最後の選択肢です。',
    ),
  },
  inactive: ({ event: e }) => (e === 'other' || e === 'unclear' ? ['kept'] : []),
  run({ event: e, kept: k }, step) {
    step(
      '抹消を受ける事由',
      '取消し、失効、所定の効力停止、記録の有効期間満了が対象です。カード本体の期限とは異なります。',
      erase,
      lost,
    )
    if (!e || e === 'unclear')
      return review('免許とカードのどちらの期限か、効力停止の根拠を確認してください。')
    if (e === 'other')
      return result(
        'unmet',
        '列挙された抹消義務の事由には当たりません',
        '保有方法を変える場合の任意の抹消手続は別です。',
        { erase: 0 },
      )
    step('カードの返納状況', '法令の規定により市町村長等に返納した場合の例外を確認します。', erase)
    if (!k || k === 'unclear') return review('法令に定める返納に該当するかは' + desk)
    const required = k === 'yes'
    return result(
      required ? 'met' : 'unmet',
      required
        ? '速やかにカードを提示して免許情報の抹消を受けます'
        : '法令に基づくカード返納の場合の例外に当たります',
      '住所地を管轄する公安委員会の手続です。抹消の有無にかかわらず、失効・取消し・停止中の免許では運転できません。',
      { erase: +required },
    )
  },
})

const licaddress = conditionalRule({
  id: 'licaddress',
  area,
  name: '運転免許の住所・氏名・本籍の変更届',
  primary: update,
  reading: [g.address, g.card, g.consent],
  question: '引っ越したら運転免許証の住所変更は必要？マイナ免許証だけなら？',
  scope:
    scope +
    '国内に居住する日本人の住所、氏名又は本籍の変更を一つずつ確認します。海外転出、在留資格の確認、電子証明書の失効や再発行の途中は個別に確認します。',
  fields: {
    change: choice(
      '変更したもの',
      { address: '住所', name: '氏名', domicile: '本籍', other: unsure },
      '番地、本籍地、氏名の入力は不要です。',
    ),
    form: licenceForm,
    link: choice(
      '変更した項目について手続が有効か',
      {
        identity: '住所・氏名のワンストップサービスが有効で今回の変更に適用済み',
        registry: '本籍のオンライン変更手続を今回完了した',
        none: '今回の変更について特例の手続をしていない',
        unsure: '申込中・電子証明書の期限切れ・適用状況が不明',
      },
      '住所・氏名の連携と本籍の手続は別です。電子証明書を再発行中の人などは最後を選びます。',
    ),
  },
  inactive: ({ change: c, form: f }) => (c === 'other' ? ['form', 'link'] : f && f !== 'my' ? ['link'] : []),
  inputRefs: () => [
    update,
    'traffic.93.1',
    'traffic.95_5.2',
    'traffic.95_5.3',
    'trafficRules.21_13.1',
    'trafficRules.21_14.1',
  ],
  run({ change: c, form: f, link: l }, step) {
    step(
      '変更の届出先',
      '住所や氏名、本籍に変更があれば、原則として変更後の住所地を管轄する公安委員会に速やかに届け出ます。',
      'traffic.93.1',
      update,
      'trafficRules.20.1',
    )
    if (c === 'other' || !c || !f || f === 'unclear')
      return review('変更の種類と免許証の持ち方を確認してください。')
    if (f === 'my') {
      step(
        'マイナ免許証のみの特例',
        '住所・氏名の情報提供の措置と、本籍について戸籍電子証明書の提供を受ける措置を区別します。',
        'traffic.95_5.2',
        'traffic.95_5.3',
        'trafficRules.21_12.1',
      )
      if (c === 'domicile')
        step('本籍', '本籍の変更について所定の措置を取った場合が対象です。', 'trafficRules.21_13.1')
      else
        step(
          '連携の有効性',
          '情報提供のための同意等が必要です。電子証明書が失効した場合は適用時期や提出書類が変わることがあります。',
          'trafficRules.21_14.1',
          'trafficRules.21_14.2',
        )
      if (!l || l === 'unsure' || (l !== 'none' && l !== (c === 'domicile' ? 'registry' : 'identity')))
        return review('今回の変更に必要な連携が有効か、電子証明書の状態も含めて' + desk)
      if (l !== 'none')
        return result(
          'unmet',
          '特例により警察への別の変更届は不要です',
          '今回の変更だけが対象です。市区町村の届出、カードの更新や連携結果の確認は別に行います。',
          { notify: 0 },
        )
    }
    return result(
      'met',
      '免許の変更を速やかに届け出ます',
      '変更後の住所地を管轄する公安委員会に届けます。窓口と必要な書類を住所地の警察で確認してください。',
      { notify: 1 },
    )
  },
})

const licquit = conditionalRule({
  id: 'licquit',
  area,
  name: '運転免許の自主返納の主な条件',
  primary: apply,
  reading: [g.return, g.returnTokyo, g.partial],
  question: '車を手放すので運転免許を自主返納できる？免停中はどうなる？',
  scope:
    scope +
    '本人がすべての免許の取消しを申請する場合です。代理申請や一部取消し、個別の処分基準・点数の判断は対象外です。',
  fields: {
    state: choice('現在の免許の状態', {
      active: '有効で停止中ではない',
      suspension: '免許停止中（令39条の2の4の停止）',
      annul: '免許はすでに取り消された',
      expired: '免許はすでに失効した',
      unclear: unsure,
    }),
    bar: choice(
      '処分などによる除外に該当するか',
      {
        none: '除外となる基準のいずれにも該当しないと確認済み',
        limit: '法定の停止・取消基準等に該当と確認済み',
        novice: '除外対象の基準該当初心運転者と確認済み',
        young: '若年運転者等についての除外基準に該当と確認済み',
        unknown: '基準、例外、講習や再試験の扱いが分からない',
      },
      '初心運転者や若年運転者であることだけでは決まりません。公安委員会で処分等の扱いを確認してください。',
    ),
  },
  inactive: ({ state: s }) => (s && s !== 'active' ? ['bar'] : []),
  inputRefs: () => [apply, cancel, voluntary],
  run({ state: s, bar: b }, step) {
    step(
      '自主返納の意味',
      '免許を持つ本人が住所地を管轄する公安委員会に対し、申請による取消しを求める制度です。',
      apply,
      cancel,
    )
    if (!s || s === 'unclear') return review('有効な免許を受けているか確認してください。')
    if (s === 'annul' || s === 'expired')
      return result(
        'unmet',
        'すでに有効な免許がないため自主返納はできません',
        '運転はできません。失効の場合は運転経歴証明書等を申請できる場合があります。',
        { voluntary: 0 },
      )
    step(
      '除外基準',
      '停止中や停止・取消基準等に該当する場合、法令に定める初心運転者・若年運転者等の条件を確認します。',
      voluntary,
    )
    if (s === 'suspension')
      return result('unmet', '対象の免許停止中は自主返納できません', desk, { voluntary: 0 })
    if (!b || b === 'unknown') return review('処分基準や講習・再試験に関する例外の有無を' + desk)
    const ok = b === 'none'
    return result(
      ok ? 'met' : 'unmet',
      ok ? '自主返納の主な条件を満たします' : '申請による取消しの除外基準に該当します',
      ok
        ? '取消しを受けると運転できません。車で来場せずに済むよう手配し、受付窓口・本人確認・必要書類も確認してください。'
        : desk,
      { voluntary: +ok },
    )
  },
})
// Each row represents one licence being revoked. Whether the applicant
// qualifies for the revocation itself is a separate decision.
const table: Record<string, string[]> = {
  large: ['mid', 'semi', 'ordinary', 'small', 'moped'],
  mid: ['semi', 'ordinary', 'small', 'moped'],
  semi: ['ordinary', 'small', 'moped'],
  ordinary: ['small', 'moped'],
  heavy: ['small', 'moped'],
  bigbike: ['bike', 'small', 'moped'],
  bike: ['small', 'moped'],
  bigbus: ['large', 'mid', 'semi', 'ordinary', 'small', 'moped', 'bus', 'taxi'],
  bus: ['mid', 'semi', 'ordinary', 'small', 'moped', 'taxi'],
  taxi: ['ordinary', 'small', 'moped'],
  heavysecond: ['heavy', 'small', 'moped'],
  towsecond: ['tow'],
}
const licpartial = conditionalRule({
  id: 'licpartial',
  area,
  name: '免許の一部取消しと代わりに受ける種類',
  primary: apply,
  reading: [g.partial],
  question: '普通免許の自主返納で原付だけを残せる？免許の一部取消しの組み合わせを知りたい。',
  scope:
    scope +
    '申請による取消しと併せて、これから受けたい別の免許を申し出る場合に、施行令の表の組合せだけを確認します。すでに別の種類を持っている場合、免許条件の引継ぎや取消し自体の要件は別に確認します。',
  fields: {
    former: choice(
      '取り消したい免許の種類',
      {
        large: '大型自動車免許',
        mid: '中型自動車免許',
        semi: '準中型自動車免許',
        ordinary: '普通自動車免許',
        heavy: '大型特殊自動車免許',
        bigbike: '大型自動二輪車免許',
        bike: '普通自動二輪車免許',
        bigbus: '大型自動車第二種免許',
        bus: '中型自動車第二種免許',
        taxi: '普通自動車第二種免許',
        heavysecond: '大型特殊自動車第二種免許',
        towsecond: '牽引第二種免許',
        other: '表にない別の種類と確認済み',
        unclear: '種類が分からない',
      },
      '免許証にある種類を1つずつ確認します。実際に運転している車種とは異なる場合があります。',
    ),
    ask: choice(
      '代わりに受けたい免許の種類',
      {
        large: '大型自動車免許',
        mid: '中型自動車免許',
        semi: '準中型自動車免許',
        ordinary: '普通自動車免許',
        heavy: '大型特殊自動車免許',
        small: '小型特殊自動車免許',
        moped: '原動機付自転車免許',
        bike: '普通自動二輪車免許',
        bus: '中型自動車第二種免許',
        taxi: '普通自動車第二種免許',
        tow: '牽引免許',
        other: '表にない別の種類と確認済み',
        unclear: '種類が分からない',
      },
      'すでに別の種類を持っている場合は、受けたい種類の申出とは別の手続です。',
    ),
  },
  inactive: ({ former: f }) => (f === 'unclear' || f === 'other' ? ['ask'] : []),
  inputRefs: () => [apply, replacement, lower],
  run({ former: f, ask: a }, step) {
    step(
      '取消しと同時の申出',
      '免許の種類ごとに、取消しと併せて受けたい旨を申し出られる種類が定められています。',
      apply,
      replacement,
    )
    if (!f || f === 'unclear' || (!a && f !== 'other') || (a === 'unclear' && f !== 'other'))
      return review('免許の正式な種類を' + desk)
    const possible = table[f]?.includes(a ?? '') ?? false
    step(
      '交付の前提',
      '申出の対象となる組合せでも、取消し、従来の免許証の返納や免許情報の抹消等の手続が必要です。',
      lower,
      replacement,
    )
    return result(
      possible ? 'met' : 'unmet',
      possible ? '代わりに受けたい旨を申し出られる組合せです' : 'この組合せは施行令の表にありません',
      possible
        ? '申出だけで運転できるようにはなりません。交付や手続後の条件を確認してください。'
        : 'すでにある別の種類の免許を残すだけのときとは扱いが異なります。' + desk,
      { listed: +possible },
    )
  },
})
const licproof = conditionalRule({
  id: 'licproof',
  area,
  name: '運転経歴証明書等の新規申請',
  primary: history,
  reading: [g.return, g.partial, g.proofLapse],
  question: '免許を自主返納した後や失効後に運転経歴証明書はもらえる？マイナ経歴証明書も5年以内？',
  scope:
    scope +
    '通常の自主返納や更新を受けず失効した場合の初回の運転経歴証明書・経歴情報記録です。再交付、支援制度、運転記録証明書の申請は別です。',
  fields: {
    endType: choice('以前の運転免許を失った理由', {
      returned: '自分から申請してすべて取り消した',
      expired: '更新せず失効した',
      partial: '一部取消しで免許が残った',
      sanction: '違反などの行政処分で取り消された',
      unclear: unsure,
    }),
    span: choice(
      '申請日から見た取消日・失効日',
      {
        inside: '申請日前5年以内と確認済み',
        beyond: '5年を超えた',
        unclear: '境目の日を確認していない・不明',
      },
      '運転をやめた日や免許証を見つけた日からの期間とは異なります。申請できる最終日は窓口で確認してください。',
    ),
    current: choice('現在、別の運転免許を含めて免許を受けているか', {
      none: '受けていない',
      active: '受けている・再取得した',
      unclear: unsure,
    }),
    bar: choice(
      '失効の前日に取消し・停止等の除外事由に当たったか',
      {
        none: '法令の除外事由に該当しないと確認済み',
        excluded: '除外事由に当たると確認済み',
        unclear: unsure,
      },
      '失効前日の取消・停止基準、初心運転者や若年運転者の扱いを含みます。判断に迷うときは住所地の警察で確認します。',
    ),
  },
  inactive: ({ endType: t, span: s, current: c }) =>
    t && t !== 'returned' && t !== 'expired'
      ? ['span', 'current', 'bar']
      : s && s !== 'inside'
        ? ['current', 'bar']
        : t === 'returned' || (c && c !== 'none')
          ? ['bar']
          : [],
  inputRefs: () => [
    history,
    'traffic.105_2.3',
    'trafficOrder.39_2_5.1',
    historyOrder,
    'trafficOrder.39_2_6.2',
  ],
  run({ endType: t, span: s, current: c, bar: b }, step) {
    step(
      '対象とする理由',
      '免許をすべて自主返納した場合、または更新を受けずに失効した場合を確認します。',
      history,
      'traffic.105_2.3',
    )
    if (!t || t === 'unclear') return review('取消し・失効の理由を確認してください。')
    if (t === 'partial' || t === 'sanction')
      return result(
        'unmet',
        'この取消し理由では交付の対象になりません',
        t === 'partial'
          ? '一部取消しでは引き続き運転免許を保有します。'
          : '行政処分による取消しは、自主返納と区別されます。',
        { proof: 0 },
      )
    step(
      '5年の期間と免許の有無',
      '申請日前5年以内で、現在免許を受けていないことが必要です。カードへの経歴情報の記録にも同じ規定が適用されます。',
      historyOrder,
      'trafficOrder.39_2_6.2',
    )
    if (!s || s === 'unclear') return review('申請日前5年以内かを' + desk)
    if (s === 'beyond')
      return result(
        'unmet',
        '新規申請の5年の範囲を過ぎています',
        'すでに受けた証明書の再交付とは別の期限です。',
        { proof: 0 },
      )
    if (!c || c === 'unclear') return review('別の種類や再取得した免許の有無を確認してください。')
    if (c === 'active') return result('unmet', '現在の免許があるため対象外です', desk, { proof: 0 })
    if (t === 'expired') {
      step(
        '失効前日の基準',
        '失効の前日に取消しや停止の基準等に該当した人は除かれます。',
        history,
        'trafficOrder.39_2_5.1',
      )
      if (!b || b === 'unclear') return review('失効前日の除外事由を確認してください。' + desk)
      if (b === 'excluded') return result('unmet', '失効前日の除外事由に当たります', desk, { proof: 0 })
    }
    return result(
      'met',
      '運転経歴証明書等の主な交付条件を満たします',
      '住所地の公安委員会に申請します。運転経歴証明書では運転できません。',
      { proof: 1 },
    )
  },
})
const elapsed = choice(
  '免許失効からの期間',
  {
    short: '6か月以内',
    middle: '6か月を超え1年以内',
    long: '1年を超え3年以内',
    old: '3年を超えた',
    unclear: '起算日や区分が不明',
  },
  '免許が効力を失った日から起算します。免許証の期限、休日や申請日で区切りが不確かな場合は窓口で確認します。',
)
const disqualified = choice(
  '試験免除の法定除外に当たるか',
  {
    clear: '除外事由なしと確認済み',
    excluded: '施行令34条の3第2項の除外事由に該当する',
    unclear: '違反歴や処分の状況を含め未確認',
  },
  '取消処分を受けずに失効した人や、失効後の違反がある人などのうち、法定の条件に当たるかを警察で確認してください。',
)
const licagain = conditionalRule({
  id: 'licagain',
  area,
  name: '失効後に同じ運転免許を再取得する際の試験免除',
  primary: exemption,
  reading: [g.provision, g.after, g.lapse],
  question: '免許の更新を忘れて失効。再取得の学科や技能試験は免除される？海外にいた場合は？',
  scope:
    scope +
    '更新を受けず失効した普通・準中型・中型・大型の第一種免許で、同じ区分の再取得に関する97条の2第1項3号を確認します。新たな取得が必要で、免許の自動復活や仮免許の試験は含みません。' +
    expired,
  fields: {
    gap: elapsed,
    cause: choice(
      '6か月以内に試験を受けられなかった理由と解消時期',
      {
        timely: '法定のやむを得ない理由を確認済みで、解消日から1か月以内',
        ended: 'その理由は解消し、解消日から1か月を超えた',
        absent: '対象となる理由なし（単なる失念など）',
        old: '2001年6月19日以前からの事情・経過措置を確認する',
        unclear: '理由や解消日が未確認・事情が継続中',
      },
      '海外旅行、災害、病気・負傷などが考えられます。事情があっただけで免除が決まるわけではありません。',
    ),
    bar: disqualified,
    training: choice(
      '年齢などに応じた法定の検査・講習等',
      {
        ready: '必要なものを申請日前1年以内に済ませたと確認済み',
        pending: '必要なものが未了',
        unclear: '必要なものや実施時期が不明',
      },
      '免許申請書を提出した日の年齢を使います。70歳以上の講習や、75歳以上の認知機能検査・違反歴に応じた運転技能検査等を確認します。',
    ),
  },
  inactive: ({ gap: q, cause: c, bar: b }) => {
    if (q === 'unclear') return ['cause', 'bar', 'training']
    if (q === 'short') return b && b !== 'clear' ? ['cause', 'training'] : ['cause']
    if (q === 'old' || (c && c !== 'timely')) return ['bar', 'training']
    return b && b !== 'clear' ? ['training'] : []
  },
  inputRefs: () => [
    exemption,
    exam,
    'traffic.105.1',
    excluded,
    exception,
    'trafficOrder.33_6_2.1',
    'trafficRules.26_2.1',
  ],
  run({ gap: q, cause: c, bar: b, training: t }, step) {
    step(
      '再取得までの期間',
      '原則は失効の日から6か月以内です。再取得のための試験免除で、運転できる期間の延長ではありません。',
      exemption,
      'traffic.105.1',
    )
    if (!q || q === 'unclear') return review(expired + '失効日と申請できる期間を確認してください。')
    if (q !== 'short') {
      step(
        'やむを得ない理由の特例',
        '法定の理由で6か月以内に試験を受けられなかったときは、失効から3年以内で、事情がやんだ日から1か月以内かを確認します。',
        exemption,
        exception,
        'trafficOrder.33_6_2.1',
      )
      if (!c || c === 'unclear' || c === 'old')
        return review(expired + '理由の認定、証明、経過措置や解消日について' + desk)
      if (q === 'old' || c !== 'timely')
        return result(
          'unmet',
          '同じ免許の試験免除の期間要件を満たしません',
          expired + (q === 'middle' ? '免許区分に応じて仮免許の試験免除を確認できます。' : desk),
          { waiver: 0 },
        )
    }
    step(
      '政令の除外事由',
      '失効の前後における処分や違反等のうち、法定の除外事由に当たる場合があります。',
      excluded,
    )
    if (!b || b === 'unclear') return review(expired + '除外事由に該当しないかは' + desk)
    if (b === 'excluded')
      return result('unmet', '失効に関する試験免除の対象外です', expired + desk, { waiver: 0 })
    step(
      '必要な講習・検査',
      '申請日の年齢や違反歴に応じ、所定の検査・講習等を申請日前1年以内に受けていることを確認します。',
      exemption,
      'trafficRules.26_2.1',
    )
    if (!t || t === 'unclear') return review(expired + '必要な検査・講習等と受けた日を確認してください。')
    if (t === 'pending')
      return result('unmet', '必要な検査・講習等が残っています', expired + '期限があるため、すぐに' + desk, {
        waiver: 0,
      })
    step(
      '免除される試験',
      '技能・知識の試験は免除されますが、適性についての試験は残ります。',
      exam,
      exemption,
    )
    return result(
      'met',
      '再取得時の技能・学科試験の免除条件を満たします',
      '適性試験と新たな免許の取得が必要です。' + expired,
      { waiver: 1 },
    )
  },
})
const lictemp = conditionalRule({
  id: 'lictemp',
  area,
  name: '免許失効後の仮免許の試験免除',
  primary: exemption,
  reading: [g.forgot, g.lapse],
  question: '更新を忘れて失効から8か月。仮免許を取るときに技能と学科は免除される？',
  scope:
    '日本国内の運転免許について、国外・外国免許、緊急時の例外を除きます。' +
    '更新を受けず失効した場合の97条の2第1項4号に基づく仮免許試験の一部免除だけを確認します。仮免許での練習条件や本免許の再取得は別の確認が必要です。' +
    expired,
  fields: {
    gap: choice('失効の日からどのくらいか', {
      short: '6か月以内',
      middle: '6か月を超え1年以内',
      later: '1年を超えた',
      unclear: '期間・起算日が不明',
    }),
    class: choice(
      '失効した免許で運転できた区分',
      {
        regular: '普通',
        semi: '準中型',
        mid: '中型',
        large: '大型',
        narrow: '二輪や一般原付などで普通自動車等は運転できない',
        unclear: '限定条件・複数の免許などで区分が分からない',
      },
      '普通自動車等を運転できるうち、対応する仮免許の区分を窓口で確認してください。',
    ),
    bar: disqualified,
  },
  inactive: ({ gap: q, class: c }) =>
    q && q !== 'middle' ? ['class', 'bar'] : c === 'narrow' || c === 'unclear' ? ['bar'] : [],
  inputRefs: () => [exemption, exam, excluded],
  run({ gap: q, class: c, bar: b }, step) {
    step(
      '仮免許に関する期間',
      '更新を受けずに失効した日から6か月を超え、1年を経過しない場合を扱います。',
      exemption,
    )
    if (!q || q === 'unclear') return review(expired + '失効日からの期間を確認してください。')
    if (q !== 'middle')
      return result(
        'unmet',
        'この仮免許の試験免除の期間外です',
        expired + '同じ免許の再取得の特例は別の要件で確認します。',
        { provisional: 0 },
      )
    if (!c || c === 'unclear') return review(expired + '失効した免許の区分を確認してください。')
    if (c === 'narrow')
      return result('unmet', 'この種類では仮免許の試験免除の対象外です', expired + desk, { provisional: 0 })
    step(
      '試験の種類と除外事由',
      '法定の除外に当たらなければ、対応する仮免許の技能・知識の試験が免除されます。適性試験は必要です。',
      exam,
      exemption,
      excluded,
    )
    if (!b || b === 'unclear') return review(expired + '違反歴・処分による除外事由を確認してください。')
    if (b === 'excluded')
      return result('unmet', '法令で定める試験免除の除外事由に該当します', expired + desk, { provisional: 0 })
    const kind = { regular: '普通', semi: '準中型', mid: '中型', large: '大型' }[c]
    return result(
      'met',
      kind + '仮免許の技能・学科試験の免除条件を満たします',
      '適性試験と仮免許の取得が必要です。本免許は戻りません。' + expired,
      { provisional: 1 },
    )
  },
})
export const licenceRules = [
  liccarry,
  licshow,
  licreissue,
  licfound,
  licaddress,
  licquit,
  licpartial,
  licproof,
  licagain,
  lictemp,
  licerasure,
]
