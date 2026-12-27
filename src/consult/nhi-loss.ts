import type { Facts } from '../engine.ts'
import { yen } from '../router/inputs.ts'
import { calendar, normalizeDates } from './dates.ts'
import { quantityWords, smallNumbers } from './numbers.ts'

export const lossReplies: Record<string, Record<string, string[]>> = {
  'nhiloss.lossPaper': {
    regular: [
      '通常の受給資格者証',
      '一般の受給資格通知',
      '普通の受給資格者証',
      '高も特もなし',
      '高と特の表示なし',
      '通常の雇用保険受給資格者証',
      '通常の雇用保険受給資格通知',
    ],
    waiting: ['離職票', '離職票だけ', '離職票しかない', 'まだ届いていない', '申請中', '不明', 'わからない'],
    excluded: ['特', '高', '特例受給資格者', '高年齢受給資格者', '船員保険の受給者'],
    none: ['受給資格なしと決定', '受給資格なしと確定', '受給資格がないと決定済み'],
  },
  'nhiloss.lossCover': {
    member: ['市の国保', '市区町村の国保', '国保に加入', '国保加入中', '今は国保', '国民健康保険に入った'],
    work: ['職場の健康保険', '任意継続', '会社の健康保険', '会社の健保', '社保', '家族の扶養'],
    back: ['再加入', '国保に入り直した', '再び国保', '国保に再加入'],
    other: ['不明', 'わからない', '国保組合', '国保税', '加入先未定'],
  },
  'nhiincome.lossBasis': {
    net: ['前年の給与所得', '給与所得', '給与所得控除後', '去年の給与所得'],
    gross: ['2025年の給与収入', '2025年の年収', '令和7年の給与収入', '令和7年分の給与収入'],
    other: ['不明', 'わからない', '年金', '手取り', '事業所得', '副業収入'],
  },
}

const unsafe =
  /ではな|じゃな|でなく|じゃなく|違(?:う|い|っ)|誤記|間違い|訂正|勘違い|未確定|かもしれ|たぶん|おそらく|多分|予定|仮に|ならば|だったら|前後|くらいの|までに離職|二人|2人|ふたり|それぞれ|夫婦|夫妻|何人|家族|妻|旦那|配偶者|夫[はがのもと]|父|母|子ども|子供|相手|友人|知人|兄|姉|親[がはのもと]|両親|親族|パートナー|従業員|同僚|部下|ケース[12]|比べ|比較|対比|別件|転記例|例えば|たとえば|以前の離職|前回|再離職|再加入|入り直|新たな受給資格|再び離職/
const ambiguous =
  /^(?:以上|以下|未満|程度|超|台|代|強|弱|頃|ごろ|くらい|ぐらい|かも|の前|の翌|以降|から|まで|前|後|以前|以後|では|でな|のはず|みたい|と聞|[～~\-−/.\d%十百千万億円]|(?:または|か|とか|や|と|、|,)\d)/
