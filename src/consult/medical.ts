import type { Facts, Rule } from '../engine.ts'
import { readReply } from './reply.ts'

// Only the labels of the two age bands may contain 未満 or 以上.
// Keep ranges on the headcounts ambiguous. Eligibility and the treatment
// of the birthday month are still questions for the person to confirm.
export function childLabels(input: string) {
  return input
    .normalize('NFKC')
    .replace(
      /(?<!\d)3歳未満(?:の(?:人数|子ども|子供|子))?(?=(?:は|が|:)?[〇零一二三四五六七八九十\d]+人)/g,
      '区分3歳の誕生月までの人数',
    )
    .replace(
      /(?<!\d)3歳以上(?:の(?:支給対象児童|支給対象|人数))?(?=(?:は|が|:)?[〇零一二三四五六七八九十\d]+人)/g,
      '区分3歳の誕生月を過ぎた支給人数',
    )
}

export function medicalFacts(rule: Rule, s: string, facts: Facts, today: string) {
  if (rule.area !== '医療・介護' && rule.area !== '子育て') return
  const id = rule.id
  if (/別の人|別件|妻の|夫の|前の会社|うろ覚え|訂正|仮定|見込|おそらく/.test(s)) {
    for (const key of Object.keys(facts)) delete facts[key]
    return
  }
  if ((id === 'sick' || id === 'maternity') && /傷病手当/.test(s) && /出産手当|産休手当/.test(s))
    delete facts.average
  function fill(key: string, re: RegExp) {
    if (Object.hasOwn(facts, key)) return
    const matches = [...s.matchAll(re)]
    if (matches.length !== 1) return
    const [hit] = matches
    const after = s.slice(hit.index + hit[0].length)
    if (
      /^(?:[.\d半]|超|以上|未満|以下|ほど|くらい|ぐらい|強|弱|前後|を除|から\d|か\d|と\d|ずつ|目|程度|ごろ|頃|以降|以前)/.test(
        after,
      )
    )
      return
    const r = readReply(rule, key, facts, hit[1], today)
    if (r.kind === 'answer') facts[key] = r.value
  }
  if (id === 'childmonth' && !/年金|給料|給与|支払日|入金済|何年|昨年|前年/.test(s))
    fill('coveredDay', /(?<!\d)(\d{4}年\d{1,2}月)分/g)
  if (
    id === 'sick' &&
    !/有休だけ|実働|通算|断続|合計|1日おき|出勤|予定|希望/.test(s) &&
    (s.match(/\d+日/g) ?? []).length === 1
  )
    fill('absent', /(?:連続(?:で)?|続けて)(\d+日)(?:間)?(?:休ん|休業|働け|欠勤|労務不能)/g)
  if (id === 'voluntary' && !/通算|合計|希望|予定|前職/.test(s))
    fill(
      'continuous',
      /(?:退職前に?|健康保険に?|健保に?)?(?:継続加入|連続加入)(?:が|は|期間は?)?(\d+(?:か|カ|ヶ|箇)月)/g,
    )
  if (id === 'baby' && !/養子|別の子|きょうだい|上の子|予定だった|第\d子|兄弟|他に|予定では/.test(s)) {
    fill('infants', /(?<![\d第])(\d+人)(?:を)?(?:同時に)?(?:出産した|産んだ|産みました)/g)
    if (!/人|三つ子|単胎|一人/.test(s) && /(?:^|[、。でに])双子(?:を出産|を産|の出産育児一時金)/.test(s))
      facts.infants = 2
  }
  if (
    id === 'carecover' &&
    (s.match(/\d+歳/g) ?? []).length === 1 &&
    !/予定|来[年月週]|今度|これから|将来|仮に|もし|来たら|去年|昨年|当時|家族|両親|[父母夫妻]が|退職時|[0-9]年前|(?:の|た|る)(?:とき|時|場合|ら|人)|なった例|想定|仮定|誤り|例え?ば|なったわけではな/.test(
      s,
    )
  ) {
    fill(
      'age',
      /(?:^|私は|私が|今年|今月|先月|今日|昨日|先日|このたび|この度|[、。])(?:満)?(65歳)(?=にな(?:りました|った)(?!ら)|(?:の誕生日)?を迎え(?:た|ました)|の誕生日が(?:き|来)ました)/g,
    )
  }
  if (
    (id === 'seniorcover' || id === 'carecover') &&
    (s.match(/\d+歳/g) ?? []).length === 1 &&
    !/予定|誕生日|生まれ|定年|退職時|来年|受給開始|父の|母の|あと\d/.test(s)
  )
    fill(
      'age',
      /(?:^|私は|今は?|現在は?|教えてください。)(?:満)?(\d{1,3}歳)(?=です|で、|、|。|の(?:会社員|無職|学生|人)|で(?:後期高齢者|介護保険))/g,
    )
}
