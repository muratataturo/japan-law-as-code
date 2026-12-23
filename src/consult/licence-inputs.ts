import type { Facts } from '../engine.ts'
import { mynaIntent, consentMismatch } from '../router/myna.ts'
import { licenceIds } from '../router/licence.ts'
import { cardExpiry } from '../router/renewal.ts'

const vehicles = {
  auto: ['普通車', '乗用車', '自動車', '車', 'クルマ', 'バイク', 'オートバイ', '一般原付', '自動二輪'],
  bicycle: ['自転車', 'ペダル式自転車'],
  small: ['特定小型原付', '特定小型原動機付自転車'],
  unclear: ['区分が不明', '車種が不明'],
}
const bars = {
  clear: ['除外なしと確認済み', '除外基準に当たらないと確認済み'],
  excluded: ['除外に該当', '除外事由あり'],
  unclear: ['未確認'],
}
export const licenceReplies: Record<string, Record<string, string[]>> = {
  'liccarry.vehicle': vehicles,
  'liccarry.carried': {
    paper: ['従来の免許証', '免許証原本', '従来の免許証だけ', '免許証の原本'],
    my: ['マイナ免許証', 'マイナ免許証の現物', 'マイナ免許証だけ'],
    both: ['両方とも現物', '両方', '2枚とも', '2枚とも手元にある'],
    image: [
      '写真だけ',
      '写真',
      'スマホの写真',
      'スクショだけ',
      '画像だけ',
      'コピーだけ',
      'スマホだけ',
      'アプリだけ',
    ],
    blank: ['未登録のカードだけ', '未連携のマイナンバーカード'],
    none: ['どちらもない', '何もない', 'どちらも忘れた', '家に忘れた', '忘れた', '手元にない'],
    unclear: ['現物か不明'],
  },
  'licshow.demand': {
    article: ['道路交通法67条1項と確認した', '道路交通法67条2項と確認した', '67条の1項か2項'],
    incident: ['警察官から事故を理由に', '交通事故で警察官から', '事故で警察から'],
    private: ['店員', '個人から', '店から', '警察官以外', '民間の人'],
    none: ['提示要求なし', '求められていない'],
    unclear: ['理由が不明'],
  },
  'licshow.need': {
    yes: ['必要と確認済み', '必要と認めたと確認済み'],
    no: ['不要と明示された', '必要ないと明示'],
    unclear: ['必要性は未確認'],
  },
  'licreissue.form': {
    paper: ['従来の免許証', '従来型のみ', '従来の免許証だけ', '普通の免許証のみ', '紙の免許証だけ'],
    both: ['2枚持ち', '2枚', '従来とマイナ', '両方'],
    my: ['マイナだけ', 'マイナ免許証だけ', 'マイナ免許証のみ'],
    inactive: ['失効', '免停中', '取消済み'],
    unclear: ['種類が不明'],
  },
  'licreissue.reason': {
    lost: ['なくした', '紛失', '盗難', '落とした', '盗まれた', '失くした'],
    damage: ['破損', '割れた', '汚れ', '汚損'],
    ic: ['ICチップの記録が壊れた', '記録が毀損'],
    update: ['変更届出済み', '記載事項変更済み'],
    photo: ['写真', '写真変更', '顔写真変更', '写真を変えたい'],
    condition: ['条件が付いた', '条件が変わった'],
    other: ['公安委員会が認めた'],
    unclear: ['理由が不明'],
  },
  'licfound.situation': {
    replaced: ['再交付後', '再交付の後', '再交付後に見つかった'],
    before: ['申請前で有効', '申請前に発見し有効'],
    lapsed: ['免許が失効', '失効した', '免許が失効した'],
    revoked: ['取消し', '取り消された'],
    spent: ['免許証だけ期間満了'],
    unclear: ['申請中', 'よくわからない'],
  },
  'licaddress.change': {
    address: ['住所変更', '引越', '引っ越し', '引越し', '転居', '住所が変わった'],
    name: ['名字', '氏名変更', '名前', '改姓', '姓が変わった'],
    domicile: ['本籍地', '本籍変更', '本籍が変わった'],
    other: ['ほかの項目', '住所と本籍のどちらか不明'],
  },
  'licaddress.link': {
    identity: ['ワンストップ適用済み', '住所変更に適用済み', '氏名変更に適用済み'],
    registry: ['本籍のオンライン変更済み', '本籍手続済み'],
    none: ['未連携', '利用していない', '申込なし', '申込んでいない'],
    unsure: ['申込中', '連携状況が不明', '証明書が失効'],
  },
  'licquit.state': {
    active: ['有効で停止なし', '有効で免停なし', '有効で停止中でもない'],
    suspension: ['免停中', '免許停止中', '効力停止中'],
    annul: ['取消済み', '取り消された'],
    expired: ['失効した', '失効済み', '失効'],
    unclear: ['免許の状態は不明'],
  },
  'licquit.bar': {
    none: ['全部該当なしと確認済み', '除外なしと確認済み'],
    limit: ['停止基準に該当', '取消基準に該当'],
    novice: ['初心運転者の除外基準に該当'],
    young: ['若年者の除外基準に該当'],
    unknown: ['基準が不明', '未確認'],
  },
  'licpartial.former': {
    large: ['大型', '大型一種', '大型免許'],
    mid: ['中型', '中型一種', '中型免許'],
    semi: ['準中型', '準中型免許'],
    ordinary: ['普通', '普通一種', '普通免許'],
    heavy: ['大型特殊', '大特', '大型特殊一種'],
    bigbike: ['大型二輪', '大型二輪免許'],
    bike: ['普通二輪', '普通二輪免許'],
    bigbus: ['大型二種', '大型2種'],
    bus: ['中型二種', '中型2種'],
    taxi: ['普通二種', '普通2種'],
    heavysecond: ['大型特殊二種', '大型特殊2種'],
    towsecond: ['牽引二種', 'けん引二種', '牽引2種'],
    other: ['表にないと確認済み'],
    unclear: ['種類が不明'],
  },
  'licproof.endType': {
    returned: ['全部返納', '全部自主返納', 'すべて自主返納', '全部取り消した'],
    expired: ['失効', '更新せず失効', 'うっかり失効'],
    partial: ['一部返納', '一部取消し', '原付だけ残した'],
    sanction: ['取消処分', '行政処分で取消し'],
    unclear: ['経緯が不明'],
  },
  'licproof.span': {
    inside: ['5年以内', '5年以内と確認済み'],
    beyond: ['5年超', '5年を超えた', '5年より長い'],
    unclear: ['境目が不明'],
  },
  'licproof.current': {
    none: ['受けていない', 'なし', 'ない', '免許なし', '今はない'],
    active: ['受けている', 'あり', '再取得した', '持っている'],
    unclear: ['未確認'],
  },
  'licproof.bar': {
    none: ['該当なしと確認済み', '除外なしと確認済み'],
    excluded: ['除外に該当', '除外事由あり'],
    unclear: ['未確認'],
  },
  'licagain.gap': {
    short: ['半年以内', '半年ちょうど', '6ヶ月以内', 'ちょうど6か月'],
    middle: ['6か月超1年以内', '半年超1年以内', '1年ちょうど'],
    long: ['1年超3年以内', '3年ちょうど'],
    old: ['3年超', '3年より長い'],
    unclear: ['期間が不明', '失効日が不明'],
  },
  'licagain.cause': {
    timely: ['理由確認済みで解消後1か月以内'],
    ended: ['解消後1か月超', '解消から1か月超'],
    absent: ['特に事情なし', '理由なし', 'うっかり', '忘れただけ', '単なる失念'],
    old: ['2001年6月19日以前から'],
    unclear: ['継続中', '未確認', '理由が不明'],
  },
  'licagain.bar': bars,
  'licagain.training': {
    ready: ['1年以内に全部完了', '1年以内に完了と確認済み'],
    pending: ['未了', 'まだ', '済んでいない', '講習が未了'],
    unclear: ['時期が不明'],
  },
  'lictemp.class': {
    regular: ['普通自動車', '普通免許'],
    semi: ['準中型免許'],
    mid: ['中型免許'],
    large: ['大型免許'],
    narrow: ['二輪のみ', '一般原付だけ', '普通自動車等は運転できない'],
    unclear: ['限定が不明'],
  },
  'licerasure.event': {
    revoked: ['取り消し', '取消し', '免許取消'],
    expired: ['失効', '免許が失効', '失効した'],
    suspended: ['106条の4の停止'],
    ended: ['記録だけ満了'],
    other: ['いずれもなし'],
    unclear: ['状態が不明'],
  },
  'licerasure.kept': {
    yes: ['返納していない', '未返納'],
    surrendered: ['法定の返納先に返納済み'],
    unclear: ['返納先が不明'],
  },
  'lictemp.bar': bars,
  'licshow.vehicle': vehicles,
  'licaddress.form': {
    paper: ['従来の免許証', '従来型のみ', '従来の免許証だけ', '普通の免許証のみ', '紙の免許証だけ'],
    both: ['2枚持ち', '2枚', '従来とマイナ', '両方'],
    my: ['マイナだけ', 'マイナ免許証だけ', 'マイナ免許証のみ'],
    unclear: ['種類が不明'],
  },
  'lictemp.gap': {
    short: ['半年以内', '半年ちょうど', '6ヶ月以内', 'ちょうど6か月'],
    middle: ['6か月超1年以内', '半年超1年以内', '1年ちょうど'],
    unclear: ['期間が不明', '失効日が不明'],
    later: ['1年超', '1年より長い'],
  },
  'licpartial.ask': {
    large: ['大型', '大型一種', '大型免許'],
    mid: ['中型', '中型一種', '中型免許'],
    semi: ['準中型', '準中型免許'],
    ordinary: ['普通', '普通一種', '普通免許'],
    heavy: ['大型特殊', '大特', '大型特殊一種'],
    bike: ['普通二輪', '普通二輪免許'],
    bus: ['中型二種', '中型2種'],
    taxi: ['普通二種', '普通2種'],
    other: ['表にないと確認済み'],
    unclear: ['種類が不明'],
    small: ['小型特殊', '小特'],
    moped: ['原付', '原付免許', '一般原付'],
    tow: ['牽引', 'けん引', 'けん引免許'],
  },
}