const dates = /(?<![\d/.-])(?:\d{4}年\d{1,2}月\d{1,2}日|\d{4}[-/]\d{1,2}[-/]\d{1,2})(?![\d/.-])/g
function event(q: string): Facts {
  const text = normalizeDates(q)
  if (!text) return {}
  if (
    /再就職|最終出勤|最終勤務|資格喪失日|最終在籍|退職届|失業認定|産休|誕生|生年月日|翌日|前日|前々日|翌々日|予定|昨日|今日|明日/.test(
      text,
    )
  )
    return {}
  const found = [...text.matchAll(dates)]
  if (found.length !== 1) return {}
  const hit = found[0],
    a = text.slice(0, hit.index),
    b = text.slice(hit.index + hit[0].length)
  if (/\d+月\d+日|\d+年\d+月|\d+[-/]\d+/.test(a + b) || ambiguous.test(b)) return {}
  if (
    !/(?:離職年月日|退職年月日|退職日|離職日|離職した日|退職した日)(?:は|が|:|→)?$/.test(a) &&
    !/^(?:に|付け?で|で|をもって)?(?:(?:会社都合|自己都合|契約満了|倒産|雇い?止め)で)?(?:退職(?!届|手続|金|後|者)|離職(?!票|理由|区分|コード|手続|後|者)|解雇され)/.test(
      b,
    )
  )
    return {}
  const day = calendar(hit[0], '')
  return day ? { lossDay: day } : {}
}
function status(q: string): Facts {
  const f: Facts = {}
  const clean = q
    .replace(/(?:給与所得|給与収入|年収)(?:は|が|:)?\d{5,9}円/g, '')
    .replace(/離職理由(?:の)?番号は/g, '')
  if (/雇用保険番号|支給番号|被保険者番号|証書番号|個人番号|マイナンバー|番号は|\d{5,}/.test(clean)) return f
  if (
    /離職票(?:しか(?:ない|持っていない|ありません)|だけ|のみ)|受給資格(?:者証|通知)(?:は|が)?(?:まだ|申請中|届いていない|未交付)/.test(
      q,
    )
  )
    return { lossPaper: 'waiting' }
  if (/受給資格(?:がない|なし|無し)(?:と|に)(?:決定|確定)/.test(q)) return { lossPaper: 'none' }
  if (
    /(?:資格者証|資格通知).{0,7}(?:右上|の表示|は|に)[「『【(]?(?:高|特)[」』】)]?(?:の表示|と表示|とある|と書|がある|あり|の印)/.test(
      q,
    ) &&
    !/なし|ない|ありません/.test(q)
  )
    return { lossPaper: 'excluded' }
  if (
    /(?:通常|一般|普通)の(?:雇用保険)?受給資格(?:者証|通知)/.test(q) &&
    !/特例|高年齢|高齢|船員|申請中|未交付|表示|ない|なし|ありません|未確認/.test(q)
  )
    f.lossPaper = 'regular'
  const atLeaving = q.replace(/(?:現在|今)(?:の年齢)?(?:は|が)?\d{1,3}[歳才](?!で(?:離職|退職)|の時)/g, '')
  const years = [...atLeaving.matchAll(/(?<!\d)(\d{1,3})(?:歳|才)/g)]
  if (years.length === 1) {
    const hit = years[0],
      a = atLeaving.slice(0, hit.index),
      b = atLeaving.slice(hit.index + hit[0].length),
      age = Number(hit[1])
    if (
      age <= 120 &&
      !ambiguous.test(b) &&
      (/(?:離職時|退職時|離職日|退職日|離職した日|退職した日)(?:点|当日)?(?:の(?:満)?年齢)?(?:で|は|に|:)?満?$/.test(
        a,
      ) ||
        /^(?:で|の時に)(?:退職(?!金)|解雇|離職(?!理由))/.test(b))
    )
      f.lossAge = age
  }
  const codes = [
    ...q.matchAll(
      /(?:離職(?:理由(?:の)?(?:番号|コード)?|コード)|理由コード)(?:欄|の欄|」の2桁)?(?:に|は|が|:|=)?[「『【(]?([1-9]\d)(?![\d年月日歳才万])/g,
    ),
  ]
  if (codes.length === 1 && !/どちら|何番か|未確認|不明|分から|わから|と仮定|又は|または|もしくは/.test(q)) {
    const hit = codes[0],
      b = q.slice(hit.index + hit[0].length).replace(/^[」』】)]/, '')
    if (!ambiguous.test(b) && !/^(?:番?の)?(?:欄|歳|条|ページ|文字|桁|[A-Za-z]|番目)/.test(b))
      f.lossCode = Number(hit[1])
  }
  if (
    !/職場|社保|社会保険|家族|扶養|任意継続|再就職|再度|再び|転入|転出|転居|切替|やめ|脱退|喪失|国保組合|国保税|加入予定|これから|未加入|入っていない|加入していない/.test(
      q,
    ) &&
    /(?:市区町村の|市の|区の|現在|いまは|今は|離職後|退職後)(?:国保|国民健康保険)(?:に)?(?:加入中|加入済み|加入した|入った|入っている)/.test(
      q,
    )
  )
    f.lossCover = 'member'
  return f
}
function income(q: string): Facts {
  if (
    /控除前と|合算|月給|手取り|課税所得|複数|バイト|副業|調整控除|特定支出|各年|前々|一昨|概算で|約[\d一二三四五六七八九]|見込|[0-9]円ずつ/.test(
      q,
    )
  )
    return {}
  // A civil retirement date does not itself identify the year of the salary.
  const timeContext = normalizeDates(q)?.replace(dates, '')
  if (timeContext === undefined) return {}
  const wage = /(?:給与所得(?:控除後(?:の金額)?)?(?!控除)|給与収入|年収)/g
  const labelled = q.replace(
    /(?:と|で|だと|なら|。|、)給与所得(?:を|の)?(?:どう)?(?:計算|試算|読み替え)/g,
    '',
  )
  const hit = [...labelled.matchAll(wage)]
  if (hit.length !== 1) return {}
  const kind = hit[0][0],
    a = labelled.slice(0, hit[0].index),
    b = labelled.slice(hit[0].index + kind.length)
  const last = /2025年(?:中|分)?(?:の)?$|令和(?:0?7|七)年(?:中|分)?(?:の)?$/.test(a)
  const net = kind.startsWith('給与所得')
  if (net ? !last && !/(?:前年|昨年|去年)(?:分|中)?(?:の)?$/.test(a) : !last) return {}
  if (/(?:20(?!26年度|25年)\d{2}年|令和(?!0?[78]年)\d+年|20(?:25|27)年度|来年|今年)/.test(timeContext))
    return {}
  const m =
    /^(?:が|は|:|=)?((?:\d{1,3}(?:,\d{3})+|[0-9一二三四五六七八九十百千万億〇零]+)(?:\.\d+万)?)(円?)/.exec(b)
  if (
    !m ||
    (!m[2] && !/[万億]/.test(m[1]) && m[1] !== '0') ||
    ambiguous.test(b.slice(m[0].length)) ||
    (/[億万]\d+$/.test(m[1]) && !m[2])
  )
    return {}
  const value = yen(smallNumbers(m[1]).replaceAll(',', ''))
  if (value === undefined || value > 330000000) return {}
  return net ? { lossBasis: 'net', lossSalary: value } : { lossBasis: 'gross', lossWage: value }
}
export function lossFacts(id: string, s: string): Facts {
  const raw = s.normalize('NFKC')
  if (/\d\s+\d/.test(raw)) return {}
  const q = quantityWords(raw.replace(/\s/g, ''))
  const target =
    (id === 'nhispan' || id === 'nhiloss') && /国民年金/.test(q) && /国保|国民健康保険/.test(q)
      ? q.replace(/それぞれ(?=いつ|の期間|対象)/g, '')
      : q
  if (unsafe.test(target.replace(/税金(?:は|を)?それぞれ|それぞれの税金/g, '税金'))) return {}
  if (id === 'nhispan') return event(q)
  if (id === 'nhiloss') return status(q)
  return income(q)
}
