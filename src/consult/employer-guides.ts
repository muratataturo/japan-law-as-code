import type { EmployerGuide } from '../router/employer.ts'
import { explain, type Notes } from './step-guidance.ts'
export const employerAdvice: Record<EmployerGuide, Notes> = {
  'notice-arrival': explain(
    '離職票が手元に届かないとき',
    [
      [
        '会社の処理状況を確認',
        '交付を希望したのに届かないときは、会社が資格喪失届と離職証明書を出したか、どこまで手続が進んでいるかを確認します。',
      ],
      [
        '会社が対応しないとき',
        '本人確認書類と退職を確認できる書類を用意し、住所・居所を管轄するハローワークへ早めに相談してください。',
      ],
    ],
    '届出期限は事業主側の期限です。本人に届く日や、失業給付が始まる日を保証するものではありません。',
    ['employmentRules.7.1', 'employmentRules.16.1', 'employmentRules.17.1', 'employmentRules.17.2'],
    ['noticeCheck', 'noticeDesk'],
  ),
  'notice-distinction': explain(
    '離職票・離職証明書・退職証明書の違い',
    [
      [
        '会社からハローワークへ',
        '離職証明書は事業主が作成し、通常は雇用保険の資格喪失届に添えます。本人の希望や年齢で添付の扱いが変わります。',
      ],
      [
        'ハローワークから本人へ',
        '離職票はハローワークが雇用保険の手続で交付します。会社を通じて本人に渡すこともあります。',
      ],
      [
        '退職した事実などの証明',
        '退職証明書は労働者が求めた事項について使用者が交付する労働基準法上の証明です。',
      ],
    ],
    'どの書類が必要か提出先に確認してください。紛失時の再交付手続は別です。',
    [
      'employmentRules.7.1',
      'employmentRules.7.3',
      'employmentRules.17.1',
      'employmentRules.17.2',
      'labor.22.1',
    ],
    ['noticeDesk', 'noticeCheck'],
  ),
  'notice-job': explain(
    '雇用保険の取得届・喪失届を出すとき',
    [
      [
        '事業所を管轄するハローワークへ',
        '通常は事業主が届出をします。取得では労働者名簿や雇用期間が分かる資料、賃金台帳などで雇用の事実を確認します。',
      ],
      [
        '喪失のとき',
        '退職辞令や出勤簿など理由や日付を示す書類を確認します。離職では原則として離職証明書と賃金の資料なども用意します。',
      ],
    ],
    '添付できる資料や省略できる場合は個別に確認してください。転勤届の提出先は転勤後の事業所の管轄です。',
    [
      'employment.7.1',
      'employmentRules.6.1',
      'employmentRules.7.1',
      'employmentRules.7.3',
      'employmentRules.7.6',
      'employmentRules.13.1',
    ],
    ['noticeDesk', 'noticeList'],
  ),
  'notice-social-start': explain(
    '就職時の健康保険・厚生年金の届出先',
    [
      [
        '事業主が資格取得を届け出る',
        '事業主が対象者の資格取得日、報酬などを確認し、資格取得届を作成します。通常は事実発生から5日以内です。',
      ],
      [
        '日本年金機構への提出',
        '事務センターまたは事業所を管轄する年金事務所が提出先です。健康保険組合に加入している事業所は組合の手続も確認してください。',
      ],
    ],
    '対象者ごとの添付書類は案内で確認してください。雇用保険の加入手続はハローワークで別に行います。',
    ['health.48.1', 'healthRules.24.1', 'employeePension.27.1', 'employeeRules.15.1'],
    ['noticeStart'],
  ),
  'notice-social-end': explain(
    '退職時の健康保険・厚生年金の届出先',
    [
      [
        '事業主が資格喪失を届け出る',
        '通常の退職では退職日の翌日が資格喪失日です。退職日と資格喪失日を確かめ、事業主が資格喪失届を作成します。',
      ],
      [
        '日本年金機構への提出',
        '事務センターまたは事業所を管轄する年金事務所が提出先です。健康保険組合の手続や返却物は加入先に確認します。',
      ],
    ],
    '同日得喪などの特例は個別に確認してください。退職者本人の次の健康保険や年金の切替は別の手続です。',
    ['health.36.1', 'healthRules.29.1', 'employeePension.14.1', 'employeeRules.22.1'],
    ['noticeEnd'],
  ),
}
