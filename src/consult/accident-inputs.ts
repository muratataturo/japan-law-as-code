import { fieldError, type Rule, type Facts } from '../engine.ts'
import { accidentIds } from '../router/accident.ts'
import { yenAmount } from './plan/salary-input.ts'

// Confirm the legal character, route, single workplace and absence of pay
// separately. A day count alone does not settle any of those facts.
export function accidentFacts(rule: Rule, s: string, facts: Facts) {
  const id = rule.id
  if (!accidentIds.has(id)) return
  function put(key: string, v?: number | string) {
    if (v !== undefined && rule.fields[key] && !fieldError(rule.fields[key], v) && !Object.hasOwn(facts, key))
      facts[key] = v
  }
  if (
    /例え?ば|たとえば|仮定|予定|見込|想定|おそらく|未定|かもしれ|どうか不明|比較|同僚|知人|別の事故|他の人|妻(?:の|が|は|にも|です|。)|夫(?:の|が|は|にも|です|。)|友達|以前の|前回の|去年|昨年|[0-9]日(?:間)?(?:から|〜|~|か|または|と|や)[0-9]|[0-9]円(?:か|または|と|や)[0-9]/.test(
      s,
    )
  )
    return
  if (
    id === 'accassist' &&
    /退職後も|退職後に(?:も)?(?:引き続き|続けて)|退職しても|退職済み|辞めた後も/.test(s) &&
    /労災|業務災害|通勤災害/.test(s) &&
    /給付|補償|請求|受け|療養|継続/.test(s) &&
    !/退職後に(?:負傷|けが|怪我|事故)|退職していな|事業主証明|未加入|拒否|断ら|退職後も働/.test(s)
  )
    put('difficulty', 'retired')
  if (
    id === 'accassist' &&
    /労災|業務災害|通勤災害/.test(s) &&
    /(?:事業主|会社|事業所|雇い主|勤務先)(?:から|に|が|の|は|に対して)?(?:労災(?:保険)?(?:申請|請求)?の?)?(?:事業主の?)?証明(?:書|欄)?(?:が|を|は)?(?:得られ(?:な|ません)|もらえ(?:な|ません)|貰え(?:な|ません)|してくれ(?:な|ません)|拒(?:否され|まれ)|断られ|してもらえ(?:な|ません))/.test(
      s,
    ) &&
    !/場合|とき|なら|だとしたら|だとすると|たら|仮に|らしい|かも|ないか|ませんか|ないとは|ないのでは|ないわけ|ないことは|ないことも|なくない|という話|ことも|ではな|わけでは|できた|もらえた|もらいました|拒否されな|拒まれな|断られな|解決|未加入|未手続|退職|診断書|医師|病院|離職票|退職証明|休業損害|証明書の再発行|と思|得られなかったら|もらえなかったら|ほかの会社|他社/.test(
      s,
    )
  )
    put('difficulty', 'refused')
  const commute = /通勤災害(?:で(?!すか|しょう|はない)|による|と認定|とされた|のため)/.test(s)
  const work = /業務災害(?:で(?!すか|しょう|はない)|による|と認定|とされた|のため)/.test(s)
  if (
    commute !== work &&
    !/(?:業務災害|通勤災害).{0,18}(?:業務災害|通勤災害)|ではな|でなく|にならず|否定|認められず|認めてくれな|かどうか|業務外|かもしれ/.test(
      s,
    )
  )
    put('incident', commute ? 'commute' : 'work')
  if (id === 'accdays' || id === 'injuryreport') {
    const days = [
      ...s.matchAll(
        /(?:休業(?:日数|期間)?(?:は|が|:|を)?|全休(?:は|が)?)(\d{1,4})日(?:間)?|(?<![.\d年月,約])(\d{1,4})日(?:間)?(?:の|を)?(?:全休|休業|(?:会社|仕事)を休(?:んだ|んで)|休(?:んだ|んで))/g,
      ),
    ]
    if (
      days.length === 1 &&
      !/休業手当|会社都合|育休|育児休業|有休|有給|入院日数|傷病手当金|出勤日数|産休|半日勤務|[0-9一二三四五六七八九]日(?:は|だけ)?(?:働い|出勤|勤務)|部分休業|一部就労|(?:\d+)日(?:間)?(?:以上|以下|未満|超|ほど|ぐらい|位|前後|程度|目|分|半|ずつ|だけでは|ではなく)|約\d+日/.test(
        s,
      )
    ) {
      put(id === 'accdays' ? 'lostDays' : 'awayDays', Number(days[0][1] ?? days[0][2]))
    }
  }
  const exact = (re: RegExp) => {
    const found = [...s.matchAll(re)]
    if (
      found.length !== 1 ||
      /台|円(?:以上|以下|ほど|程度|から|くらい|未満|超|前後|を超え|増|減|では|じゃ)|だいたい/.test(s)
    )
      return
    return yenAmount(found[0][1])
  }
  if (id === 'accpay' || id === 'accdays') {
    const y = exact(/(?:休業)?給付基礎日額(?:が|は|:|=)?(\d[\d,]*万?\d*)円/g)
    if (!/最低|最高|限度|年金給付|仮の|平均|日額の例|賃金として/.test(s)) put('dailyBasis', y)
  }
  if (id === 'accbase')
    put(
      'priorWages',
      exact(
        /(?:直前|過去|前)3(?:か|カ|箇|ヶ)月(?:間|分)?の?(?:対象)?賃金(?:総額|の?合計)(?:が|は|:)?(\d[\d,]*万?\d*)円/g,
      ),
    )
  if (id === 'acccharge' && !/窓口|自己負担額|一部負担額/.test(s))
    put('careTotal', exact(/(?:療養費|治療費)(?:の?総額|の?合計)(?:は|が|:)?(\d[\d,]*万?\d*)円/g))
  if (id === 'accclaim') {
    const kinds = [
      ['care', /療養費|治療費/],
      ['absence', /休業(?:補償)?給付/],
      ['disability', /障害(?:補償)?給付/],
      ['survivors', /遺族(?:補償)?給付/],
      ['funeral', /葬祭料|葬祭給付/],
      ['nursing', /介護(?:補償)?給付/],
    ] as const
    // A claim period may be requested alongside a different benefit's paperwork.
    // Keep coordinated benefits together when the period is shared.
    const subjects = s
      .split(/[。?!;]+|(?<=(?:手続き?|手続き?方法|請求方法|申請先|請求先|給付額|計算方法))と/)
      .filter((v) => /請求期限|申請期限|時効|いつまで|何年/.test(v))
    const focus = subjects.length === 1 && kinds.some(([, re]) => re.test(subjects[0])) ? subjects[0] : s
    const matches = kinds.filter(([, re]) => re.test(focus))
    if (/未支給|特別支給金|ではなく|を除く|によらず|だけでいい|はいらない|以外|または|どちらか/.test(s))
      return
    if (matches.length === 1) put('claimType', matches[0][0])
    else if (matches.length > 1) {
      const ids = matches.map(([id]) => id).join(' ')
      put('claimType', ids === 'survivors funeral' ? 'death' : ids === 'care absence' ? 'treatment' : 'all')
    } else if (/一覧|全(?:て|部|種類)|各種|それぞれ|すべて/.test(s)) put('claimType', 'all')
  }
}
export const accidentReplies: Record<string, Record<string, string[]>> = {
  'acccover.workerCase': {
    employee: ['適用事業の労働者'],
    part: ['適用事業のアルバイト', '適用事業のパート'],
    unsure: ['業務委託', '自営', '公務員', '不明'],
  },
  'acccover.injuryCause': {
    task: ['会社の指示の作業が原因', '業務が原因'],
    site: ['会社の設備が原因'],
    private: ['私的行為のみ'],
    unsure: ['原因不明', '不明'],
  },
  'commuteway.journey': {
    ordinary: ['就業のため自宅と職場の間を合理的な経路で往復', '通常の通勤経路'],
    business: ['移動自体が業務', '移動そのものが業務'],
    other: ['仕事と無関係', '私用の外出'],
    unsure: ['不明', '分からない'],
  },
  'commuteway.stop': {
    direct: ['直行', '直帰', '寄り道はしていない', '寄り道なし'],
    minor: ['ささいな行為'],
    returning: ['必要最小限の寄り道から経路に復帰後'],
    during: ['日用品を買っている間', '逸脱中'],
    private: ['遊びの寄り道', '娯楽のため'],
    unsure: ['不明', '分からない'],
  },
  'accmed.incident': {
    work: ['業務災害', '業務上の災害'],
    commute: ['通勤災害'],
    unsure: ['分からない', '不明'],
  },
  'accmed.careSite': {
    designated: ['労災指定', '労災指定病院', '労災病院', '指定病院'],
    other: ['やむを得ず指定外を受診'],
    mistaken: ['健康保険を使った', '健康保険で払った'],
    unsure: ['分からない', '不明'],
  },
  'accdays.absence': {
    full: ['全日働けず無給', '全日休業で賃金なし', '全日療養で無給', '全休で無給'],
    part: ['有給を含む', '半日勤務あり', '賃金あり'],
    unsure: ['複数就業', '不明', '分からない'],
  },
  'accdays.payment': {
    amount: ['金額も', '計算したい', '試算する', '金額も試算'],
    count: ['日数', '日数だけ', '日数のみ'],
  },
  'accpay.benefitDay': {
    eligible: ['4日目以降の全休で無給', '4日目以降で賃金なしの全休'],
    waiting: ['最初の3日の全休で無給', '待期期間中の全休で賃金なし'],
    special: ['半日勤務', '有給', '一部就労'],
    unsure: ['不明', '分からない'],
  },
  'accbase.wageCase': {
    standard: ['2026年8月以降で月末締めの月給制の通常の3か月'],
    other: ['時給', '時給制', '日給', '日給制'],
    unsure: ['分からない', '不明'],
  },
  'acccharge.firstPayment': {
    both: ['第三者行為なしで療養給付と初回の休業給付あり'],
    outside: ['休業給付なし', '療養給付なし'],
    third: ['第三者行為', '第三者による事故'],
    settled: ['同じ事故で納付済み'],
    unsure: ['不明', '分からない'],
  },
  'acccharge.workerHealth': {
    regular: ['日雇特例ではない', '該当しない'],
    special: ['日雇特例', '日雇特例被保険者'],
    unsure: ['分からない', '不明'],
  },
  'accclaim.claimType': {
    death: ['葬祭料と遺族給付', '遺族給付と葬祭料'],
    treatment: ['療養費と休業給付', '休業給付と療養費'],
    all: ['全部', '一覧', 'すべて'],
    care: ['立て替えた治療費', '立替分', '療養費'],
    absence: ['休業給付', '休業補償給付'],
    disability: ['障害給付', '障害補償給付'],
    survivors: ['遺族補償給付', '遺族給付'],
    funeral: ['葬祭料', '葬祭給付'],
    nursing: ['介護給付', '介護補償給付'],
    unsure: ['不明', '分からない'],
  },
  'accassist.difficulty': {
    refused: ['証明拒否', '証明してくれない'],
    unregistered: ['強制適用なのに未手続'],
    retired: ['退職後', 'すでに退職'],
    assistance: ['自分で手続が困難'],
    unsure: ['不明', '分からない'],
  },
  'injuryreport.reportCase': {
    death: ['労働災害で死亡', '死亡事故'],
    injury: ['就業中のけがで生存', '仕事中のけがで生存'],
    unsure: ['不明', '分からない', '通勤中の事故'],
  },
  'accdays.incident': {
    work: ['業務災害', '業務上の災害'],
    commute: ['通勤災害'],
    unsure: ['分からない', '不明'],
  },
}
