import base from '../proofs/results.json' with { type: 'json' }
import salary from '../proofs/salary-results.json' with { type: 'json' }
import family from '../proofs/family-results.json' with { type: 'json' }

// Keys are theorem names in the corresponding Lean module. Bind the descriptions
// by name so an unexpected change in order cannot attach them to another proof.
export type ConsultProof = {
  id: string
  name: string
  module: string
  example: string
  note: string
  report: { theorems: string[]; rows: number; proofHash: string }
  descriptions: Record<string, string>
}

export const consultProofs: ConsultProof[] = [
  {
    id: 'salary',
    name: '給与年収からの税額',
    module: 'Salary',
    example: 'pay-gift',
    note: '国内居住の成人で、収入は給与だけ、配偶者・扶養親族・追加控除はない例です。社会保険料は入力額を使い、住民税は台東区の条件で計算します。',
    report: salary,
    descriptions: {
      earned_le_gross: '給与所得控除後の金額は給与収入を超えない',
      no_basic_above_cap: '給与所得が2,500万円を超えると、所得税と住民税の基礎控除はどちらも0円',
      levy_floor: '復興特別所得税は基準所得税額の2.1％から1円未満を切り捨てた額になる',
      more_insurance: '同じ給与所得で社会保険料控除を増やしても、所得税と復興特別所得税の合計は増えない',
      no_local_on_exempt: '給与所得が45万円以下の例で住民税と森林環境税はともに0円',
      example_gross_50m: '年収5,000万円・社会保険料控除150万円の例で、給与所得と税目ごとの金額が一致する',
    },
  },
  {
    id: 'family',
    name: '家族構成と相続税の総額',
    module: 'Family',
    example: 'family',
    note: '実子がいる場合に、配偶者の有無と子の人数を指定します。法定相続分で仮に分け、各人の税額軽減を適用する前の総額を計算します。',
    report: family,
    descriptions: {
      zero_at_or_below: '課税遺産総額が0円になるのは、正味の遺産額が基礎控除以下のときに限る',
      no_double_deduction: '正味の遺産額が基礎控除以上なら、課税遺産総額に控除を戻すと元の額になる',
      extra_heir: '法定相続人が1人増えると課税遺産総額は600万円減り、下限は0円',
      base_monotone: '相続人数が同じなら、正味の遺産額を増やしても課税遺産総額は減らない',
      below_exemption: '基礎控除以下なら相続税の総額は0円',
      nta_4155: '国税庁の設例（2億円、配偶者と子2人）で課税遺産総額1億5,200万円、相続税の総額2,700万円になる',
    },
  },
]

export const proofTotals = consultProofs.reduce(
  (sum, { report }) => ({ theorems: sum.theorems + report.theorems.length, rows: sum.rows + report.rows }),
  { theorems: base.theorems, rows: base.rows },
)
