import type { EnrollmentGuide } from '../router/enrollment.ts'
import { explain, type Notes } from './step-guidance.ts'

export const enrollmentAdvice = {
  'employee-record': explain(
    '健康保険・厚生年金の加入記録を確認する',
    [
      ['相談先', '年金事務所へ。組合健保の資格は、加入先の健康保険組合へ確認します。'],
      [
        '請求できる人',
        '会社が届出をしなかった、取得日や喪失日が実際と違う。こうしたとき、被保険者や元被保険者はいつでも資格の確認を請求できます。',
      ],
      [
        '用意するもの',
        '雇用契約書、給与明細、出勤記録や退職日の資料を用意し、資格確認請求書について相談します。',
      ],
      ['調査の範囲', '年金事務所の調査は受付日から原則2年さかのぼる範囲です。これは請求期限ではありません。'],
    ],
    '年金事務所は氏名を会社に示して調べます。資格が確認されると、過去の保険料の本人負担分も発生します。ここでは加入の有無や対象期間は確定しません。',
    [
      'health.51.1',
      'employeePension.31.1',
      'health.39.1',
      'employeePension.18.1',
      'health.48.1',
      'employeePension.27.1',
      'employeeRules.12.1',
    ],
    ['npsQualify', 'npsPromotion'],
  ),
  'office-record': explain(
    '会社の加入状況を確認する',
    [
      [
        '調べる場所',
        '日本年金機構の厚生年金保険・健康保険の適用事業所検索を使います。事業所名、所在地、法人番号のいずれかで調べます。',
      ],
      ['検索できる範囲', '現在の適用事業所と、直近2年以内に適用を外れた事業所が対象です。'],
      ['見つからないとき', '所在地や名称を確かめて年金事務所に相談してください。'],
    ],
    '検索結果は事業所単位です。これだけで個人の加入や未加入、会社の違法性は決まりません。',
    ['employeeRules.129.1', 'employeeRules.129.2', 'healthRules.159_11.1', 'healthRules.159_11.2'],
    ['npsCoverageFinder', 'npsPromotion'],
  ),
  'job-record': explain(
    '雇用保険の届出を確認する',
    [
      [
        'まず確認',
        '雇用保険被保険者証や資格取得等確認通知書を見ます。会社に聞けない、書類がない、記載が違うときはハローワークに照会できます。',
      ],
      [
        '照会の方法',
        '確認照会票と本人・住所確認書類等を用意します。原則、事業所か本人の住所を管轄する窓口へ、本人・代理人の来所か郵送で。電話での回答はありません。',
      ],
      [
        '資格の確認請求',
        '届出の照会とは別に、被保険者や元被保険者はいつでも資格の確認を請求できます。原則は事業所所在地を管轄するハローワークへ、文書または口頭で請求します。',
      ],
    ],
    '過去の期間や給与からの控除に関する資料も窓口で相談してください。加入の有無や失業給付はここでは確定しません。',
    [
      'employment.7.1',
      'employment.8.1',
      'employment.9.1',
      'employmentRules.8.1',
      'employmentRules.8.2',
      'employmentRules.8.3',
      'employmentRules.8.5',
    ],
    ['jobRecordCheck', 'jobRecordLocal'],
  ),
} satisfies Record<EnrollmentGuide, Notes>
