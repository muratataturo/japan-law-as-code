import { spacingJourneys } from './spacing-consult.ts'
import { velocityJourneys } from './velocity-consult.ts'
import { offencesJourneys } from './offences-consult.ts'
import { creditsJourneys } from './credits-consult.ts'
import { mobileJourneys } from './mobile-consult.ts'
import { permitJourneys } from './permit-consult.ts'
import { fixedJourneys } from './fixed-consult.ts'
import { lightingJourneys } from './lighting-consult.ts'
import { roadlaneJourneys } from './roadlane-consult.ts'
import { passingJourneys } from './passing-consult.ts'
import { movementJourneys } from './manoeuvre-consult.ts'
import { reliefJourneys } from './pension-relief-consult.ts'
import { lossJourneys } from './loss-consult.ts'
import { feeJourneys } from './taito-consult.ts'
import { getRule } from '../src/registry.ts'
import { digest } from '../src/receipt.ts'
import type { Facts } from '../src/engine.ts'
import { examples } from '../src/examples/index.ts'
import type { Example } from '../src/examples/types.ts'

// Each row composes existing examples as independent hypotheticals unless a specific
// reuse is requested. The answer order can differ from the mention order.
export type Journey = {
  id: string
  question: string
  cases: string[]
  reuse?: Record<string, string>
  // By default the full mapping is used. A conditional path or an already
  // linked value can limit a transfer to an explicitly listed subset.
  reuseKeys?: Record<string, string[]>
  // Already supplied facts can end a branch before a standalone question is reached.
  omitInactive?: Record<string, string[]>
}

