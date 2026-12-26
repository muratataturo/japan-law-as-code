import { choice, conditionalRule, integer, result, review } from '../engine.ts'
import { renewalSources } from './renewal.ts'

const area = '道路交通'
export const idpSources = {
  idpSelf: {
    title: '警視庁　国外運転免許証の本人申請・有効期間と手数料（東京）',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai01.html',
  },
  idpProxy: {
    title: '警視庁　渡航中の親族等による代理申請（東京）',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai02.html',
  },
  idpReturn: {
    title: '群馬県警察　国外運転免許証の効力と返納の注意点',
    url: 'https://www.police.pref.gunma.jp/692944.html',
  },
  idpPhoto: {
    title: '神奈川県警察　国外運転免許証の必要書類と申請用写真',
    url: 'https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83008.html',
  },
}
const issue = 'traffic.107_7.1'
const file = 'traffic.107_7.2'
const specify = 'traffic.107_7.3'
const classes = 'trafficRules.37_8.1'
const eight = 'trafficRules.h18co4_body.15'
const five = 'trafficRules.h28co49_16.1'
const stamp = 'trafficRules.37_10.1'
const photo = 'trafficRules.37_9.2'
const validity = 'traffic.107_8.1'
const lapse = 'traffic.107_9.1'
const stop = 'traffic.107_9.2'
const surrender = 'traffic.107_10.1'
const submit = 'traffic.107_10.2'
const release = 'traffic.107_10.3'
const foreign = '実際に運転できる範囲は指定印と渡航先の法令・条件を確認してください。'

const idpIssue = conditionalRule({
  id: 'idpissue',
  area,
  name: '国外運転免許証の申請と指定区分',
  question: '日本の免許で国外運転免許証を申請できる？ A〜Eのどの区分？',
  primary: issue,
  reading: [renewalSources.renew, idpSources.idpSelf, idpSources.idpReturn],
  scope:
    '日本の免許で本人が申請する場合の免許要件と、指定印の目安です。渡航書類や本人確認、実際の発給・外国での運転可否は別に確認します。',
  fields: {
    domesticClass: choice(
      '日本で受けている免許の種類',
      {
        car: '普通・普通二種',
        medium: '準中型・中型・大型（5t・8t限定を除く）',
        eight: '中型8t限定',
        five: '準中型5t限定',
        bike: '普通二輪・大型二輪のみ',
        excluded: '原付・小型特殊・仮免許のみ',
        special: '大型特殊のみ',
        other: 'ほかの種類・限定や条件が不明',
      },
      '中型二種・大型二種は対応する区分へ。複数持つときは四輪の上位区分を選び、次に二輪や牽引を追加します。免許の条件欄も確認してください。',
    ),
    domesticState: choice('申請時の国内免許の状態', {
      valid: '有効・停止なし',
      soon: '有効だが残り1年未満・停止なし',
      stopped: '免許停止中',
      lost: '失効・取消し・免許なし',
      review: '処分予定・状態が不明',
    }),
    alsoDrive: choice(
      '追加で受けている免許',
      {
        none: 'どちらも持っていない',
        bike: '普通二輪・大型二輪',
        tow: '牽引・牽引二種',
        both: '二輪と牽引の両方',
        review: '追加免許の有無が不明',
      },
      '原付は二輪免許に含めません。',
    ),
  },
  inactive({ domesticClass: c, domesticState: s }) {
    if (c === 'excluded' || c === 'special' || c === 'other') return ['domesticState', 'alsoDrive']
    if (s === 'stopped' || s === 'lost' || s === 'review') return ['domesticClass', 'alsoDrive']
    if (c === 'bike' || !c) return ['alsoDrive']
    return []
  },
  inputRefs: () => [issue, classes],
  run({ domesticClass: c, domesticState: s, alsoDrive: a }, step) {
    if (c === 'excluded' || c === 'special') {
      const special = c === 'special'
      step(
        '免許の種類',
        special
          ? '大型特殊免許だけでは指定区分の表に対応する欄がありません。'
          : '原付・小型特殊・仮免許は交付の対象から除かれます。',
        issue,
        classes,
      )
      return result(
        'unmet',
        'その免許だけでは申請の対象外です',
        'ほかに有効な普通免許・二輪免許などを受けている場合は種類を選び直してください。',
        { covers: 0 },
      )
    }
    if (s === 'lost' || s === 'stopped') {
      step(
        '現在の免許',
        s === 'stopped' ? '日本の免許が停止中です。' : '現在有効な日本の免許がありません。',
        issue,
      )
      return result(
        'unmet',
        s === 'stopped' ? '免許停止中は申請できません' : '有効な日本の免許が必要です',
        '日本の免許を基にした国外運転免許証の手続です。',
        { covers: 0 },
      )
    }
    if (c === 'other' || s === 'review') {
      step('免許の種類と効力', '条件欄・停止処分・有効性などを確認します。', issue, classes)
      return review('条件付き免許・停止処分の予定などは住所地の運転免許窓口へ確認してください。')
    }
    const soon = s === 'soon'
    step(
      '申請できる期間',
      soon
        ? '国内免許が残り1年未満でも、それだけで対象外になりません。'
        : '申請時に有効で、停止中ではありません。',
      issue,
      validity,
      lapse,
    )
    const limited = c === 'eight' || c === 'five'
    if (limited) {
      step(
        '旧普通免許に対応する経過措置',
        (c === 'eight' ? '中型8t限定' : '準中型5t限定') + 'は指定区分の表では普通免許として扱います。',
        c === 'eight' ? eight : five,
        classes,
      )
    }
    if (c !== 'bike' && a === 'review') {
      step('指定区分', '二輪・牽引の有無で指定が変わります。', classes, stamp)
      return review(
        '基本の免許要件に該当します。正確な指定を確認するには国内免許の種類欄を窓口で確認してください。',
      )
    }
    const category =
      c === 'bike'
        ? 'A'
        : (a === 'bike' || a === 'both' ? 'A' : '') +
          (c === 'medium' ? 'BCD' : 'B') +
          (a === 'tow' || a === 'both' ? 'E' : '')
    const marks = category.split('').join('・')
    step(
      '指定区分の目安',
      marks + ' 欄。公安委員会が区分を指定し、表紙3ページの裏に押印します。',
      classes,
      specify,
      stamp,
    )
    step(
      '申請先と書類',
      '住所地を管轄する公安委員会に申請します。渡航の証明、免許証等の提示、申請書と写真が必要です。',
      file,
      'traffic.107_7.4',
      'trafficRules.37_9.1',
      photo,
    )
    return result(
      'met',
      '申請の免許要件に該当。指定は' + marks + 'の見込み',
      (soon
        ? '渡航中に国内免許が失効すると、発給から1年以内でも国外運転免許証は失効します。出国前に期間前更新を検討してください。'
        : '国外運転免許証の有効期間は発給日から1年です。国内免許が先に失効すれば、その時点で効力を失います。') +
        foreign,
      { category },
    )
  },
})

