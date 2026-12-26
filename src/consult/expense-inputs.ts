import { type Facts, type Rule, fieldError } from '../engine.ts'
import { costKinds, expenseIds } from '../router/health-expenses.ts'
import { yenAmount } from './plan/salary-input.ts'
import { medicalItems } from '../rules/health-expenses.ts'

const check = ['未確認', 'わからない', '不明', '分かりません', '確認中', 'どちらでもない']
export const expenseReplies: Record<string, Record<string, string[]>> = {
  'medotc.action': {
    done: [
      '本人が受けた',
      '対象の健診を受けた',
      '職場の定期健診を受けた',
      'インフルエンザの予防接種を受けた',
    ],
    family: ['家族だけ', '家族のみ', '妻だけ', '子どもだけ'],
    none: ['受けていない', '取組なし', 'していない', 'いいえ'],
    check,
  },
  'medfile.filing': {
    manual: ['添付しない', '領収書だけ', '明細のみ', '領収書から記入'],
    full: ['全額を対象の通知で添付', '全部を通知で添付'],
    part: ['一部のみ通知を添付', '一部だけ添付'],
    missing: ['通知が使えず領収書から記入'],
    check: [...check, '電子申告', 'e-Tax', 'e-tax'],
  },
  'medvisit.mode': {
    public: ['電車', 'バス', '公共交通機関', '電車とバス', '鉄道', '地下鉄'],
    taxi: ['タクシー', 'タクシー代'],
    car: ['駐車代', '駐車場代', 'ガソリン代', '自家用車のガソリン代'],
    check,
  },
  'medvisit.necessity': {
    patient: ['治療に必要', '治療のため', '本人の通常の通院'],
    child: ['必要な付き添い', '子どもの通院に必要な付き添い'],
    personal: ['お見舞い', '帰省', '見舞い'],
    check,
  },
  'medvisit.alternative': {
    available: ['はい', '利用できた', '使えた', '使えました'],
    unable: ['利用できなかった', '使えなかった', 'いいえ'],
    check,
  },
  'meditem.item': {
    drug: ['風邪薬', '薬', '医薬品', '市販薬'],
    bed: ['個室', '差額ベッド', '個室代'],
    dental: ['矯正', '歯の矯正'],
    meal: ['食事代', '病院食', '入院中の食費'],
    care: ['付添料', '付き添い料'],
  },
  'meditem.basis': {
    required: ['対象例', '対象例に該当', '対象例に該当し、通常必要な範囲'],
    other: ['対象外の例', '対象外の例に該当'],
    check: [...check, 'どちらか分からない・ほかの例'],
  },
}
export function itemLabels(facts: Facts) {
  const item = String(facts.item)
  if (!Object.hasOwn(medicalItems, item)) return
  const [label, required, other] = medicalItems[item as keyof typeof medicalItems]
  return { label: label + 'の目的や支払先', choices: { required, other, check: 'ほかの状況・未確認' } }
}
const money = String.raw`(?:[0-9零〇一二三四五六七八九十百千万億]+(?:,[0-9零〇一二三四五六七八九十百千万億]+)*(?:円|万|億))`
// Positive, explicitly labelled yen amounts only. Leave alternatives, ranges,
// monthly figures and someone else's costs out of the annual calculation.
const past =
  /(?:去年|昨年|一昨年|前年|来年|翌年|(?:19\d\d|20(?!26)\d\d|令和(?!8|八)[\d一二三四五六七九十]+|平成[\d一二三四五六七八九十]+)年分)/
const ambiguous =
  /(?:何人か|別の人|例として|たとえば|例えば|仮に|仮定|もしも|目標|訂正|間違え|ではなく|じゃなく|変更前|変更後|見込|家族の合計|世帯|夫婦合算|まだ払|未払い|未確定|立替|立て替|年分不明|未精算|支払予定|予定額|支払う予定|概算額|(?:妻|親|夫|父|母|友人|子供|子ども|勤務先)(?:が|の)(?:負担|総所得|年収|支払|払|購入|対象額|医療費)|年間換算|毎月|月々|月額|月あたり|うろ覚え|概算で)/
const trailing =
  /^(?:[0-9一二三四五六七八九〇零十百千万億.円%半~〜−ー+-]|(?:か|や|と|または|又は|、|,|\/|ないし)\d+(?!年)|[〜～]|ずつ|前後|程度|ほど|ぐらい|くらい|あたり|未満|以下|以上|以内|超|を超|足り|不足|から|しか|弱|強|台|だけ増|では|じゃ|でな|にし|だったら|のとき|の場合|に減|に増|なら|引|かも|の例|の予定|予定|の見込|を予定)/