export const journeys: Journey[] = [
  ...lossJourneys,
  ...reliefJourneys,
  ...spacingJourneys,
  ...velocityJourneys,
  ...offencesJourneys,
  ...creditsJourneys,
  ...mobileJourneys,
  ...permitJourneys,
  ...fixedJourneys,
  ...roadlaneJourneys,
  ...lightingJourneys,
  ...passingJourneys,
  ...movementJourneys,
  ...feeJourneys,
  {
    id: 'billing-nara',
    question:
      '奈良市。国保は前年度から継続、10月1日から職場の健康保険に加入。国保料は何月分まで？精算前の10月末納期分は払う？国保の脱退届は提出済み。',
    cases: ['nhimonths-nara-oct', 'nhibill-nara'],
  },
  {
    id: 'billing-nara-pending',
    question:
      '奈良市で4月に国保加入。10月1日から会社の健康保険に加入したが国保の脱退届は未提出。国保料は何月分までで、精算前の10月末期限の納付書はどうする？',
    cases: ['nhimonths-nara-oct', 'nhibill-still'],
  },
  {
    id: 'billing-koto',
    question:
      '江東区。4月1日から職場の健康保険に加入して国保を脱退。国保料は何か月分？変更後の年額0円、納付済みは1円。別の未納はなし。還付はいくら？',
    cases: ['nhimonths-koto-april', 'nhibalance-yen'],
  },
  {
    id: 'billing-march',
    question:
      '江東区で国保に入っていたが3月中旬から職場の健康保険に加入。国保料は何月分まで？国保の脱退届は提出済み、家族は国保のまま。通知が来るのはなぜ？',
    cases: ['nhimonths-koto-march', 'nhibill-head'],
  },
  {
    id: 'billing-seta',
    question:
      '世田谷区で7月20日に国保に加入、8月1日に職場の健康保険へ加入。保険料は何か月分？国保の脱退届は届出済みなのに納付書が届いた。',
    cases: ['nhimonths-seta-week', 'nhibill-left'],
  },
  {
    id: 'billing-family',
    question:
      '江東区の国保から職場の保険に切り替えた後も国保料の納付書が来た。国保の脱退届は提出済み。妻は国保のまま。変更後の年額6万円、納付済み8万円で未納5000円なら還付はいくら？',
    cases: ['nhibill-head', 'nhibalance-koto'],
  },
  {
    id: 'billing-limit',
    question:
      '国保の脱退後も国保料の支払いが残っています。国保の脱退届は提出済み。変更後の年額は60000円、納付済みは50000円。差額はいくら？',
    cases: ['nhibill-left', 'nhibalance-partial'],
  },
  {
    id: 'billing-seventy',
    question:
      '江東区で6月に国保加入、10月に75歳の誕生日を迎えます。国保料は何月分まで？家族は国保のまま。後期高齢者医療と両方の納付書が来る理由は？',
    cases: ['nhimonths-koto-75', 'nhibill-senior'],
  },
  {
    id: 'billing-jan',
    question:
      '奈良市で4月から国保加入。1月に75歳になり後期高齢者医療へ。国保料は何か月分？通知が2通届くのは二重払い？国保に残る人はいない。',
    cases: ['nhimonths-nara-75', 'nhibill-two'],
  },
  {
    id: 'billing-senior',
    question:
      '75歳で後期高齢者医療に加入する年齢要件は？後期高齢者医療と国保から両方の保険料の通知が届くのはなぜ？',
    cases: ['seniorcover-birthday', 'nhibill-two'],
  },
  {
    id: 'billing-use',
    question:
      '江東区で2026年4月1日に職場の健康保険に加入。国保で受診できるのはいつまで？国保料の対象月数も教えて。',
    cases: ['nhiexit-work', 'nhimonths-koto-april'],
  },
  {
    id: 'billing-dec',
    question:
      '2026年12月31日から職場の健康保険に加入。国保で受診できるのはいつまで？国保料の納付書が届いています。国保の脱退届は未提出です。',
    cases: ['nhiexit-end', 'nhibill-pending'],
  },
  {
    id: 'billing-switch',
    question:
      '世田谷区。7月に国保加入、8月1日から会社の健康保険に加入。国保料は何か月分ですか。年収5000万円の税金の内訳も教えて。',
    cases: ['nhimonths-seta-week', 'salary-50m'],
  },
  {
    id: 'billing-salary',
    question:
      '江東区で国保料の変更後年額6万円、納付済み8万円、ほかに未納5000円。還付の見込みと年収5000万のそれぞれの税金を教えて',
    cases: ['nhibalance-koto', 'salary-50m'],
  },
  {
    id: 'billing-all',
    question:
      '江東区の国保料の対象月と、変更後の年額6万円、納付済み8万円、未納額5000円の還付額を確認したい。年収5000万の税金は？',
    cases: ['nhimonths-koto-retire', 'nhibalance-koto', 'salary-50m'],
  },
  {
    id: 'billing-fiscal',
    question: '台東区で12月に国保加入、3月に社保へ加入。国保料は何か月分？年収5千万円の税金も。',
    cases: ['nhimonths-taito-year', 'salary-50m'],
  },
  {
    id: 'billing-paid',
    question: '国保料は変更後年額5万円、納付済5万円。差額はいくら？年収5000万円の税金も。',
    cases: ['nhibalance-equal', 'salary-50m'],
  },
  {
    id: 'billing-head',
    question:
      '就職して職場の健康保険に加入。国保の脱退届は提出済みなのに国保料の納付書が届いた。年収5000万円の税金も知りたい。',
    cases: ['nhibill-head', 'salary-50m'],
  },
  {
    id: 'billing-sum',
    question:
      '年収5000万のそれぞれの税金は？国保料の変更後年額5万円、納付済み8万円、未納3万円なら還付はいくらですか。',
    cases: ['salary-50m', 'nhibalance-all'],
  },
  {
    id: 'billing-unsure',
    question: '国保料の還付額はいくら？年収5000万円の税金の内訳もお願い。',
    cases: ['nhibalance-before', 'salary-50m'],
  },
  {
    id: 'billing-rejob',
    question:
      '基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？国保料の変更後の年額6万円、納付済み8万円、別の未納5000円で還付額は？',
    cases: ['rejob-nara-90', 'nhibalance-koto'],
  },
  {
    id: 'billing-days',
    question: '国保料は何月分まで？再就職手当は基本手当日額4000円、所定90日、残り90日でいくら？',
    cases: ['nhimonths-nara-sep', 'rejob-nara-90'],
  },
  {
    id: 'billing-marks',
    question:
      '外免切替で技能確認70点は基準以上？江東区の国保料は変更後年額5万円、納付済み8万円。未納3万1円ならいくら還付？',
    cases: ['swapmarks-drive', 'nhibalance-less'],
  },
  {
    id: 'billing-indiana',
    question:
      'インディアナ州の免許で外免切替の確認は免除？就職後に国保料の通知が届いた。国保の脱退届は未提出です。',
    cases: ['swapcheck-indiana', 'nhibill-pending'],
  },
  {
    id: 'billing-triple',
    question:
      '江東区で国保料は何月分まで？就職して職場の健康保険に加入したのに国保の納付書が届いた。国保の脱退届は提出済み。変更後年額12万円、納付済み14万円、未納なし。還付はいくら？',
    cases: ['nhimonths-koto-march', 'nhibill-left', 'nhibalance-no-arrears'],
  },
  {
    id: 'billing-three',
    question:
      '江東区で職場の健康保険に加入したら国保料は何月分まで？脱退後の国保の通知はなぜ届く？国保で受診できるのはいつまで？',
    cases: ['nhimonths-koto-april', 'nhibill-left', 'nhiexit-work'],
  },
  {
    id: 'billing-zero',
    question:
      '世田谷区で7月1日に国保加入、7月31日から職場の健康保険に加入。国保料は何月分？脱退後に納付書が来たのはなぜ？',
    cases: ['nhimonths-same', 'nhibill-left'],
  },
  {
    id: 'billing-other',
    question: '国民健康保険料の月割はどうなりますか？年収5000万円の所得税と住民税も知りたい。',
    cases: ['nhimonths-unknown', 'salary-50m'],
  },
  {
    id: 'exchange-indiana',
    question: '外免切替でインディアナ州の免許はどの試験が免除？知識確認で50問中45問正解なら足りる？',
    cases: ['swapcheck-indiana', 'swapmarks-know'],
  },
  {
    id: 'exchange-cali',
    question:
      'カリフォルニア州の免許で外免切替、初回の一般申請です。技能確認は免除される？技能69点は基準を満たす？',
    cases: ['swapcheck-standard', 'swapmarks-under'],
  },
  {
    id: 'exchange-canada',
    question: 'カナダの免許を日本の免許に切り替え。通算した滞在期間の条件と免除になる試験を教えて',
    cases: ['swapstay-standard', 'swapcheck-canada'],
  },
  {
    id: 'exchange-korea',
    question:
      '韓国の免許を日本の運転免許に切り替えたい。免許取得後の発給国に通算3か月以上、証明できます。知識確認の免除と滞在の条件は？',
    cases: ['swapstay-standard', 'swapcheck-korea'],
  },
  {
    id: 'exchange-wa',
    question: '外免切替でワシントン州の免許。滞在89日なら足りますか？実技も免除ですか？',
    cases: ['swapstay-shortage', 'swapcheck-wa'],
  },
  {
    id: 'exchange-taiwan',
    question: '台湾の免許で外免切替の試験免除はありますか？年収5000万の税金も気になります。',
    cases: ['swapcheck-taiwan', 'salary-50m'],
  },
  {
    id: 'exchange-australia',
    question: 'オーストラリアの免許を日本の免許に切替。実技免除の有無と取得後の滞在の条件は？',
    cases: ['swapcheck-australia', 'swapstay-year'],
  },
  {
    id: 'exchange-period',
    question:
      '外免切替したい。有効な現地の本免許で相当する第一種を希望。滞在期間と知識確認で何問必要か教えて',
    cases: ['swapstay-standard', 'swapmarks-know'],
  },
  {
    id: 'exchange-austria',
    question: 'オーストリアの免許で外免切替の知識確認は免除？単独で運転できる暫定免許でも切替できる？',
    cases: ['swapcheck-austria', 'swapstay-temporary'],
  },
  {
    id: 'exchange-short',
    question:
      '神奈川で外免切替、免許取得後の有効期間中に発給国に通算89日滞在したことは証明できる。日数は足りる？技能確認は何点から？',
    cases: ['swapstay-shortage', 'swapmarks-drive'],
  },
  {
    id: 'exchange-both',
    question:
      '中国の免許で初回の一般申請。外免切替は試験免除になる？知識確認で45問正解、実技は70点。基準に届いた？',
    cases: ['swapcheck-standard', 'swapmarks-both'],
  },
  {
    id: 'exchange-texas',
    question: 'テキサス州の免許で外免切替の免除と合格ラインを確認したい。知識50問中45問正解、技能確認69点。',
    cases: ['swapcheck-standard', 'swapmarks-failed'],
  },
  {
    id: 'exchange-three',
    question: '外免切替の免許と滞在の条件、知識・技能確認の免除、正解数と実技の合格点をまとめて確認したい',
    cases: ['swapstay-ninety', 'swapcheck-standard', 'swapmarks-both'],
  },
  {
    id: 'exchange-ny',
    question:
      'ニューヨーク州の免許で外免切替。必要な滞在期間と試験免除を知りたい。知識確認44問正解、技能確認にも進める？',
    cases: ['swapstay-over', 'swapcheck-standard', 'swapmarks-first'],
  },
  {
    id: 'exchange-twelve',
    question:
      '外免切替、インディアナ州の免許で特例なし。発給国での滞在期間、免除と知識確認で45問正解した結果を知りたい',
    cases: ['swapcheck-indiana', 'swapstay-standard', 'swapmarks-know'],
  },
  {
    id: 'exchange-twoparts',
    question: '外免切替で現地の滞在が短い。確認したいのは通算期間と知識確認の基準。50問中44問正解。',
    cases: ['swapstay-short', 'swapmarks-low'],
  },
  {
    id: 'exchange-income',
    question:
      'インディアナ州の免許を日本の免許に切り替えたい。知識確認と技能確認は免除？年収5,000万円の税金も。',
    cases: ['swapcheck-indiana', 'salary-50m'],
  },
  {
    id: 'exchange-france',
    question: 'フランスの免許で外免切替。必要な発給国での滞在と免除の有無は？年収5000万の税金の内訳も。',
    cases: ['swapstay-standard', 'swapcheck-france', 'salary-50m'],
  },
  {
    id: 'exchange-tax',
    question: '外免切替で50問中45問正解。年収5千万円のそれぞれの税金についても教えて',
    cases: ['swapmarks-know', 'salary-50m'],
  },
  {
    id: 'exchange-traffic',
    question: '神奈川で外免切替の滞在日数を計算したい。年収5000万円ならそれぞれの税金はいくら？',
    cases: ['swapstay-ninety', 'salary-50m'],
  },
  {
    id: 'exchange-hawaii',
    question: 'ハワイ州の免許で外免切替は知識確認免除？離職時29歳、賃金日額17000円の基本手当日額はいくら？',
    cases: ['swapcheck-hawaii', 'jobdaily-mhlw'],
  },
  {
    id: 'exchange-agent',
    question:
      '外免切替の技能確認70点は基準以上？基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？',
    cases: ['swapmarks-drive', 'rejob-nara-90'],
  },
  {
    id: 'exchange-mixed',
    question: '外免切替で45問正解、実技は69点。年収5000万の税金も確認したい。',
    cases: ['swapmarks-failed', 'salary-50m'],
  },
  {
    id: 'exchange-sum',
    question:
      '外免切替で取得後の発給国に通算3か月以上いて証明できます。試験の免除はある？知識確認は50問中45問正解です。',
    cases: ['swapstay-standard', 'swapcheck-standard', 'swapmarks-know'],
  },
  {
    id: 'exchange-arrival',
    question: '国際免許で日本でいつまで運転できる？外免切替で必要な滞在期間と知識確認の免除は？',
    cases: ['visitperiod-arrival', 'swapstay-standard', 'swapcheck-standard'],
  },
  {
    id: 'exchange-dual',
    question: '台湾の免許を日本で使うには？台湾の免許から日本の免許に切り替えるときの試験免除も聞きたい。',
    cases: ['visitdocs-taiwan', 'swapcheck-taiwan'],
  },
  {
    id: 'exchange-leap',
    question:
      '附属書10の国際免許の発給日は2024年2月29日。日本での運転可能期間は？外免切替で50問中45問正解なら大丈夫？',
    cases: ['visitperiod-leap', 'swapmarks-know'],
  },
  {
    id: 'exchange-triple',
    question:
      'フランスの運転免許証と発給国の領事機関の翻訳文。日本で使う書類はこれでいい？外免切替で知識確認は免除？年収5000万の税金は？',
    cases: ['visitdocs-french', 'swapcheck-france', 'salary-50m'],
  },
  {
    id: 'visitor-german',
    question: 'ドイツの免許とADACの翻訳文で日本を運転する場合、必要な書類と運転期間は？',
    cases: ['visitdocs-german', 'visitperiod-long-local'],
  },
  {
    id: 'visitor-taiwan',
    question: '台湾の免許で日本を運転。日本語訳は必要ですか。いつまで運転できますか？',
    cases: ['visitdocs-taiwan', 'visitperiod-local'],
  },
  {
    id: 'visitor-french',
    question: 'フランスの免許で日本を走るには、翻訳文が必要？私用のレンタカーで原本の携帯は？',
    cases: ['visitdocs-french', 'visituse-rent'],
  },
  {
    id: 'visitor-vienna',
    question: 'ウィーン条約の様式だけの国際免許で日本を運転できますか。タクシーで乗客を運べますか。',
    cases: ['visitdocs-vienna', 'visituse-taxi'],
  },
  {
    id: 'visitor-adac',
    question:
      'フランスの運転免許証にドイツ自動車連盟の日本語訳をつけた。日本で使う翻訳文と携帯の条件を知りたい',
    cases: ['visitdocs-adac', 'visituse-image'],
  },
  {
    id: 'visitor-belgium',
    question: 'ベルギーの免許とJAFの訳文で日本を運転できる？運転代行で顧客の普通車を運転してもいい？',
    cases: ['visitdocs-belgian', 'visituse-agent'],
  },
  {
    id: 'visitor-swiss',
    question: 'スイスの免許で日本を走るとき、翻訳文の条件と期限は？免許の有効期限は2026年11月30日です。',
    cases: ['visitdocs-swiss', 'visitperiod-local'],
  },
  {
    id: 'visitor-doc-date',
    question:
      '初来日で上陸日が2026年4月1日、国際免許の発給日が2026年3月10日。日本でいつまで運転できる？携帯は必要？',
    cases: ['visitperiod-arrival', 'visituse-rent'],
  },
  {
    id: 'visitor-same',
    question:
      '国際免許の発給日は2026年4月1日、上陸日は2026年4月1日。日本でいつまで運転できる？車両の条件は？',
    cases: ['visitperiod-same', 'visituse-outside'],
  },
  {
    id: 'visitor-return',
    question: '住民票があり出国確認を受けて2か月で帰国。国際免許で日本を運転できる期間と携帯の条件を知りたい',
    cases: ['visitperiod-earlier', 'visituse-rent'],
  },
  {
    id: 'visitor-past',
    question:
      '住民登録ありで再入国許可を得て2ヶ月で再入国。国際免許で日本で運転するときの期間と携帯を確認したい',
    cases: ['visitperiod-past', 'visituse-unclear'],
  },
  {
    id: 'visitor-three',
    question:
      '住民登録ありで出国確認を受けて3か月で帰国。国際免許は日本でいつまで有効？タクシーで乗客を乗せられる？',
    cases: ['visitperiod-three', 'visituse-taxi'],
  },
  {
    id: 'visitor-photo',
    question:
      '国際運転免許証で日本でいつまで運転できる？旅行でレンタカーを借りたらスマホの写真だけでも良い？',
    cases: ['visitperiod-no-register', 'visituse-image'],
  },
  {
    id: 'visitor-local',
    question:
      '台湾の免許と日本語訳で2026年5月2日に初めて日本に上陸。免許の有効期限は2026年11月30日。いつまで運転できる？免許の原本を忘れたら？',
    cases: ['visitperiod-local', 'visituse-missing'],
  },
  {
    id: 'visitor-tax',
    question: '国際運転免許証の日本での有効期限と年収5000万円の税金を教えて',
    cases: ['visitperiod-arrival', 'salary-50m'],
  },
  {
    id: 'visitor-here',
    question: '日本発給の国外運転免許証を日本でも使えますか？年収5000万のそれぞれの税金について教えて',
    cases: ['visitdocs-japan', 'salary-50m'],
  },
  {
    id: 'visitor-wage',
    question: '英国の国際免許は日本で使える？離職時29歳、賃金日額17000円なら基本手当はいくら？',
    cases: ['visitdocs-geneva', 'jobdaily-mhlw'],
  },
  {
    id: 'visitor-job',
    question:
      '台湾の免許で日本を運転したい。日本語訳なしでもいい？基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？',
    cases: ['visitdocs-language', 'rejob-nara-90'],
  },
  {
    id: 'visitor-agency',
    question: '日本で外国の国際免許で顧客の普通車を代行運転できる？年収5000万の税金は？',
    cases: ['visituse-agent', 'salary-50m'],
  },
  {
    id: 'visitor-leap',
    question: '国際免許の発給日は2024年2月29日。日本で運転できる期間は？年収5000万の税金も教えて。',
    cases: ['visitperiod-leap', 'salary-50m'],
  },
  {
    id: 'visitor-all',
    reuse: { visitperiod: 'visitdocs' },
    question: '外国免許で日本を運転するとき、証書の種類と上陸後の運転期間と携帯の条件を確認したい',
    cases: ['visitdocs-taiwan', 'visitperiod-local', 'visituse-rent'],
  },
  {
    id: 'visitor-abc',
    reuse: { visitperiod: 'visitdocs' },
    question: '国際免許で日本で運転するとき、有効な様式、運転できる期間と用途の制限を確認したい',
    cases: ['visitdocs-geneva', 'visitperiod-arrival', 'visituse-agent'],
  },
  {
    id: 'visitor-island',
    question:
      '台湾の免許と台湾日本関係協会の日本語訳で日本を運転する場合、必要な書類と期限は？年収5000万の税金も知りたい',
    cases: ['visitdocs-taiwan', 'visitperiod-long-local', 'salary-50m'],
  },
  {
    id: 'visitor-money',
    question:
      '国際免許で日本でいつまで運転できる？携帯は必要？基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？',
    cases: ['visitperiod-same', 'visituse-rent', 'rejob-nara-90'],
  },
  {
    id: 'idp-apply-photo',
    question: '普通免許のみ。国外運転免許証を申請できますか？写真は縦45mm横35mmでよい？',
    cases: ['idpissue-car', 'idpphoto-ready'],
  },
  {
    id: 'idp-restricted',
    question: '中型8t限定だけで国際免許は取れる？写真は縦4.5cm、横3.5cmでいいですか？',
    cases: ['idpissue-eight', 'idpphoto-ready'],
  },
  {
    id: 'idp-five',
    question: '準中型5t限定のみで国外運転免許証の指定区分は？写真は縦30mmでもいい？',
    cases: ['idpissue-five', 'idpphoto-domestic'],
  },
  {
    id: 'idp-moto',
    question: '普通二輪のみで国外免許を取れる？7か月前に撮った写真でいい？',
    cases: ['idpissue-motor', 'idpphoto-old'],
  },
  {
    id: 'idp-tow',
    question: '普通二種とけん引免許があります。国外運転免許証を作れるか、横向きの写真も使えるか知りたい',
    cases: ['idpissue-trailer', 'idpphoto-profile'],
  },
  {
    id: 'idp-orientation',
    question: '国際免許の写真は縦35mmでいい？原付免許だけで申請できる？',
    cases: ['idpphoto-reverse', 'idpissue-excluded'],
  },
  {
    id: 'idp-expiry',
    question: '海外で国外運転免許証が満了しました。いつ返す？年収5000万のそれぞれの税金も教えて',
    cases: ['idpreturn-travel', 'salary-50m'],
  },
  {
    id: 'idp-salary',
    question: '年収5000万のそれぞれの税金と、国内免許の残りが半年でも国際免許を申請できるか教えて',
    cases: ['salary-50m', 'idpissue-short'],
  },
  {
    id: 'idp-salary-photo',
    question: '国際免許の写真は縦45mm横35mmで合ってる？年収5000万の税金の内訳は？',
    cases: ['idpphoto-ready', 'salary-50m'],
  },
  {
    id: 'idp-early',
    question: '海外赴任で国内免許の期間前更新と国外運転免許証の申請条件を知りたい',
    cases: ['renewearly-abroad', 'idpissue-car'],
  },
  {
    id: 'idp-moped',
    question: '国内免許の期間前更新はできる？原付だけで国外運転免許証を取得できる？',
    cases: ['renewearly-abroad', 'idpissue-excluded'],
  },
  {
    id: 'idp-loss',
    question:
      '渡航中に日本の免許が失効。国外免許の返納はいつ？離職時29歳、賃金日額17000円なら基本手当はいくら？',
    cases: ['idpreturn-expired', 'jobdaily-mhlw'],
  },
  {
    id: 'idp-grant',
    question: '普通免許と大型二輪があります。国外運転免許証の指定区分は？年収5000万の税金も知りたい',
    cases: ['idpissue-bike-car', 'salary-50m'],
  },
  {
    id: 'idp-stop',
    question: '渡航中に日本の免許が停止。停止中に帰国したら国外免許は提出する？年収5000万円の税金も知りたい',
    cases: ['idpreturn-during', 'salary-50m'],
  },
  {
    id: 'idp-special',
    question: '大型特殊免許だけで国際免許を取れる？申請写真の裏面は未記入でいい？',
    cases: ['idpissue-special', 'idpphoto-empty'],
  },
  {
    id: 'idp-unclear',
    question: '普通免許で国外運転免許証の指定は？この写真を使えるかチェックしたい',
    cases: ['idpissue-extra', 'idpphoto-medical'],
  },
  {
    id: 'idp-health',
    question: '免停中でも国外運転免許証を作れますか。写真の横は34mmでもいい？',
    cases: ['idpissue-stopped', 'idpphoto-off'],
  },
  {
    id: 'idp-car',
    question: '限定なしの中型だけなら国際免許はどの区分？この写真を使えるかチェックしたい',
    cases: ['idpissue-cargo', 'idpphoto-back'],
  },
  {
    id: 'idp-two',
    question:
      '国際免許証の写真は縦46mmです。大丈夫？基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？',
    cases: ['idpphoto-large', 'rejob-nara-90'],
  },
  {
    id: 'idp-large',
    question: '大型免許と二輪免許、けん引免許がある。国際免許の指定は？この写真を使えるかチェックして',
    cases: ['idpissue-all', 'idpphoto-ready'],
  },
  {
    id: 'idp-three',
    question: '国内免許の期間前更新と国際免許の申請条件は？普通免許のみ。写真は縦45mm横35mmです',
    cases: ['renewearly-abroad', 'idpissue-car', 'idpphoto-ready'],
  },
  {
    id: 'idp-taxall',
    question:
      '普通免許だけで国外免許を申請できる？写真は縦45mm横35mmでいい？年収5000万円のそれぞれの税金について教えて',
    cases: ['idpissue-car', 'idpphoto-ready', 'salary-50m'],
  },
  {
    id: 'idp-after',
    question: '提出した国外運転免許証は免停が明けたら返してもらえますか？年収5000万の税金も教えて',
    cases: ['idpreturn-claim', 'salary-50m'],
  },
  {
    id: 'idp-domestic',
    question:
      '日本で国内免許が取り消された。国外運転免許証の返納と、写真の縦45mm横35mmが合っていたかを知りたい',
    cases: ['idpreturn-cancel', 'idpphoto-ready'],
  },
  {
    id: 'jobdaily-tax',
    question: '年収5000万のそれぞれの税金と失業手当はいくら？月給30万円、離職時35歳',
    cases: ['salary-50m', 'jobdaily-monthly'],
  },
  {
    id: 'jobdaily-share',
    question: '40歳で会社を辞めた、賃金日額5,000円。基本手当と再就職手当の金額は？所定90日、残り90日',
    cases: ['jobdaily-supported', 'rejob-nara-90'],
    reuse: { rejob: 'jobdaily' },
  },
  {
    id: 'jobdaily-transfer',
    question:
      '基本手当の日額と再就職手当を試算したい。40歳のときに退職、賃金日額5000円、所定給付日数270日、支給残日数178日',
    cases: ['jobdaily-supported', 'rejob-nara-178'],
    reuse: { rejob: 'jobdaily' },
  },
  {
    id: 'jobdaily-days',
    question: '失業給付の所定給付日数と日額を確認したい',
    cases: ['jobdays-twenty', 'jobdaily-salary'],
  },
  {
    id: 'jobdaily-wait',
    question: '失業保険の待期期間と基本手当日額は？賃金日額17,000円。29歳で退職',
    cases: ['jobwait-seven', 'jobdaily-mhlw'],
  },
  {
    id: 'jobdaily-qual',
    question: '失業手当の受給条件と金額は？月給20万円です',
    cases: ['jobqual-twelve', 'jobdaily-salary'],
  },
  {
    id: 'jobdaily-both',
    question: '失業給付の受給資格と待期期間と給付日数と日額、全部教えて',
    cases: ['jobqual-twelve', 'jobwait-seven', 'jobdays-twenty', 'jobdaily-monthly'],
  },
  {
    id: 'jobdaily-mixed',
    question:
      '月給と日給の混合給、6か月の賃金総額120万円、うち月給部分60万円。労働日数100日で離職時63歳。基本手当の試算と国民年金保険料を教えて',
    cases: ['jobdaily-mix', 'pensionfee-eight'],
  },
  {
    id: 'jobdaily-time',
    question:
      '離職時60歳、時給制で6か月の賃金総額120万円、労働日数100日。基本手当はいくら？東京都の最低賃金も調べたい',
    cases: ['jobdaily-time', 'wage-tokyo'],
  },
  {
    id: 'jobdaily-senior',
    question: '高年齢求職者給付金は何日分？1日いくら？70歳で退職、月給30万です',
    cases: ['jobsenior-year', 'jobdaily-oneoff'],
  },
  {
    id: 'jobdaily-cut',
    question: '雇用保険の基本手当日額と受給資格を確認。離職時は29歳、賃金日額は17,000円です',
    cases: ['jobdaily-mhlw', 'jobqual-twelve'],
  },
  {
    id: 'jobdaily-cover',
    question: '雇用保険の加入条件と、失業した時の基本手当の金額を教えて',
    cases: ['jobcover-both', 'jobdaily-salaried'],
  },
  {
    id: 'jobdaily-wage',
    question: '法定時間外の割増賃金を月給制で計算したい。失業したら基本手当は1日いくら？',
    cases: ['paymonth-kawasaki', 'jobdaily-monthly'],
  },
  {
    id: 'jobdaily-medical',
    question: '医療費控除はいくら？あと、離職時60歳の失業手当はいくら？月給30万円です',
    cases: ['medcost-low', 'jobdaily-older'],
  },
  {
    id: 'jobdaily-negative',
    question: '失業手当の金額と受給条件は？月給20万ではなく30万円、離職時35歳です',
    cases: ['jobdaily-monthly', 'jobqual-twelve'],
  },
  {
    id: 'jobdaily-net',
    question: '手取り20万円、60歳で退職。失業保険はいくらもらえる？待期は何日？',
    cases: ['jobdaily-older', 'jobwait-seven'],
  },
  {
    id: 'jobdaily-taxagain',
    question: '年収5000万円の税金を教えて。失業保険の給付率も知りたい',
    cases: ['salary-50m', 'jobdaily-less'],
  },
  {
    id: 'jobdaily-road',
    question: '自転車の青切符は何歳から？失業給付の日額計算もお願いします',
    cases: ['blueticket-sixteen', 'jobdaily-round'],
  },
  {
    id: 'jobdaily-month',
    question:
      '雇用保険の被保険者期間は1か月として数えられる？月給制で6か月の賃金総額150万円、47歳で離職。基本手当日額は？',
    cases: ['jobmonth-eleven', 'jobdaily-salaried'],
  },
  {
    id: 'jobdaily-timecut',
    question: '短時間労働者に該当。6か月の賃金合計120万円。失業保険の給付額と所定給付日数を確認したい',
    cases: ['jobdaily-short', 'jobdays-twenty'],
  },
  {
    id: 'jobdaily-boundary',
    question: '基本手当の日額と待期を知りたい。64歳で離職、賃金日額は７，５８９円です',
    cases: ['jobdaily-tie-b', 'jobwait-seven'],
  },
  {
    id: 'jobdaily-separate',
    question: '失業手当の金額は？別の人の再就職手当も計算したい',
    cases: ['jobdaily-supported', 'rejob-nara-90'],
  },
  {
    id: 'jobdaily-income',
    question: '失業手当の日額の試算と給与の確定申告義務を確認',
    cases: ['jobdaily-salary', 'payfile-single'],
  },
  {
    id: 'jobdaily-notice',
    question:
      '再就職手当の金額を知りたい。基本手当の日額も試算して。40歳の時に離職。基本手当日額4,000円、賃金日額5,000円',
    cases: ['jobdaily-supported', 'rejob-nara-90'],
  },
  {
    id: 'rejob-tax',
    question: '年収5000万のそれぞれの税金と再就職手当の金額は？基本手当日額4000円、所定90日で残り90日',
    cases: ['salary-50m', 'rejob-nara-90'],
  },
  {
    id: 'rejob-days',
    question: '基本手当の所定給付日数は？再就職手当の計算もして',
    cases: ['jobdays-twenty', 'rejob-floor'],
  },
  {
    id: 'rejob-wait',
    question: '失業手当の受給条件と待期期間と再就職手当の金額を教えて',
    cases: ['jobqual-twelve', 'jobwait-seven', 'rejob-first'],
  },
  {
    id: 'rejob-rate',
    question: '再就職手当の支給率だけを確認したい。所定120日、残り40日。年収5000万円の税金も。',
    cases: ['rejob-rate', 'salary-50m'],
  },
  {
    id: 'rejob-med',
    question: '基本手当日額4,000円。所定270日のうち残り178日なら再就職手当いくら？医療費控除も試算したい',
    cases: ['rejob-nara-178', 'medcost-low'],
  },
  {
    id: 'rejob-bike',
    question: '再就職手当の金額を教えて。自転車の青切符は何歳から？',
    cases: ['rejob-uncertain', 'blueticket-sixteen'],
  },
  {
    id: 'rejob-pension',
    question:
      '所定給付日数90日、残り60日、基本手当日額7,830円。離職時60歳。再就職手当を試算して。国民年金保険料は月いくら？',
    cases: ['rejob-sixty', 'pensionfee-eight'],
  },
  {
    id: 'rejob-leave',
    question: '年次有給休暇は何日？再就職手当の金額も計算したい',
    cases: ['leave-full', 'rejob-before'],
  },
  {
    id: 'rejob-cover',
    question: '再就職手当はいくら？残り29日、所定90日。雇用保険の加入条件も確認したい',
    cases: ['rejob-short', 'jobcover-both'],
  },
  {
    id: 'rejob-time',
    question: '今週の残業は何時間？再就職手当はいくら？',
    cases: ['weekextra-both', 'rejob-fork'],
  },
  {
    id: 'rejob-paid',
    question: '雇用保険の賃金支払基礎日数と再就職手当の支給額を知りたい',
    cases: ['jobmonth-eleven', 'rejob-fork-up'],
  },
  {
    id: 'rejob-past',
    question: '再就職手当の計算をお願いします。2025年に再就職。最低賃金は？',
    cases: ['rejob-uncertain', 'wage-tokyo'],
  },
  {
    id: 'rejob-nara',
    question:
      '雇用保険の待期日数は？ 再就職手当はいくらになりますか。所定給付日数270日。基本手当日額4000円。残り228日',
    cases: ['jobwait-seven', 'rejob-nara-228'],
  },
  {
    id: 'rejob-nhi',
    question: '再就職手当の金額と国民健康保険の加入期限を教えて',
    cases: ['rejob-older', 'nhi-lost'],
  },
  {
    id: 'rejob-pay',
    question:
      '月給制の割増賃金と再就職手当の額を試算して。退職時48歳。基本手当日額は8,000円、所定給付日数は90日、支給残日数は61日',
    cases: ['paymonth-kawasaki', 'rejob-fraction'],
  },
  {
    id: 'rejob-three',
    question: '再就職手当の支給率と雇用保険の所定給付日数、最低賃金も調べて',
    cases: ['rejob-rate70', 'jobdays-twenty', 'wage-tokyo'],
  },
  {
    id: 'rejob-vol',
    question:
      '再就職手当はいくら？所定給付日数90日、残り60日、基本手当日額5,455円です。任意継続の2年満了で資格を失う日も知りたい',
    cases: ['rejob-extra', 'volend-leap'],
  },
  {
    id: 'week-tax',
    question:
      '年収5000万のそれぞれの税金と今週の残業時間を計算して。月〜金9時間、土曜3時間、日曜は法定休日で4時間',
    cases: ['salary-50m', 'weekextra-both'],
  },
  {
    id: 'week-pay',
    question: '今週の残業は何時間？月給30万円だと残業代はいくら？',
    cases: ['weekextra-daily', 'paymonth-monthly'],
  },
  {
    id: 'week-six',
    question:
      '今週の残業時間を計算して。月〜金は8時間、土曜も8時間、日曜休み。法定休日勤務なし。時間外労働の割増率は？',
    cases: ['weekextra-swap', 'premium-sixty'],
  },
  {
    id: 'week-time',
    question: '法定休日とは何ですか？今週の勤務表で法定時間外を集計したいです',
    cases: ['dayoff-one', 'weekextra-wed'],
  },
  {
    id: 'week-limit',
    question: '36協定の上限と、今週の法定時間外を計算したい',
    cases: ['overtime-month', 'weekextra-above-week'],
  },
  { id: 'week-min', question: '最低賃金と週の残業時間を計算したい', cases: ['wage-tokyo', 'weekextra-six'] },
  {
    id: 'week-break',
    question: '休憩は何分必要？月〜金は毎日9時間、土日休み。週の時間外労働を集計したい',
    cases: ['break-overtime', 'weekextra-daily'],
  },
  {
    id: 'week-leave',
    question: '年次有給休暇は何日？週の残業時間を計算。法定休日は休み',
    cases: ['leave-full', 'weekextra-short'],
  },
  {
    id: 'week-med',
    question: '今週の残業は何時間？医療費控除も計算したい',
    cases: ['weekextra-system', 'medcost-low'],
  },
  {
    id: 'week-road',
    question: '今週の法定時間外を集計したい。自転車の青切符は何歳から？',
    cases: ['weekextra-unknown', 'blueticket-sixteen'],
  },
  {
    id: 'week-one',
    question:
      '月給24万円、年間所定1920時間、法定時間外1時間と深夜1時間の残業代はいくら？週の勤務表でも法定時間外を計算。月曜は9時間、火曜から日曜まで休み。法定休日勤務なし',
    cases: ['weekextra-scheduled', 'paymonth-kawasaki'],
  },
  {
    id: 'week-triple',
    question: '年収5,000万円の税金、今週の法定時間外は何時間？月給制の割増賃金の金額も試算',
    cases: ['salary-50m', 'weekextra-two-minutes', 'paymonth-minute'],
  },
  {
    id: 'week-hours',
    question: '法定労働時間とは何ですか？今週の残業時間を集計。月〜金8時間、土日休み、法定休日の勤務なし',
    cases: ['hours-exact', 'weekextra-exact-week'],
  },
  {
    id: 'week-night',
    question: '週の残業を計算。深夜労働とは何時からですか？',
    cases: ['weekextra-holiday', 'premium-night'],
  },
  {
    id: 'week-holiday',
    question: '日と週の残業の重複を除いて計算したい。法定休日の割増率も確認したい',
    cases: ['weekextra-equal', 'premium-holiday'],
  },
  {
    id: 'week-long',
    question: '雇用保険の加入要件は？今週の法定時間外を勤務表から計算。変形労働時間制です',
    cases: ['jobcover-both', 'weekextra-system'],
  },
  {
    id: 'pay-tax',
    question: '年収5,000万円のそれぞれの税金と月給制の残業代の金額を試算したい',
    cases: ['salary-50m', 'paymonth-mixed'],
  },
  {
    id: 'pay-night-tax',
    question:
      '月給24万円、年間所定1,920時間、法定時間外1時間、深夜1時間の残業代はいくら？年収5000万の所得税と住民税も教えて',
    cases: ['paymonth-kawasaki', 'salary-50m'],
  },
  {
    id: 'pay-rate',
    question: '月給制の残業代の金額と割増率をそれぞれ確認したい',
    cases: ['paymonth-exact', 'premium-sixty'],
  },
  {
    id: 'pay-holiday',
    question: '月給制の法定休日手当はいくら？法定休日は週に何日必要？',
    cases: ['paymonth-rest', 'dayoff-one'],
  },
  {
    id: 'pay-ceiling',
    question: '36協定の残業上限と月給制の残業代はいくらになるか知りたい',
    cases: ['overtime-month', 'paymonth-above'],
  },
  {
    id: 'pay-threshold',
    question: '月給の最低賃金を確認して、月給制の残業代も試算したい',
    cases: ['wage-conversion-a', 'paymonth-monthly'],
  },
  {
    id: 'pay-hours',
    question: '時間外労働とは何ですか？月給で残業代を計算したい',
    cases: ['hours-day', 'paymonth-gifu-expression'],
  },
  {
    id: 'pay-deep',
    question: '月給17万円、所定170時間、所定内の深夜10時間。深夜手当を計算して。深夜の割増率も教えて',
    cases: ['paymonth-gifu-night', 'premium-night'],
  },
  {
    id: 'pay-break',
    question: '月給制の割増賃金の金額を計算したい。休憩は何分必要？',
    cases: ['paymonth-mixed', 'break-overtime'],
  },
  {
    id: 'pay-leave',
    question: '有給休暇の付与日数と月給制の残業代の金額を試算',
    cases: ['leave-full', 'paymonth-fraction'],
  },
  {
    id: 'pay-check',
    question: '月給制の残業代を計算して。医療費控除額も知りたい',
    cases: ['paymonth-unknown', 'medcost-low'],
  },
  {
    id: 'pay-road',
    question: '月給制の休日出勤手当を試算。自転車の青切符は何歳から？',
    cases: ['paymonth-overlap', 'blueticket-sixteen'],
  },
  {
    id: 'time-of-work',
    question: '時間外労働と休日労働はどう違いますか',
    cases: ['hours-week', 'dayoff-zero'],
  },
  {
    id: 'time-of-limits',
    question: '休日労働とは何ですか。時間外労働の上限と残業代の割増率も知りたい',
    cases: ['dayoff-four', 'overtime-year', 'premium-holiday'],
  },
  {
    id: 'pay-defs',
    question: '年収5000万円の所得税と住民税、時間外労働の定義、休日労働の定義を教えて',
    cases: ['salary-50m', 'hours-exact', 'dayoff-one'],
  },
  {
    id: 'pay-3',
    question: '年収5000万の税金、月給制の残業代の金額、医療費控除額を別々に計算して',
    cases: ['salary-50m-example', 'paymonth-minute', 'medcost-usual'],
  },
  {
    id: 'pay-retired',
    question: '月給制の残業代を試算したい。退職後も労災の給付を受けられる？',
    cases: ['paymonth-review', 'accassist-retired'],
  },
  {
    id: 'expense-compare',
    question:
      '通常の医療費控除とセルフメディケーション税制を比較したい。総所得金額等300万円、補填後の医療費18万円、対象薬5万円です。',
    cases: ['medcost-usual', 'medotc-work'],
  },
  {
    id: 'expense-person',
    question: 'セルフメディケーション税制と通常の医療費控除ではどっちが得？',
    cases: ['medotc-work', 'medcost-low'],
  },
  {
    id: 'expense-equal',
    question: '通常の医療費控除とセルフメディケーション税制でそれぞれの控除額を試算したい',
    cases: ['medcost-usual', 'medotc-same'],
  },
  {
    id: 'expense-limit',
    question: 'セルフメディケーションと通常の医療費控除の控除額の差を教えて',
    cases: ['medotc-max', 'medcost-cap'],
  },
  {
    id: 'expense-zero',
    question: '医療費控除とセルフメディケーションを比較したい',
    cases: ['medcost-line', 'medotc-line'],
  },
  {
    id: 'expense-family',
    question: '家族だけが健診を受けた。通常の医療費控除とセルフメディケーション税制ならどちらが得ですか？',
    cases: ['medcost-usual', 'medotc-family'],
  },
  {
    id: 'expense-unknown',
    question: '医療費控除とセルフメディケーション税制でどちらが有利ですか。健診が該当するかは確認中です',
    cases: ['medcost-low', 'medotc-check'],
  },
  {
    id: 'expense-rounding',
    question: '通常の医療費控除とセルフメディケーション税制の金額を比べたい',
    cases: ['medcost-fraction', 'medotc-plus'],
  },
  {
    id: 'expense-link',
    question:
      '入院費20万円と入院給付金5万円、ほかの医療費3万円。補てん後の医療費の計算と通常の医療費控除額を試算したい',
    cases: ['mednet-part', 'medcost-usual'],
    reuse: { medcost: 'mednet' },
  },
  {
    id: 'expense-order',
    question: '医療費控除はどう計算する？入院費に対する入院給付金も差し引きたい',
    cases: ['mednet-part', 'medcost-usual'],
    reuse: { medcost: 'mednet' },
  },
  {
    id: 'expense-terms',
    question: '医療費控除での給付の控除と、所得からの控除額を知りたい',
    cases: ['mednet-part', 'medcost-usual'],
    reuse: { medcost: 'mednet' },
  },
  {
    id: 'expense-pay',
    question: '医療費控除の金額と、2026年分の確定申告期限は？',
    cases: ['medcost-usual', 'fileday-2026'],
  },
  {
    id: 'expense-receipt',
    question: '医療費控除の額とレシートは何年保管するの？',
    cases: ['medcost-low', 'medfile-manual'],
  },
  {
    id: 'expense-attached',
    question: '医療費通知の額と実際の支払額が違う。医療費控除の申告でほかの領収書は保存が必要？',
    cases: ['mednotice-sample', 'medfile-part'],
  },
  {
    id: 'expense-move',
    question: 'タクシー代と歯列矯正も医療費控除に含めていいの？',
    cases: ['medvisit-taxi', 'meditem-child'],
  },
  {
    id: 'expense-parking',
    question: '差額ベッド代と通院の駐車場代も医療費控除の対象になりますか',
    cases: ['meditem-room', 'medvisit-car'],
  },
  {
    id: 'expense-meals',
    question: '医療費控除の対象はどれ？治療に必要なバス代と病院の食事代',
    cases: ['medvisit-rail', 'meditem-lunch'],
  },
  {
    id: 'expense-drug',
    question: '市販のかぜ薬を医療費控除に入れられるかと領収書の保存期間を教えて',
    cases: ['meditem-cold', 'medfile-manual'],
  },
  {
    id: 'expense-visit-doc',
    question: '通院の交通費も医療費控除になる？医療費通知を添付する場合も領収書は保管が必要？',
    cases: ['medvisit-child', 'medfile-part'],
  },
  {
    id: 'expense-cover',
    question: '入院給付金が医療費より多い。医療費控除での差し引き方と明細書の添付について知りたい',
    cases: ['mednet-excess', 'medfile-manual'],
  },
  {
    id: 'expense-triple',
    question: '通院の電車代と歯の矯正が医療費控除の対象か、領収書は保存するかも教えて',
    cases: ['medvisit-rail', 'meditem-look', 'medfile-full'],
  },
  {
    id: 'expense-salary',
    question: '年収5000万のそれぞれの税金と医療費控除額を試算したい',
    cases: ['salary-50m-example', 'medcost-usual'],
  },
  {
    id: 'expense-and-salary',
    question: '医療費控除額も教えて。年収5000万円の税金と手取りはいくら？',
    cases: ['medcost-low', 'salary-50m-example'],
  },
  {
    id: 'expense-ticket',
    question: '駐車監視員の資格者証を紛失しました。医療費控除での領収書の保管期間も知りたい',
    cases: ['wardendoc-lost', 'medfile-manual'],
  },
  {
    id: 'expense-licence',
    question: '医療費控除はどう計算する？運転免許の更新講習の手数料も教えて',
    cases: ['medcost-over', 'lessonfee-gold'],
  },
  {
    id: 'expense-bothfile',
    question:
      '通常の医療費控除の明細書は必要？セルフメディケーション税制と通常の医療費控除の控除額を比較して',
    cases: ['medcost-usual', 'medfile-full', 'medotc-work'],
  },
  {
    id: 'warden-next',
    question: '駐車監視員の資格者証の交付条件と、現場での選任は？',
    cases: ['wardencard-adult', 'wardenwork-chosen'],
  },
  {
    id: 'warden-duty',
    question: '駐車監視員として働く制服と記章の条件、資格者証の取得条件も教えて',
    cases: ['wardenwork-badge', 'wardencard-equal'],
  },
  {
    id: 'warden-route',
    question: '駐車監視員の認定審査の経歴と資格者証の交付条件を確認したい',
    cases: ['wardencareer-control', 'wardencard-equal'],
  },
  {
    id: 'warden-manager',
    question: '駐車監視員資格者証の交付条件と認定審査。確認事務の管理を通算4年です',
    cases: ['wardencard-notyet', 'wardencareer-four'],
  },
  {
    id: 'warden-place',
    question: '放置車両確認機関の法人登録と駐車監視員の選任について教えて',
    cases: ['wardencorp-company', 'wardenwork-alternative'],
  },
  {
    id: 'warden-office',
    question: '駐車監視員の選任と放置車両の確認事務の法人登録を聞きたい',
    cases: ['wardenwork-nohire', 'wardencorp-office'],
  },
  {
    id: 'warden-apply',
    question: '駐車監視員資格者講習の申込書と資格者証の交付条件は？',
    cases: ['wardencourse-form', 'wardencard-old'],
  },
  {
    id: 'warden-youth',
    question: '駐車監視員資格者証の交付条件は？17歳です。講習の受講申込書も確認したい',
    cases: ['wardencard-age', 'wardencourse-image'],
  },
  {
    id: 'warden-renew',
    question: '駐車監視員資格者証の再交付と現場での携帯義務は？',
    cases: ['wardendoc-lost', 'wardenwork-absent'],
  },
  {
    id: 'warden-name',
    question: '駐車監視員が着用する記章と、資格者証の書き換えの手続は？',
    cases: ['wardenwork-alternativebadge', 'wardendoc-name'],
  },
  {
    id: 'warden-train',
    question: '駐車監視員の認定審査に必要な職歴と、講習の受講申込書の記載事項は？',
    cases: ['wardencareer-other', 'wardencourse-form'],
  },
  {
    id: 'warden-compare',
    question: '駐車監視員資格者講習の申込書と、認定に必要な取締り事務の経験を確認したい',
    cases: ['wardencourse-no', 'wardencareer-short'],
  },
  {
    id: 'warden-annual',
    question: '給与年収5000万円の税金と駐車監視員資格者証の交付条件は？',
    cases: ['salary-50m', 'wardencard-prior'],
  },
  {
    id: 'warden-salary',
    question: '駐車監視員の認定審査の職歴と年収5000万の税金を知りたい',
    cases: ['wardencareer-supervise', 'salary-50m'],
  },
  {
    id: 'warden-sum',
    question: '駐車監視員の資格者証をなくしました。給与年収5000万の税金も教えて',
    cases: ['wardendoc-lost', 'salary-50m'],
  },
  {
    id: 'warden-three',
    question: '駐車監視員の認定審査、資格者証の交付条件、現場の制服と選任の条件は？',
    cases: ['wardencareer-manager', 'wardencard-equal', 'wardenwork-chosen'],
  },
  {
    id: 'warden-job',
    question: '放置車両確認機関の法人登録の更新と、駐車監視員の制服と記章、資格者証の再交付も知りたい',
    cases: ['wardencorp-renew', 'wardenwork-chosen', 'wardendoc-damage'],
  },
  {
    id: 'warden-multi',
    question: '駐車監視員の受講申込書、認定審査と資格者証の交付条件、現場での選任を確認',
    cases: ['wardencourse-form', 'wardencareer-control', 'wardencard-adult', 'wardenwork-chosen'],
  },
  {
    id: 'pay-again',
    question: '青切符の仮納付の期限と、納付書の再交付について聞きたい',
    cases: ['ticketdays-blue', 'ticketslip-blue'],
  },
  {
    id: 'pay-first',
    question: '反則金の納付書を紛失。再交付の方法と納付期限を確認したい',
    cases: ['ticketslip-lost', 'ticketdays-direct'],
  },
  {
    id: 'pay-choice',
    question: '交通反則金の一括払いと、仮納付の日数は？',
    cases: ['ticketpay-once', 'ticketdays-leap'],
  },
  {
    id: 'pay-arrival',
    question: '反則金の通告書が遅れて届いた。いつまでに払う？納付書もなくした。',
    cases: ['ticketdays-later', 'ticketslip-lost'],
  },
  {
    id: 'pay-fee',
    question: '反則金の仮納付の期限はいつまで、通告書の送付費用も必要ですか？',
    cases: ['ticketdays-first', 'ticketsend-post'],
  },
  {
    id: 'pay-case',
    question: '交通反則金の分割納付は可能？公訴の提起が制限される条件も教えて',
    cases: ['ticketpay-all', 'ticketcase-past'],
  },
  {
    id: 'pay-multiple',
    question: '交通反則金の支払い期限、送付費用、納付書の再交付と分割納付は？',
    cases: ['ticketdays-same', 'ticketsend-post', 'ticketslip-broken', 'ticketpay-full'],
  },
  {
    id: 'pay-when',
    question: '反則金の公訴の制限、納付の期限と分割の可否は？',
    cases: ['ticketcase-period', 'ticketdays-early', 'ticketpay-full'],
  },
  {
    id: 'pay-blue',
    question: '自転車の青切符は何歳からで、反則金の支払い期限は？',
    cases: ['blueticket-sixteen', 'ticketdays-stop'],
  },
  {
    id: 'pay-return',
    question: '反則金を仮納付したら別の種別で通告。支払い期限はいつまで、返金はある？',
    cases: ['ticketcredit-other', 'ticketdays-direct'],
  },
  {
    id: 'pay-gross',
    question: '青切符の反則金を分割納付できますか？ それと年収5,000万円のそれぞれの税金は？',
    cases: ['ticketpay-pre', 'salary-50m'],
  },
  {
    id: 'pay-date-gross',
    question: '年収5000万円の税金と、青切符の納付期限を確認したい。告知日は2026年12月28日。',
    cases: ['salary-50m', 'ticketdays-blue'],
  },
  {
    id: 'pay-submit',
    question: '反則金の仮納付と本納付で分割払いや再交付はできますか？ 納付書をなくしました。',
    cases: ['ticketpay-all', 'ticketslip-lost'],
  },
  {
    id: 'pay-prosecute',
    question:
      '青切符の告知で氏名の確認ができなかった場合の例外と、交通反則金の通告前に公訴を提起できる場合を教えて',
    cases: ['ticketnotice-name', 'ticketcase-exempt'],
  },
  {
    id: 'pay-loss',
    question: '反則金の本納付書を紛失しました。再発行と一括納付の条件は？',
    cases: ['ticketslip-lost', 'ticketpay-once'],
  },
  {
    id: 'pay-mail',
    question:
      '反則金の通告書が郵送で届きました。通告日は2026年9月30日、受取日は2026年10月1日。納付期限と通告書の送付費用を確認。',
    cases: ['ticketdays-later', 'ticketsend-post'],
  },
  {
    id: 'pay-doubt',
    question: '反則金の告知是正で、仮納付の返還と公訴の制限を確認したい',
    cases: ['ticketcredit-correction', 'ticketcase-mistaken'],
  },
  {
    id: 'pay-end',
    question: '交通反則金の納付期限、分割納付、再交付する納付書、家裁審判の制限を教えて',
    cases: ['ticketdays-reverse', 'ticketpay-all', 'ticketslip-hard', 'ticketcase-why'],
  },
  {
    id: 'ticket-terms',
    question: '青切符の対象から外れる条件と、警察官が書面で告知するときの居所や氏名の確認は？',
    cases: ['ticketperson-sixteen', 'ticketnotice-ordinary'],
  },
  {
    id: 'ticket-order',
    question: '警察官による反則行為の告知で逃亡のおそれは関係しますか？ 反則者の要件も知りたい。',
    cases: ['ticketnotice-risk', 'ticketperson-driver'],
  },
  {
    id: 'ticket-subject',
    question:
      '自転車の青切符の対象から外れる条件、居所についての告知の例外、通告書の送付費用と仮納付の返還条件は？',
    cases: ['ticketperson-sixteen', 'ticketnotice-ordinary', 'ticketsend-paid', 'ticketcredit-same'],
  },
  {
    id: 'ticket-cost',
    question: '反則金の通告書の送付費用と仮納付後の返金条件を教えて',
    cases: ['ticketsend-other', 'ticketcredit-other'],
  },
  {
    id: 'ticket-receipt',
    question: '交通反則金の仮納付が本納付になるケースと通告書の送料は？',
    cases: ['ticketcredit-same', 'ticketsend-paid'],
  },
  {
    id: 'ticket-post',
    question: '交通反則告知書は逃亡のおそれがなくても出ますか。通告書の送付費用も必要ですか',
    cases: ['ticketnotice-ordinary', 'ticketsend-post'],
  },
  {
    id: 'ticket-cycle',
    question: '自転車で16歳です。反則者の要件と青切符の送付費用を知りたい',
    cases: ['ticketperson-sixteen', 'ticketsend-came'],
  },
  {
    id: 'ticket-car',
    question: '普通車での交通違反です。反則者の要件と、仮納付の返還について教えて',
    cases: ['ticketperson-driver', 'ticketcredit-pending'],
  },
  {
    id: 'ticket-returns',
    question: '反則金の仮納付の返還と通告書の送料について',
    cases: ['ticketcredit-none', 'ticketsend-none'],
  },
  {
    id: 'ticket-salary',
    question: '反則金の通告書の送付費用と年収5000万の税金の内訳は？',
    cases: ['ticketsend-post', 'salary-50m'],
  },
  {
    id: 'income-ticket',
    question: '年収5000万の税金と、反則金の通告書の送付費用は？',
    cases: ['salary-50m', 'ticketsend-came'],
  },
  {
    id: 'income-return',
    question: '年収5,000万円での税金と仮納付した反則金の返還は？',
    cases: ['salary-50m', 'ticketcredit-same'],
  },
  {
    id: 'ticket-income',
    question:
      '交通反則金を仮納付した後、別の種別の通告を受けたら返金されますか。年収5000万円の税金も確認したい。',
    cases: ['ticketcredit-other', 'salary-50m'],
  },
  {
    id: 'ticket-all',
    question: '反則者の要件と、氏名が明らかかによる告知の例外、仮納付後の返金と通告書の送付費用を確認',
    cases: ['ticketperson-foreign', 'ticketnotice-ordinary', 'ticketcredit-same', 'ticketsend-paid'],
  },
  {
    id: 'occupation-rules',
    question: '職場の健康診断は何年ごと？ 結果は会社で何年保存しますか？',
    cases: ['examtime-year', 'examrecord-keep'],
  },
  {
    id: 'occupation-after',
    question: '会社の定期健康診断の実施時期と、労基署への報告義務は？',
    cases: ['examtime-year', 'examreport-fifty'],
  },
  {
    id: 'occupation-person',
    question: '会社の定期健康診断結果を労基署に提出する？ 本人への健診結果の通知も必要？',
    cases: ['examreport-small', 'examrecord-keep'],
  },
  {
    id: 'occupation-office',
    question: 'オフィスで常時49人、うち女性30人。休憩室と休養室の設置は義務ですか？',
    cases: ['restspace-desk', 'liespace-desk'],
  },
  {
    id: 'occupation-factory',
    question: '工場の現場で常時49人、うち女性30人です。作業場の休憩設備と休養所は必要？',
    cases: ['restspace-dust', 'liespace-women'],
  },
  {
    id: 'occupation-night',
    question: '夜勤の健康診断の頻度と仮眠室の設置義務は？',
    cases: ['examtime-night', 'napspace-night'],
  },
  {
    id: 'occupation-room',
    question: '会社には従業員の休憩所と仮眠室が必要ですか？',
    cases: ['restspace-care', 'napspace-day'],
  },
  {
    id: 'occupation-three',
    question: '職場に休憩室、休養室と仮眠室を設置すべきですか？',
    cases: ['restspace-care', 'liespace-bare', 'napspace-both'],
  },
  {
    id: 'occupation-basis',
    question: '職場の休憩時間は何分必要？ 休憩室の設置義務はある？',
    cases: ['break-eight', 'restspace-care'],
  },
  {
    id: 'occupation-stand',
    question: '工場の現場に休憩設備と立ち仕事用のいすを用意する義務がある？',
    cases: ['restspace-dust', 'standseat-floor'],
  },
  {
    id: 'occupation-period',
    question: '入社時の健康診断で前の結果を使えますか？ 会社は定期健診を何回行いますか？',
    cases: ['examentry-some', 'examtime-year'],
  },
  {
    id: 'occupation-join',
    question: '社員の雇入時健康診断の省略と雇用保険の資格取得届の期限を知りたい',
    cases: ['examentry-all', 'jobenter-april'],
  },
  {
    id: 'occupation-social',
    question: '社会保険の取得届はいつまでですか？ 雇い入れ時健診は必要？',
    cases: ['hirein-april', 'examentry-old'],
  },
  {
    id: 'occupation-short',
    question:
      '通常業務のパートは週30時間、通常の労働者は週40時間。健康診断の対象ですか？ 職場の健診の間隔も知りたい',
    cases: ['exampart-equal', 'examtime-year'],
  },
  {
    id: 'occupation-job',
    question: 'パートは健診の対象ですか？ 雇用保険の加入条件も知りたい',
    cases: ['exampart-half', 'jobcover-both'],
  },
  {
    id: 'occupation-select',
    question: '定期健診の結果の保存期間と会社の休養室の設置基準を教えて',
    cases: ['examrecord-own', 'liespace-fifty'],
  },
  {
    id: 'occupation-dental',
    question: '職場の歯科健診の頻度は？ 有害業務の定期歯科健診の報告は必要？',
    cases: ['examtime-teeth', 'examreport-oral'],
  },
  {
    id: 'occupation-staff',
    question: 'パートの定期健診の対象要件。会社が健診結果を労基署に報告するのは何人から？',
    cases: ['exampart-short', 'examreport-small'],
  },
  {
    id: 'occupation-chair',
    question: '立ち仕事で椅子は義務？ 仕事の途中で仮眠する場所を設置する義務は？',
    cases: ['standseat-desk', 'napspace-none'],
  },
  {
    id: 'occupation-record',
    question: '健康診断個人票の保存期間と事業場の休憩室・休養室の設置基準は？',
    cases: ['examrecord-night', 'restspace-care', 'liespace-fifty'],
  },
  {
    id: 'occupation-salary',
    question: '年収5000万の税金と勤務先の定期健康診断の間隔は？',
    cases: ['salary-50m', 'examtime-year'],
  },
  {
    id: 'occupation-tax-teeth',
    question: '年収5000万の税金と会社の有害業務に係る歯科健診の報告義務は？',
    cases: ['salary-50m', 'examreport-oral'],
  },
  {
    id: 'occupation-tax-part',
    question: '年収5000万の税金と、アルバイトへの健康診断は必要か教えて',
    cases: ['salary-50m', 'exampart-renewal'],
  },
  {
    id: 'occupation-tax-room',
    question: '年収5000万の税金と、勤務先に休憩室と休養室を設置する義務を教えて',
    cases: ['salary-50m', 'restspace-desk', 'liespace-fifty'],
  },
  {
    id: 'occupation-tax-three',
    question: '年収5000万の税金。入社時健診は省略可能？ 雇用保険の資格取得届はいつまで？',
    cases: ['salary-50m', 'examentry-first', 'jobenter-last'],
  },
  {
    id: 'occupation-tax-after',
    question: '年収5000万の税金と、会社の定期健康診断の実施時期、労基署への健診結果の報告義務について',
    cases: ['salary-50m', 'examtime-night', 'examreport-fifty'],
  },
  {
    id: 'notice-both',
    question: '2026年4月1日入社。雇用保険と社会保険の取得届はいつまで？',
    cases: ['jobenter-april', 'hirein-april'],
  },
  {
    id: 'notice-leaving',
    question: '2026年3月31日退職。雇用保険と社会保険の喪失届はいつまで？',
    cases: ['jobexit-march', 'hireout-march'],
  },
  {
    id: 'notice-different',
    question: '雇用保険の資格取得届と社会保険の資格喪失届の期限',
    cases: ['jobenter-last', 'hireout-march'],
  },
  {
    id: 'notice-change',
    question: '健康保険の資格取得届と雇用保険の資格喪失届の期限',
    cases: ['hirein-april', 'jobexit-april'],
  },
  {
    id: 'notice-all',
    question: '事業主による雇用保険と社会保険の資格取得届、資格喪失届の期限を比較したい',
    cases: ['jobenter-april', 'jobexit-march', 'hirein-april', 'hireout-march'],
  },
  { id: 'notice-year', question: '雇用保険の取得と喪失の期限は？', cases: ['jobenter-next', 'jobexit-dec'] },
  {
    id: 'notice-medical',
    question: '健康保険の取得届と喪失届の提出期限はいつですか',
    cases: ['hirein-leap', 'hireout-leap'],
  },
  {
    id: 'notice-letter',
    question: '雇用保険の喪失届はいつまでで、本人が離職票を希望しないとき、離職証明書を添付しますか？',
    cases: ['jobexit-golden', 'jobletter-before'],
  },
  {
    id: 'notice-submitted',
    question: '雇用保険の資格喪失届はいつまで？離職証明書を提出済みでも後日の請求に応じますか？',
    cases: ['jobexit-eve', 'jobletter-filed'],
  },
  {
    id: 'notice-shift',
    question: '雇用保険の転勤届の期限と社会保険の資格取得届の提出期限',
    cases: ['jobshift-april', 'hirein-april'],
  },
  {
    id: 'notice-shift-date',
    question: '転勤日は2026年4月1日。雇用保険の転勤届と、社会保険の資格取得届の提出期限',
    cases: ['jobshift-april', 'hirein-court'],
  },
  {
    id: 'notice-retire-taxes',
    question: '年収5000万の税金と、離職時59歳で本人が離職票を希望しない場合に離職証明書は必要？',
    cases: ['salary-50m', 'jobletter-edge'],
  },
  {
    id: 'notice-registration-taxes',
    question: '年収5000万のそれぞれの税金、雇用保険の資格取得届の期限も教えて',
    cases: ['salary-50m', 'jobenter-summer'],
  },
  {
    id: 'notice-quit-taxes',
    question: '年収5000万の税金と雇用保険の喪失届の提出期限は？',
    cases: ['salary-50m', 'jobexit-bridge'],
  },
  {
    id: 'notice-move-taxes',
    question: '年収5000万の税金と雇用保険の転勤届の提出先を知りたい',
    cases: ['salary-50m', 'jobshift-jan'],
  },
  {
    id: 'notice-new-taxes',
    question: '年収5000万の所得税と住民税、健康保険の取得届の期限を知りたい',
    cases: ['salary-50m', 'hirein-end'],
  },
  {
    id: 'notice-expiry-taxes',
    question: '年収5000万の税金と厚生年金の資格喪失届の提出期限は？',
    cases: ['salary-50m', 'hireout-winter'],
  },
  {
    id: 'notice-same-day',
    question: '2026年4月1日入社。雇用保険と健康保険の資格取得届の期限、離職証明書の添付条件をそれぞれ教えて',
    cases: ['jobenter-april', 'hirein-april', 'jobletter-silent'],
  },
  {
    id: 'notice-names',
    question: '雇用保険の資格喪失日は2026年4月1日、喪失届はいつまで？ 社会保険の資格取得届も知りたい',
    cases: ['jobexit-april', 'hirein-april'],
  },
  {
    id: 'notice-tax-both',
    question: '年収5000万の税金と、社員の雇用保険と社会保険の資格取得届はいつまでですか',
    cases: ['salary-50m', 'jobenter-date', 'hirein-court'],
  },
  {
    id: 'copy-two',
    question: '住民票の広域交付と戸籍謄本の広域交付を利用したい',
    cases: ['copywide-self', 'familywide-self'],
  },
  {
    id: 'copy-family',
    question: '戸籍謄本と住民票の広域交付の条件を調べたい',
    cases: ['familywide-line', 'copywide-same'],
  },
  {
    id: 'copy-paper',
    question: '戸籍の附票と住民票を広域交付で取れますか',
    cases: ['familywide-history', 'copywide-self'],
  },
  {
    id: 'copy-home',
    question: '本籍入りの住民票を広域交付で取れますか。戸籍謄本も広域交付で取れますか',
    cases: ['copywide-home', 'familywide-self'],
  },
  {
    id: 'copy-power',
    question: '代理人が住民票の広域交付と戸籍謄本の広域交付を申請したい',
    cases: ['copywide-agent', 'familywide-agent'],
  },
  {
    id: 'copy-wage',
    question: '年収5000万円の税金と住民票の広域交付について',
    cases: ['salary-50m', 'copywide-same'],
  },
  {
    id: 'copy-old-tax',
    question: '亡くなった父の除票を請求したい。年収5000万の税金も知りたい',
    cases: ['copyrequest-dead', 'salary-50m'],
  },
  {
    id: 'copy-tax-note',
    question: '年収5000万の税金と自分の住民票に本籍を表示したい',
    cases: ['salary-50m', 'copyentry-home'],
  },
  {
    id: 'copy-reg-tax',
    question: '他の市で祖父の改製原戸籍謄本を取れますか。年収5000万の税金も教えて',
    cases: ['familywide-old', 'salary-50m'],
  },
  {
    id: 'copy-tax-two',
    question: '年収5000万の税金と住民票と戸籍謄本の広域交付を教えて',
    cases: ['salary-50m', 'copywide-separate', 'familywide-spouse'],
  },
  {
    id: 'copy-park',
    question: '車庫証明の距離と住民票の広域交付の条件を確認したい',
    cases: ['garagefit-limit', 'copywide-id'],
  },
  {
    id: 'copy-delivery',
    question: '住民票の広域交付と、トラックに積める荷物の重量の上限',
    cases: ['copywide-self', 'loadmass-limit'],
  },
  {
    id: 'copy-mark-load',
    question: '自分の住民票に続柄を記載したい。トラックの積載物の幅も知りたい',
    cases: ['copyentry-name', 'loadwidth-limit'],
  },
  {
    id: 'copy-student',
    question: '広域交付で戸籍謄本と住民票の写し、さらに年収5000万円のそれぞれの税金を確認したい',
    cases: ['copywide-same', 'familywide-sibling', 'salary-50m'],
  },
  {
    id: 'copy-cars',
    question: '住民票の広域交付と車庫証明の適用地域を教えて',
    cases: ['copywide-self', 'garagearea-sapporo'],
  },
  {
    id: 'copy-hours',
    question: '自分の住民票の写しを請求したい。労働時間と休憩時間の下限も知りたい',
    cases: ['copyrequest-self', 'break-six'],
  },
  { id: 'cargo-horiz', question: '積載物の長さと幅の上限', cases: ['loadlength-limit', 'loadwidth-limit'] },
  {
    id: 'cargo-axis',
    question: 'トラックに積む荷物の幅と長さを比べたい',
    cases: ['loadwidth-shift', 'loadlength-both'],
  },
  {
    id: 'cargo-heights',
    question: '車の荷物の高さと長さの制限は？',
    cases: ['loadheight-over', 'loadlength-shift'],
  },
  {
    id: 'cargo-kg',
    question: '原付の積載物の重量と高さはいくらまで',
    cases: ['loadmass-moped', 'loadheight-moped'],
  },
  {
    id: 'cargo-three',
    question: 'バイクの荷物の長さと幅と重さの制限',
    cases: ['loadlength-sum', 'loadwidth-bike', 'loadmass-bike'],
  },
  {
    id: 'cargo-four',
    question: '原付に載せる荷物の長さと幅と高さと重さの制限',
    cases: ['loadlength-moped', 'loadwidth-moped', 'loadheight-moped', 'loadmass-mopedover'],
  },
  {
    id: 'cargo-track',
    question: 'トラックの積載物の全長、幅、高さ、最大積載量の上限だけ教えて',
    cases: ['loadlength-limit', 'loadwidth-limit', 'loadheight-limit', 'loadmass-limit'],
  },
  {
    id: 'cargo-height-width',
    question: '車の荷物の高さと左右のはみ出しを教えて',
    cases: ['loadheight-route', 'loadwidth-single'],
  },
  {
    id: 'cargo-measured',
    question:
      'トラックの長さは5m、車幅は1.8m。荷物の長さは6m、荷物の幅は2.16m、前に50cm、後ろに50cm、左に18cm、右に18cmはみ出す。',
    cases: ['loadlength-both', 'loadwidth-both'],
  },
  {
    id: 'cargo-size-money',
    question: '年収5000万の税金とトラックに載せる荷物の長さの制限',
    cases: ['salary-50m', 'loadlength-both'],
  },
  {
    id: 'cargo-weigh-money',
    question: '車検証の最大積載量は350kg、荷物の重さは350.001kg。過積載と年収5000万の税金',
    cases: ['loadmass-over', 'salary-50m'],
  },
  {
    id: 'cargo-money-high',
    question: '年収5000万円の税金と軽自動車の荷物の高さ制限',
    cases: ['salary-50m', 'loadheight-mini'],
  },
  {
    id: 'cargo-money-moped',
    question: '年収5000万円の税金と原付に積める荷物の重さと幅を教えて',
    cases: ['salary-50m', 'loadmass-moped', 'loadwidth-moped'],
  },
  {
    id: 'cargo-stack',
    question: '年収5000万の税金と積載物の長さと幅と高さをまとめて教えて',
    cases: ['salary-50m', 'loadlength-shift', 'loadwidth-single', 'loadheight-shorter'],
  },
  {
    id: 'cargo-truck-time',
    question: 'トラックの積載物の幅の上限と路上での長時間駐車',
    cases: ['loadwidth-limit', 'roadtime-dark'],
  },
  {
    id: 'cargo-road-height',
    question: '路上での長時間駐車と積載物の高さの上限',
    cases: ['roadtime-store', 'loadheight-exact'],
  },
  {
    id: 'income-district',
    question: '年収5000万の税金と車庫証明の適用地域を知りたい',
    cases: ['salary-50m', 'garagearea-sapporo'],
  },
  {
    id: 'district-income',
    question: '軽自動車の届出の対象地域と年収5000万の税金',
    cases: ['garagearea-town', 'salary-50m'],
  },
  {
    id: 'income-long',
    question: '年収5000万円の税金と路上の同じ場所に12時間駐車する場合の禁止',
    cases: ['salary-50m', 'roadtime-noon'],
  },
  {
    id: 'roadtime-income',
    question: '道路を車庫代わりに使う場合と年収5000万円の税金',
    cases: ['roadtime-store', 'salary-50m'],
  },
  {
    id: 'roadtime-district',
    question: '路上での長時間駐車の禁止と車庫証明の適用地域',
    cases: ['roadtime-cross', 'garagearea-listed'],
  },
  {
    id: 'district-roadtime',
    question: '車庫証明の対象地域と路上での長時間駐車の禁止について',
    cases: ['garagearea-other', 'roadtime-day'],
  },
  {
    id: 'long-registered',
    question: '道路上での長時間駐車と普通車の車庫証明の要否',
    cases: ['roadtime-just', 'garageproof-new'],
  },
  {
    id: 'registered-roadtime',
    question: '登録車の車庫証明は必要か、路上で連続12時間駐車したらどうなるか',
    cases: ['garageproof-parking', 'roadtime-noon'],
  },
  {
    id: 'short-light',
    question: '路上の同じ場所で7時間59分駐車する場合と軽自動車の保管場所届出の要否',
    cases: ['roadtime-short', 'garagekei-changed'],
  },
  {
    id: 'long-fit',
    question: '路上で夜間の長時間駐車と車庫の距離要件',
    cases: ['roadtime-dark', 'garagefit-limit'],
  },
  {
    id: 'three-long',
    question: '年収5000万の税金と普通車の車庫証明の要否と路上での長時間駐車',
    cases: ['salary-50m', 'garageproof-outside', 'roadtime-store'],
  },
  {
    id: 'income-road-ward',
    question: '年収5000万円の税金と車庫証明の対象地域、道路上で連続12時間駐車する場合',
    cases: ['salary-50m', 'garagearea-wards', 'roadtime-noon'],
  },
  {
    id: 'income-garage',
    question: '年収5000万円の税金と普通車の車庫証明の要否',
    cases: ['salary-50m', 'garageproof-new'],
  },
  {
    id: 'garage-income',
    question: '普通車の車庫だけ変更した場合の届出期限と年収5000万の税金',
    cases: ['garageproof-parking', 'salary-50m'],
  },
  {
    id: 'income-light',
    question: '年収5000万の税金と軽自動車の保管場所届出は必要か',
    cases: ['salary-50m', 'garagekei-start'],
  },
  {
    id: 'income-distance',
    question: '年収5000万円の税金と車庫の距離制限を知りたい',
    cases: ['salary-50m', 'garagefit-limit'],
  },
  {
    id: 'garage-both',
    question: '普通車と軽自動車で車庫証明は必要ですか',
    cases: ['garageproof-new', 'garagekei-start'],
  },
  {
    id: 'light-registered',
    question: '軽四輪の保管場所届出と登録車の車庫証明が必要か',
    cases: ['garagekei-changed', 'garageproof-transfer'],
  },
  {
    id: 'garage-compare',
    question: '普通車の車庫証明と軽自動車の車庫変更届について必要かどうか',
    cases: ['garageproof-same', 'garagekei-changed'],
  },
  {
    id: 'fit-proof',
    question: '車庫の距離と登録車の車庫証明が必要か',
    cases: ['garagefit-above', 'garageproof-base'],
  },
  {
    id: 'fit-light',
    question: '車庫の要件と軽自動車の保管場所届出の要否',
    cases: ['garagefit-short', 'garagekei-changed'],
  },
  {
    id: 'fit-new',
    question: '車庫まで直線で2km。車庫の要件と登録車の新規登録時に車庫証明は必要か',
    cases: ['garagefit-limit', 'garageproof-new'],
  },
  {
    id: 'income-both',
    question: '年収5000万の税金と普通車と軽自動車の車庫証明の要否',
    cases: ['salary-50m', 'garageproof-outside', 'garagekei-outside'],
  },
  {
    id: 'three-garage',
    question: '車庫の距離と登録車の車庫証明と軽自動車の保管場所届出の要否',
    cases: ['garagefit-below', 'garageproof-parking', 'garagekei-inward'],
  },
  {
    id: 'income-car-fit',
    question: '年収5000万の税金と車庫の要件と普通車の車庫証明の要否',
    cases: ['salary-50m', 'garagefit-right', 'garageproof-new'],
  },
  {
    id: 'income-light-fit',
    question: '年収5000万円の税金と車庫の広さと軽自動車の車庫の届出期限',
    cases: ['salary-50m', 'garagefit-access', 'garagekei-changed'],
  },
  {
    id: 'gross-parking',
    question: '年収5000万のそれぞれの税金と普通車の放置違反金はいくら？',
    cases: ['salary-50m', 'parkamount-parking-car'],
  },
  {
    id: 'parking-gross',
    question: '普通車の放置違反金と年収5,000万円の税金はいくら？',
    cases: ['parkamount-standing-car', 'salary-50m'],
  },
  {
    id: 'levy-day',
    question:
      '普通車の放置違反金をいくら納めるの？放置車両確認標章が2026年12月2日に付いた場合の30日目も知りたい',
    cases: ['parkamount-specialpark-car', 'parkday-year'],
  },
  {
    id: 'levy-day-back',
    question: '令和6年1月30日に確認標章が付いた場合の30日目と、原付の放置違反金はいくら？',
    cases: ['parkday-leap', 'parkamount-timed-bike'],
  },
  {
    id: 'levy-use',
    question: '放置違反金は何円？放置駐車で何回から使用制限？',
    cases: ['parkamount-parking-car', 'parkuse-example'],
    reuse: { parkuse: 'parkamount' },
  },
  {
    id: 'use-levy',
    question: '放置駐車で車両の使用制限は最長何か月？放置違反金の金額も教えて。',
    cases: ['parkuse-large', 'parkamount-specialstop-large'],
    reuse: { parkamount: 'parkuse' },
  },
  {
    id: 'levy-credit',
    question: '放置違反金の金額と反則金も納付した場合の還付条件を教えて',
    cases: ['parkamount-standing-bike', 'parkcredit-fine'],
  },
  {
    id: 'credit-levy',
    question: '放置違反金を仮納付したら返還される条件は？別の車の放置違反金の金額も知りたい',
    cases: ['parkcredit-prior', 'parkamount-timed-car'],
  },
  {
    id: 'order-use',
    question: '放置駐車の標章から30日後はいつ？車両の使用制限の回数基準は？',
    cases: ['parkday-century', 'parkuse-two'],
  },
  {
    id: 'order-credit',
    question:
      '放置車両確認標章の取付日は2026年10月1日。30日目はいつ？反則金も払ったら放置違反金が戻る条件は？',
    cases: ['parkday-middle', 'parkcredit-fine'],
  },
  {
    id: 'use-credit',
    question:
      '放置駐車で使用制限の前歴は1回。過去6か月の納付命令は1回。使用制限の回数基準と、放置違反金が返還される条件は？',
    cases: ['parkuse-one', 'parkcredit-charged'],
  },
  {
    id: 'credit-use',
    question:
      '放置違反金と反則金をどちらも納めたときの還付条件と、放置駐車の使用制限で車を使えなくなる回数基準を教えて',
    cases: ['parkcredit-fine', 'parkuse-clean'],
  },
  {
    id: 'levy-three',
    question: '放置違反金の額、使用制限は最長何か月、二重払いの返金条件は？',
    cases: ['parkamount-specialpark-bike', 'parkuse-bike', 'parkcredit-fine'],
    reuse: { parkuse: 'parkamount' },
  },
  {
    id: 'levy-four',
    question:
      '放置車両確認標章から30日目は？放置違反金の額、両方払った場合の還付条件、車の使用制限は最長何か月？',
    cases: ['parkday-year', 'parkamount-parking-car', 'parkcredit-fine', 'parkuse-over'],
    reuse: { parkuse: 'parkamount' },
  },
  {
    id: 'levy-many',
    question: '年収5000万円の所得税と住民税、普通車の放置違反金はいくら？反則金も払うと返金される条件は？',
    cases: ['salary-50m', 'parkamount-parking-car', 'parkcredit-fine'],
  },
  {
    id: 'plan-nhi',
    reuse: { nhistart: 'volend' },
    question: '任意継続の資格取得日は2024年4月1日。2年満了で資格喪失日はいつ？国保の届出もいつまで？',
    cases: ['volend-full', 'nhistart-family'],
  },
  {
    id: 'request-nhi',
    reuse: { nhistart: 'volend' },
    question: '任意継続をやめたい。資格喪失申出の受理日は2026年3月12日。国保はいつから？',
    cases: ['volend-wish', 'nhistart-family'],
  },
  {
    id: 'quit-nhi',
    reuse: { nhistart: 'volend' },
    question: '任意継続をやめたい。終了申出の受理日は2026年3月12日。資格喪失日と国保の加入期限は？',
    cases: ['volend-wish', 'nhistart-family'],
  },
  {
    id: 'turn-tax',
    question: '給与年収5000万のそれぞれの税金と、65歳になったら介護保険料は何月分からか教えて',
    cases: ['salary-50m', 'careturn-april'],
  },
  {
    id: 'join-tax',
    question:
      '年収5000万のそれぞれの税金と、就職後に国保をいつまで使えるか教えて。健保の資格取得日は2026年4月1日',
    cases: ['salary-50m', 'nhiexit-work'],
  },
  {
    id: 'vol-tax',
    question: '給与年収5000万円の税金の内訳と、任意継続の2年満了日はいつ？',
    cases: ['salary-50m', 'volend-leap'],
  },
  {
    id: 'addition-tax',
    question: '年収5000万円のそれぞれの税金と、第2子が生まれたら児童手当は何月分から増額？',
    cases: ['salary-50m', 'childmore-fifteen'],
  },
  {
    id: 'drop-tax',
    question: '年収5000万円のそれぞれの税金は？上の子が自立。児童手当はいつから減額？',
    cases: ['salary-50m', 'childdrop-last'],
  },
  {
    id: 'tax-shift',
    reuse: { nhistart: 'volend' },
    question: '年収5000万円のそれぞれの税金、任意継続の2年満了日と国保に入る期限も知りたい',
    cases: ['salary-50m', 'volend-full', 'nhistart-family'],
  },
  {
    id: 'tax-children',
    question: '年収5000万のそれぞれの税金と児童手当。生計費を負担する大学生も多子加算の対象？月額も知りたい',
    cases: ['salary-50m', 'childrank-works', 'childamount-third'],
  },
  {
    id: 'care-pension-year',
    question: '65歳の介護保険料は何月分から？住民税を年金から引く条件も知りたい',
    cases: ['careturn-april', 'resqual-threshold'],
  },
  {
    id: 'care-number',
    question: '65歳の介護保険は何号？介護保険料は何月分から？',
    cases: ['carecover-sixtyfive', 'careturn-second'],
  },
  {
    id: 'drop-total',
    question: '上の子への仕送りをやめた。児童手当はいつから減る？減った後の月額と支払月も教えて',
    cases: ['childdrop-middle', 'childamount-two', 'childmonth-odd'],
  },
  {
    id: 'rank-monthly',
    question: '大学生の兄の生計費を負担。児童手当の多子加算で数えられる？月額も教えて',
    cases: ['childamount-third', 'childrank-works'],
  },
  {
    id: 'rank-month',
    question: '児童手当。上の子は2004年4月1日生まれ。2026年4月分の多子加算で数えられる？月額は？',
    cases: ['childrank-after', 'childamount-two'],
  },
  {
    id: 'rank-two',
    question: '児童手当の多子加算。大学生の生計費は負担していません。順位と月額を知りたい',
    cases: ['childamount-two', 'childrank-independent'],
  },
  {
    id: 'new-sibling',
    question: '月末に2人目を出産。児童手当の増額月と月額と振込月は？',
    cases: ['childmonth-odd', 'childamount-two', 'childmore-fifteen'],
  },
  {
    id: 'child-more-month',
    question:
      '児童手当。第2子の出生日は2026年6月30日。額改定請求の受理日は2026年7月15日。いつから増額？月額はいくら？',
    cases: ['childmore-fifteen', 'childamount-two'],
  },
  {
    id: 'child-later',
    question:
      '児童手当を受給中。第2子の出生日は2026年6月30日。額改定請求の受理日は2026年7月16日。いつから増える？児童手当の支払月も確認したい',
    cases: ['childmore-sixteen', 'childmonth-even'],
  },
  {
    id: 'child-more-plan',
    question: '2026年6月30日に第2子が生まれました。児童手当の増額の申請はいつまで？月額も知りたい',
    cases: ['childmore-plan', 'childamount-two'],
  },
  {
    id: 'child-care-next',
    question: '父の65歳の介護保険料は何月分から？第2子を出産した後、児童手当の増額は何月分から？',
    cases: ['careturn-may', 'childmore-same'],
  },
  {
    id: 'pension-year',
    reuse: { respension: 'resprior' },
    question:
      '年金の住民税、前年度の年税額90,400円、今年度の年税額120,000円。仮徴収と本徴収はそれぞれいくら？',
    cases: ['resprior-kuma', 'respension-kuma'],
  },
  {
    id: 'three-bills',
    question:
      '住民税の年税額25万円、給与天引き15万円、普通徴収7万円、年金天引き3万円。合計は合ってる？ 年金天引きになる年齢の条件は？',
    cases: ['resmatch-mito', 'resqual-threshold'],
  },
  {
    id: 'split-age',
    question:
      '住民税の年金天引きの条件は？4月1日時点で65歳、老齢基礎年金の年額18万円。初年度の年金分の年税額5万円をどう分けるの？',
    cases: ['resqual-threshold', 'resstart-mito'],
  },
  {
    id: 'split-compare',
    question: '年金の住民税で初年度の5回分と、翌年の仮徴収額を比べたい。',
    cases: ['resstart-kuma', 'resprior-kuma'],
  },
  {
    id: 'slip-start',
    question: '住民税の通知の年額と内訳を照合したい。公的年金からの特別徴収が初めての場合の各回の金額は？',
    cases: ['resmatch-less', 'resstart-odd'],
  },
  {
    id: 'move-source',
    question:
      '2026年1月2日に引っ越した。令和8年度の住民税はどこに納める？年金からの住民税の特別徴収は転出後も続く？',
    cases: ['resplace-after', 'resmove-before'],
  },
  {
    id: 'move-early',
    question:
      '住民税の年金天引き。前年度の年税額90,400円から仮徴収はいくら？市外へ転出後も引かれる？4月1日は旧住所。',
    cases: ['resprior-kuma', 'resmove-after'],
  },
  {
    id: 'move-edge',
    question: '市民税はどんな人が年金から特別徴収されますか。4月1日に転居したらいつまで天引き？',
    cases: ['resqual-above', 'resmove-boundary'],
  },
  {
    id: 'move-tax',
    question: '給与年収5000万円のそれぞれの税金と、住民税の年金天引きが転出後に止まる月を知りたい',
    cases: ['salary-50m', 'resmove-after'],
  },
  {
    id: 'split-tax',
    question: '年収5000万円のそれぞれの税金は？ 住民税の年金天引きの主な条件を教えて',
    cases: ['salary-50m', 'resqual-threshold'],
  },
  {
    id: 'slip-tax',
    question: '給与年収5000万円の税金を教えて。住民税の通知の年税額と内訳を照合したい。',
    cases: ['salary-50m', 'resmatch-mito'],
  },
  {
    id: 'amend-tax',
    question:
      '年収5000万円の各税と、年金特別徴収の税額変更後の12月と2月の金額を計算して。変更日は令和8年10月10日。',
    cases: ['salary-50m', 'resadjust-oct10'],
  },
  {
    id: 'amend-move',
    question:
      '住民税の年金天引きの本徴収額が変更されたらいつから反映される？市外へ転居したら天引きはいつまで？',
    cases: ['resadjust-oct11', 'resmove-after'],
  },
  {
    id: 'amend-target',
    question: '年金の住民税の特別徴収は何歳から？本徴収税額の変更日は2026年12月11日。変更後の差額はいくら？',
    cases: ['resqual-threshold', 'resadjust-dec11'],
  },
  {
    id: 'amend-sum',
    question: '住民税の年金天引きの税額変更後の差額。年税額と内訳の照合もしたい。',
    cases: ['resadjust-reduced', 'resmatch-excess'],
  },
  {
    id: 'move-notice',
    question: '引っ越した年の住民税はどこに納める？住民税の年税額と給与天引き・納付書の合計を照合したい。',
    cases: ['resplace-on', 'resmatch-no-slip'],
  },
  {
    id: 'split-transfer',
    question: '住民税の年金特別徴収の初年度はいついくらずつ？また、転出後の住民税の年金天引きはいつまで？',
    cases: ['resstart-mito', 'resmove-before'],
  },
  {
    id: 'short-early',
    question: '年金の住民税の特別徴収の対象者と、4月6月8月に引く仮徴収額を教えて。',
    cases: ['resqual-multiple', 'resprior-small'],
  },
  {
    id: 'split-threshold',
    reuse: { respension: 'resprior' },
    question: '年金天引きの住民税で対象になる年齢と、仮徴収と本徴収それぞれの金額を知りたい',
    cases: ['resqual-threshold', 'resprior-kuma', 'respension-kuma'],
  },
  {
    id: 'unpaid-tax',
    reuse: { fundtax: 'fundsum' },
    question:
      '会社が倒産。32歳で退職し、定期賃金50万円と退職手当120万円が未払い。立替払額と源泉徴収は？受給申告書は未提出。',
    cases: ['fundsum-split', 'fundtax-national'],
  },
  {
    id: 'bank-first',
    question: '倒産で給料がもらえません。未払賃金立替払制度の要件と請求期限、必要な書類は？',
    cases: ['fundcase-part', 'fundwhen-claim'],
  },
  {
    id: 'bank-pay',
    question:
      '会社が倒産した。未払賃金の立替払は利用できる？退職時35歳で未払賃金の総額300万円。上限はいくら？',
    cases: ['fundcase-part', 'fundsum-above'],
  },
  {
    id: 'bank-salary',
    question: '給与年収5000万の税金と、未払賃金の立替払額は？退職時35歳、未払賃金の合計300万。',
    cases: ['salary-50m', 'fundsum-above'],
  },
  {
    id: 'bank-age',
    question: '退職時48歳で未払賃金立替払の計算をしたい。定期賃金150万円と退職手当320万円。請求はいつまで？',
    cases: ['fundsum-limit', 'fundwhen-claim'],
  },
  {
    id: 'bank-grant',
    question: '未払賃金の立替払の上限はいくら？解雇予告手当も対象ですか？',
    cases: ['fundsum-young', 'funditem-fire'],
  },
  {
    id: 'bank-bonus',
    question: '未払賃金立替払の上限は？賞与や解雇予告手当も対象ですか？',
    cases: ['fundsum-fortyfive', 'funditem-bonus'],
  },
  {
    id: 'bank-size',
    question:
      '小売業の法人で常時51人、資本金5000万円です。事実上の倒産の規模要件と認定申請の期限を確認したい',
    cases: ['fundsize-capital', 'fundwhen-six'],
  },
  {
    id: 'bank-plan',
    question:
      '倒産前に退職しました。破産申立日は2026年9月1日。未払賃金立替払の対象になる退職時期と申請に必要な事業の条件は？',
    cases: ['fundend-first', 'fundcase-part'],
  },
  {
    id: 'bank-due',
    reuse: { funditem: 'fundend' },
    question: '未払賃金の立替払いはどの退職時期が対象？定期賃金の支払期日も確認したい。',
    cases: ['fundend-same', 'funditem-first'],
  },
  {
    id: 'bank-early',
    question: '会社が倒産する前に退職した場合、立替払いの退職時期の条件と請求期限は？',
    cases: ['fundend-first', 'fundwhen-claim'],
  },
  {
    id: 'bank-when',
    question:
      '未払賃金の立替払で、対象になる退職日はいつから？破産申立日は2026年9月1日。機構への請求期限はいつ？',
    cases: ['fundend-first', 'fundwhen-claim'],
  },
  {
    id: 'bank-earlyexit',
    question: '会社の倒産前に退職した人も未払賃金立替払の対象？失業手当の受給資格は？',
    cases: ['fundend-prior', 'jobqual-twelve'],
  },
  {
    id: 'bank-insure',
    question:
      '会社が倒産し給料がもらえない。国が立て替える制度は？退職後の健康保険の任意継続と失業給付の受給資格は？',
    cases: ['fundcase-part', 'voluntary-two', 'jobqual-six'],
  },
  {
    id: 'bank-withdraw',
    question: '会社が倒産して給料がもらえません。立替払を相談する窓口と退職後の住民税の一括徴収を教えて',
    cases: ['fundcase-part', 'resexit-winter'],
  },
  {
    id: 'bank-whenage',
    question: '退職時30歳の未払い給与の立替払額と、退職後の住民税の一括徴収は？',
    cases: ['fundsum-thirty', 'resexit-winter'],
  },
  {
    id: 'bank-receipt',
    question: '会社倒産での未払賃金立替払の申請期限と、退職後の金品返還の期限は？',
    cases: ['fundwhen-claim', 'finalpay-seven'],
  },
  {
    id: 'bank-fires',
    question: '解雇予告手当は何日前の通知で減りますか？未払賃金立替払の対象にもなる？',
    cases: ['notice-twenty', 'funditem-fire'],
  },
  {
    id: 'bank-taxfire',
    question: '解雇予告手当はいくら？ 解雇予告手当の所得区分だけ確認したい。',
    cases: ['fireamount-notice', 'fundtax-notice'],
  },
  {
    id: 'bank-untaxed',
    question:
      '給与年収5000万円のそれぞれの税金と、退職手当の源泉徴収を試算したい。受給申告書は未提出、支給額は800万円。',
    cases: ['salary-50m', 'fundtax-eight'],
  },
  {
    id: 'bank-interest',
    question: '退職後の金品返還と未払賃金の遅延利息はいつから？',
    cases: ['finalpay-seven', 'paylate-due'],
  },
  {
    id: 'bank-late',
    question: '退職後の未払給与25万円の遅延利息と、退職時の住民税の一括徴収を確認したい',
    cases: ['paylate-due', 'resexit-winter'],
  },
  {
    id: 'bank-payafter',
    question: '退職金の遅延利息は対象ですか？倒産時に未払賃金立替払の対象となる賃金も知りたい。',
    cases: ['paylate-grant', 'funditem-last'],
  },
  {
    id: 'bank-day',
    question: '未払賃金立替払で定期賃金の対象の支払期日はいつから？機構への請求期限は？',
    cases: ['funditem-first', 'fundwhen-claim'],
  },
  {
    id: 'wjob-terms',
    question: '求人票の時給と面接の説明が違う。東京の最低賃金はいくら？休憩は何分必要？',
    cases: ['wage-tokyo', 'break-overtime'],
  },
  {
    id: 'wrules-last',
    question: '社長が就業規則なんてないと言う。突然辞めたので最後の給料は払わないと言われた。',
    cases: ['regulations-ten', 'finalpay-eight'],
  },
  {
    id: 'wbusy',
    question: '毎日残業が続いて体調が悪い。上限は？最低何分の休憩が必要？',
    cases: ['overtime-month', 'workload-hundred', 'break-six-plus'],
  },
  {
    id: 'wphone',
    question: '昼休みに電話当番を命じられ十分に休めない。週休2日制は必須ですか？',
    cases: ['break-overtime', 'dayoff-one'],
  },
  {
    id: 'wpaid',
    question: '入社後に有給休暇を請求したら拒否。何日もらえる？年5日の取得義務は？',
    cases: ['leave-full', 'designation-three'],
  },
  {
    id: 'wcut-pay',
    question: '何度も遅刻したので減給された。給料からは何が引かれるの？',
    cases: ['wagecut-standard', 'paydeduct-dues'],
  },
  {
    id: 'wstop-hours',
    question: '受注が減ったので当分は工場を休んでと言われた。残業の上限は？',
    cases: ['suspension-minimum', 'overtime-month'],
  },
  {
    id: 'wfire-proof',
    question: '能力不足で明日から出社不要と言われた。解雇の理由証明書は請求できる？',
    cases: ['notice-now', 'dismissproof-before'],
  },
  {
    id: 'wequal',
    question: '女性だから営業職に採用しないと言われた。正社員と同じ仕事をするパートにだけ手当が出ない。',
    cases: ['sexbias-hiring', 'equalpart-short'],
  },
  {
    id: 'wpart',
    question: '正社員と同じ仕事でもパートの給料が低い。パートは年5日の年休取得義務の対象？',
    cases: ['equalpart-short', 'designation-two'],
  },
  {
    id: 'wage-use',
    question: '定年が60歳です。再雇用は義務ですか？有給休暇は何日もらえますか？',
    cases: ['retirement-sixty', 'leave-nearly'],
  },
  {
    id: 'wparents',
    question: '子どもの看護や家族の介護のための短期休暇は何日取れる？',
    cases: ['childcare-two', 'carebreak-one'],
  },
  {
    id: 'wfield',
    question: '外回りの営業に残業代は出ない？深夜に仕事をしても時給が同じ。最低賃金は？',
    cases: ['premium-night', 'wage-tokyo'],
  },
  {
    id: 'wjob-last',
    question: '退職したら違約金を払う約束です。最後の給与を支払わないと言われました。',
    cases: ['workpenalty-fixed', 'finalpay-eight'],
  },
  {
    id: 'wspot',
    question: '業務中にケガをしました。労災の補償は？上司から無理な仕事を命じられ責められた。',
    cases: ['acccover-delivery', 'powercheck-three'],
  },
  {
    id: 'wwithhold',
    question: '給与年収5000万円のそれぞれの税金は？給料には固定残業代も入っています。深夜割増は何%？',
    cases: ['salary-50m', 'premium-night'],
  },
  {
    id: 'weconomic',
    question: '閉店でもう来なくていいと店長に言われた。退職したら最後の給料を支払わないそうです。',
    cases: ['notice-twenty', 'finalpay-disputed'],
  },
  {
    id: 'wstrike',
    question: '労働組合でストライキを検討中。投票の条件は？残業の上限も知りたい。',
    cases: ['strikevote-odd', 'overtime-month'],
  },
  {
    id: 'wpreg',
    question: '妊娠して産前休暇を断られた。有給休暇は年に何日もらえる？',
    cases: ['prenatal-single', 'leave-four'],
  },
  {
    id: 'wday',
    question: '週休二日制は必要？休日に出勤したのに手当がついていない。',
    cases: ['dayoff-zero', 'premium-holiday'],
  },
  {
    id: 'average-first',
    reuseKeys: { offamount: ['payKind', 'check', 'fixedPay'] },
    question: '休業初日は2026年6月29日で毎月20日締め。平均賃金の算定期間と最低保障額、休業手当はいくら？',
    cases: ['avgspan-june', 'avgwage-monthly', 'offamount-monthly'],
    reuse: {
      avgwage: 'avgspan',
      offamount: 'avgwage',
    },
  },
  {
    id: 'average-two',
    question: '平均賃金と休業手当を計算したい。',
    cases: ['avgwage-mixed', 'offamount-mixed'],
    reuse: {
      offamount: 'avgwage',
    },
  },
  {
    id: 'average-three',
    reuseKeys: { fireamount: ['payKind', 'check', 'spanDays', 'fixedPay'] },
    question: '平均賃金と解雇予告手当はいくら？11日前に通告された。',
    cases: ['avgwage-notice', 'fireamount-notice'],
    reuse: {
      fireamount: 'avgwage',
    },
  },
  {
    id: 'average-payments',
    question: '平均賃金と休業手当、解雇予告手当を計算したい',
    cases: ['avgwage-mixed', 'offamount-mixed', 'fireamount-mixed'],
    reuse: {
      offamount: 'avgwage',
      fireamount: 'avgwage',
    },
  },
  {
    id: 'average-terms',
    question: '平均賃金の起算日はいつ？毎月の通勤手当は平均賃金に含める？',
    cases: ['avgspan-same', 'wageitem-commute'],
  },
  {
    id: 'average-trial',
    question: '試用期間を平均賃金から除く？解雇予告手当の計算も知りたい',
    cases: ['wageitem-trial', 'fireamount-trial'],
  },
  {
    id: 'average-two-totals',
    reuseKeys: { fireamount: ['payKind', 'dailyYen'] },
    question: '休業手当と解雇予告手当はそれぞれいくら？',
    cases: ['offamount-three', 'fireamount-instant'],
    reuse: {
      fireamount: 'offamount',
    },
  },
  {
    id: 'average-ready',
    question:
      '解雇予告手当はいくら？11日前に通告された。平均賃金は9959円11銭です。退職時の給料の支払期限は？',
    cases: ['fireamount-precise', 'finalpay-seven'],
  },
  {
    id: 'average-emergency',
    question: '家族の出産費用で働いた分だけ給料日前に請求できる？毎月の通勤手当を平均賃金に含める？',
    cases: ['advancepay-birth', 'wageitem-commute'],
  },
  {
    id: 'average-week',
    question: 'やむを得ず7日間帰郷する。賃金の非常時払いと退職時の賃金の支払期限は？',
    cases: ['advancepay-seven', 'finalpay-eight'],
  },
  {
    id: 'average-bonus',
    question: '半年ごとの賞与を平均賃金に含める？平均賃金の算定期間も教えて',
    cases: ['wageitem-bonus', 'avgspan-leap'],
  },
  {
    id: 'average-short',
    question: '平均賃金の算定期間は？ 育児休業は平均賃金に含める？',
    cases: ['avgspan-short', 'wageitem-care'],
  },
  {
    id: 'average-off',
    question: '休業手当はいくら？半日だけ休業した。平均賃金の計算も頼みます',
    cases: ['offamount-partial', 'avgwage-verify'],
  },
  {
    id: 'average-none',
    question: '時給制の平均賃金はいくら？ボーナスを平均賃金に含める？',
    cases: ['avgwage-parts', 'wageitem-quarter'],
  },
  {
    id: 'average-advance',
    question: 'これから働く分だけ給与を前借りできますか。平均賃金の計算方法も教えて。',
    cases: ['advancepay-loan', 'avgwage-high'],
  },
  {
    id: 'average-gap',
    question: '平均賃金の計算方法と、解雇予告手当はいくらになるかが知りたい',
    cases: ['avgwage-conflict', 'fireamount-month'],
  },
  {
    id: 'average-tax',
    question: '給与年収5000万円のそれぞれの税金と、休業手当と解雇予告手当はいくら？',
    cases: ['salary-50m', 'offamount-monthly', 'fireamount-notice'],
  },
  {
    id: 'average-last',
    question: '退職前の病気で給料日前に賃金をもらえますか？退職時の賃金の期限も教えて',
    cases: ['advancepay-sick', 'finalpay-disputed'],
  },
  {
    id: 'average-decimal',
    question: '解雇予告手当の計算と休業手当の計算を比べたい',
    cases: ['fireamount-half', 'offamount-below'],
  },
  {
    id: 'average-partial',
    question: '平均賃金と休業手当の計算、どちらも知りたい',
    cases: ['avgwage-verify', 'offamount-unknown'],
  },
  {
    id: 'average-fixed',
    question: '休業初日は2026年1月6日で毎月25日締め。平均賃金の算定期間と最低保障額を知りたい。',
    cases: ['avgspan-jan', 'avgwage-mixed'],
    reuse: {
      avgwage: 'avgspan',
    },
  },
  {
    id: 'average-unpaid',
    question: '会社都合で休業したら休業手当はいくら？賃金の非常時払いも教えて',
    cases: ['offamount-storm', 'advancepay-food'],
  },
  {
    id: 'digital-return',
    question: '免許の経由申請で2枚からマイナ免許証だけにできますか？運転中の免許証の携帯義務も知りたい。',
    cases: ['renewaway-retain', 'liccarry-card'],
  },
  {
    id: 'digital-paper',
    question: '運転免許の経由申請で2枚から従来の免許証だけにすることは可能？運転時に免許証はどれを携帯する？',
    cases: ['renewaway-drop', 'liccarry-classic'],
  },
  {
    id: 'digital-double',
    question: '免許の経由申請で1枚から2枚持ちにしたい。運転時は免許証を2枚とも持ち歩く必要がありますか？',
    cases: ['renewaway-double', 'liccarry-pair'],
  },
  {
    id: 'digital-unknown',
    question: '運転免許の経由申請で持ち方を変更できますか？更新時講習の所要時間も聞きたい。',
    cases: ['renewaway-swap', 'lessontime-half'],
  },
  {
    id: 'digital-cover',
    question: '免許の経由申請の条件は？運転中に警察官に免許証の提示を求められた場合の義務は？',
    cases: ['renewaway-gold', 'licshow-basis'],
  },
  {
    id: 'digital-lesson',
    question: '運転免許の経由申請は可能ですか。オンライン講習の対象者と受講時間は？',
    cases: ['renewaway-ordinary', 'lessonready-regular', 'lessontime-hour'],
  },
  {
    id: 'digital-transit',
    question: '運転免許の経由申請の対象者と、免許更新後の有効期間は？',
    cases: ['renewaway-gold', 'renewterm-gold'],
  },
  {
    id: 'digital-two',
    question: '免許証とマイナ免許証は同時に更新する必要がありますか？車を運転中は両方の携帯が必要ですか？',
    cases: ['renewpair-joint', 'liccarry-card'],
  },
  {
    id: 'digital-rename',
    question:
      '免許の住所変更ワンストップで住所だけに同意。改姓したとき警察への届出は必要？運転中の免許証の携帯義務は？',
    cases: ['licaddress-rename', 'liccarry-card'],
  },
  {
    id: 'digital-origin',
    question: '免許の本籍のオンライン変更は毎回必要？車を運転中に免許証の携帯は必要？',
    cases: ['licaddress-registry', 'liccarry-card'],
  },
  {
    id: 'digital-copy',
    question:
      'マイナ免許証をスマホに保存した画像だけで自動車を運転できますか。警察官に免許証を見せてと言われたときの提示義務は？',
    cases: ['liccarry-copy', 'licshow-crash'],
  },
  {
    id: 'digital-reload',
    question:
      '免許の経由申請で紛失後に再交付されたマイナンバーカードに免許情報を記録したい。運転時の携帯義務は？',
    cases: ['renewaway-reload', 'liccarry-blank'],
  },
  {
    id: 'digital-help',
    question: '車で道路のガードレールを壊してしまいました。どうしたらいい？',
    cases: ['crashaid-bike', 'crashreport-away'],
  },
  {
    id: 'digital-sign',
    question: '車を道路標識にぶつけました。けが人なしの物損事故です。警察に報告しますか？',
    cases: ['crashaid-bike', 'crashreport-away'],
  },
  {
    id: 'digital-mirror',
    question: '自転車でカーブミラーを破損してしまった。何をすればいい？',
    cases: ['crashaid-bike', 'crashreport-scene'],
  },
  {
    id: 'digital-contact',
    question: '運転中に信号柱にぶつかってしまいました。人にけががあるか分かりません。まずどうする？',
    cases: ['crashaid-uncertain', 'crashreport-away'],
  },
  {
    id: 'course-price',
    reuse: { lessonfee: 'lessonready', lessontime: 'lessonready' },
    question: '東京で免許更新です。オンラインで受けられる？いくらで何分？',
    cases: ['lessonready-gold', 'lessonfee-my', 'lessontime-half'],
  },
  {
    id: 'course-three',
    reuse: { lessonfee: 'lessonready', lessontime: 'lessonready' },
    question: '免許更新のオンライン講習の対象者と講習時間と手数料を知りたい',
    cases: ['lessonready-regular', 'lessontime-hour', 'lessonfee-compare'],
  },
  {
    id: 'course-two',
    question: '東京で免許更新。一般運転者講習は何分？更新後も2枚持ちで会場とオンラインの料金を比較したい。',
    cases: ['lessontime-hour', 'lessonfee-compare'],
  },
  {
    id: 'course-gold',
    question: '東京で免許更新。優良運転者講習で講習料だけを比較。講習時間は？',
    cases: ['lessonfee-goldcompare', 'lessontime-half'],
  },
  {
    id: 'course-first',
    question: '免許更新で初回更新者講習はオンラインで受けられますか？講習は何分？',
    cases: ['lessonready-first', 'lessontime-first'],
  },
  {
    id: 'course-offence',
    question: '東京で免許更新。違反運転者講習の料金と講習時間を知りたい。',
    cases: ['lessonfee-offence', 'lessontime-violation'],
  },
  {
    id: 'course-joint',
    question: '東京での免許更新で手数料はいくら？今回初めて一体化します。更新講習をネットで受ける条件は？',
    cases: ['lessonfee-both', 'lessonready-new'],
  },
  {
    id: 'course-term',
    question: '東京で運転免許の更新はいつから？料金と講習時間も。',
    cases: ['renewwindow-plain', 'lessonfee-gold', 'lessontime-half'],
  },
  {
    id: 'course-clock',
    question: '運転免許の更新時に高齢者講習が必要？受講した場合、通常の更新時講習は免除？',
    cases: ['renewsenior-start', 'lessonskip-senior'],
  },
  {
    id: 'course-dates',
    question: '免許の更新時講習は何分ですか？認定教育で受講を免除される条件も。',
    cases: ['lessontime-hour', 'lessonskip-approved'],
  },
  {
    id: 'course-again',
    question:
      '免許更新のオンライン講習を受けた後、他県へ転居しました。講習の受け直しと免許証の住所変更届は必要？',
    cases: ['lessonafter-moved', 'licaddress-opt'],
  },
  {
    id: 'course-suspend',
    question: '運転免許のオンライン講習を中断した。後日再開できる？講習は何分ですか？',
    cases: ['lessonafter-paused', 'lessontime-hour'],
  },
  {
    id: 'course-short',
    question: '免許のオンライン講習の受講結果が出ない場合は？東京での免許の更新手数料はいくら？',
    cases: ['lessonafter-lag', 'lessonfee-my'],
  },
  {
    id: 'course-unknown',
    question: '運転免許の更新講習は何分？オンラインで受ける条件と講習費用も知りたい。',
    cases: ['lessontime-unknown', 'lessonready-unknown', 'lessonfee-group'],
  },
  {
    id: 'course-another',
    question: '免許のオンライン講習の対象者は？更新にかかる費用も知りたい。',
    cases: ['lessonready-access', 'lessonfee-local'],
  },
  {
    id: 'course-late',
    question: '運転免許の更新期間を過ぎたら運転できる？オンライン講習で受講できる条件も確認したい。',
    cases: ['renewexpire-paper', 'lessonready-late'],
  },
  {
    id: 'course-pause',
    question: '免許のオンライン講習は途中で再開できますか。会場の講習手数料はいくらですか。',
    cases: ['lessonafter-paused', 'lessonfee-first'],
  },
  {
    id: 'course-credit',
    question: '更新時講習を省略できる受講歴を知りたい。免許の更新費用も知りたい。',
    cases: ['lessonskip-other', 'lessonfee-goldcompare'],
  },
  {
    id: 'course-new',
    question: '免許の更新時講習をオンラインで受けられる条件は？講習料金も教えて。',
    cases: ['lessonready-offence', 'lessonfee-offence'],
  },
  {
    id: 'course-proof',
    reuse: { lessontime: 'lessonready' },
    question: '署名用だけ期限切れ。運転免許のオンライン講習の受講条件は？何分かかる？',
    cases: ['lessonready-signature', 'lessontime-hour'],
  },
  {
    id: 'card-screen',
    question: '普通車を運転。免許証の携帯義務はスマホの写真だけで満たせる？警察に提示を求められたら？',
    cases: ['liccarry-copy', 'licshow-basis'],
  },
  {
    id: 'card-bike',
    question: '自転車で免許証の携帯は必要？警察官に免許証を見せる義務もありますか？',
    cases: ['liccarry-ride', 'licshow-walk'],
  },
  {
    id: 'card-both',
    question: '検問での免許証の提示と、2枚持ちの免許証の携帯義務を教えて。',
    cases: ['licshow-basis', 'liccarry-card'],
  },
  {
    id: 'card-forgot',
    question: '免許証を家に忘れました。車を運転できますか。警察から免許証を提示してと言われたら？',
    cases: ['liccarry-home', 'licshow-unclear'],
  },
  {
    id: 'card-wreck',
    question: '従来の免許証が破損しました。再交付できる？マイナ免許証だけ持ち歩けばいい？',
    cases: ['licreissue-both', 'liccarry-card'],
  },
  {
    id: 'card-hand',
    question: '免許証を紛失しました。再交付できるかと、免許不携帯で運転してもいいか教えて。',
    cases: ['licreissue-lost', 'liccarry-home'],
  },
  {
    id: 'card-lost2',
    question: 'マイナ免許証のみを紛失したときの再交付と、運転時の免許証の携帯について聞きたい。',
    cases: ['licreissue-myna', 'liccarry-home'],
  },
  {
    id: 'card-change',
    question: '引っ越したら免許証の住所変更は必要？写真を変えたいので再交付を申請できる？',
    cases: ['licaddress-standard', 'licreissue-photo'],
  },
  {
    id: 'card-chname',
    question: '2枚持ちで改姓。免許の氏名変更の届出と、免許証を運転中に携帯する義務を教えて。',
    cases: ['licaddress-both', 'liccarry-pair'],
  },
  {
    id: 'card-loc',
    question: 'マイナ免許証だけです。住所変更の届出と運転時の免許証の携帯はどうする？',
    cases: ['licaddress-opt', 'liccarry-card'],
  },
  {
    id: 'card-base',
    question: '本籍を変更しました。マイナ免許証の変更届は必要？警察官に免許証を見せる義務は？',
    cases: ['licaddress-registry', 'licshow-basis'],
  },
  {
    id: 'card-locate',
    question: '免許証の再交付後、元の免許証が見つかりました。旧証の返納と免許証の携帯はどうする？',
    cases: ['licfound-after', 'liccarry-classic'],
  },
  {
    id: 'card-return',
    question: '運転免許の自主返納の条件と、運転経歴証明書の申請条件を確認したい。',
    cases: ['licquit-clear', 'licproof-retired'],
  },
  {
    id: 'card-after',
    question: '運転経歴証明書がほしい。今の運転免許を自主返納できるかも確認したい。',
    cases: ['licproof-retired', 'licquit-clear'],
  },
  {
    id: 'card-lose',
    question: '現在免停中です。運転免許を自主返納できる？マイナ免許証の記録の抹消は？',
    cases: ['licquit-suspend', 'licerasure-suspend'],
  },
  {
    id: 'card-reduce',
    question: '普通免許を一部返納して原付だけ残せる？運転経歴証明書も申請できる？',
    cases: ['licpartial-moped', 'licproof-part'],
  },
  {
    id: 'card-mid',
    question: '大型免許の一部取消しで普通免許だけ残せるか、運転免許の全部返納もできるか知りたい。',
    cases: ['licpartial-large-ordinary', 'licquit-clear'],
  },
  {
    id: 'card-keep',
    question: '運転免許の一部取消しの条件は？マイナ経歴証明書も取得できる？',
    cases: ['licpartial-different', 'licproof-part'],
  },
  {
    id: 'card-erase',
    question: '免許が失効しました。古い免許証を返す義務とマイナ免許証の免許情報を消す義務の両方を知りたい。',
    cases: ['licfound-expired', 'licerasure-lost'],
  },
  {
    id: 'card-react',
    question: '免許が失効して3か月です。運転できるか、再取得の試験免除を受けられるか知りたい。',
    cases: ['renewexpire-paper', 'licagain-six'],
  },
  {
    id: 'card-8m',
    question: '普通免許の失効から8か月です。更新を忘れただけです。再取得と仮免許の試験はそれぞれ免除される？',
    cases: ['licagain-forget', 'lictemp-regular'],
  },
  {
    id: 'card-12m',
    question: '準中型免許の失効から1年です。仮免許の免除と本免許の再取得を知りたい。',
    cases: ['lictemp-one', 'licagain-ill'],
  },
  {
    id: 'card-long',
    question: '入院中に免許が失効して2年です。本免許の試験免除と仮免許の試験免除の条件は？',
    cases: ['licagain-abroad', 'lictemp-later'],
  },
  {
    id: 'card-early',
    question: '免許の失効から4か月。再取得時の試験免除の条件と仮免許の免除について教えて。',
    cases: ['licagain-six', 'lictemp-six'],
  },
  {
    id: 'card-old',
    question:
      '運転免許の失効から4年です。免許の再取得での試験免除は？運転経歴証明書を申請する条件も知りたい。',
    cases: ['licagain-late', 'licproof-lapsed'],
  },
  {
    id: 'card-two',
    question: 'マイナ免許証と従来の免許証は同時に更新する必要がある？2枚持ちのときの携帯義務も教えて。',
    cases: ['renewpair-joint', 'liccarry-pair'],
  },
  {
    id: 'card-permit',
    question: '中型免許が失効して10か月。再取得の免除の条件は？仮免許も試験免除はある？',
    cases: ['licagain-month', 'lictemp-exclude'],
  },
  {
    id: 'card-three',
    question:
      '免許の自主返納の条件、普通免許の一部取消しで原付だけ残せるか、運転経歴証明書は申請できるか教えて。',
    cases: ['licquit-clear', 'licpartial-moped', 'licproof-part'],
  },
  {
    id: 'lic-switch',
    question:
      '運転免許が期限切れです。更新を忘れたら失効しますか？自分で自転車に乗るときのヘルメットの努力義務も教えて。',
    cases: ['renewexpire-paper', 'helmet-self'],
  },
  {
    id: 'lic-over',
    question: '運転免許の満了日に75歳です。高齢者講習、認知機能検査、運転技能検査はそれぞれ必要ですか？',
    cases: ['renewsenior-also', 'renewmind-elder', 'renewskill-notice'],
  },
  {
    id: 'lic-before',
    question: '免許更新の有効期限当日に74歳。認知検査と運転技能検査、高齢者講習の条件を教えて。',
    cases: ['renewmind-before', 'renewskill-before', 'renewsenior-start'],
  },
  {
    id: 'lic-69',
    question: '運転免許の更新期間の満了日に69歳です。高齢者講習と認知機能検査の両方を受ける必要はある？',
    cases: ['renewsenior-young', 'renewmind-young'],
  },
  {
    id: 'lic-70',
    question:
      '運転免許は通常の更新です。今回の誕生日で70歳。更新通知には優良と記載。更新後は何年有効で高齢者講習は必要？',
    cases: ['renewterm-gold', 'renewsenior-start'],
  },
  {
    id: 'lic-71',
    question:
      '普通免許の更新通知は一般です。今回の誕生日で71歳になります。通常更新です。有効年数と高齢者講習が必要かを知りたい。',
    cases: ['renewterm-at', 'renewsenior-start'],
  },
  {
    id: 'lic-72',
    question: '更新の年の誕生日に72歳です。運転免許の更新後の有効年数と、認知機能検査は対象か教えて。',
    cases: ['renewterm-above', 'renewmind-before'],
  },
  {
    id: 'lic-first',
    question: '今回の更新通知は初回です。免許の更新後は何年有効？他県で更新できますか？',
    cases: ['renewterm-first', 'renewaway-first'],
  },
  {
    id: 'lic-place',
    question: '免許の更新通知に一般と記載。経由申請での更新は可能？更新できる期間はいつからいつまで？',
    cases: ['renewaway-ordinary', 'renewwindow-front'],
  },
  {
    id: 'lic-preserve',
    question: 'マイナ免許証で他県を経由して免許更新できる？今回の誕生日は2026年3月3日。更新期間はいつまで？',
    cases: ['renewaway-gold', 'renewwindow-my'],
  },
  {
    id: 'lic-paper',
    question: '従来の免許証を県外で更新したい。更新期限は？今回の誕生日は令和8年11月29日。',
    cases: ['renewaway-ordinary', 'renewwindow-holiday'],
  },
  {
    id: 'lic-home',
    question: '運転免許を住所地で更新します。今回の誕生日は2026-11-29。更新期間と更新後の有効年数を教えて。',
    cases: ['renewwindow-winter', 'renewterm-ordinary'],
  },
  {
    id: 'lic-month',
    question: '免許の更新期間と更新後の有効年数は？今回の誕生日は2026年3月31日。',
    cases: ['renewwindow-gap', 'renewterm-gold'],
  },
  {
    id: 'lic-leap',
    question: '運転免許の更新。今回の誕生日は2026年2月28日。更新はいつから？高齢者講習の対象年齢は？',
    cases: ['renewwindow-leap', 'renewsenior-start'],
  },
  {
    id: 'lic-birthday',
    reuse: { renewmind: 'renewskill' },
    question: '今は74歳です。免許更新で運転技能検査と認知機能検査は必要ですか。',
    cases: ['renewskill-none', 'renewmind-elder'],
  },
  {
    id: 'lic-aunt',
    reuse: { renewskill: 'renewmind' },
    question: '二輪免許だけの人が更新する時、認知機能検査と技能検査はどうなりますか。',
    cases: ['renewmind-moto', 'renewskill-bike'],
  },
  {
    id: 'lic-medical',
    question: '運転免許の更新のため高齢者講習の例外を確認中です。認知機能検査の免除は？',
    cases: ['renewsenior-miss', 'renewmind-paper'],
  },
  {
    id: 'lic-same',
    question: '免許証の2枚持ちです。両方更新するとき同時申請が必要？他県で更新できるかも確認したい。',
    cases: ['renewpair-joint', 'renewaway-ordinary'],
  },
  {
    id: 'lic-split',
    question: 'マイナ免許証と従来の免許証を別々に更新できる？更新期間も知りたい。',
    cases: ['renewpair-split', 'renewwindow-plain'],
  },
  {
    id: 'lic-abroad',
    question: '海外赴任で免許更新を前倒しできますか？経由申請による免許更新の条件も知りたい。',
    cases: ['renewearly-abroad', 'renewaway-gold'],
  },
  {
    id: 'lic-hospital',
    question: '入院予定で免許の期間前更新はできますか。高齢者講習も必要ですか？',
    cases: ['renewearly-care', 'renewsenior-start'],
  },
  {
    id: 'lic-date-kind',
    question: '他県で免許を更新できる？2枚持ちで両方更新するなら同時申請ですか。更新はいつまで？',
    cases: ['renewaway-ordinary', 'renewpair-joint', 'renewwindow-both'],
  },
  {
    id: 'lic-snow',
    question: '運転免許の通常の更新期間はいつですか？積雪が心配で期間前更新も検討しています。',
    cases: ['renewwindow-next', 'renewearly-snow'],
  },
  {
    id: 'lic-extra',
    question:
      '運転免許の満了日に78歳です。高齢者講習と認知機能検査と運転技能検査が必要ですか？更新後は何年有効？',
    cases: ['renewsenior-also', 'renewmind-elder', 'renewskill-none', 'renewterm-older'],
  },
  {
    id: 'lic-gold',
    question: '今はゴールド免許です。更新後の有効年数と県外での経由更新ができるかを教えて。',
    cases: ['renewterm-unknown', 'renewaway-unread'],
  },
  {
    id: 'inc-turn',
    question: '自転車を避けた人が転んだ場合は非接触事故ですか。救護義務と警察への報告先も知りたい。',
    cases: ['crashcase-turn', 'crashaid-driver', 'crashreport-away'],
  },
  {
    id: 'inc-wall',
    question: '車で塀をこすった物損だけでも交通事故に当たる？停止義務と報告義務は？',
    cases: ['crashcase-scrape', 'crashaid-bike', 'crashreport-away'],
  },
  {
    id: 'inc-doubt',
    question: 'バイクの非接触事故で相手が転倒。事故扱いの基準と報告事項を教えて。現場に警察官がいます。',
    cases: ['crashcase-cause', 'crashreport-scene'],
  },
  {
    id: 'inc-crew',
    question: 'バスの交通事故で運転者以外の乗務員にも救護義務と報告義務はある？現場に警察官はいません。',
    cases: ['crashaid-crew', 'crashreport-nearest'],
  },
  {
    id: 'inc-bike',
    question: '自転車の物損事故で危険防止と警察への報告は必要？',
    cases: ['crashaid-bike', 'crashreport-bike'],
  },
  {
    id: 'inc-wait',
    question: '交通事故の報告事項と警察官の待機命令について確認したい。',
    cases: ['crashreport-away', 'crashwait-arrive'],
  },
  {
    id: 'inc-scene',
    question: '交通事故の現場に警察官がいます。報告先と警察官の指示の対象は？',
    cases: ['crashwait-crew', 'crashreport-scene'],
  },
  {
    id: 'inc-aid',
    question: '交通事故でタクシーの乗客に救護義務もある？ほかの人の救護を妨げた場合は禁止される？',
    cases: ['crashaid-passenger', 'crashride-aid'],
  },
  {
    id: 'inc-ban',
    question: '交通事故で同乗者が報告を止めるのは禁止？警察への報告先も知りたい。',
    cases: ['crashride-stop', 'crashreport-away'],
  },
  {
    id: 'inc-pass',
    question: '交通事故の同乗者による救護の妨害と警察の指示の対象を確認したい。',
    cases: ['crashride-aid', 'crashwait-passenger'],
  },
  {
    id: 'inc-bus',
    question: '乗合バスの交通事故です。運転を続けられる条件と報告者を教えて。',
    cases: ['crashresume-bus', 'crashreport-exception'],
  },
  {
    id: 'inc-rail',
    question: '路面電車の事故後、救護義務と業務継続の特例を知りたい。',
    cases: ['crashaid-bus', 'crashresume-rail'],
  },
  {
    id: 'inc-rescue',
    question: '救急車の交通事故後の運転の継続と警察官の指示について教えて。',
    cases: ['crashresume-rescue', 'crashwait-direct'],
  },
  {
    id: 'inc-proof',
    question: '4年前の人身事故です。警察に届出済み。交通事故証明書を申請できる人と交付期限を教えて。',
    cases: ['crashyears-injure', 'crashcert-victim'],
  },
  {
    id: 'inc-no',
    question: '警察に届け出ていない交通事故の証明書は窓口でもネット申請でも取れないの？',
    cases: ['crashcert-nofile', 'crashnet-nofile'],
  },
  {
    id: 'inc-addr',
    question:
      '2年前の物件事故です。私は当事者です。警察に届出済み。交通事故証明書は転居後にネットで取れる？期限も教えて。',
    cases: ['crashyears-property', 'crashnet-changed'],
  },
  {
    id: 'inc-survey',
    question: '家族の交通事故証明書を代理で申請したい。委任状があればオンラインでも申請できる？',
    cases: ['crashcert-proxy', 'crashnet-agent'],
  },
  {
    id: 'inc-window',
    question: '物損事故から4年経過。交通事故証明書を取るための委任状と期限は？',
    cases: ['crashyears-three', 'crashcert-noletter'],
  },
  {
    id: 'inc-old',
    question: '6年前の人身事故で交通事故証明書はネットで取れる？何年まで申請できる？',
    cases: ['crashyears-five', 'crashnet-same'],
  },
  {
    id: 'inc-edge',
    question: '3年前の物損事故で交通事故証明書を申請できる人と期限は？',
    cases: ['crashyears-border', 'crashcert-driver'],
  },
  {
    id: 'inc-interest',
    question: '交通事故証明書は正当な利益がある人も申請可能？ネットでの申請は？',
    cases: ['crashcert-kin', 'crashnet-interest'],
  },
  {
    id: 'inc-all',
    question:
      '人身事故から4年経過。私は被害者です。警察に届出済み。交通事故証明書の交付対象、ネット申請、期限を教えて。',
    cases: ['crashyears-injure', 'crashcert-victim', 'crashnet-same'],
  },
  {
    id: 'inc-steps',
    question: '交通事故で警察への報告先と後日交通事故証明書を申請できる人を知りたい。',
    cases: ['crashcert-driver', 'crashreport-away'],
  },
  {
    id: 'inc-move',
    question: '1年前の人身事故。交通事故証明書を窓口で申請できる？ネットでの申請方法と交付期限も知りたい。',
    cases: ['crashyears-first', 'crashcert-victim', 'crashnet-same'],
  },
  {
    id: 'svc-all',
    question:
      'エステの契約期間は2か月で契約総額は5万1円。特定継続的役務の対象になる？中途解約はできる？サービス開始前の解約料も知りたい。',
    cases: ['svcqual-over', 'svcquit-future', 'svcfee-preesthetic'],
  },
  {
    id: 'svc-course',
    question:
      '学習塾を中途解約できますか？授業開始後。月謝は2万5千円、提供済みの対価は3万1千円です。解約料はいくら？',
    cases: ['svcquit-future', 'svcfee-cram'],
  },
  {
    id: 'svc-book',
    question: '語学教室で契約期間は2か月、契約総額10万円。期間と金額の要件を満たす？教材も解約できる？',
    cases: ['svcqual-two', 'svcgoods-teach'],
  },
  {
    id: 'svc-pre',
    question:
      'パソコン教室の契約期間は6か月、契約総額は50001円です。対象になる？受講開始前の解約料も知りたい。',
    cases: ['svcqual-pc', 'svcfee-precomputer'],
  },
  {
    id: 'svc-right',
    question: '結婚相談所の契約期間は4か月で契約総額は49999円。特定継続的役務に当たる？中途解約はできる？',
    cases: ['svcqual-match', 'svcquit-unclear'],
  },
  {
    id: 'svc-price',
    question:
      'エステの中途解約は可能ですか。サービスの総額は15万円、提供済みの対価は5万円。サービス開始後の解約料はいくら？',
    cases: ['svcquit-future', 'svcfee-postesthetic'],
  },
  {
    id: 'svc-error',
    question:
      '語学教室で中途解約したい。受講開始後で、受講料総額は65000円、提供済みの対価は65001円。違約金は？',
    cases: ['svcquit-future', 'svcfee-inverted'],
  },
  {
    id: 'svc-usage',
    question:
      '特定継続的役務のエステです。クーリングオフをメールで通知したい。関連商品の化粧品を使ったら返品できない？',
    cases: ['coolnotice-form', 'svcgoods-own'],
  },
  {
    id: 'svc-goods',
    question: 'エステの関連商品を解除したい。特定継続的役務のクーリングオフ後の返送料は誰が負担する？',
    cases: ['svcgoods-new', 'coolcost-service'],
  },
  {
    id: 'svc-home',
    question: '業者が自宅に来てその場で商品を契約しました。訪問販売に当たる？クーリングオフの期限も教えて。',
    cases: ['visitkind-home', 'cooling-last'],
  },
  {
    id: 'svc-shop',
    question: '喫茶店で商品を買った。訪問販売の定義と少額取引の例外は？',
    cases: ['visitkind-cafe', 'cashsale-below'],
  },
  {
    id: 'svc-deadline',
    question: '訪問販売の少額取引に該当する？代金総額は3000円です。クーリングオフの期間も確認したい。',
    cases: ['cashsale-exact', 'cooling-last'],
  },
  {
    id: 'svc-post',
    question: '訪問販売でクーリングオフの通知を郵送した。通知の効力と商品の返送料を知りたい。',
    cases: ['coolnotice-paper', 'coolcost-goods'],
  },
  {
    id: 'svc-mail',
    question: '電話勧誘販売でクーリングオフのメールを送信済みです。効力はいつ生じる？サービス料金は？',
    cases: ['coolnotice-mail', 'coolcost-work'],
  },
  {
    id: 'svc-sent',
    question: '訪問販売でクーリング・オフは何日以内？電話で伝えただけで効力は生じますか？',
    cases: ['cooling-last', 'coolnotice-verbal'],
  },
  {
    id: 'svc-parcel',
    question:
      '送り付け商法で返還請求を受けた場合と、訪問販売をクーリングオフした後の商品の返送料について教えて。',
    cases: ['unordered-extra', 'coolcost-goods'],
  },
  {
    id: 'svc-method',
    question: 'キャッチセールスは訪問販売に当たる？クーリング・オフの期限と返送料の負担も知りたい。',
    cases: ['visitkind-street', 'cooling-last', 'coolcost-goods'],
  },
  {
    id: 'svc-fee-tax',
    question: '年収5000万円の税金と、英会話の中途解約料の上限を教えて。サービス開始前です。',
    cases: ['salary-50m', 'svcfee-prelanguage'],
  },
  {
    id: 'svc-cash',
    question: '電話勧誘販売で代金総額は3001円。少額取引の例外は？クーリングオフはメールで通知できる？',
    cases: ['cashsale-above', 'coolnotice-mail'],
  },
  {
    id: 'svc-complex',
    question:
      'エステを中途解約できるか、解約料の上限と関連商品の解除も知りたい。提供開始後でサービスの総額は15万円、提供済みの対価は5万円です。',
    cases: ['svcquit-future', 'svcfee-postesthetic', 'svcgoods-middle'],
  },
  {
    id: 'commute-five',
    question: '自転車通勤で転倒して休業5日。通勤災害になる？ 休業給付は何日分でいくら？ 治療費は？',
    cases: ['commuteway-cycle', 'accdays-bike', 'accmed-commute'],
  },
  {
    id: 'commute-receipt',
    question:
      '通勤途中に日用品を買った帰りの転倒は労災になる？ 指定病院での手続と休業給付の一部負担金も教えて',
    cases: ['commuteway-after', 'accmed-commute', 'acccharge-first'],
  },
  {
    id: 'work-rest',
    question: '仕事中に骨折したら労災を申請できますか？ 5日休んだら最初の3日は誰が補償する？',
    cases: ['acccover-task', 'accdays-five'],
  },
  {
    id: 'work-delivery',
    question: 'バイト中に自転車で配達していて転んだ。労災は使えますか？ 病院では健康保険を使える？',
    cases: ['acccover-delivery', 'accmed-work'],
  },
  {
    id: 'work-skip',
    question: '業務災害で会社が労災の証明を拒否。労災の治療費の手続と休業補償給付の請求期限は？',
    cases: ['accassist-refused', 'accmed-work', 'accclaim-absence'],
  },
  {
    id: 'work-without',
    question: '労災未加入の会社でも申請できる？ 労災で4日休んだら何日分もらえる？',
    cases: ['accassist-unregistered', 'accdays-four'],
  },
  {
    id: 'commute-deny',
    question: '自転車通勤で映画館に寄り道した後の転倒は通勤災害？ 自転車のヘルメットの義務も教えて',
    cases: ['commuteway-movie', 'helmet-self'],
  },
  {
    id: 'work-claim',
    question: '業務災害で受診した指定外の病院の治療費はどうすればいい？ 立て替えた治療費の時効も教えて',
    cases: ['accmed-cash', 'accclaim-care'],
  },
  {
    id: 'work-benefit',
    question: '労災の給付基礎日額の計算方法と休業補償給付は1日いくらか教えて。直前3か月の賃金総額60万円',
    cases: ['accbase-official', 'accpay-official'],
  },
  {
    id: 'work-four',
    question: '業務災害で休業4日。休業補償給付は何日分？ 労働者死傷病報告はいつまで？',
    cases: ['accdays-four', 'injuryreport-four'],
  },
  {
    id: 'work-three',
    question: '業務災害で3日休んだ場合の休業給付と、会社の死傷病報告の期限を教えて',
    cases: ['accdays-three', 'injuryreport-three'],
  },
  {
    id: 'work-keeper',
    question: '労災で休業中の解雇制限は？ 労災の休業補償給付は何日目から？',
    cases: ['protection-during', 'accdays-four'],
  },
  {
    id: 'commute-cash',
    question: '通勤災害で治療費を立て替えた。請求方法は？ 休業給付の一部負担金はいくら？',
    cases: ['accmed-way', 'acccharge-day'],
  },
  {
    id: 'commute-third',
    question:
      '通勤災害で休業5日。休業給付は何日分でいくら？ 第三者による事故の一部負担金も確認したい。休業給付基礎日額6522円',
    cases: ['accdays-bike', 'acccharge-third'],
  },
  {
    id: 'acc-both',
    question: '労災の休業補償給付はいくら、いつまでに請求できる？',
    cases: ['accpay-official', 'accclaim-absence'],
  },
  {
    id: 'acc-missing',
    question: '退職後に労災を請求できる？ 障害補償給付の時効はいつから？',
    cases: ['accassist-retired', 'accclaim-disability'],
  },
  {
    id: 'commute-option',
    question: '買い物に寄った帰りのけがは通勤災害に当たる？ 会社が事業主証明を拒否したら？',
    cases: ['commuteway-during', 'accassist-refused'],
  },
  {
    id: 'work-paybyday',
    question: '配達中のけがは労災扱い？ 休業補償給付と特別支給金の日額はいくら？',
    cases: ['acccover-delivery', 'accpay-round'],
  },
  {
    id: 'acc-report',
    question: '労災で本人が手続できない。会社の助力と死傷病報告の時期は？',
    cases: ['accassist-unable', 'injuryreport-one'],
  },
  {
    id: 'acc-part',
    question: '業務災害で半日勤務の日も休業給付はいくら？ すでに健康保険を使った治療費は？',
    cases: ['accpay-half', 'accmed-switch'],
  },
  {
    id: 'acc-close',
    question: '労働災害で死亡した場合、会社の死傷病報告の時期と葬祭料の請求期限は？',
    cases: ['injuryreport-fatal', 'accclaim-funeral'],
  },
  {
    id: 'acc-salary',
    question: '年収5000万の税金の内訳は？ あわせて、通勤災害の治療費の手続と休業給付の一部負担金も教えて',
    cases: ['salary-50m', 'accmed-commute', 'acccharge-first'],
  },
  {
    id: 'salary-tax-paper',
    question: '2026年分の年収5000万円、所得税と住民税はいくら？ 年末調整と確定申告の要否、申告期限も教えて',
    cases: ['salary-50m', 'yearadjust-fifty', 'payfile-fifty', 'fileday-2026'],
  },
  {
    id: 'salary-filing-plain',
    question: '年収5000万円のそれぞれの税金と確定申告が必要か教えて',
    cases: ['salary-50m', 'payfile-fifty'],
  },
  {
    id: 'filing-local-side',
    question: '副業の所得20万円、会社の給与年収600万。所得税と住民税の申告は必要？',
    cases: ['payfile-single', 'townfile-side'],
  },
  {
    id: 'filing-split',
    question:
      '勤務先が2社です。給与収入の合計650万、年末調整されなかった給与15万円、ほかの所得の合計5万円。2026年分の確定申告の要否と申告期限を知りたい',
    cases: ['payfile-many', 'fileday-2026'],
  },
  {
    id: 'filing-split-boundary',
    question:
      '給与収入の合計180万円で2か所勤務。副業の所得20万円、従たる給与収入25万です。確定申告と住民税の申告は要る？',
    cases: ['payfile-exception', 'townfile-side'],
  },
  {
    id: 'filing-max',
    question: '給与年収2000万、給与以外の所得20万円です。年末調整と確定申告の対象になる？',
    cases: ['yearadjust-limit', 'payfile-salarymax'],
  },
  {
    id: 'filing-one-yen',
    question: '年収20,000,001円。年末調整と確定申告について知りたい',
    cases: ['yearadjust-over', 'payfile-salaryover'],
  },
  {
    id: 'pension-local-side',
    question: '公的年金の年額400万円と年金以外の所得20万円。所得税と住民税の申告は必要ですか',
    cases: ['pensionfile-both', 'townfile-side'],
  },
  {
    id: 'pension-local-only',
    question: '公的年金収入210万円だけです。所得税の申告と住民税の申告は要りますか',
    cases: ['pensionfile-only', 'townfile-pension'],
  },
  {
    id: 'pension-abroad',
    question: '日本の源泉徴収対象外の外国の公的年金がある。令和8年分の確定申告の要否と提出期限は？',
    cases: ['pensionfile-foreign', 'fileday-2026'],
  },
  {
    id: 'pension-pay',
    question: '会社員で公的年金ももらっています。所得税と住民税の申告が必要ですか？',
    cases: ['payfile-uncertain', 'pensionfile-uncertain', 'townfile-various'],
  },
  {
    id: 'side-expenses',
    question:
      '会社員で給与年収600万。副業で売上30万、必要経費10万のときの雑所得はいくら？ 所得税と住民税の申告が必要？',
    cases: ['sideprofit-twenty', 'payfile-single', 'townfile-side'],
  },
  {
    id: 'side-expense-over',
    question: '給与年収500万円の会社員です。副業の売上30万円、経費99,999円です。所得と確定申告の要否は？',
    cases: ['sideprofit-oneover', 'payfile-oneover'],
  },
  {
    id: 'side-loss',
    question: '副業が雑所得で売上12万、経費15万円。赤字は通算できる？ 2026年分の所得税の確定申告はいつまで？',
    cases: ['sideprofit-loss', 'fileday-2026'],
  },
  {
    id: 'adjust-missing',
    question: '会社員で年収500万、扶養控除等申告書は未提出。年末調整の対象か、確定申告が必要か教えて',
    cases: ['yearadjust-form', 'payfile-none'],
  },
  {
    id: 'adjust-second',
    question: '給与を2社から受けています。副業先でも年末調整できる？ 確定申告は必要ですか？',
    cases: ['yearadjust-second', 'payfile-equal'],
  },
  {
    id: 'donation-five',
    question: '年収550万の会社員は年末調整の対象？ ふるさと納税を5自治体にしたらワンストップ特例を使える？',
    cases: ['yearadjust-year', 'onestop-five'],
  },
  {
    id: 'donation-six',
    question: 'ふるさと納税で6団体。ワンストップ特例は使える？ 令和8年分の確定申告はいつから？',
    cases: ['onestop-six', 'fileday-2026'],
  },
  {
    id: 'donation-medical',
    question:
      '2026年分は医療費控除で確定申告します。ふるさと納税のワンストップ特例はどうなる？ 所得税の申告期限も知りたい',
    cases: ['onestop-medical', 'fileday-2026'],
  },
  {
    id: 'donation-town',
    question:
      '副業の所得がある。住民税の申告は必要？ ふるさと納税のワンストップ特例は住民税を申告すると使える？',
    cases: ['townfile-side', 'onestop-local'],
  },
  {
    id: 'donation-pay',
    question: '年収5000万です。確定申告の要否とふるさと納税のワンストップ特例を確認したい',
    cases: ['payfile-fifty', 'onestop-must'],
  },
  {
    id: 'clinic-start',
    question: '妊娠24週で、勤務中の妊婦健診は何週に1回？ 産前休業はいつからですか',
    cases: ['visitweeks-firsttwo', 'prenatal-single'],
  },
  {
    id: 'clinic-end',
    question: '妊娠36週で妊婦健診の時間は？ 妊娠中に解雇されたらどうなる？',
    cases: ['visitweeks-firstone', 'pregend-pregnant'],
  },
  {
    id: 'clinic-advice',
    question: '医師から別の指示があれば妊婦健診の時間はどうなる？ 双子です。産前休業はいつから？',
    cases: ['visitweeks-direction', 'prenatal-twins'],
  },
  {
    id: 'maternity-dismiss',
    question: '妊娠中に解雇された。解雇予告手当についても教えて。',
    cases: ['pregend-pregnant', 'notice-twenty'],
  },
  {
    id: 'maternity-after',
    question: '産後3か月で解雇された。均等法の特則と産後休業に関する解雇制限を両方確認したい',
    cases: ['pregend-soon', 'protection-next'],
  },
  {
    id: 'workplace-clients',
    question: '上司の叱責はどこからパワハラですか？ 取引先からの暴言はカスハラに該当する？',
    cases: ['powercheck-three', 'customercheck-legitimate'],
  },
  {
    id: 'power-report',
    question: '上司の暴言はパワハラ？ 相談したら仕返しされそうです',
    cases: ['powercheck-three', 'reportharm-power'],
  },
  {
    id: 'client-report',
    question: 'カスハラの要件は？ カスハラを相談したら降格になった場合は？',
    cases: ['customercheck-client', 'reportharm-customer'],
  },
  {
    id: 'client-timing',
    question: 'お客様の注文はカスハラにあたりますか。会社に相談した後で異動になった場合は？',
    cases: ['customercheck-unknown', 'reportharm-time'],
  },
  {
    id: 'workplace-equal',
    question: 'パートで仕事内容が正社員と同じです。均等待遇の条件と待遇差の説明を求める権利を教えて',
    cases: ['equalpart-short', 'explainpart-ask'],
  },
  {
    id: 'fixed-treatment',
    question:
      '契約社員です。正社員との待遇の違いについて説明を求められますか？ 性別で契約の更新を決めるのは？',
    cases: ['explainpart-fixed', 'sexbias-renew'],
  },
  {
    id: 'job-posting',
    question: '男性のみ募集は性差別になりますか。パートと正社員の均等待遇は？',
    cases: ['sexbias-hiring', 'equalpart-transfer'],
  },
  {
    id: 'union-bargain',
    question: '会社が団交を拒否。さらに、労働組合への加入を理由に不利益を受けた',
    cases: ['bargain-osaka', 'unionharm-travel'],
  },
  {
    id: 'union-organize',
    question: '労働組合を作ろうとしたら解雇されました。会社が団体交渉にも応じない。',
    cases: ['unionharm-organize', 'bargain-dispute'],
  },
  {
    id: 'union-majority',
    question: '会社が団体交渉を拒否。労組のストライキ決議で100人全員が投票し、51人が賛成。過半数ですか？',
    cases: ['bargain-osaka', 'strikevote-one'],
  },
  {
    id: 'vote-separate',
    question: '労組のストライキ決議で100人全員が投票し、50人賛成。公職選挙の投票は何歳から？',
    cases: ['strikevote-half', 'election-eve'],
  },
  {
    id: 'work-and-tax',
    question:
      '年収5000万円の税金をそれぞれ教えて。契約社員の同一労働同一賃金の条件は？ 正社員との待遇差の説明も求められる？',
    cases: ['salary-50m', 'equalpart-fixed', 'explainpart-fixed'],
  },
  {
    id: 'job-witness',
    question: '就活セクハラの調査に協力した従業員を解雇できる？ 募集で女性だけに限定するのは？',
    cases: ['reportharm-job', 'sexbias-hiring'],
  },
  {
    id: 'sanction-limits',
    question:
      '仕事のミスに対する違約金は契約で決められる？ 懲戒の減給は平均賃金1万円、賃金総額20万円、減給最大5001円、減給合計2万1円で上限内？',
    cases: ['workpenalty-fine', 'wagecut-both'],
  },
  {
    id: 'monthly-deduction',
    question: '給料日を毎月第4金曜日にして、社宅費を給料から天引きしてもいい？',
    cases: ['paycycle-friday', 'paydeduct-dues'],
  },
  {
    id: 'notice-reasons',
    question: '解雇予告は何日前？ 理由の証明と退職証明書は必要？',
    cases: ['notice-twenty', 'dismissproof-before', 'exitproof-period'],
  },
  {
    id: 'certificate-pay',
    question: '退職証明書に退職理由を書いてほしい。未払い賃金の精算期限も知りたい',
    cases: ['exitproof-cause', 'finalpay-seven'],
  },
  {
    id: 'sanction-tax',
    question:
      '年収5000万円の税金をそれぞれ教えて。懲戒の減給は平均賃金1万円、賃金総額20万円、最大の1件5000円、減給総額20001円ならどうなる？',
    cases: ['salary-50m', 'wagecut-period'],
  },
  {
    id: 'fee-sanction',
    question: '親睦会費を給料から控除するための労使協定は？ 減給の制裁についても上限を知りたい',
    cases: ['paydeduct-representative', 'wagecut-equal'],
  },
  {
    id: 'damages-dues',
    question: '雇用契約で損害賠償額を事前に決められる？ 賃金から組合費を天引きする場合の条件は？',
    cases: ['workpenalty-fixed', 'paydeduct-no'],
  },
  {
    id: 'dismissal-change',
    question: '解雇理由証明書を請求した後に自己都合で退職したら？ 退職証明書に請求していない賃金も書ける？',
    cases: ['dismissproof-different', 'exitproof-pay'],
  },
  {
    id: 'payday-rest',
    question: '給与を隔月で払える？ 8時間勤務の休憩時間は？',
    cases: ['paycycle-skip', 'break-eight'],
  },
  {
    id: 'salary-deduction',
    question: '年収5000万の税金を教えて。食事代を給与から天引きするには何が必要？',
    cases: ['salary-50m', 'paydeduct-no'],
  },
  {
    id: 'penalty-payday',
    question: '会社でのミスについて賠償額の予定の禁止とは？ 普通の給与は毎月25日に支払う決まりでいい？',
    cases: ['workpenalty-actual', 'paycycle-fixed'],
  },
  {
    id: 'proof-review',
    question: '退職後に初めて解雇理由証明書を請求できますか？ 退職証明書で勤務期間を証明してもらえますか？',
    cases: ['dismissproof-post', 'exitproof-period'],
  },
  {
    id: 'kick-walk',
    question: '特定小型原付は16歳で免許なしでも大丈夫？ 歩道を時速6キロで走れますか？',
    cases: ['smallage-boundary', 'smallwalk-limited'],
  },
  {
    id: 'kick-size',
    question:
      '長さ190cm、幅60cm、定格0.6kW、最高速度は時速20km。特定小型原付になる？ 特定小型原付を15歳は運転できる？',
    cases: ['smallmotor-limits', 'smallage-under'],
  },
  {
    id: 'kick-device',
    question: '特定小型原付の車体の条件は？ 表示灯が点滅しない状態で歩道は通れる？',
    cases: ['smallmotor-city', 'smallwalk-dark'],
  },
  {
    id: 'assist-tax',
    question: '年収5000万の税金はそれぞれいくら？ 電動アシスト自転車の時速17kmの補助力の上限も教えて',
    cases: ['salary-50m', 'assistlimit-seventeen'],
  },
  {
    id: 'assist-brake',
    question: '電動アシスト自転車で時速17km、補助が人力の1.2倍は基準内？ 自転車のブレーキは両輪に必要？',
    cases: ['assistcheck-extra', 'cyclebrake-both'],
  },
  {
    id: 'pedal-tax',
    question: '電源を切ってモペットのペダルだけで走っても免許が必要？ 年収5000万円の税金の内訳は？',
    cases: ['pedaluse-off', 'salary-50m'],
  },
  {
    id: 'pedal-break',
    question: 'モペッドで坂道を惰性で下る場合は運転？ 実働8時間だと休憩は何分？',
    cases: ['pedaluse-coast', 'break-eight'],
  },
  {
    id: 'assist-night',
    question: '二輪の電動アシスト自転車で時速11km、人力の186%の補助は基準内？ 夜の自転車はライトが必要？',
    cases: ['assistcheck-rounded', 'cyclelamp-street'],
  },
  {
    id: 'bike-size-stop',
    question: '全長1.9m、幅60cmなら普通自転車？ 自転車はブレーキが両輪に必要？',
    cases: ['cyclefit-limits', 'cyclebrake-both'],
  },
  {
    id: 'bike-size-path',
    question: '普通自転車になる寸法は？ 自転車道があると必ずそこを通行する？',
    cases: ['cyclefit-city', 'cyclepath-usual'],
  },
  {
    id: 'bike-night-rear',
    question: '夜間は街灯があっても自転車のライトは必要？ 自転車の反射板がない場合に尾灯は？',
    cases: ['cyclelamp-street', 'cyclerear-on'],
  },
  {
    id: 'bike-day-brake',
    question: '昼間も濃霧なら自転車は点灯する？ 自転車でブレーキは前輪だけでも走れる？',
    cases: ['cyclelamp-fog', 'cyclebrake-front'],
  },
  {
    id: 'bike-light-parallel',
    question: '夜のトンネルで自転車の点灯義務は？ 普通自転車2台で並走できる？',
    cases: ['cyclelamp-lit', 'sidebyside-pair'],
  },
  {
    id: 'bike-turn-cross',
    question: '信号交差点で自転車はどう右折する？ 自転車で横断歩道を渡るときは降りるの？',
    cases: ['cycleturn-red', 'cyclecross-crowded'],
  },
  {
    id: 'bike-band-path',
    question:
      '普通自転車で自転車道のある道路から他の車道を横断したい。自転車横断帯が交差点にあるときは必ず通る？',
    cases: ['cyclepath-cross', 'cyclecross-junction'],
  },
  {
    id: 'bike-path-left',
    question: '自転車道が工事で通れない。普通自転車でも交差点で左折するときは左側に寄せる？',
    cases: ['cyclepath-work', 'cycleturn-left'],
  },
  {
    id: 'bike-tax',
    question: '年収5000万で税金の内訳は？ ブレーキがない自転車で公道を走ってもいい？',
    cases: ['salary-50m', 'cyclebrake-fault'],
  },
  {
    id: 'bike-family',
    question: '自転車のヘルメットは義務？ 自転車の制動距離の基準は？ 夜道で自転車のライトは必要？',
    cases: ['helmet-self', 'cyclebrake-over', 'cyclelamp-street'],
  },
  {
    id: 'bike-signal-rear',
    question: '車で直進、黄の点滅なら進める？ 夜間に自転車で尾灯なし、反射板は何色ならいい？',
    cases: ['lightphase-blink-yellow', 'cyclerear-amber'],
  },
  {
    id: 'bike-three',
    question: '幅61センチの自転車は普通自転車？ 自転車で夜間の点灯は必要？ 自転車に反射器材がないと違反？',
    cases: ['cyclefit-wide', 'cyclelamp-unknown', 'cyclerear-unverified'],
  },
  {
    id: 'road-pay',
    question: '年収5000万のそれぞれの税金と、普通乗用車で走る生活道路の最高速度も知りたい。',
    cases: ['salary-50m', 'speedlimit-marked'],
  },
  {
    id: 'signal-belt',
    question: '車が直進、黄の点滅なら進める？ 運転席のシートベルトは必要？',
    cases: ['lightphase-blink-yellow', 'seatbelt-driver'],
  },
  {
    id: 'signal-brake',
    question: '歩行者は赤点滅で渡れる？ 車の急停止が禁止されるのはいつ？',
    cases: ['lightphase-walker', 'hardbrake-safe'],
  },
  {
    id: 'cycle-devices',
    question: '自転車で走りながらスマホの画面を注視するのは違反？ 普通自転車2台で並走できる？',
    cases: ['drivephone-gaze', 'sidebyside-pair'],
  },
  {
    id: 'road-offer',
    question: '飲酒運転をするおそれのある人に車を貸してもいい？ 後部座席でシートベルトは必要？',
    cases: ['drivealcohol-offer', 'seatbelt-rear'],
  },
  {
    id: 'road-morning',
    question: 'お酒を飲んでから車を運転できる？ 運転中の携帯電話での通話は禁止？',
    cases: ['drivealcohol-sleep', 'drivephone-call'],
  },
  {
    id: 'cycle-group',
    question: '自転車のヘルメットは義務？ 自転車3台で横に並んで走っていい？ 酒気を帯びて自転車に乗れる？',
    cases: ['helmet-self', 'sidebyside-three', 'drivealcohol-cycle'],
  },
  {
    id: 'road-centre',
    question:
      '一般道で中央線ありの普通乗用車、最高速度の指定なし、法定速度は？ 走行中の車でスマホを手に持って通話した。違反ですか？',
    cases: ['speedlimit-center', 'drivephone-call'],
  },
  {
    id: 'pedestrian',
    question: '歩道のない道を歩くなら右と左のどちら？ 歩いて斜めに横断することはできますか？',
    cases: ['walkedge-right', 'footcross-diagonal'],
  },
  {
    id: 'cycle-space',
    question:
      '自転車で右の路側帯を通れる？ 自転車で歩道を走る時の徐行は？ 車が自転車の右側を通過する場合の間隔も教えて。',
    cases: ['bikestrip-right', 'bikefoot-blocked', 'bikepass-short'],
  },
  {
    id: 'crossing',
    question:
      '横断歩道で歩行者がいたら一時停止は必要？ 横断歩道の直前で止まっている車の前に出る時と、横断歩道の手前で走行中の車を追い抜く時は？',
    cases: ['crossyield-intent', 'crossblind-open', 'crosspass-exact'],
  },
  {
    id: 'without-lines',
    question: '交差点に横断歩道がないとき、歩行者が横断中ならどうする？ 止まれの標識があれば停止位置はどこ？',
    cases: ['unmarked-crossing', 'stopline-none'],
  },
  {
    id: 'priority-road',
    question: '見通しの悪い交差点は優先道路でも徐行する？ 同じ幅の交差点で左から来る車に譲る？',
    cases: ['slowzone-priority', 'junction-left'],
  },
  {
    id: 'do-not-block',
    question: '先が渋滞する交差点に青信号で入れる？ 踏切に信号があるときの一時停止は？',
    cases: ['jamblock-jam', 'railstop-jam'],
  },
  {
    id: 'alert',
    question:
      '救急車が近づいたらどうやって譲る？ クラクションはいつ鳴らす？ 通学通園バスの横を通るときの安全確認は？',
    cases: ['emergency-right', 'horn-courtesy', 'schoolbus-boarding'],
  },
  {
    id: 'road-distances',
    question: '横断歩道の手前30mで普通車を追い抜いてよい？ 車庫の前に駐車する場合の禁止距離も教えて。',
    cases: ['crosspass-exact', 'nopark-garage'],
  },
  {
    id: 'shift',
    question: '時給と休憩と有給は？',
    cases: ['wage-tokyo-before', 'break-overtime', 'leave-four'],
  },
  {
    id: 'paid-days',
    question: 'パートで半年経った、年休は何日？年に5日取らないとだめ？',
    cases: ['leave-full', 'designation-three'],
    reuse: { designation: 'leave' },
  },
  { id: 'contract', question: '解雇予告と無期転換について', cases: ['conversion-three', 'notice-twenty'] },
  {
    id: 'birth',
    question: '赤ちゃんが生まれた。出生届をいつまでに出す？仕事は産後いつから復帰できる？',
    cases: ['registry-birth', 'postpartum-week6'],
  },
  {
    id: 'wages',
    question: '月給制の最低賃金と休憩はどうなる？',
    cases: ['wage-conversion-a', 'break-overtime'],
  },
  {
    id: 'commission',
    question: '歩合制の最低賃金と年次有給休暇について',
    cases: ['wage-commission-c', 'leave-four'],
  },
  {
    id: 'vote',
    question: '何歳で成人して、選挙に行けますか？',
    cases: ['adult-eve', 'election-eve'],
    reuse: { election: 'adult' },
  },
  { id: 'marriage', question: '成年と結婚の年齢をそれぞれ教えて', cases: ['marriage-both', 'adult-reform'] },
  {
    id: 'calendar',
    question: '祝日と民法の初日不算入の関係は？',
    cases: ['holiday-foundation', 'period-leap'],
  },
  {
    id: 'appeal',
    question: '役所の処分に不服。訴訟と審査請求はいつまで？',
    cases: ['appeal-short', 'suit-normal'],
    reuse: { suit: 'appeal' },
  },
  {
    id: 'courts',
    question: '裁判の末日が休日だったら？祝日かどうかも',
    cases: ['court-day-september', 'holiday-bridge'],
  },
  {
    id: 'family',
    question: '母が亡くなった。相続分と基礎控除と相続税の総額は？',
    cases: ['allowance-three', 'inheritance-two', 'estate-nta'],
    reuse: { estate: 'inheritance' },
  },
  {
    id: 'pay-gift',
    question: '年収5,000万円で、所得税と住民税と贈与税は？',
    cases: ['salary-50m', 'gift-mixed'],
  },
  {
    id: 'taxes',
    question: '所得税と贈与税、相続税と相続税の基礎控除。それぞれ教えて',
    cases: ['income-nta', 'gift-mixed', 'allowance-three', 'estate-nta'],
  },
  {
    id: 'loan',
    question: '借金の利息と、返済が遅れたらどうなる？',
    cases: ['interest-limit', 'damages-private'],
    reuse: { damages: 'interest' },
  },
  {
    id: 'shop',
    question: '契約のキャンセル料と代金の支払いが遅れた場合の利息を教えて',
    cases: ['cancellation-venue', 'consumer-delay-limit'],
  },
  {
    id: 'online',
    question: '未成年の通販。親の同意がなく、クーリングオフか返品できる？',
    cases: ['minor-purchase', 'cooling-online', 'mail-return-no-terms'],
  },
  { id: 'housing', question: '普通借地と普通借家の期間を比較したい', cases: ['building-short', 'land-new'] },
  {
    id: 'assembly',
    question: '国会の定足数と参議院否決後の再可決、憲法改正の発議について別々の会議の例で確認したい',
    cases: ['quorum-third', 'repass-two-thirds', 'amendment-both'],
  },
  {
    id: 'votes',
    question: '株主総会の特別決議と国会の定足数はどう違う？',
    cases: ['stock-special', 'quorum-third'],
  },
  {
    id: 'blocked',
    question: '休憩と最低賃金について教えて',
    cases: ['break-impossible', 'wage-tokyo-before'],
  },
  {
    id: 'bike',
    question: '自転車の歩道通行とヘルメット、青切符の年齢を教えて',
    cases: ['sidewalk-twelve', 'helmet-child', 'blueticket-fifteen'],
  },
  {
    id: 'driving',
    question: '普通免許は何歳で受験できますか？チャイルドシートは何歳まで？',
    cases: ['license-exam', 'childseat-five'],
  },
  {
    id: 'park',
    question: '駐車と停車の違いと、駐停車禁止の距離、駐車禁止の距離、右側の余地を比べたい',
    cases: ['stoptype-away', 'nostop-crosswalk', 'nopark-garage', 'clearance-enough'],
  },
  {
    id: 'limits',
    question: '飲酒と喫煙は何歳から？刑事責任は何歳から？',
    cases: ['alcohol-adult', 'tobacco-nineteen', 'criminalage-thirteen'],
  },
  {
    id: 'school',
    question: '自転車のヘルメットと歩道通行はどうなってる？',
    cases: ['helmet-self', 'sidewalk-unclear'],
  },
  {
    id: 'hours-days',
    question: '法定労働時間と法定休日の日数、休憩時間を教えて',
    cases: ['hours-exact', 'dayoff-one', 'break-overtime'],
  },
  {
    id: 'overtime',
    question: '時間外労働の上限、休日労働込みの上限、深夜の割増率を比べたい',
    cases: ['overtime-month', 'workload-hundred', 'premium-night'],
  },
  {
    id: 'dismissal',
    question: '労災の解雇制限と予告手当、退職時の賃金は何日？',
    cases: ['protection-end', 'notice-twenty', 'finalpay-seven'],
  },
  {
    id: 'pay-days',
    question: '退職後の賃金と休業手当の最低額は？',
    cases: ['finalpay-disputed', 'suspension-minimum'],
  },
  {
    id: 'pregnancy',
    question: '産前休業と産後の働ける時期と産後パパ育休の違いは？',
    cases: ['prenatal-twins', 'postpartum-week6', 'papaleave-max'],
  },
  { id: 'care', question: '介護休暇と介護休業の違いは？', cases: ['carebreak-one', 'careleave-max'] },
  {
    id: 'nursing',
    question: '子の看護等休暇と介護休暇と育児時間を教えて',
    cases: ['childcare-two', 'carebreak-uncertain', 'feeding-eleven'],
  },
  {
    id: 'office',
    question: '就業規則の作成義務と定年年齢は？',
    cases: ['regulations-ten', 'retirement-sixty'],
  },
  {
    id: 'membership',
    question: '国民年金と厚生年金の加入年齢を確認したい',
    cases: ['national-student', 'kosei-young'],
  },
  {
    id: 'oldage',
    reuse: { pensionwork: 'pensionbase' },
    question: '老齢基礎年金と老齢厚生年金の受給資格は？',
    cases: ['pensionbase-ten', 'pensionwork-one'],
  },
  {
    id: 'firstmonth',
    question: '年金は何月分から？通常の年金の振込日は？',
    cases: ['pensionstart-first', 'pensionpay-april'],
  },
  {
    id: 'premiums',
    question: '国民年金保険料の月額と納付期限を知りたい',
    cases: ['pensionfee-eight', 'pensiondue-yearend'],
  },
  {
    id: 'unemployment',
    question: '雇用保険の加入条件と賃金支払基礎日数を確認したい',
    cases: ['jobcover-both', 'jobmonth-eleven'],
  },
  {
    id: 'allowances',
    question: '失業手当の受給条件と待期期間と給付日数は？',
    cases: ['jobqual-twelve', 'jobwait-seven', 'jobdays-twenty'],
  },
  {
    id: 'older',
    question: '高年齢求職者給付金の日数と老齢基礎年金の受給資格は？',
    cases: ['jobsenior-cap', 'pensionbase-ten'],
  },
  {
    id: 'health-grade',
    question: '健康保険の標準報酬月額は何等級？傷病手当金の計算方法は？',
    cases: ['standardpay-nenkin', 'sick-daily'],
  },
  {
    id: 'health-time',
    question: '傷病手当金は何日分で、いつまでに申請するの？',
    cases: ['sick-four', 'benefitlimit-rest'],
  },
  {
    id: 'childbirth-pay',
    question: '出産育児一時金と出産手当金の違いとそれぞれの金額を知りたい',
    cases: ['baby-one', 'maternity-late'],
  },
  {
    id: 'health-options',
    question: '退職後に任意継続する期限と国保へ切り替える期限の違いは？',
    cases: ['voluntary-two', 'nhi-lost'],
  },
  {
    id: 'medical-age',
    question: '国保の窓口負担は何割？後期高齢者医療の自己負担割合も教えて',
    cases: ['copay-school', 'seniorrate-middle'],
  },
  {
    id: 'care-age',
    question: '介護保険と後期高齢者医療はそれぞれ何歳から加入するの？',
    cases: ['carecover-sixtyfive', 'seniorcover-below'],
  },
  {
    id: 'child-claim',
    question: '児童手当の申請期限と振込月は？',
    cases: ['childrequest-fifteen', 'childmonth-even'],
  },
  {
    id: 'child-siblings',
    question: '児童手当は何歳までもらえる？第3子の加算と月額は？',
    cases: ['childage-second', 'childamount-siblings'],
  },
  {
    id: 'estate-steps',
    question: '父が亡くなりました。何をいつまでにする？',
    cases: ['registry-jan', 'renounce-jan', 'lastreturn-jan', 'estatefile-nta', 'landheir-later'],
    reuse: { lastreturn: 'renounce', estatefile: 'renounce', landheir: 'renounce' },
  },
  {
    id: 'estate-claim',
    question: '相続放棄と遺留分侵害額請求の時効、それぞれの期限は？',
    cases: ['renounce-jan', 'legitime-short'],
  },
  {
    id: 'estate-filing',
    question: '相続税と贈与税の申告期限は？',
    cases: ['estatefile-month', 'giftfile-sun'],
  },
  {
    id: 'estate-title',
    question: '遺産分割前の相続登記と遺産分割後の登記の期限を教えて',
    cases: ['landheir-prior', 'landdivide-more'],
  },
  {
    id: 'moving-time',
    question: '市外へ引越し。転出届、転入届、住所変更登記の期限は？',
    cases: ['moveout-early', 'movein-apr', 'landname-start'],
  },
  {
    id: 'address-days',
    question: '転入届・転居届・世帯変更届の期限を比べたい',
    cases: ['movein-apr', 'movewithin-leap', 'household-dec'],
  },
  {
    id: 'estate-coverage',
    question: '死亡保険金と死亡退職金の非課税枠を比べたい',
    cases: ['lifeallowance-over', 'deathpay-ab'],
    reuse: { deathpay: 'lifeallowance' },
  },
  {
    id: 'estate-deduction',
    question: '相続税の基礎控除と課税遺産総額、相続税の総額を知りたい',
    cases: ['allowance-three', 'estateprice-twohundred', 'estate-nta'],
    reuse: { estateprice: 'allowance', estate: 'estateprice' },
  },
  {
    id: 'estate-credits',
    question: '相続税の未成年者控除と障害者控除はそれぞれいくら？',
    cases: ['minorcredit-fifteen', 'disabilitycredit-young'],
    reuse: { disabilitycredit: 'minorcredit' },
  },
  {
    id: 'estate-spouse',
    question: '配偶者の税額軽減と孫の相続税の2割加算の両方を教えて',
    cases: ['spousecap-floor', 'surcharge-adopted'],
  },
  {
    id: 'estate-funeral',
    question: '父から相続した仏壇は非課税？葬式費用で控除できるものは？',
    cases: ['ritualasset-worship', 'funeral-wake'],
  },
  {
    id: 'estate-gifts',
    question: '生前贈与の加算対象期間と加算額を計算して',
    cases: ['giftperiod-transition', 'giftadd-extended'],
    reuse: { giftadd: 'giftperiod' },
  },
  {
    id: 'estate-salary',
    question: '年収5000万円です。税金の内訳と、父が他界してもらった死亡保険金の非課税枠を教えて',
    cases: ['salary-50m', 'lifeallowance-over'],
  },
  {
    id: 'estate-share',
    question: '相続税の配偶者の税額軽減と課税遺産総額を教えて',
    cases: ['estateprice-twohundred', 'spousecap-floor'],
    reuse: { spousecap: 'estateprice' },
  },
  {
    id: 'school-age',
    question: '小学校の入学年度と子の看護等休暇は何歳までか教えて',
    cases: ['schoolstart-next', 'nurseage-next'],
    reuse: { nurseage: 'schoolstart' },
  },
  {
    id: 'nurse-reason',
    question: '感染症の学級閉鎖は子の看護等休暇の対象か、あと何日取れるか教えて',
    cases: ['nursecause-closed', 'childcare-two'],
  },
  {
    id: 'parent-contract',
    question: '有期雇用でも育休は取れる？ 通常の育休の分割回数も知りたい',
    cases: ['parententry-part', 'parentparts-two'],
  },
  {
    id: 'parent-extension',
    question: '通常の育休の最終日とパパ・ママ育休プラスの最終日は？',
    cases: ['parentend-normal', 'parentplus-both'],
    reuse: { parentplus: 'parentend' },
  },
  {
    id: 'parent-request',
    question: '育休の申出期限と育児休業の最終日を知りたい',
    cases: ['parentnotice-timely', 'parentend-normal'],
  },
  {
    id: 'parent-choice',
    question: '3歳未満の育児の時短勤務と、就学前の柔軟な働き方の措置は何種類必要か',
    cases: ['shortshift-eight', 'flexwork-two'],
  },
  {
    id: 'parent-remote',
    question: '育児のテレワークは月何日、養育両立支援休暇は年何日必要？',
    cases: ['flexremote-ten', 'flexdays-nine'],
  },
  {
    id: 'parent-hours',
    question: '育児の残業免除と時間外労働の上限、それに深夜業の制限も教えて',
    cases: ['familyexempt-year', 'familyhours-month', 'familynight-six'],
    reuse: { familyhours: 'familyexempt', familynight: 'familyexempt' },
  },
  {
    id: 'parent-company',
    question: '育休取得率の公表義務と40歳の介護制度の情報提供はいつ？',
    cases: ['parentpublish-large', 'careinfo-april'],
  },
  {
    id: 'care-work',
    question: '介護休業は何日まで？ 介護のための短時間勤務の回数と期間も教えて',
    cases: ['careleave-max', 'careoptions-three'],
  },
  {
    id: 'leave-and-pay-end',
    question: '子の育休はいつまで？育休給付はいつまで？',
    cases: ['parentend-normal', 'benefitend-first'],
    reuse: { benefitend: 'parentend' },
  },
  {
    id: 'leave-income',
    question: '育児休業給付の加入期間と金額を知りたい',
    cases: ['benefitqual-full', 'leavepay-ordinary'],
  },
  {
    id: 'leave-filing',
    question: '育児休業給付はいつまで受け取れる？初回申請期限も確認したい',
    cases: ['benefitend-first', 'leavefile-first'],
  },
  {
    id: 'leave-unit',
    question: '育休給付の支給日数は何日分？育休中に何時間働けますか',
    cases: ['benefitdays-feb', 'childwork-hours'],
  },
  {
    id: 'papa-support',
    question: '産後パパ育休の給付金と出生後休業支援給付金はそれぞれいくら？',
    cases: ['birthpay-two', 'supportpay-two'],
    reuse: { supportpay: 'birthpay' },
  },
  {
    id: 'papa-work',
    question: '出生時育児休業給付の就業上限と金額を調べたい',
    cases: ['birthwork-days', 'birthpay-cap'],
    reuse: { birthpay: 'birthwork' },
  },
  {
    id: 'care-income',
    question: '介護休業給付で何日働ける？金額と申請期限も知りたい',
    cases: ['carework-one', 'carepay-normal', 'carefile-winter'],
  },
  {
    id: 'short-income',
    question: '育児時短就業給付はいくら？所得に含むかも知りたい',
    cases: ['shortpay-percent', 'benefitfree-reduced'],
  },
  {
    id: 'leave-premiums',
    question: '育休で給与と賞与の保険料は免除されますか',
    cases: ['leavepremium-fourteen', 'leavebonus-short'],
    reuse: { leavebonus: 'leavepremium' },
  },
  {
    id: 'mother-premiums',
    question: '産前産後休業と育児休業の保険料免除は何か月？',
    cases: ['motherpremium-full', 'leavepremium-fourteen'],
  },
  {
    id: 'child-pension',
    question: '育児時短就業給付の金額と養育特例で何か月遡れるか知りたい',
    cases: ['shortpay-ten', 'carepension-two'],
  },
  {
    id: 'resident-compare',
    question: '住民税の普通徴収の各期額と給与天引きの月額を比較したい',
    cases: ['resbill-first', 'respay-first'],
    reuse: { respay: 'resbill' },
  },
  {
    id: 'resident-salary',
    question: '給与天引きの住民税の月額と普通徴収の第1期の金額を比べたい',
    cases: ['respay-second', 'resbill-second'],
    reuse: { resbill: 'respay' },
  },
  {
    id: 'resident-move',
    question: '転居した年の住民税はどちらの市に払う？ 普通徴収の住民税を4期に分けるといくら？',
    cases: ['resplace-after', 'resbill-even'],
  },
  {
    id: 'resident-exit',
    question: '住民税の給与天引きの月額と、退職時の住民税の一括徴収を確認したい',
    cases: ['respay-even', 'resexit-winter'],
  },
  {
    id: 'resident-pension',
    question: '住民税の年金からの本徴収額と普通徴収の各期額を知りたい',
    cases: ['respension-ordinary', 'resbill-pension'],
  },
  {
    id: 'divorce-expiry',
    question: '離婚の財産分与と年金分割はいつまで？',
    cases: ['assetlimit-start', 'splitlimit-start'],
    reuse: { splitlimit: 'assetlimit' },
  },
  {
    id: 'divorce-old',
    question: '離婚後の年金分割と財産分与の請求期限を知りたい',
    cases: ['splitlimit-before', 'assetlimit-before'],
    reuse: { assetlimit: 'splitlimit' },
  },
  {
    id: 'divorce-support',
    question: '法定養育費の月額、財産分与の期限と年金分割の期限を確認したい',
    cases: ['legalcare-start', 'assetlimit-start', 'splitlimit-start'],
    reuse: { assetlimit: 'legalcare', splitlimit: 'legalcare' },
  },
  {
    id: 'divorce-parent',
    question: '共同親権で単独で決められる？ 養育費の先取特権の上限を知りたい。',
    cases: ['jointcare-major', 'carepriority-start'],
  },
  {
    id: 'divorce-timing',
    question:
      '2026年3月31日に離婚しました。2026年4月1日に発生した養育費の先取特権の上限と財産分与の申立期限は？',
    cases: ['carepriority-under', 'assetlimit-before'],
  },
  {
    id: 'divorce-two',
    question: '法定養育費の月額と、取決め済みの養育費の先取特権の限度額を比べたい。',
    cases: ['legalcare-one', 'carepriority-one'],
  },
]

