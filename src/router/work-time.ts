// Distinguish definitions and pay components from the ceiling under a
// 36 agreement. A monthly salary alone is no request for a wage floor.
export type TimeGuide = 'pay-month' | 'pay-items' | 'pay-rounding' | 'shift-leave'
type Topic = 'weekextra' | 'hours' | 'dayoff' | 'premium' | 'paymonth'
const overtime = /(?:法定)?時間外(?:の)?(?:労働|勤務|労務)|法定外残業|法定内残業|所定外労働|法内残業|法外残業/
const holiday = /(?:所定|法定|法定外)?休日(?:の)?(?:勤務|出勤|労働)|法定休日|所定休日/
const night = /深夜(?:労働|勤務|時間帯|割増|帯)/
const meaning =
  /とは(?:ど[のん]|何|どう|どこ|いか|そもそも|$)|って(?:ど[のん]|何|どう|どこ|$)|の定義|の意味|どういう(?:日|とき|時|場合|こと|労働|勤務)|ど(?:のよう|んな)(?:な)?(?:日|とき|時|場合|労働|勤務)|どこから|いつから(?:が|を)|何を(?:指|い|言)|どの時間帯|何時から|何時まで|何時以降|どう違|何が違|の違い|違い[はがを]|区別|違うの|は同じ|使い分け|比較/
const limit = /上限|限度|規制|何時間まで|36協定|三六協定|特別条項|年[0-9]+時間|2か月平均|複数月/
const pay =
  /割り?増し?(?:賃金|給|額|手当|分|の?基礎)|残業(?:代|手当|単価)|時間外(?:労働|勤務)?(?:の)?(?:手当|単価)|休日(?:出勤|労働)?の?手当|深夜(?:労働)?の?(?:手当|割増)|時間外賃金/
const payBase =
  /算定基礎|計算の?基礎|基礎(?:額|賃金|に|と)|含め(?:る|な|ていい|ます)|算入|除外|除く|対象の?賃金|基本給だけ|何が入|通勤手当|家族手当|別居手当|子女教育手当|住宅手当|役職手当|精勤手当|一律の?手当/
const calculation =
  /計算(?:の)?(?:方法|式|の仕方|手順)|どう(?:やって)?(?:出|求|計算|算出)|算出方法|算定方法|求め方|出し方|計算.{0,4}(?:教え|知り)|残業単価|1時間あたりの賃金|1時間当たりの賃金|計算の?しかた|どのように計算/
const month =
  /月給|月額(?:賃金|給与|の給料)|月俸|月平均所定|1か月平均所定|月(?:ごと|によって|によつて|の)所定労働/
const fractions =
  /端数|[切き]り?[捨す]て|[切き]り?上げ|四捨五入|何分単位|[0-9]+分単位|[0-9]+分未満は?(?:無給|つかな|付かな)/
const fractionContext =
  /残業(?:時間|代|分)?|割り?増し?賃金|時間外(?:勤務|労働|手当)|休日労働|深夜(?:労働|勤務)/
const hoursOrUnits = /分|時間|円未満|銭|賃金|額|残業代|丸め/
const leave = /年次有給休暇|年休|有休|有給(?:休暇)?/
const shift = /シフト|勤務日が未定|所定労働日数が決ま|勤務日が決ま|勤務表/
const takeLeave = /取れ|取ら|とれ|とる|取得|消化|使[えうわい]|申請|断ら|拒否|認め|ダメ|だめ|無理|禁止/
const irrelevant =
  /翻訳|英訳|例文|意味は聞いてな|研修資料|プレゼン|調査票|映画|架空|テストデータ|就業規則のひな形|判例を探|作文|統計|英語で|外国法|米国|海外の|ドイツ|アメリカ/
const excluded =
  /とは無関係|(?:の話|の説明|は聞いて|は尋ねて|では|じゃ)(?:は)?な[いく]|を除(?:いて|く)|についてはいい|いらない|不要|興味な|関係な/
const specialty =
  /介護休業|育児休業|子の看護|育児のため|育休中|産休中|育児・介護|育児介護|医師の働き方|公務員|業務委託|雇用保険|社会保険|労災給付|平均賃金|休業手当|最低賃金の?計算用|給与所得控除|住民税の端数|消費税の端数/