function only(s: string, patterns: Record<string, RegExp>) {
  const hits = Object.entries(patterns).filter(([, r]) => r.test(s))
  if (hits.length === 1) return hits[0][0]
}
export function expenseFacts(rule: Rule, text: string): Facts | undefined {
  const id = rule.id
  if (!expenseIds.has(id)) return
  const s = text.normalize('NFKC').replace(/\s/g, '')
  const facts: Facts = {}
  if (!s || /ではなく|じゃなく|ではありませ|以外の話|を除いて/.test(s)) return facts
  if (id === 'medvisit') {
    const mode = only(s, {
      taxi: /タクシー(?:代|料金|で(?:の)?通院|に乗|を利用|を使|で病院)/,
      public: /(?:電車|バス|地下鉄)(?:代|料金|賃|に乗|で(?:の)?通院|で病院)/,
      car: /(?:ガソリン(?:代|費)|駐車(?:代|料金|場代))/,
    })
    if (mode && !/代行|相乗り|会社の|利用せず|使わず|(?:使って|乗って)いない/.test(s)) facts.mode = mode
  }
  if (id === 'meditem') {
    const kind = only(s, costKinds)
    if (kind) facts.item = kind
  }
  if (
    id === 'medotc' &&
    !past.test(s) &&
    !/なら|の場合|としたら|とき|仮に|として|他人|例えば|本人も|私も|自分も|本当|そうです|本人は対象/.test(s)
  ) {
    if (
      /(?:家族|親|妻|夫|子(?:ども|供)?)(?:だけ|のみ)(?:が)?(?:定期)?(?:健診|健康診断|予防接種)を受け(?:た|ました)/.test(
        s,
      ) &&
      /(?:自分|私|本人)(?:が|は|の)?(?:対象の|一定の)?(?:取組|取り組み)(?:は|が|を)?(?:ない|なし|無し|していない|していません|ありません)/.test(
        s,
      ) &&
      !/(?:自分|私|本人).{0,10}(?:受けた|行った|した|済み|接種し|実施)/.test(s)
    )
      facts.action = 'family'
  }
  if (past.test(s) || ambiguous.test(s) || /\d\s+\d/.test(text.normalize('NFKC'))) return facts
  function value(key: string, words: string) {
    const phrase =
      '(?:' + words + ')(?:の?年計|の?合計(?:額)?|の?金額)?(?:は|が|=|:|を)?(?:年間|年額|年に|年)?'
    const hits = [...s.matchAll(new RegExp(phrase + '(' + money + ')', 'g'))]
    if (hits.length !== 1) return
    const hit = hits[0],
      left = s.slice(0, hit.index).slice(-9)
    if (
      /(?:月(?:の|額)?|月間|昨年度の|仮の|およそ|だいたい|概ね|凡そ|約|一部の|手取りの|ほかの|別の|他の|未払(?:い)?(?:の)?|(?:家族|親|父|母|妻|夫|子|子ども|子供|友人)の)$/.test(
        left,
      ) &&
      key !== 'unrelated'
    )
      return
    if (trailing.test(s.slice(hit.index + hit[0].length))) return
    const parsed = yenAmount(hit[1])
    if (parsed !== undefined && !fieldError(rule.fields[key], parsed)) facts[key] = parsed
  }
  if (id === 'medcost') {
    value('incomeTotal', '総所得金額等|医療費控除の明細書の所得金額の合計額')
    if (
      !/(?:補てん|補填|補塡|保険金).{0,5}(?:未確定|分から|不明)|複数の医療費|(?:そのほか|ほか|他|別|追加分|未集計)(?:の|にも|に|は)(?:対象)?(?:医療費|通院費|入院費|病院代)(?:は|が|を)?[\d零〇一二三四五六七八九十百千]/.test(
        s,
      )
    )
      value(
        'netMedical',
        /(?:保険金|補てん|補填|補塡|給付)(?:金)?(?:は|が)?(?:なし|ない|無し|ありません)/.test(s)
          ? '(?<!給付の)対象医療費|(?<!の)医療費(?!控除)|医療費の自己負担額'
          : '(?:補てん後|補填後|補塡後|保険金等?を(?:差し)?引いた後|差し?引き?後)の?(?:対象)?医療費|医療費の補(?:てん|填|塡)後(?:の額)?',
      )
  } else if (id === 'mednet') {
    value(
      'coveredCost',
      '(?:保険金|給付)(?:金)?(?:の)?対象(?:に(?:なった|なる)|の)?(?:入院費|医療費|費用)|入院費(?:用)?',
    )
    value('benefit', '入院給付金|入院保険金|(?<!入院)保険金(?:等)?|補(?:てん|填|塡)額')
    value(
      'unrelated',
      '(?:ほかの|他の|別の|そのほかの|それ以外の)(?:補(?:てん|填|塡)後の?)?(?:対象)?(?:医療費|通院費)',
    )
  } else if (id === 'medotc') {
    value(
      'otcPaid',
      '(?:補てん後の?|補填後の?|補塡後の?)?(?:特例の)?(?:対象薬|対象医薬品|特定一般用医薬品等|対象の医薬品|対象の市販薬)(?:の?購入費(?:用)?|代)?',
    )
    if (
      /(?:補てん|補填|補塡|保険金|給付金)(?:額|金|の額)?(?:が|は|で|:|=)?(?:[0-9一二三四五六七八九十百千]|あり|ある|未確定|不明|受けた)/.test(
        s,
      ) &&
      !/(?:補てん|補填|補塡)後の?(?:特例の)?(?:対象薬|対象医薬品|特定一般用医薬品等|対象の医薬品|対象の市販薬)/.test(
        s,
      )
    )
      delete facts.otcPaid
  } else if (id === 'mednotice') {
    value('listed', '医療費通知(?:の(?:記載)?額|額)?|通知額|お知らせの額')
    value(
      'actual',
      '(?:年内|年中|そのうち|2026年中)?(?:に)?実際に(?:支払った|払った)(?:費用|額|金額)|実際の支払(?:い)?(?:額)?|実費',
    )
    value(
      'outsideNotice',
      '(?:通知外|通知にない|通知以外|通知に載らない)(?:の)?(?:対象)?(?:分|支出|費用|医療費|通院費)?',
    )
  }
  return facts
}
