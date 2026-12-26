import type { Guidance } from './guides.ts'
import type { TimeGuide } from '../router/work-time.ts'

export const timeAdvice = {
  'pay-month': {
    title: '月給から1時間分を出して、時間帯ごとに計算します',
    answer:
      '割増の基礎に入る月給を月の所定労働時間で割ります。月によって異なるときは1年間の所定労働時間を12で割った月平均を使います。\n例えば月給30万円、月160時間なら1時間1,875円。法定時間外が月16時間で深夜・休日なしなら1,875円 × 16時間 × 1.25 ＝ 37,500円です。うち割増分は7,500円です。',
    limit:
      '月60時間を超える法定時間外、法定休日、深夜は区分します。固定残業代や代替休暇、複数の賃金の組み合わせ、会社の上乗せや端数処理は別に確認してください。',
    refs: ['workrules.19.1', 'labor.37.1', 'premium.body.1', 'labor.37.4', 'labor.37.5', 'workrules.21.1'],
    sources: ['payMonth', 'payRates', 'payFractions'],
  },
  'pay-items': {
    title: '割増賃金の基礎には、基本給以外の手当も入ります',
    answer:
      '除外する賃金は家族手当、通勤手当、別居手当、子女教育手当、住宅手当、臨時に支払う賃金、1か月を超える期間ごとに支払う賃金の7種類です。\n支給条件と実態で区別します。例えば家族の人数や通勤費、家賃に関係なく全員に一律で払う手当は、家族・通勤・住宅手当という名前でも算入します。',
    limit: '賃金規程と給与明細で支給理由・算定方法を確認してください。最低賃金との比較や税金の計算は別です。',
    refs: ['labor.37.5', 'workrules.21.1', 'workrules.19.1'],
    sources: ['payRates', 'payFractions'],
  },
  'pay-rounding': {
    title: '残業を毎日まとめて切り捨てることはできません',
    answer:
      '労働時間は原則1分単位です。1日ごとに15分未満を切り捨てる扱いは認められません。\n時間外・休日・深夜の各区分で1か月の合計を出した後なら、1時間未満の端数を30分未満は切捨て、30分以上は1時間に切上げとする処理も認められます。',
    limit:
      '1時間当たりの賃金や割増賃金、各区分の月の手当合計の1円未満を、50銭未満切捨て・50銭以上切上げとする取扱いもあります。勤務記録と実際の計算方法を確認してください。',
    refs: ['labor.24.1', 'labor.37.1', 'labor.37.4', 'workrules.19.1'],
    sources: ['payFractions'],
  },
  'shift-leave': {
    title: 'シフトが決まった後でも年休を申請できます',
    answer:
      'シフトを調整済みという理由だけで、勤務日に年休を使わせないことはできません。年休の権利があれば、所定労働日数の定めがないシフト制でも希望日を申し出られます。\n事業の正常な運営を妨げる場合、使用者は別の時季に変更できることがあります。勤務予定、希望日を伝えた記録と会社の説明を確認してください。',
    limit:
      'もともと労働義務がない日や、年休の残日数・付与日数は別に確認します。個別の時季変更の適否はここでは断定できません。',
    refs: ['labor.39.1', 'labor.39.3', 'labor.39.5'],
    sources: ['leaveShift', 'paidTiming'],
  },
} satisfies Record<TimeGuide, Guidance>

export const timeGuides = (Object.keys(timeAdvice) as TimeGuide[]).map((id) => ({
  ...timeAdvice[id],
  id,
  time: true as const,
}))
