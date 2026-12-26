import type { JobGuide } from './job-guides.ts'

export type JobTiming = readonly [purpose: string, period: string, start: string, caution?: string]
const timing: Partial<Record<JobGuide, JobTiming>> = {
  'job-window': ['通常の受給期間', '原則1年', '離職日の翌日から'],
  'job-await': [
    '自己都合の給付制限',
    '原則1か月',
    '通算7日の待期満了後から',
    '2025年4月以降の離職。正当な理由や過去の離職歴などで変わります。',
  ],
  'job-prolong': [
    '働けない期間',
    '連続30日以上',
    '30日を満たした翌日から申請',
    '延長後の満了日まで。申請が遅いと受給しきれない場合があります。',
  ],
  'job-rest': ['休養のための延長申請', '原則2か月以内', '離職日の翌日から'],
  'job-open': ['事業の特例の申出', '原則2か月以内', '事業開始・専念・準備専念の翌日から'],
  'job-open-file': ['事業の特例の申出', '原則2か月以内', '事業開始・専念・準備専念の翌日から'],
  'job-deposit': ['振込の目安', '約7日後', '失業の認定を受けた日から', '連休や金融機関によって前後します。'],
  'job-stay': [
    '就業促進定着手当の申請',
    '原則2か月以内',
    '再就職から6か月を経過した日の翌日から',
    '過ぎても時効の完成前なら申請できます。',
  ],
  'job-bonus-paid': [
    '支給決定後の支給期限',
    '7日以内',
    '支給を決めた日の翌日から',
    '申請から決定までの審査日数は含みません。個別の着金日とは異なります。',
  ],
  'job-bonus-file': [
    '再就職手当の申請',
    '原則1か月以内',
    '安定した職業に就いた日の翌日から',
    '過ぎても時効の完成前なら申請できます。',
  ],
}
// Never use an offset from this summary to generate an individual due date.
export function jobTiming(id: string) {
  return Object.hasOwn(timing, id) ? timing[id as JobGuide] : undefined
}