type Case = Pick<Example, 'id' | 'facts' | 'rule' | 'status' | 'expected'>
const pay: Case = {
  id: 'salary-50m',
  rule: 'salary',
  facts: { gross: 50000000, profile: 'standard', insurance: 1500000, locality: 'taito' },
  status: 'calculated',
  expected: {
    income: 16151500,
    surtax: 339181,
    residence: 4659000,
    forest: 1000,
    total: 21150681,
    remainder: 27349319,
  } satisfies Facts,
}
// An expense question is outside the assumptions of the standard salary
// profile. Choose the explicit baseline illustration that the UI offers.
const payExample: Case = { ...pay, id: 'salary-50m-example', facts: { ...pay.facts, profile: 'example' } }
export function parts(j: Journey): Case[] {
  return j.cases.map((id) => {
    const item = id === pay.id ? pay : id === payExample.id ? payExample : examples.find((e) => e.id === id)
    if (!item) throw Error('事例が見つかりません。' + id)
    const omitted = j.omitInactive?.[id]
    if (!omitted) return item
    const facts = { ...item.facts }
    for (const k of omitted) {
      if (!Object.hasOwn(facts, k)) throw Error('事例にない回答は省略できません。' + id + ' ' + k)
      delete facts[k]
    }
    const inactive = getRule(item.rule)?.inactive?.(facts) ?? []
    if (!omitted.every((k) => inactive.includes(k))) throw Error('有効な回答は省略できません。' + id)
    return { ...item, facts }
  })
}

export function scenarioDigest(j: Journey) {
  return digest({
    id: j.id,
    question: j.question,
    reuse: j.reuse ?? {},
    ...(j.reuseKeys ? { reuseKeys: j.reuseKeys } : {}),
    cases: parts(j).map(({ id, rule, facts, status, expected }) => ({ id, rule, facts, status, expected })),
  })
}