// Only exact durations supplied as facts. A birthday, a distance to the
// next renewal or "about six months" does not fix the legal period.
export function licenceElapsed(id: string, key: string, s: string) {
  if (!((key === 'gap' && (id === 'licagain' || id === 'lictemp')) || (key === 'span' && id === 'licproof')))
    return
  const match =
    /^(?:ちょうど)?(?:(半)年|([1-9]\d?)年(?:([1-9]|1[01])(?:カ|ヶ|箇|か)月)?|([1-9]\d{0,2})(?:か|カ|ヶ|箇)月)(?:ちょうど|経過|経ちました|経った)?$/.exec(
      s,
    )
  if (!match) return
  const months = match[1] ? 6 : Number(match[2] ?? 0) * 12 + Number(match[3] ?? match[4] ?? 0)
  if (key === 'span') return months === 60 ? undefined : months < 60 ? 'inside' : 'beyond'
  return months <= 6
    ? 'short'
    : months <= 12
      ? 'middle'
      : id === 'lictemp'
        ? 'later'
        : months <= 36
          ? 'long'
          : 'old'
}
function one(q: string, choices: Record<string, RegExp>) {
  const hits = Object.keys(choices).filter((k) => choices[k].test(q))
  return hits.length === 1 ? hits[0] : undefined
}
function holder(q: string) {
  if (/(?:従来|普通)の免許証/.test(q) && /マイナ免許証/.test(q) && !/2枚持ち|両方持って/.test(q)) return
  if (/(?:だけ|のみ)(?:を)?(?:持ち歩|持っていけば|携帯|残)/.test(q)) return
  return one(q, {
    my: /マイナ免許証(?:だけ|しか|のみ)(?:で|です|を|保有|持|に|な|の|しか|[。、]|$)/,
    both: /2枚持ち|2枚とも保有|両方持って/,
    paper: /(?:従来|これまで|普通)の免許証(?:だけ|のみ|しか)|従来型(?:のみ|だけ)/,
  })
}
function exactPeriod(q: string, id: string, proof: boolean) {
  if (
    /(?:約|ほぼ|およそ|だいたい|くらい|ぐらい|近く|ほど|以上|以内|未満|前後|程度|目前|経ちそう|経ったら|か月半|頃|半ば|予定|別の|場合)/.test(
      q,
    )
  )
    return
  const m =
    /(?:失効(?:した日|した|して|後)?|期限切れ(?:になって)?|自主返納(?:した日|した|後|して)?|返納(?:後|して))(?:から|で)?(?:すでに|既に|もう)?((?:[1-9]\d?年(?:[1-9]\d?(?:か|カ|箇|ヶ)月)?|[1-9]\d{0,2}(?:か|カ|箇|ヶ)月|半年))(?=経過|経ち(?:ます|ました)|経った|です|[。、?]|$)/.exec(
      q,
    )
  if (!m || /\d|半年/.test(q.replace(m[0], '')) || (!proof && /返納/.test(m[0]))) return
  return licenceElapsed(id, proof ? 'span' : 'gap', m[1])
}
export function licenceFacts(id: string, question: string): Facts | undefined {
  if (!licenceIds.has(id)) return
  const out: Facts = {}
  const raw = question.normalize('NFKC'),
    q = raw.replace(/\s+/g, '')
  if (
    !q ||
    /\d\s+\d/.test(raw) ||
    /ではな|じゃな|でもな|でなく|でない|してい?な|しない|忘れていな|否定|とは限ら|ませんでした|したくない|のでな|未定|場合分け|例えば|たとえば|まだ先|[~〜]|[0-9]から[0-9]|かもしれ|訂正|どちらか|または|あるいは|違います|わからな|分からな|について比較|2人|二人|夫婦|兄弟|父と|母と|父は.+母|友人|家族と|代理人/.test(
      q,
    )
  )
    return out
  const take = (key: string, v: string | undefined) => {
    if (v) out[key] = v
  }
  if (id === 'liccarry' || id === 'licshow') {
    take(
      'vehicle',
      one(q, {
        auto: /(?:自動車(?:等)?|普通車|バイク|一般原付|乗用車)(?:を?運転|で(?:運転|走行)|に乗|です|の運転)|(?:^|[、。?！!]|今日|明日|今から|すぐ|通勤で|今夜)車を運転/,
        bicycle: /(?<!原動機付|電動)自転車(?:を運転|で(?:運転|走行|免許証)|に乗|の運転)/,
        small: /特定小型(?:原動機付自転車|原付)(?:を運転|に乗|で運転)/,
      }),
    )
    if (
      /電動|ペダル付き|(?<!特定小型)原動機付自転車|キックボード|モペット|バイクと|車と|自転車と|事故|ぶつか|ひかれ|接触|はねら|乗せてもら|同乗|助手席|運転しない|所有|相手の|レンタルを予約/.test(
        q,
      )
    )
      delete out.vehicle
    if (id === 'liccarry')
      take(
        'carried',
        one(q, {
          none: /免許証(?:を)?(?:自宅|家)に(?:置き忘れ|忘れ)(?:た|ました|てきた|てしま)/,
          image:
            /(?:スマホの写真|写真|画像|スクショ|コピー|アプリ)(?:しかない|しか持っていない|だけです|だけ持って)|(?:携帯|スマホ|スマートフォン|アプリ).{0,20}(?:保存|撮影).{0,18}(?:スマートフォン|スマホ|携帯電話|端末|画像|アプリ)(?:等)?(?:を)?(?:携帯するだけ|だけ|のみ)|(?:免許情報|免許証)(?:の写真|の画像)?を(?:スマホ|スマートフォン)に保存.{0,14}(?:スマホ|画像|アプリ)だけ/,
          both: /両方の現物を(?:携帯している|持っています)/,
        }),
      )
    if (/マイナ|2枚|両方/.test(q) && out.carried === 'none') delete out.carried
  }
  if (id === 'licreissue' || id === 'licaddress') take('form', holder(q))
  if (id === 'licreissue') {
    if (out.form !== 'my')
      take(
        'reason',
        one(q, {
          lost: /紛失し(?:た|ました|て)|(?:免許証|免許)(?:を|が)(?:なくし|失くし|無くし|落とし|盗まれ)(?:た|て|ました)/,
          damage: /破損し(?:た|て|ました)|免許証(?:が|を)(?:割れ|汚れ|破れ|汚し)(?:た|て|ました)/,
          photo: /写真(?:を)?(?:変更し|変え|替え)たい/,
        }),
      )
    if (
      (out.reason === 'lost' && mynaIntent(q).lost) ||
      /見つか|発見|再交付後|(?:紛失し|落とし|失くし|汚し|なくし|盗まれ|破損し)た(?:場合|ら)|身分証/.test(q)
    )
      delete out.reason
  }
  // A list such as "住所・氏名・本籍の変更" is not an answer to which
  // one changed. Check independent mentions before attaching the verb.
  if (
    id === 'licaddress' &&
    [/住所|引[っき]?越|転居/, /改姓|氏名|名前|苗字|名字/, /本籍/].filter((p) => p.test(q)).length === 1
  )
    take(
      'change',
      one(q, {
        address: /住所(?:地)?(?:変更|を変更|が変わ|の変更)|引[っき]?越(?:し|した|す|しま)|転居し/,
        name: /改姓|(?:氏名|名前|苗字|名字)(?:変更|を変更|が変わ|の変更)/,
        domicile: /本籍(?:地)?(?:変更|を変更|が変わ|の変更)/,
      }),
    )
  if (id === 'licaddress') {
    const m = mynaIntent(q)
    if (
      m.address &&
      out.change === 'address' &&
      !/引っ?越|転居|市(?:区町村|町村).{0,12}住所(?:だけ|を|が|の)(?:変|変更)/.test(q)
    )
      delete out.change
    if (!/本籍|ほかにも|同意を変更|同意内容を変更/.test(q) && consentMismatch(q)) {
      take('change', /住所(?:だけ|のみ)/.test(q) ? 'name' : 'address')
      if (!out.form || out.form === 'my') take('link', 'none')
    }
    if (m.origin && !/住所|氏名|改姓|引越|転居/.test(q)) take('change', 'domicile')
  }
  if (id === 'licfound')
    take(
      'situation',
      one(q, {
        replaced: /再(?:交付|発行)(?:を受けた|した|の)?後.{0,16}(?:見つかった|見つかりました|発見|出てきた)/,
        lapsed: /免許(?:は|が)失効し(?:た|ました)/,
        revoked: /免許が取り消され(?:た|ました)/,
      }),
    )
  if (id === 'licquit')
    take(
      'state',
      one(q, {
        suspension: /(?:今|現在)?(?:免停中|免許停止中)(?:です|で、|[。]|$)/,
        expired: /免許(?:は|が)(?:すでに|もう)?失効し(?:た|ました)/,
        annul: /免許が取り消され(?:た|ました)/,
      }),
    )
  if (id === 'licpartial') {
    const part = one(q, {
      ordinary: /普通(?:自動車)?免許(?:を|の|から)/,
      large: /大型(?:自動車)?免許(?:を|の|から)/,
      mid: /(?<!準)中型(?:自動車)?免許(?:を|の|から)/,
      semi: /準中型(?:自動車)?免許(?:を|の|から)/,
      bigbike: /大型二輪(?:車)?免許(?:を|の|から)/,
      bike: /普通二輪(?:車)?免許(?:を|の|から)/,
    })
    take('former', part)
    take(
      'ask',
      one(q, {
        moped: /原付(?:免許)?だけ(?:を|は)?残/,
        ordinary: /普通(?:自動車)?(?:免許)?だけ(?:を|は)?残/,
        small: /小型特殊(?:免許)?だけ(?:を|は)?残/,
        bike: /普通二輪(?:免許)?だけ(?:を|は)?残/,
      }),
    )
  }
  if (id === 'licproof') {
    take(
      'endType',
      one(q, {
        returned: /(?:すべて|全て|全部)(?:の免許を|を)?自主返納し(?:た|ました|て)/,
        expired: /失効(?:して|した|から|後|しました)/,
        partial: /一部返納した|一部取消し後/,
        sanction: /行政処分で取り消された/,
      }),
    )
    take('span', exactPeriod(q, id, true))
  }
  if (id === 'licagain' || id === 'lictemp') {
    take('gap', exactPeriod(q, id, false))
    if (
      id === 'licagain' &&
      /単なる失念|理由はありません|更新を忘れただけ/.test(q) &&
      !/(?:入院|海外|病気|特別な事情|やむを得な)/.test(q)
    )
      out.cause = 'absent'
    if (id === 'lictemp' && !/限定|二種|2種|と(?:準?中型|大型|普通|二輪)(?:自動車)?免許/.test(q))
      take(
        'class',
        one(q, {
          regular: /普通(?:自動車)?免許/,
          large: /大型(?:自動車)?免許/,
          semi: /準中型(?:自動車)?免許/,
          mid: /(?<!準)中型(?:自動車)?免許/,
        }),
      )
  }
  if (id === 'licerasure' && !cardExpiry.test(q))
    take(
      'event',
      one(q, {
        revoked: /運転免許(?:は|が|を)取り消された/,
        expired: /免許(?:証)?(?:は|が)失効し(?:た|ました)/,
      }),
    )
  return out
}