const fixed = /固定残業|みなし残業|年俸|歩合|出来高|管理監督者|代替休暇|夜勤手当の支給基準|退職金の計算/
const directRate = /何[%割倍]|何パーセント|割り?増し?率|何分増し|深夜(?:手当|割増)の時間/
const explicitMinimum = /最低賃金|最賃|都道府県|地域別/
const amount =
  /いくら|幾ら|何円|試算|見積|金額|計算(?:して|した|でき|を|お願い|$)|算出(?:して|した|を|$)|(?:出し|求め|知り)たい|の額|額を|どれくらい|どのくらい|月給に加わる賃金/
const notAmount =
  /時給制|日給制|定額残業|固定(?:給の)?時間外|年俸|手取り(?:で|の)月給|未払|不払|請求|時効|最低賃金(?:違反|の計算)|平均賃金|変形労働|裁量労働|法定内残業|法内残業|管理職|船員|年少者|海外勤務|フレックスタイム|割増率だけ|金額は(?:いい|不要)|計算しない|計算不要|昼と夜の比較/
const personalAmount =
  /(?:月給|月俸|月額(?:賃金|給与))[^!?。]{0,6}\d+(?:,\d{3}|\.\d+)?(?:万|円)|\d+(?:万|万?円)の?月給|(?:残業|法定時間外|法定休日|深夜|所定)(?:労働|勤務)?(?:時間)?(?:が|は|月)?\d+(?:時間|分)/
const times = /時間外(?:労働|勤務)|法定(外|内)残業|休日(?:出勤|労働|勤務)|所定休日|法定休日|深夜労働/
const countLeave = /付与|何日|日数[はをが]|何年|出勤率|半年|6か月|6ヶ月|年5日|比例付与|繰り越/
const weekContext =
  /今週|先週|その週|同じ週|この週|[一1]週間|週(?:の|で|に|40時間|ごと|合計|当たり|あたり)|曜日別|曜日ごと|日と週|月(?:曜日?)?(?:~|〜|から|[-ー])金|(?:[月火水木金土日]曜(?:日)?(?:は|に)?[0-9]+時間.*){2}|平日.{0,10}(?:土日|土曜|日曜)/
const extraTime =
  /法定(?:時間外|外残業|外労働)|時間外(?:勤務|労働|の時間|何時間|は|を)|残業(?:代(?=は何時間分)|(?!代|単価|手当))|1日8時間.{0,10}週40時間.{0,6}(?:重複|二重)/
const durationQuestion =
  /何時間(?!まで|以下|以内|を超えたら|から|以上)|何分(?!まで|単位|ずつ)|集計|算出|計算|合わせて|数え|重複|二重|ダブ[らるっ]|合計|実働から|求めて/
