# 外国の免許を日本の免許に切り替える

[Ask を開く](https://muratataturo.github.io/japan-law-as-code/#ask)で「外免切替の方法を知りたい」と入力します。発給国での滞在、発給元に応じた確認の免除、実際の得点を一つずつ確認できます。3項目をまとめた場合も結果は別々です。切替えをせず日本を運転する場合は[証書・期限・用途](visitors.md)を参照してください。

## 米国のどの州で発給されたか

「アメリカの免許で外免切替。技能確認は免除ですか？」だけでは、州が分かりません。[神奈川県警の一覧](https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83046.html)で発給元を照合します。米国のうち7州は知識・技能の両方、インディアナ州は技能だけが免除の対象です。国籍や現在の住所からは推定しません。以前の日本の免許など個別の特例がある場合は窓口での確認を案内します。

| 調べる項目を選ぶ | 米国の州を聞き返す | インディアナ州の一般申請 |
| --- | --- | --- |
| ![外免切替の手続から各項目へ](screenshots/exchange-start.png) | ![州名が必要な場合の選択肢](screenshots/exchange-state.png) | ![知識は必要、技能は免除の対象](screenshots/exchange-indiana.png) |

## 滞在と得点の境界

[道路交通法97条の2第3項](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098#Mp-At_97_2)と[施行令34条の4](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248#Mp-At_34_4)の試験の一部免除について、外国の免許で運転できる車種に相当する第一種免許を対象にしています。

- 現地の免許が有効だった期間のうち、取得後に発給国・地域に滞在した期間を合算します。通算3か月が条件です。日数で入力した場合だけ、神奈川県警が示す90日を目安にします。別の申請先では数え方を確認してください。再上陸時の日本国外での期間にはこの日数を使いません。
- [警察庁の取扱い要領 第1章](https://www.npa.go.jp/laws/notification/koutuu/menkyo/menkyo20260108_059.pdf)により、単独で運転できる有効な暫定免許と指導者の同乗が必要な免許を区別します。附属書10の国際免許だけでは有効な現地の免許を確認できません。
- 同要領の通常の知識確認は50問中45問以上、技能確認は100点中70点以上です。順に調べる場合、知識確認が44問なら技能の得点を聞きません。取得の可否や適性は判定しません。住所・書類・申請手続は[警視庁の案内（東京）](https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai05.html)など、住所地の窓口で確認します。

| 証明できる日が89日 | 知識45問・技能69点 | 知識44問で終了 |
| --- | --- | --- |
| ![日数の目安まであと1日](screenshots/exchange-days.png) | ![技能はあと1点](screenshots/exchange-marks.png) | ![知識の基準に1問足りない](screenshots/exchange-stop.png) |

## 複数の制度を一緒に聞く

[フランスの免許、領事機関の翻訳文、外免切替、年収5,000万円の税金](https://muratataturo.github.io/japan-law-as-code/#results/compound/exchange-triple)の相談では、同じ免許でも「日本で提示する証書」と「切替えの確認免除」の項目を分けます。

![書類、免除、給与の税金を別々に確認](screenshots/exchange-plan.png)

[技能70点、基本手当日額4,000円、所定90日・残り90日](https://muratataturo.github.io/japan-law-as-code/#results/compound/exchange-agent)では、90日は再就職手当の計算だけに使います。海外の滞在日数の証明には使いません。

![技能の点数と再就職手当の質問に振り分け](screenshots/exchange-payment.png)

## 検査を再現する

- [設例67件](../src/examples/exchange.ts)は資料から作成した23件と自作44件です。該当13、非該当16、計算12、要確認9、未入力9、不正8を含みます。免許の失効と車種の不一致は結論が同じでも理由を区別します。
- [複合28問](../checks/compound.ts)と表記違い153問を追加しました。元の28問では候補にする68欄と空欄にする113欄を照合します。[対話記録](../checks/compound-journeys.ts)では63件の個別相談に分かれます。
- [生成検査](../checks/exchange.ts)は共通の入力検査を含め137,230件です。条件や値などを意図的に変えた32種類の誤りを検出します。
- [Lean](../proofs/JapanLaw.lean)で24定理を証明し、[比較プログラム](../proofs/Compare.lean)の出力をTypeScriptと125,571行照合します。証明は定義した判定と数値の性質に限られ、法解釈、資料の真偽や未知の質問の分類精度を保証するものではありません。

```sh
node --test test/exchange.test.ts test/compound-journeys.test.ts
npm run matrix
npm run mutations
npm run prove
npm run e2e -- e2e/exchange.spec.ts
```