const idpReturn = conditionalRule({
  id: 'idpreturn',
  area,
  name: '国外運転免許証の失効・停止と返納',
  question: '日本の免許が失効・停止したら国外運転免許証はどうなる？ いつ返す？',
  primary: surrender,
  reading: [idpSources.idpReturn, idpSources.idpSelf],
  scope:
    '日本で発給された国外運転免許証の効力と返納・提出を確認します。複数の事情が重なる場合は、満了や失効の有無を優先して確認してください。',
  fields: {
    permitEvent: choice('国外運転免許証に起きたこと', {
      expiry: '国外運転免許証の1年が満了',
      lapse: '日本の免許が失効・取消し',
      stop: '日本の免許が停止（国外免許は期間内）',
      claim: '提出後に停止期間が満了（国外免許は期間内）',
      other: 'どれか不明・事情が重なった',
    }),
    atEvent: choice(
      '満了・失効・停止の時点でいた場所',
      {
        japan: '日本にいた',
        abroad: '外国にいた',
        unknown: 'その時の場所が不明',
      },
      '今いる場所ではなく、満了や失効、停止が発生した場所です。',
    ),
    backDuring: choice('停止期間中の帰国', {
      yes: '停止中に帰国した・帰国予定',
      no: '帰国せず国外で停止期間が満了',
      unknown: 'まだ帰国時期は不明',
    }),
  },
  inactive({ permitEvent: e, atEvent: place }) {
    if (!e || e === 'other' || e === 'claim') return ['atEvent', 'backDuring']
    return e === 'stop' && place === 'abroad' ? [] : ['backDuring']
  },
  inputRefs: () => [validity, lapse, stop, surrender, submit, release],
  run({ permitEvent: e, atEvent: place, backDuring: back }, step) {
    if (e === 'claim') {
      step(
        '提出した証書の返還',
        '停止期間の満了後、提出者からの請求があれば公安委員会は直ちに返還します。',
        release,
      )
      return result(
        'calculated',
        '提出した公安委員会に返還を請求できます',
        '停止の満了と証書の有効期間は別です。国内免許や指定区分も再確認してください。',
        { action: 'claim' },
      )
    }
    if (e === 'other') {
      step('原因の特定', '満了・失効なら返納、停止なら提出です。', validity, lapse, stop, surrender, submit)
      return review(
        '発給日と日本の免許の状態を確認してください。事情が重なる場合は運転を控え、住所地の運転免許窓口で確認してください。',
      )
    }
    const paused = e === 'stop'
    if (paused) step('効力停止', '国内免許が停止すると国外運転免許証も同じ期間、効力が停止します。', stop)
    else if (e === 'expiry') step('有効期間', '渡航日ではなく、発給日から起算して1年で満了します。', validity)
    else
      step('失効', '日本の免許が失効したり取り消されたりした時点で、国外運転免許証も効力を失います。', lapse)
    const action = paused ? '提出' : '返納'
    const ref = paused ? submit : surrender
    if (place === 'unknown' || (paused && place === 'abroad' && back !== 'yes')) {
      const reason =
        place === 'unknown'
          ? '事由が生じた時点で国外にいたか確認できません。'
          : back === 'no'
            ? '停止中に帰国しなかったため、停止期間中の帰国に関する規定だけで帰国後の手続を決められません。'
            : '停止期間中に帰国するかで提出の扱いが変わります。'
      step('時期の確認', reason, ref)
      return review(reason + '住所地の運転免許窓口に確認してください。この証書で運転できるかは未確認です。')
    }
    const start =
      place === 'abroad'
        ? paused
          ? '停止中の帰国時'
          : '帰国時'
        : paused
          ? '停止時'
          : e === 'expiry'
            ? '満了時'
            : '失効時'
    step('手続の起点', start + 'に、速やかに住所地を管轄する公安委員会に' + action + 'します。', ref)
    if (paused) step('提出後', '停止期間満了後、提出者は返還を請求できます。', release)
    return result(
      'calculated',
      start + 'に速やかに' + action + 'します',
      (paused
        ? '停止中は国外運転免許証も使えません。停止期間が満了すれば提出者は返還を請求できます。'
        : 'この証書は使えません。') + '窓口は住所地を管轄する公安委員会です。',
      { action: paused ? 'submit' : 'return', start },
    )
  },
})