function weeklyQuestion(q: string) {
  if (!weekContext.test(q) || !extraTime.test(q) || !durationQuestion.test(q)) return
  if (
    /(?:残業(?:時間)?|法定時間外|時間外労働)(?:の計算)?(?:は|が|については|の話は)?(?:不要|聞いてない|どうでも|関係な|いらな|なしで)|勤務表の作成|勤務表を作|シフトを作|(?:休日|残業)(?:代|手当)の計算(?:方法|式)だけ|睡眠時間|在留資格|学校の宿題/.test(
      q,
    )
  )
    return
  if (
    /(?:協定|上限|限度|制限|規制|違反|適法|違法|何時間(?:の)?(?:残業|時間外(?:労働)?)(?:が)?(?:でき|出来|させられ)|認められ|許さ|可能|まで[可許]|副業の許可|[0-9]+分単位)/.test(
      q,
    ) &&
    !/(?:週|実働|曜日|勤務表).{0,33}(?:集計|重複|二重|法定時間外(?:労働)?(?:は|が|が合計|を)?(?:何時間(?!まで)|計算))/.test(
      q,
    )
  )
    return
  if (
    /計算.{0,4}(?:時給|いくら|金額)|給与計算|残業代|月給|時給|割増賃金|時間外手当|端数/.test(q) &&
    !/(?:時間外(?:労働)?|残業(?:時間|代(?=は何時間分))?)(?:は|を|が|の|も)?(?:計算|合計|集計|重複|何時間|何分|算出|どれだけ)|何時間(?:分)?(?:の|が)?(?:残業|法定時間外)|重複|二重/.test(
      q,
    )
  )
    return
  return q.match(extraTime)?.[0]
}
export function workTimeRequest(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const rules = new Map<Topic, string>()
  const guides = new Set<TimeGuide>()
  const remove = new Set<string>()
  if (q.length > 420 || irrelevant.test(q)) {
    if (pay.test(q) && /翻訳|英訳|例文|研修資料|映画|作文|英語で|架空/.test(q)) {
      remove.add('paymonth')
      if (!explicitMinimum.test(q)) remove.add('wage-conversion')
      remove.add('premium')
    }
    return { rules, guides, remove }
  }
  const weekly = weeklyQuestion(q)
  if (
    !weekly &&
    /(?:労基法|労働基準法|法定|法律上).{0,12}(?:[1一]日.{0,6}[1一]?週|[1一]週間.{0,6}[1一]日).{0,5}(?:労働時間|勤務時間)/.test(
      q,
    ) &&
    !/変形|フレックス|法定休日|残業|何分の休憩|上乗せ/.test(q)
  )
    rules.set('hours', '労働時間')
  if (weekly) {
    rules.set('weekextra', weekly)
    if (!/過労|体調|健康|限度|許され|違法|上限|制限|複数月|単月|休日労働を含|100時間|36協定/.test(q))
      remove.add('workload')
    if (!limit.test(q)) remove.add('overtime')
    if (!/割り?増し?率|何[%倍割]|何パーセント|深夜帯|深夜労働とは/.test(q)) remove.add('premium')
    if (
      !/休日(?:は何日|は週|の最低|とは|って|のルール|の定義|は足り|の違い|の決め方|が必要|は必要)|何日休|週休|休日数|連続勤務|法定休日と所定休日/.test(
        q,
      )
    )
      remove.add('dayoff')
    if (
      !/何時間まで|法定労働時間とは|上限|週40時間制とは|違法|違反|時間外労働とは|法定時間外とは|所定外と|法律上の原則/.test(
        q,
      )
    )
      remove.add('hours')
  }
  const payPeriod =
    month.test(q) &&
    !/転職|前職|別の|別件|他の会社|知人|同僚|世帯|夫[がはの]|妻[がはの]|時給制|日給制/.test(q)
  const parts = q.split(/[。!?;]+/).filter(Boolean)
  for (const [index, s] of parts.entries()) {
    if (
      excluded.test(s) ||
      specialty.test(s) ||
      /(?:タクシー|バス|カラオケ|宿泊|乗車|運賃|予約|ホテル|配車|飲食店のメニュー).{0,13}(?:の|料金の?)深夜割増|深夜(?:の)?割増(?:料金|運賃)|深夜料金|夜間料金/.test(
        s,
      )
    )
      continue
    const prev = parts[index - 1] ?? ''
    const add = (id: Topic, p: RegExp) => {
      const hit = s.match(p)?.[0]
      if (hit && !rules.has(id)) rules.set(id, hit)
    }
    const definition =
      meaning.test(s) &&
      (s
        .split(/[、,]/)
        .some(
          (part) => meaning.test(part) && (times.test(part) || overtime.test(part) || night.test(part)),
        ) ||
        /(?:と(?:言|い)いますが|と聞きますが|について|とは|って)[、,](?:[「」]?労働基準法|労基法|法律|一般的|法的|ど|何|具体的|そもそも)/.test(
          s,
        )) &&
      !/とは限ら|とはみな|勤務間(?:インターバル|の)|勤務開始時刻|賃金の意味|残業代とは|手当とは|労働時間の把握|何時から何時まで働|賃金台帳/.test(
        s,
      )
    if (definition && !/割増賃金(?:の|とは)|手当の|夜勤手当|休業日|代休|振り?替え|代替休暇/.test(s)) {
      if (overtime.test(s) && !/(?:の上限|協定|の制限|残業規制).{0,3}(?:とは|の意味|の定義)/.test(s)) {
        add('hours', overtime)
        if (!limit.test(q)) remove.add('overtime')
      }
      if (holiday.test(s) && !/割り?増し?率(?:と|の)/.test(s)) add('dayoff', holiday)
      if (night.test(s)) add('premium', night)
    }
    if (
      shift.test(s) &&
      leave.test(s) &&
      takeLeave.test(s) &&
      !/有給休暇の?賃金|買い取|買取|有給手当|特別休暇|シフト手当/.test(s)
    ) {
      guides.add('shift-leave')
      if (!countLeave.test(q)) remove.add('leave')
    }
    if (
      fractions.test(s) &&
      fractionContext.test(s) &&
      hoursOrUnits.test(s) &&
      !/税額|税金|所得税|課税|保険料|通勤時間/.test(s)
    ) {
      guides.add('pay-rounding')
      if (!explicitMinimum.test(q)) remove.add('wage-conversion')
    }
    if (
      /(?:休日|時間外|深夜)(?:労働|勤務).{0,18}割り?増し?賃金(?:とは|は|が必要|について|を教えて|の条件)(?:何|ど|$)/.test(
        s,
      ) &&
      !month.test(q) &&
      !fixed.test(q) &&
      !/未払|遡及/.test(s)
    )
      add('premium', pay)
    if (!pay.test(s) || fixed.test(s) || /時効|支払日|源泉徴収|課税対象|控除後|休業補償/.test(s)) continue
    const monthly =
      (payPeriod && q.length <= 180) ||
      month.test(s) ||
      (month.test(prev) && !excluded.test(prev) && !/(賞与|時給制|日給制|別の|転職|前職)/.test(s + prev))
    if (!explicitMinimum.test(q) && !/日給.{0,5}時給換算/.test(q)) remove.add('wage-conversion')
    if (payBase.test(s) && !/含めて税金|賃金台帳|平均賃金/.test(s)) guides.add('pay-items')
    if (
      monthly &&
      !fixed.test(q) &&
      !notAmount.test(q) &&
      !fractions.test(s) &&
      !/手当を除|何を含|を含むか|(?:残業代|割増賃金|各種?手当|深夜手当|休日手当)(?:の税金|にかかる税|の所得税)|計算の?対象|計算の?基礎|計算に(?:使|含)|の?支給要件|の定義/.test(
        s,
      ) &&
      ((amount.test(s) &&
        !calculation.test(s) &&
        (!directRate.test(s) || /金額|試算|何円|代はいくら/.test(s))) ||
        (personalAmount.test(q) &&
          !directRate.test(s) &&
          !calculation.test(s) &&
          !payBase.test(s) &&
          (/(?:残業代|深夜手当|休日手当|休日出勤手当|割増賃金|時間外手当)(?:は|を|が|も|を教えて)?(?:と(?:所得税|住民税|手取り|税金))?(?:は|も)?$/.test(
            s,
          ) ||
            (/(?:残業代|割増賃金|深夜手当|休日出勤手当)[、,]/.test(s) &&
              /(?:法定時間外|法定休日|深夜)(?:労働)?(?:は)?(?:なし|[0-9]+(?:時間|分))/.test(s)))))
    ) {
      add('paymonth', pay)
      if (!directRate.test(q)) remove.add('premium')
      if (!limit.test(q)) remove.add('overtime')
    } else if (monthly && calculation.test(s) && !fractions.test(s) && !fixed.test(q) && !notAmount.test(q)) {
      guides.add('pay-month')
      if (!directRate.test(q)) remove.add('premium')
      if (!limit.test(q)) remove.add('overtime')
    }
    if (directRate.test(s) && !/割増率を上げる理由/.test(s)) add('premium', pay)
  }
  if (
    (rules.has('weekextra') || rules.has('paymonth')) &&
    /休憩(?:時間)?\d+分/.test(q) &&
    !/休憩(?:時間)?(?:\d+分)?(?:が必要|の最低|の長さ|は十分|は足り|は適法|が足り|の基準|のルール|は何|はどの|も確認|を確認|の扱い|は違法|で大丈夫|で十分|を(?:とれ|取れ))/.test(
      q,
    )
  )
    remove.add('break')
  // A monthly wage attached to a tax or net-pay question isn't an
  // instruction to convert it to the hourly minimum wage.
  if (
    /月給|月額給与/.test(q) &&
    /手取り|税金|所得税|年収/.test(q) &&
    !explicitMinimum.test(q) &&
    !/時給|時間額/.test(q)
  )
    remove.add('wage-conversion')
  return { rules, guides, remove }
}
