import type { Facts } from '../engine.ts'
import { renewalIds } from '../router/renewal.ts'
import { calendar, normalizeDates } from './dates.ts'
export const renewalReplies: Record<string, Record<string, string[]>> = {
  'renewwindow.channel': {
    local: ['地元', '地元で更新', '住所地', '住所地で更新', '住所地の都道府県', '住民票のある県'],
    paper: ['従来の免許証で経由申請', '紙で経由申請', '経由申請で従来の免許証'],
    my: ['経由地で書換え', 'マイナで経由書換え'],
  },
  'renewterm.category': {
    excellent: ['優良', '今回優良', '優良です'],
    ordinary: ['一般', '今回一般', '一般です'],
    other: ['初回', '初回更新', '違反', '違反運転者', '初回更新者'],
    unknown: ['通知がない', 'はがきがない', '通知を見ていない'],
  },
  'renewterm.renewal': {
    usual: ['通常', '普通の更新', '通常更新', '通常の更新', '更新期間内'],
    special: ['特例', '特例更新', '期間前', '期間前更新'],
  },
  'renewsenior.equivalent': {
    no: ['例外なし', '該当なし', '認定講習なし', '例外に当たらない'],
    yes: ['例外を確認済み', '法定例外に該当', '公安委員会で例外確認済み'],
  },
  'renewmind.exempt': {
    none: ['免除なし', '免除対象外', '免除に当たらない'],
    reviewed: ['免除確認済み', '免除を確認済み', '免除対象と確認済み'],
  },
  'renewskill.vehicleClass': {
    vehicle: ['普通', '普通車', '普通免許', '普通自動車免許', '準中型', '中型', '大型', '普通免許あり'],
    narrow: ['原付だけ', '二輪だけ', '大型特殊のみ', '二輪のみ', '原付のみ', '二輪と原付だけ'],
  },
  'renewskill.trigger': {
    yes: ['対象通知あり', '対象と通知された', '技能検査の対象通知が来た'],
    no: ['対象違反なし確認済み', '対象違反なしと確認済み', '該当する違反なし確認済み'],
  },
  'renewaway.notice': {
    excellent: ['優良', '優良運転者', '優良の通知'],
    ordinary: ['一般', '一般運転者', '一般の通知'],
    other: ['初回', '初回更新', '違反運転者', '初回更新者'],
    missing: ['通知なし', 'はがきなし', '紛失', 'ハガキを紛失', 'はがきがない'],
  },
  'renewaway.limit': {
    none: ['どちらもない', 'どちらもなし', '該当なし', '条件も失効もない'],
    physical: ['身体条件で対象外と確認済み'],
    reinstated: ['前回失効して再取得', '前回再取得'],
  },
  'renewaway.operation': {
    plain: ['更新だけ', '更新のみ', '変更なし'],
    address: ['住所変更', '氏名変更', '改姓', '記載事項変更'],
    reissue: ['再交付', '再発行'],
    alter: ['持ち方を変更', '保有形態変更', '組み合わせ未定'],
    retainMy: ['マイナ免許証だけにする', '2枚からマイナだけに'],
    retainPaper: ['従来の免許証だけにする', '2枚から従来だけに'],
    addCard: ['2枚持ちに変更', '2枚に増やす'],
    relink: ['再交付のカードに記録', '紛失後の再記録'],
  },
  'renewearly.reason': {
    abroad: ['海外旅行', '海外赴任', '海外出張', '留学', '海外留学', '海外転勤'],
    care: ['病気療養', '病気で入院', 'けがの療養', '療養中'],
    detained: ['法令による拘束'],
    obligation: ['やむを得ない用務と確認済み'],
    nature: ['積雪で交通困難', '高波で交通困難'],
    other: ['いずれにも当たらないと確認済み'],
  },
  'renewearly.difficult': {
    yes: ['受けられない', '難しい', '困難', '期間中は受けられない'],
    no: ['受けられる', '受けられます', '期間中に行けます'],
  },
  'renewpair.requested': {
    both: ['両方', 'どちらも', '2枚', '2枚とも'],
    paper: ['従来だけ', '従来の免許証のみ'],
    card: ['マイナだけ', 'マイナ免許証のみ'],
  },
  'renewpair.timing': {
    same: ['一緒', '同時', '同時申請', '同時に申請'],
    split: ['別の日', '別々', '別々に申請', '別の日に申請'],
  },
  'renewexpire.held': {
    paper: ['従来のみ', '従来だけ', '従来の免許証のみ'],
    my: ['マイナのみ', 'マイナだけ', 'マイナ免許証のみ'],
    both: ['両方', '2枚', '二枚持ち', 'どちらも'],
  },
  'renewexpire.completed': {
    paper: ['従来だけ', '従来の免許証だけ'],
    my: ['マイナだけ', 'マイナ免許証だけ'],
    both: ['両方', '2枚とも更新済み'],
    none: ['どちらもしてない', '更新していない', '更新なし', '未更新', 'どれもなし'],
  },
}
const ageFields = new Set([
  'renewterm.renewAge',
  'renewsenior.deadlineAge',
  'renewskill.deadlineAge',
  'renewmind.deadlineAge',
])
export function renewalAgeField(id: string, key: string) {
  return ageFields.has(id + '.' + key)
}
export function renewalAgeReply(key: string, text: string) {
  const m =
    /^(?:(?:満了日(?:時点)?|誕生日)(?:に|で|は)?)?(?:満)?(\d{2,3})(?:歳|才)?(?:になる|になります|です)?$/.exec(
      text,
    )
  if (
    !m ||
    (key === 'renewAge' && text.includes('満了日')) ||
    (key === 'deadlineAge' && text.includes('誕生日'))
  )
    return
  const age = Number(m[1])
  if (age < 16 || age > 115 || String(age) !== m[1]) return
  return key === 'renewAge'
    ? age <= 70
      ? 'through70'
      : age === 71
        ? 'at71'
        : 'over71'
    : age < 70
      ? 'young'
      : age < 75
        ? 'senior'
        : 'elder'
}
// A single licence of either kind → two has the same answer whichever
// card the applicant starts with. The reverse transition depends on which
// card remains. Do not guess a direction from plans still being considered.
function cardCountChange(q: string) {
  if (
    !/経由|住所地以外|県外|他県/.test(q) ||
    /未定|決めて|にするか|にしようか|やめ|予定はな|迷[いっ]|悩|たくな|しな|しませ|するつもりはな|ではな|じゃな|でなく|でない|選べな|不要|見送|考えてい?な|保持したまま|据え置|除[いく]|のまま|わからな|分からな|再交付|紛失|記載事項|氏名変更|住所変更|訂正|家族|夫婦|親子|別件|[2二]人|[~〜]/.test(
      q,
    )
  )
    return
  const single =
    /(?:(?:従来の)?免許証(?:のみ|だけ)(?:又は|または|か|もしくは|若しくは)マイナ免許証(?:のみ|だけ)|(?:どちらか|いずれか)?(?:1|一)枚(?:だけ)?)(?:を?(?:持ってい|保有してい)|から|持ち(?:から|です))/
  const both =
    /(?:免許証(?:と|及び|および)マイナ免許証(?:の[2二]枚)?|[2二]枚|両方)(?:を?(?:持ってい|保有してい)|持ち|から)/
  const toBoth =
    /(?:[2二]枚(?:持ち)?|両方)(?:に(?:す|し|でき|変更)|へ(?:の変更|変更)|を(?:持つ|保有す|所持す))/
  const toOne =
    /(?:いずれか|どちらか)(?:片方|一方|[1一]枚)(?:だけ)?(?:に|へ)(?:保有(?:状況|形態)を?)?(?:変更|でき|する|し[たて])/
  const gain = single.exec(q),
    lose = both.exec(q)
  const pair = toBoth.exec(q),
    one = toOne.exec(q)
  if (gain && pair && gain.index < pair.index && !one && !/したくない|できなければ/.test(q)) return 'addCard'
  if (!gain && lose && one && lose.index < one.index && !pair) return 'alter'
}
// A present age, colour of the card or a birthday in a birth year cannot
// establish the age on the statutory date or the next driver category.
export function renewalFacts(id: string, question: string): Facts | undefined {
  if (!renewalIds.has(id)) return
  if (/\d\s+\d/.test(question.normalize('NFKC'))) return {}
  const q = normalizeDates(question.normalize('NFKC').replace(/\s/g, ''))
  const out: Facts = {}
  if (id === 'renewaway' && q) {
    const change = cardCountChange(q)
    if (change && !/両親|父と|母と|双方|場合分け|仮に|取り消|違います|かもしれ|だったら|不確か/.test(q))
      out.operation = change
  }
  if (
    !q ||
    /ではな|じゃな|でなく|でない|を除|除い|以外の人|未定|または|夫婦|両親|父と|母と|2人|二人|双方|場合分け|仮に|取り消|違います|訂正|かもしれ|だったら|わからな|不確か|[~〜]|から\d{1,3}歳/.test(
      q,
    )
  )
    return out
  // A planned trip can identify the reason. It does not establish that the
  // applicant is unable to attend throughout the ordinary renewal window.
  if (
    id === 'renewearly' &&
    /(?:海外(?:赴任|旅行|留学|出張|転勤|渡航)|国外滞在)(?:の?(?:ため|予定)|で)(?:に|のため|、)?(?:日本の|国内の?|運転)?免許(?:証)?(?:の|を)?.{0,9}(?:更新|前倒し)/.test(
      q,
    ) &&
    !/中止|キャンセル|別の人|同僚|子ども|父親|母親|入院|病気|更新できないわけ/.test(q)
  )
    out.reason = 'abroad'
  const ages = q.match(/\d+(?:歳|才)/g) ?? []
  if (ages.length === 1) {
    const key = id === 'renewterm' ? 'renewAge' : 'deadlineAge'
    const m =
      key === 'renewAge'
        ? /(?:今回|更新年|更新の年|更新時|有効期限直前|満了直前|期限直前)(?:の)?誕生日(?:当日)?(?:に|で|は)(?:満)?(\d{2,3}(?:歳|才))(?!以上|以下|未満|前|頃|ごろ|超|なら|くらい|ぐらい)/
        : /(?:更新期間(?:の)?満了日|有効期限(?:の)?(?:最終日|当日)?|有効期間(?:の)?満了日|満了日)(?:の?時点)?(?:で|に|は|が)(?:満)?(\d{2,3}(?:歳|才))(?!以上|以下|未満|前|頃|ごろ|超|なら|くらい|ぐらい)/
    const age = m.exec(q)?.[1]
    const result = age && renewalAgeReply(key, age)
    if (result && renewalAgeField(id, key)) out[key] = result
  }
  if (id === 'renewwindow') {
    const dates = q.match(/\d{4}(?:年|\/|-)\d{1,2}(?:月|\/|-)\d{1,2}日?/g) ?? []
    if (
      dates.length === 1 &&
      /(?:今回|更新年|更新の年|満了直前|期限直前|有効期限の直前)(?:の)?誕生日(?:は|が|:)\d{4}/.test(q) &&
      !/(?:生まれ|生年月日|ごろ|頃|年前|日から|日まで|以降|以前)/.test(q)
    ) {
      const date = calendar(dates[0], '')
      if (date && date >= '2022-01-01' && date <= '2027-12-31') out.anniversary = date
    }
    if (
      /住所地(?:の都道府県)?で(?:通常)?更新(?:する|します|したい|する予定|[。?、]|$)/.test(q) &&
      !/経由|他県|県外|住所地以外|他の都道府県|引[越っ]/.test(q)
    )
      out.channel = 'local'
  }
  if (
    id === 'renewaway' &&
    !/決めてい?な|にするか|にしようか|悩|迷っ|だけ(?:へ|に).{0,18}だけ(?:へ|に)|変更しない|予定はない|選べな|どちら|または|又は|か迷|いずれ|しない|未定|再交付.{0,8}(?:可能|受けた場合)|一方だけ/.test(
      q,
    )
  ) {
    const targets = [
      [
        'retainMy',
        /(?:2枚|両方).{0,15}(?:から|をやめ|ですが|です。|で、).{0,8}マイナ免許証(?:のみ|だけ|1枚)(?:へ|に)/,
      ],
      [
        'retainPaper',
        /(?:2枚|両方).{0,15}(?:から|をやめ|ですが|です。|で、).{0,8}従来の免許証(?:のみ|だけ|1枚)(?:へ|に)/,
      ],
      ['addCard', /(?:1枚|従来の免許証(?:だけ|のみ)|マイナ免許証(?:だけ|のみ)).{0,18}2枚持ち(?:へ|に)/],
      ['relink', /紛失.{0,20}再交付(?:された|を受けた)(?:個人番号|マイナンバー)カードに免許情報を記録したい/],
    ] as const
    const options = targets.filter(([, p]) => p.test(q))
    if (options.length === 1 && !/氏名変更|住所変更/.test(q)) out.operation = options[0][0]
  }
  if (id === 'renewterm' || id === 'renewaway') {
    const groups = q.match(/優良|一般運転者|一般(?=です|と記載|[、。?]|$)|初回|違反運転者/g)
    const group =
      /(?:今回の)?(?:更新通知|はがき|ハガキ|葉書|更新連絡書)(?:に|は|には|の区分は)(?:「)?(優良|一般|初回|違反運転者)(?:運転者|更新者)?(?:」)?(?:です|と(?:記載|書|あり)|[。、?]|$)/.exec(
        q,
      )?.[1]
    if (group && groups?.length === 1)
      out[id === 'renewterm' ? 'category' : 'notice'] =
        group === '優良' ? 'excellent' : group === '一般' ? 'ordinary' : 'other'
    if (
      id === 'renewterm' &&
      /通常の?更新(?:期間内)?(?:です|します|[。、]|$)/.test(q) &&
      !/期間前|前倒し|特例|失効/.test(q)
    )
      out.renewal = 'usual'
  }
  return out
}
