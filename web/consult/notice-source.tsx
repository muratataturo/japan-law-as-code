import { pushingNotice } from '../../src/router/road-duties.ts'
import { estateNotices } from '../../src/consult/plan/inheritance-tax.ts'
import { inheritanceGuides as guides } from '../../src/rules/inheritanceTax.ts'
import { External } from '../ui.tsx'
import {
  ceremonialNotice,
  ceremonialSource,
  loanNotice,
  loanSource,
} from '../../src/consult/plan/family-transfer.ts'
import { differentRecipientNotice } from '../../src/consult/plan/shared.ts'
import { giftReading } from '../../src/rules/tax.ts'
import { studentNotice, studentSource } from '../../src/consult/plan/salary-input.ts'

import { salaryExpenseCaution } from '../../src/consult/plan/expense-comparison.ts'
import { expenseSources } from '../../src/rules/health-expenses.ts'
const links = new Map<string, [string, string]>([
  [salaryExpenseCaution, [expenseSources.ordinary.url, '国税庁　医療費控除の計算']],
  [estateNotices.life, [guides.life.url, '死亡保険金の課税関係']],
  [estateNotices.paid, [guides.life.url, '死亡保険金の課税関係']],
  [estateNotices.spouse, [guides.spouse.url, '配偶者の税額の軽減']],
  [estateNotices.order, [guides.net.url, '相続税の計算順']],
  [loanNotice, [loanSource, '親から金銭を借りた場合']],
  [ceremonialNotice, [ceremonialSource, '贈与税がかからない場合']],
  [differentRecipientNotice, [giftReading.url, '贈与税の計算と税率']],
  [studentNotice, [studentSource, '勤労学生控除']],
])

export function NoticeSource({ text }: { text: string }) {
  if (text === pushingNotice)
    return (
      <External href="https://laws.e-gov.go.jp/law/335AC0000000105#Mp-At_2">道路交通法 第2条第3項</External>
    )
  if (text === estateNotices.credit)
    return (
      <>
        <External href={guides.minor.url}>国税庁　未成年者控除</External>
        <External href={guides.disability.url}>国税庁　障害者控除</External>
      </>
    )
  const link = links.get(text)
  return link ? <External href={link[0]}>国税庁　{link[1]}</External> : null
}
