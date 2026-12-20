import type { Guide } from './guides.ts'
import {
  taxConflict,
  differentAdditions,
  increaseTax,
  shareGoal,
  workloadArticle,
  workloadGoal,
} from './provision-questions.ts'

export const provisionGuides: Guide[] = [
  {
    id: 'hours-limits',
    topic: workloadArticle,
    goal: workloadGoal,
    title: '時間外と法定休日の労働は合計して比べます',
    answer:
      '一般の上限規制では、月の時間外80時間と休日労働20時間で計100時間になると「100時間未満」を満たしません。合計が前月90時間、今月70時間なら2か月平均は80時間で上限以内です。今月が71時間なら平均80.5時間で超えます。',
    limit:
      '第6項2号・3号の例です。2〜6か月のすべての平均、協定の限度、業務別の特則も確認します。第1号の有害業務の制限や刑罰の判断は含みません。',
    refs: ['labor.36.6'],
    sources: ['overtimeLimits'],
  },
  {
    id: 'adopted-grandchild',
    topic: /孫|子の子/,
    goal: increaseTax,
    exclude: /相続時精算課税|相続[をの]?放棄/,
    excludeClause: differentAdditions,
    title: '孫を養子にした場合も、代襲の有無を確認します',
    answer:
      '被相続人から財産を取得した孫は、被相続人の養子になっていても原則として相続税額の2割加算の対象です。子が先に亡くなったり相続権を失ったりして、その孫が代襲相続人になった場合は加算しません。',
    limit:
      '親子関係と代襲の有無を確認してください。相続時精算課税による贈与の後で身分関係が変わった場合などは個別確認が必要です。',
    refs: ['estate.18.1', 'estate.18.2'],
    sources: ['adoptionTax'],
  },
  {
    id: 'estate-people',
    topic: /相続税(?:法)?|遺産に係る基礎控除/,
    goal: shareGoal,
    exclude: taxConflict,
    title: '相続税の計算で使う人数と割合',
    answer:
      '相続放棄がなかったものとして法定相続人を数えます。税額の総額を求める際は、その人たちが法定相続分どおりに取得したと仮定します。例えば配偶者と子2人なら、配偶者が2分の1、子が各4分の1です。',
    limit:
      '普通養子の数には算入制限があり、例外もあります。実際に遺産を分けた割合や各人の納税額を決める計算ではありません。',
    refs: ['estate.15.2', 'estate.15.3', 'estate.16.1', 'civil.900.1'],
    sources: ['taxShares', 'adoptees', 'familyShares'],
  },
]
