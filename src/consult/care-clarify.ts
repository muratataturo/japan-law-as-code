import type { Clarification } from './clarify.ts'
import { careIntent, careMoneyChoice } from './plan/care-context.ts'

export function careClarify(q: string): Clarification | undefined {
  const c = careIntent(q)
  if (!c) return
  const subject = 'care-work'
  if (c.unclear)
    return {
      subject,
      prompt: '雇用主は以前と同じですか？',
      detail:
        '以前の休業日数を足すかどうかを確認します。勤務先の名称や勤務地だけでなく、雇用契約を結んでいる相手を選んでください。',
      options: [
        {
          label: '別の会社に転職',
          hint: '契約を引き継がず、新しい雇用主になった',
          question: '別の会社に転職したとき、前職の介護休業の日数も含めますか？',
        },
        {
          label: '同じ会社で異動',
          hint: '雇用主は変わらず、部署や勤務地だけが変わった',
          question: '同じ会社で異動した場合、介護休業の日数はリセットされますか？',
        },
        {
          label: '引継ぎの有無が不明',
          hint: '合併や再雇用など、契約の継続を確認したい',
          question: '再雇用で介護休業の日数をどう数えますか？',
        },
      ],
    }
  if (careMoneyChoice(q))
    return {
      subject,
      prompt: 'どこから受け取るお金を確認しますか？',
      detail: '勤務先からの給与と雇用保険の給付は、別々に条件を確認します。',
      options: [
        {
          label: '勤務先からの給与',
          hint: '有給・無給の扱いを確認する',
          question: '介護休業中は会社から給料が出ますか？',
        },
        {
          label: '雇用保険の給付金',
          hint: '賃金と支給日数から給付額を確認する',
          question: '介護休業給付金はいくら？',
        },
        {
          label: 'どちらも確認',
          hint: '勤務先の規定と給付金を分けて確認する',
          question: '介護休業中の給料と介護休業給付金はいくら？',
        },
      ],
    }
  if (
    !/(?:介護休業|介護休暇|育児|有給休暇|年休|有休|休業補償|会社都合|欠勤|介護職|退職|休職)/.test(q) &&
    /介護(?:のため|の為|の時|で|に|の).{0,12}休(?:み|暇|め|む|んで)|親の介護.{0,10}仕事を休/.test(q) &&
    /何日|使える制度|どれくらい|どんな制度|何回|日数|教えて|取りたい|休みたい/.test(q)
  )
    return {
      subject,
      prompt: 'どんな休み方を考えていますか？',
      detail: '短い用事に使う介護休暇と、介護の体制を整えるための介護休業で日数の数え方が変わります。',
      options: [
        {
          label: '通院の付き添いなど',
          hint: '介護休暇の年度内の日数を確認',
          question: '通院の付き添いに使える介護休暇は年に何日？',
        },
        {
          label: 'まとまった休業',
          hint: '介護休業の通算日数・回数を確認',
          question: '介護休業は通算何日、何回まで？',
        },
        {
          label: '両方を比べる',
          hint: '介護休暇と介護休業をそれぞれ確認',
          question: '介護休暇と介護休業の日数の違いは？',
        },
      ],
    }
}
