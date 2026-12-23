import type { Facts } from '../engine.ts'
import { employerIds } from '../router/employer.ts'
import { calendar, normalizeDates } from './dates.ts'

const retirement = ['退職日', '通常の退職', '退職した日', '離職日から']
const lost = ['資格喪失日', '資格を失った日', '喪失日を確認した']
const start = ['資格取得日を確認した', '普通の入社', '通常の取得', '資格取得日']
export const employerReplies: Record<string, Record<string, string[]>> = {
  'jobenter.basis': { normal: start, review: ['雇用保険が対象か不明', '加入日が不明'] },
  'jobexit.basis': { leaving: retirement, lost, review: ['退職か不明', '特殊な退職'] },
  'hirein.basis': { normal: start, review: ['任意継続', '年齢の特例', '資格が不明'] },
  'hireout.basis': { leaving: retirement, lost, review: ['同日得喪', '年齢到達', '退職か不明'] },
  'jobshift.basis': {
    other: ['同じ会社の別の適用事業所', '同一事業主の別の適用事業所', '別の適用事業所へ転勤'],
    same: ['同じ適用事業所', '同じ事業所内の配置換え', '適用事業所は同じ'],
    review: ['転籍', '出向', '会社が変わる', '事業所が不明'],
  },
  'jobletter.request': {
    want: ['離職票が必要', '本人が希望', '本人が希望する'],
    silent: ['申出なし', '特に希望を聞いていない', '何も言っていない'],
    decline: ['離職票はいらない', '本人が不要と言った', '本人が希望しない'],
    after: ['添付せずに提出後に請求', 'あとから請求されたが添付していない'],
    filed: ['離職証明書を提出済み', '添付済みで再度請求'],
    review: ['再交付', '省略の特例'],
  },
}
function letter(text: string): Facts {
  if (
    /後(?:日|から|で|にな)|あとから|あとで|今度は|やっぱり|後になって|今は|提出済|再交付|再発行|既に|すでに|以前|取消|取り消|変更|訂正|(?:と言って|だと|では|じゃ)な|(?:ない|不要)(?:こと|わけ|とも|かどうか)|不要(?:と|か|だ)?(?:言われ|言って|聞いて|決まって|なのか|ですか)|希望するか|(?:とは?|と)(?:言っ|いっ|伝え|聞い|申し出|回答し)(?:て)?(?:い?な|ま(?:せ|しょ))|(?:希望しない|不要|いらない)(?:かも|らしい|そう|ようだ)/.test(
      text,
    )
  )
    return {}
  const no =
    /(?:本人|社員|退職者|従業員|離職者)(?:から|が|は|も)(?:離職票(?:の交付|の発行)?(?:を|は|が)?|「離職票(?:を|は|が)?)(?:希望し(?:ない|ません|ていない)|不要|いらない|要らない)|(?:本人|社員|退職者|従業員|離職者)(?:から|が|は)(?:離職票.{0,5})?不要と(?:明示|明言|回答|申し出)|離職票(?:の交付)?を希望しない(?:社員|本人|従業員|退職者)|離職票(?:は|が)不要と明示/.test(
      text,
    )
  const want =
    /(?:本人|社員|退職者|従業員|離職者)(?:から|が|は)離職票(?:の交付|の発行)?(?:を|は|が)?(?:希望し(?:ます|てい(?:る|ます))|希望する|欲しい)/.test(
      text,
    )
  if (
    no === want ||
    /な(?:い|く)わけ|では[なあ]|[?？]と言|いらない[?？]|不要[?？]|希望しない[?？]|[一二三四五六七八九\d]人|二人|もう一人|だったら|しないか|仮に/.test(
      text,
    )
  )
    return {}
  if (want) return { request: 'want' }
  const ages = [...text.matchAll(/(\d+)歳/g)]
  const a = ages[0]
  if (
    a &&
    ages.length === 1 &&
    +a[1] <= 130 &&
    !/現在|今は|来年|以上|未満|以下|前後|未達|夫|妻|親|配偶者|子ども|子供|誕生|もうすぐ|見込み|翌年|歳に/.test(
      text,
    ) &&
    (/(?:離職|退職)(?:日|の日|時|のとき|したとき)(?:の年齢)?(?:が|に|で|は|:)?$/.test(
      text.slice(0, a.index),
    ) ||
      /^(?:で|の時に?)(?:退職|離職)/.test(text.slice((a.index ?? 0) + a[0].length)))
  )
    return { request: 'decline', age: +a[1] }
  return { request: 'decline' }
}
export function employerFacts(id: string, question: string): Facts | undefined {
  if (!employerIds.has(id)) return
  const text = normalizeDates(question.normalize('NFKC').replace(/\s/g, ''))
  if (!text) return {}
  if (id === 'jobletter') return letter(text)
  if (
    /(?:翌|前)日(?:付|に|が|から)|予定|見込み|(?:退職|入社|転勤|離職|資格取得|資格喪失)(?:は)?(?:しな|しませ|していな|しない|せず|じゃ|では|でな|かも|しそう|したら|らし)|延期|取り消|ではなく|でなく|じゃなく|としたら|未定|同日得喪|再雇用|任意継続|資格取得届出確認|事実か|誤り|間違|契約変更|死亡|最終出勤|変わ|確定していない|不明|かわから|か分から|かどうか/.test(
      text,
    )
  )
    return {}
  const tokens = [
    ...text.matchAll(
      /(?<![\d.\/-])(?:\d{4}年\d{1,2}月\d{1,2}日|\d{4}-\d{1,2}-\d{1,2}|\d{4}\/\d{1,2}\/\d{1,2})(?![\d.\/-])/g,
    ),
  ]
  if (
    tokens.length !== 1 ||
    /(?:\d{1,2}月\d{1,2}日|昨日|明日|今日|先月|来月|翌月|\d{1,2}\/\d{1,2})/.test(
      text.replace(tokens[0][0], ''),
    )
  )
    return {}
  const { 0: raw, index = 0 } = tokens[0]
  const eventDay = calendar(raw, '')
  if (!eventDay) return {}
  const before = text.slice(0, index),
    after = text.slice(index + raw.length)
  const last =
    /(?:退職|離職)(?:日|年月日)(?:は|が|の|:)?$/.test(before) ||
    /^(?:付け?[でに]?|に|で|をもって)?(?:退職|離職)(?!証明|票|金|届|したのでは|理由)/.test(after)
  const loss =
    /資格喪失(?:日|年月日)(?:は|が|の|:)?$/.test(before) ||
    /^(?:付け?[でに]?|に|で)?資格喪失(?!届|証明|手続|の届)/.test(after)
  const gained =
    /(?:資格取得(?:日|年月日)|入社日)(?:は|が|の|:)?$/.test(before) ||
    /^(?:付け?[でに]?|に|で)?(?:入社|資格取得)(?!届|証明|手続|の届)/.test(after)
  const moved = /転勤日(?:は|が|の|:)?$/.test(before) || /^(?:付け?[でに]?|に|で)?転勤(?!届)/.test(after)
  if ([last, loss, gained, moved].filter(Boolean).length !== 1) return {}
  if (id === 'jobshift' && moved) return { eventDay }
  const job = /雇用保険|雇保/.test(text),
    social = /健康保険|厚生年金|健保|社会保険|社保/.test(text)
  // A qualification date documented for one plan is not evidence of the other's date.
  if (job && social && (loss || (gained && !/入社/.test(text)))) return {}
  if (id === 'jobenter' || id === 'hirein') return gained ? { eventDay } : {}
  return last ? { basis: 'leaving', eventDay } : loss ? { basis: 'lost', eventDay } : {}
}
