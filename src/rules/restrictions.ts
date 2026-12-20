import { integer, result, rule } from '../engine.ts'
import { adultReading } from './calendar.ts'

export const ageGuides = {
  twenty: { title: '法務省「民法（成年年齢関係）改正 Q＆A」問4', url: adultReading.url },
  penal: {
    title: '大阪府警察「少年非行等の概要」用語の説明',
    url: 'https://www.police.pref.osaka.lg.jp/material/files/group/2/shonenhiko_gaiyo_r07.pdf#page=4',
  },
}
const fields = { age: integer('行為時の満年齢', '歳', 0, 125) }
const alcohol = rule({
  id: 'alcohol',
  area: '暮らし',
  name: '飲酒の年齢制限',
  question: 'お酒を飲める年齢は何歳から？',
  primary: 'drinking.1.1',
  reading: [ageGuides.twenty],
  scope: '酒類を飲用する本人への年齢制限だけを確認します。販売・提供・運転や、健康への影響は扱いません。',
  fields,
  run({ age }, step) {
    const reached = age >= 20
    step(
      '飲酒の年齢制限',
      `満${age}歳は20歳${reached ? '以上' : '未満'}です。民法上の成年年齢とは基準が異なります。`,
      'drinking.1.1',
      'civil.4.1',
    )
    return result(
      reached ? 'met' : 'unmet',
      reached ? '20歳未満の飲酒禁止の対象外です' : '20歳未満の飲酒は禁止されています',
      '18歳で成年になっても、飲酒の年齢制限は20歳です。',
      { minimum: 20, ageEligible: Number(reached) },
    )
  },
})
const tobacco = rule({
  id: 'tobacco',
  area: '暮らし',
  name: '喫煙の年齢制限',
  question: 'たばこを吸えるのは何歳から？',
  primary: 'smoking.1.1',
  reading: [ageGuides.twenty],
  scope:
    'たばこを吸う本人への年齢制限だけを確認します。製品の区分、販売、喫煙場所、受動喫煙の規制は扱いません。',
  fields,
  run({ age }, step) {
    const reached = age >= 20
    step(
      '喫煙の年齢制限',
      `満${age}歳は20歳${reached ? '以上' : '未満'}です。民法上の成年年齢とは基準が異なります。`,
      'smoking.1.1',
      'civil.4.1',
    )
    return result(
      reached ? 'met' : 'unmet',
      reached ? '20歳未満の喫煙禁止の対象外です' : '20歳未満の喫煙は禁止されています',
      '18歳で成年になっても、喫煙の年齢制限は20歳です。',
      { minimum: 20, ageEligible: Number(reached) },
    )
  },
})
const criminalAge = rule({
  id: 'criminalage',
  area: '刑事',
  name: '刑事責任の年齢',
  question: '刑法で年齢だけを理由に罰しないのは何歳未満？',
  primary: 'penal.41.1',
  reading: [ageGuides.penal],
  scope:
    '刑法41条の年齢だけを確認します。事件の成立・処分、少年法に基づく手続、児童福祉上の対応や民事責任は扱いません。',
  fields,
  run({ age }, step) {
    const excluded = age < 14
    step('行為時の年齢', `満${age}歳は14歳${excluded ? '未満' : '以上'}です。`, 'penal.41.1')
    return result(
      'calculated',
      excluded ? '14歳未満の行為は、刑法41条により罰しません' : '刑法41条の年齢による除外には当たりません',
      excluded
        ? '少年法や児童福祉上の対応、民事上の責任は別に確認してください。'
        : 'この年齢比較だけでは、犯罪の成否や具体的な処分は決まりません。',
      { minimum: 14, excluded: Number(excluded) },
    )
  },
})
export const restrictionRules = [alcohol, tobacco, criminalAge]
