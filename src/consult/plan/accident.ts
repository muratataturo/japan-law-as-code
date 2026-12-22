import { fareClaim, injurySick } from '../injury-guides.ts'
import { accidentIds } from '../../router/accident.ts'
export function accidentScope(q: string, topics: Map<string, string>, withheld: string[], notices: string[]) {
  const drop = (id: string) => {
    if (topics.delete(id)) withheld.push(id)
  }
  const overlap = injurySick(q)
  if (overlap) drop('sick')
  if (![...topics.keys()].some((id) => accidentIds.has(id))) return
  if (
    /特別加入|一人親方|自営業|フリーランス|個人事業主|国家公務員|地方公務員|船員(?:法|保険|の)|労災保険の対象外/.test(
      q,
    ) &&
    !/雇用契約あり|雇用関係がある|民間の会社員|別件|一方で/.test(q)
  ) {
    for (const id of accidentIds) drop(id)
    notices.push(
      '民間で雇用される労働者の基本例を扱っています。特別加入や公務災害、船員などの適用関係を先に確認してください。',
    )
    return
  }
  if (
    /医療費控除|交通費の確定申告|保険金の税金/.test(q) &&
    !/労災になる|通勤災害の対象|何日分|労災申請|寄り道|通勤経路/.test(q)
  ) {
    drop('commuteway')
    drop('acccover')
  }
  if (
    topics.has('commuteway') &&
    ['accmed', 'accdays', 'accassist', 'accclaim', 'accpay', 'acccharge'].some((id) => topics.has(id)) &&
    !/通勤(経路|方法)|労災(?:の対象|はどう|が使|を使|になる|ですか|かどうか)|通勤災害(?:になる|の対象|の適用|と認め|ですか|になるか|に当た|扱い|\?|って)|合理的|経路|ルート|寄り?道|逸脱|中断|遠回り|会社に届|通勤中の事故は労災/.test(
      q,
    )
  )
    drop('commuteway')
  if (overlap && !/何日分|何割|何日目|待期|給付額|計算|最初の|いつから|いくら/.test(q)) {
    drop('accdays')
    drop('accpay')
  }
  if (fareClaim.test(q) && !/治療費|診療費|医療費|受診した病院|労災指定|健康保険/.test(q)) {
    drop('accmed')
    if (!/労災の対象|労災かどうか|労災になる|労災に当たる/.test(q)) drop('acccover')
    if (!/経路|寄り道|通勤災害に|通勤経路|労災になる/.test(q)) drop('commuteway')
  }
  if (
    topics.has('accbase') &&
    /給付基礎日額(?:は|が|=|:)?[0-9]/.test(q) &&
    !/日額(?:の|を|は|が)?(?:計算|算定|正し|合って|求め|最低|最高)|賃金総額|月給/.test(q)
  )
    drop('accbase')
  if (
    topics.has('commuteway') &&
    !/配達中|業務(?:中|上)|仕事中|就業中|会社内|勤務中|バイト中|作業中|別件|別の事故/.test(q)
  )
    drop('acccover')
  if (
    topics.has('commuteway') &&
    /救護|救急車|119番|110番|警察|逃げた|現場を離れ|けが人|怪我人|損害賠償|過失割合|示談|自賠責|任意保険|保険会社|事故証明|車両保険|自転車保険|修理代|治療後|治療終了|症状固定|後遺障害|慰謝料/.test(
      q,
    ) &&
    !/通勤災害|通勤経路|寄り?道|労災(?:になる|が使え|の対象|の適用|に当た|扱い|ですか|かどうか)/.test(q)
  )
    drop('commuteway')
  if (
    topics.has('acccover') &&
    /休憩(?:時間)?中/.test(q) &&
    !/休憩.{0,6}(?:何分|必要|長さ)|何分.{0,5}休憩/.test(q)
  )
    drop('break')
  if (
    topics.has('accdays') &&
    /(?:有給|年休|有休)/.test(q) &&
    !/付与|残日数|何日もら|有給.{0,6}(?:何日|いつから|いつまで)|出勤率|勤務年数|別件/.test(q)
  )
    drop('leave')
  if (topics.has('accbase') && !/時給換算|最低賃金|時給に|時間額|時給に直/.test(q)) drop('wage-conversion')
  if (
    topics.has('injuryreport') &&
    !/(?:休業|補償)(?:補償)?給付|待期|会社が補償|何日分|最初の[3三]日|休業補償は|労災の休業補償/.test(q)
  )
    drop('accdays')
  if (topics.has('accclaim') && !/健康保険の給付|傷病手当金|出産手当金/.test(q)) drop('benefitlimit')
  if (topics.has('accdays') && topics.has('accpay') && !/(?<!基礎)日額|1日(?:分|あたり|当たり)/.test(q))
    drop('accpay')
  if (
    topics.has('acccover') ||
    topics.has('commuteway') ||
    topics.has('accmed') ||
    topics.has('accdays') ||
    topics.has('accassist')
  ) {
    if (topics.size > 1 && /事故|けが|骨折|転倒|転ん|負傷|怪我|労災になる|労災か|通勤災害に/.test(q))
      notices.push(
        '労災に当たるかは、経路・勤務状況と事故との関係を調べて労働基準監督署長が決定します。給付や金額は条件を満たす場合の目安です。',
      )
  }
  if (
    topics.has('accbase') &&
    /(?:20(?!26)\d{2}|令和(?!8)\d+)年|(?:昨年|去年|一昨年)|(?:事故|受傷|けが|負傷)(?:日|は|が|発生日|したのは|をしたのは)?(?:2026年|令和8年)?0?[1-7]月|(?:^|[^\d])[1-7]月(?:に|の|で)(?:事故|受傷|けが|負傷)/.test(
      q,
    )
  ) {
    drop('accbase')
    notices.push('この給付基礎日額の計算は、2026年8月から基準日までに発生した事故に限っています。')
  }
  if (/損害賠償|示談|過失割合|慰謝料/.test(q))
    notices.push('損害賠償や示談、過失割合や他の保険との精算はこの判定に含みません。')
}