const idpPhoto = conditionalRule({
  id: 'idpphoto',
  area,
  name: '国外運転免許証の申請写真',
  question: '国外運転免許証の申請に、この大きさ・撮影時期の写真を使える？',
  primary: photo,
  reading: [renewalSources.renew, idpSources.idpPhoto],
  scope:
    '本人申請の通常の写真1枚について、寸法・時期・撮影条件・裏面の記載を確認します。写真そのものや個人情報は送らず、適否が分からないときは窓口に確認してください。',
  fields: {
    photoHeight: integer('写真の縦', 'mm', 1, 500),
    photoWidth: integer('写真の横', 'mm', 1, 500),
    photoPeriod: choice('撮影した時期', {
      recent: '申請前6か月以内',
      old: '申請前6か月を超える',
      unknown: '時期・境界が不明',
    }),
    photoFace: choice('顔の写り方など', {
      ok: '無帽・正面・無背景で顔中心、胸から上',
      no: '横向き・背景ありなど',
      check: '頭部を布等で覆う・条件が不明',
    }),
    photoBack: choice(
      '裏面の記入',
      { written: '氏名と撮影年月日を記入', empty: '一方または両方が未記入', unknown: '確認していない' },
      '写真の裏に記入します。氏名や撮影日はここに入力しないでください。',
    ),
  },
  inactive({ photoHeight: h, photoWidth: w, photoPeriod: p, photoFace: f, photoBack: b }) {
    const fields = ['photoHeight', 'photoWidth', 'photoPeriod', 'photoFace', 'photoBack'] as const
    const supplied = { photoHeight: h, photoWidth: w, photoPeriod: p, photoFace: f, photoBack: b }
    if (
      (h !== undefined && h !== 45) ||
      (w !== undefined && w !== 35) ||
      p === 'old' ||
      f === 'no' ||
      b === 'empty' ||
      p === 'unknown' ||
      f === 'check' ||
      b === 'unknown'
    )
      return fields.filter((key) => supplied[key] === undefined)
    return []
  },
  run({ photoHeight: h, photoWidth: w, photoPeriod: p, photoFace: f, photoBack: b }, step) {
    const issues: string[] = []
    if ((h !== undefined && h !== 45) || (w !== undefined && w !== 35))
      issues.push('縦45mm・横35mmで用意します。')
    if (p === 'old') issues.push('申請前6か月以内に撮影したものが必要です。')
    if (f === 'no') issues.push('無帽・正面・無背景が原則です。')
    if (b === 'empty') issues.push('氏名と撮影年月日を裏面に記入してください。')
    const needed = '縦45mm × 横35mm、申請前6か月以内、原則無帽・正面・無背景、裏面に氏名と撮影年月日です。'
    step('写真の条件', needed, photo)
    if (issues.length) {
      step('分かった不足', issues.join(''), photo)
      return result(
        'unmet',
        '写真に準備が必要です',
        issues.join('') + 'ほかの条件も提出前に確認してください。',
        { covers: 0 },
      )
    }
    if (p === 'unknown' || f === 'check' || b === 'unknown')
      return review(
        '宗教上・医療上の理由で頭部を覆うときの扱いや、時期・条件が不明な場合は窓口に確認してください。' +
          needed,
      )
    return result(
      'met',
      '確認した写真の条件に合います',
      '申請用に1枚用意します。画像の鮮明さや最終的な受理は窓口で確認してください。',
      { photos: 1 },
    )
  },
})
export const internationalRules = [idpIssue, idpReturn, idpPhoto]
