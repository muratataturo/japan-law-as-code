# 離婚した日と養育費が生じた日を分けて確認する

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で「令和8年4月1日に離婚。子ども2人の法定養育費と、財産分与と年金分割はいつまで？」と聞いてください。離婚日と人数は修正できる入力候補です。養育費を既に決めたか、監護を続けているか、分与や分割に特例があるかは、それぞれの画面で確認します。

「養育費はいくら？」だけなら、通常の決め方、取決め前の法定額、未払い時の先取特権のうち、何を知りたいかを聞き返します。質問から分かる情報だけで制度の適用外が確定したときは、収入や人数を追加で聞きません。

## 2026年4月1日を挟む三つの例

| 相談 | 確認できること | 原文・手続 |
| --- | --- | --- |
| 3月31日に離婚。財産分与と年金分割はいつまで？ | 通常期間はいずれも2年。休日調整前の末日は2028年3月31日 | [財産分与](https://muratataturo.github.io/japan-law-as-code/#logs/public/assetlimit-before)・[年金分割](https://muratataturo.github.io/japan-law-as-code/#logs/public/splitlimit-before) |
| 4月1日に離婚。養育費は決めず、引き続き子2人を主に監護。支払の例外なし | 丸1か月の法定養育費は計4万円。財産分与・年金分割は特例がなければ各5年で、休日調整前の末日は2031年4月1日 | [法定額の計算](https://muratataturo.github.io/japan-law-as-code/#logs/public/legalcare-start)・[財産分与](https://muratataturo.github.io/japan-law-as-code/#logs/public/assetlimit-start)・[年金分割](https://muratataturo.github.io/japan-law-as-code/#logs/public/splitlimit-start) |
| 3月に養育費を取り決め、4月1日に月18万円の1期分が発生。対象の子2人、期日が決まった定額月払いで全額未払い | この期の先取特権は16万円まで。残り2万円の請求権が消えるわけではなく、回収の可否は別途確認 | [上限の計算](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepriority-start)・[裁判所の差押え案内](https://www.courts.go.jp/saiban/syurui/syurui_minzi/minzi_25_09/minzi_26_01/index.html) |

上の事情は解説用に構成した例です。掲載された裁判例の結論を再現したものではありません。法令の基準日は2026年12月18日です。

## 制度ごとの範囲

- [法定養育費](https://muratataturo.github.io/japan-law-as-code/#rule/legalcare)は暫定額です。離婚日から、協議で定めた日、審判確定日、各子の成年到達日のうち最も早い日までが対象で、離婚月と終了月には日割りがあります。支払不能等の証明による拒絶、裁判所の免除・猶予、途中の監護変更は個別に確認します。[通常の養育費を決めるとき](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_07/index.html)は双方の収入などを考慮します。
- [先取特権](https://muratataturo.github.io/japan-law-as-code/#rule/carepriority)は発生した各期ごとに判定します。支払期日、取決め日、離婚日を発生日に代入しません。月額8万円に扶養される子の人数を掛け、期の金額と小さい方を返します。一部払い、婚姻費用、複数期をまとめた強制執行の相談は別途確認します。
- [財産分与](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_04/index.html)は協議ができないか調わない場合の家庭裁判所への申立て、[年金分割](https://www.nenkin.go.jp/service/jukyu/seido/kyotsu/rikon/20140421-04.html)は厚生年金の合意分割・3号分割の請求です。申立先と手続は異なります。対象は2008年4月1日から基準日までに成立した法律婚の離婚です。実際の窓口の受付日、当事者の死亡、調停や審判、情報の補正等を含む特例は必ず別に確認してください。分与額や按分割合は計算していません。
- [共同親権](https://muratataturo.github.io/japan-law-as-code/#rule/jointcare)では、父母双方が既に親権者で、個別の監護者の指定等がないことを確認します。学校の欠席連絡と転校、口座開設、氏の変更、緊急の医療については[裁判所の家事事件Q&A](https://www.courts.go.jp/saiban/qa/qa_kazi/index.html)を使った案内を区別します。個々の行為の急迫性や子への影響は推測しません。暴力等の危険があれば安全を優先してください。

## 改正と計算を追試する

[民法768条2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.768.2)の「請求期間の改正」を開くと、2026年3月31日と4月1日時点の本文・履歴ID・SHA-256を比較できます。[厚生年金保険法78条の2](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.78_2.1)と[施行規則78条の17](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeeRules.78_17.1)にも同じ照合があります。

```sh
npm run sources:transition
node --test test/transition.test.ts test/familyChange.test.ts
node scripts/law.ts example legalcare-start
node scripts/law.ts example carepriority-start
node scripts/law.ts example assetlimit-before
node scripts/law.ts example splitlimit-start
npm run prove
```

最初のコマンドはe-Govから3法令を各2時点で取得し、[8項の期間の変更](../data/family-transition.json)と突き合わせます。保存値だけの照合は `npm run sources:check` です。旧版の条文は画面上で区別し、現行条文と改正附則を組み合わせて計算します。

[実装](../src/rules/familyChange.ts)に対して、[47例](../src/examples/familyChange.ts)、[境界と例外の組合せ](../checks/familyChange.ts)、[Leanの定理](../proofs/manifest.json)と[独立な計算](../proofs/Compare.lean)を用意しました。対象期間の6,836日すべてで、財産分与・年金分割それぞれの起算日と暦の末日を照合します。月額・上限・単独行使の組合せを含め、追加の照合は15,776行です。定理は数式や決定条件の性質を扱い、法令解釈や入力事実の正しさまでは証明しません。

[直前の公開版との比較](../checks/versions-family-change.json)では、既存1,188事例の入力・判定・値・文言・範囲・引用の変更はありません。自然文の読み取りは別途[複合質問](compound.md)で確認します。同じ質問を用いた改善後の再検査は、未知の質問での精度とは分けて扱います。
