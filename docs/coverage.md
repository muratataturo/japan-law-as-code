# 条文と検証の対応表

法令基準日 2026-12-18　·　78ルール　·　[検証レポート](https://muratataturo.github.io/japan-law-as-code/#results)　·　[公開ログを全件照合](https://muratataturo.github.io/japan-law-as-code/#results/audit)

判定コード、引用する条文、事例、検査結果、証明をルールごとにたどれます。全ルールに通常の計算・判定、情報不足、入力エラーの公開ログと、出典がある事例を収録しました。

## 数え方

- 公開事例 535 件のうち、出典付きは 157 件です。公的設例 24 件、公的資料を基に設定した例 101 件、公表事例を再構成した例 32 件に分かれます。残り 378 件は独自に作成しました。出典と補足資料は計 94 点です。
- 収録した 490 項のうち 252 項が事例ログに現れます。条項を引用することと、その全要件を実装することは異なります。[法令索引](https://muratataturo.github.io/japan-law-as-code/#laws/articles)で引用先を確認できます。
- [生成した入力](../checks/README.md) 4,813,865 件には、項目の欠落 221 件、入力エラー 70,687 件、個別確認 94,987 件が含まれます。行番号のリンクは同じ入力と期待値を再生成します。
- [Lean の定理](../proofs/README.md)は 103 件です。TypeScript との比較は 938,743 行、延べ 1,127,728 回です。1行で複数のルールを呼ぶ場合があります。
- 判定コードへの意図的な変更 90 種類中 90 種類を検出しました。同じ変更や定理が複数のルールに関係するため、列の合計は総数に一致しません。

この表は検証の範囲を示します。有限のテスト、定理の前提や適用範囲から、個々の法解釈や実際の案件への適用を保証することはできません。

## ルールから探す

ルール名から判定画面、条文から本文、数値から検証の内訳へ移動できます。出典欄は出典付きの件数と公開事例の総数です。

### 労働

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [休憩時間](https://muratataturo.github.io/japan-law-as-code/#rule/break) | [労働基準法第34条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.34.1) | [4 / 11](#break) | [1,040,415](https://muratataturo.github.io/japan-law-as-code/#results/rule/break) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/break) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/break) |
| [年次有給休暇](https://muratataturo.github.io/japan-law-as-code/#rule/leave) | [労働基準法第39条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.39.1) | [8 / 13](#leave) | [84,029](https://muratataturo.github.io/japan-law-as-code/#results/rule/leave) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/leave) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/leave) |
| [年休の年5日取得](https://muratataturo.github.io/japan-law-as-code/#rule/designation) | [労働基準法第39条第7項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.39.7) | [4 / 8](#designation) | [875](https://muratataturo.github.io/japan-law-as-code/#results/rule/designation) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/designation) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/designation) |
| [解雇予告手当](https://muratataturo.github.io/japan-law-as-code/#rule/notice) | [労働基準法第20条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.20.1) | [3 / 7](#notice) | [3,660](https://muratataturo.github.io/japan-law-as-code/#results/rule/notice) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/notice) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/notice) |
| [無期転換の申込み](https://muratataturo.github.io/japan-law-as-code/#rule/conversion) | [労働契約法第18条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/contract.18.1) | [4 / 8](#conversion) | [14,414](https://muratataturo.github.io/japan-law-as-code/#results/rule/conversion) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/conversion) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/conversion) |
| [産後の就業制限](https://muratataturo.github.io/japan-law-as-code/#rule/postpartum) | [労働基準法第65条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.65.2) | [2 / 6](#postpartum) | [3,297](https://muratataturo.github.io/japan-law-as-code/#results/rule/postpartum) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/postpartum) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/postpartum) |
| [地域別最低賃金](https://muratataturo.github.io/japan-law-as-code/#rule/wage) | [最低賃金法第4条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wage.4.1) | [8 / 14](#wage) | [255,650](https://muratataturo.github.io/japan-law-as-code/#results/rule/wage) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wage) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wage) |
| [日給・月給の時間換算](https://muratataturo.github.io/japan-law-as-code/#rule/wage-conversion) | [最低賃金法施行規則第2条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageOrder.2.1) | [2 / 8](#wage-conversion) | [158,147](https://muratataturo.github.io/japan-law-as-code/#results/rule/wage-conversion) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wage-conversion) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wage-conversion) |
| [歩合給の時間換算](https://muratataturo.github.io/japan-law-as-code/#rule/wage-commission) | [最低賃金法施行規則第2条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageOrder.2.1) | [2 / 6](#wage-commission) | [89,310](https://muratataturo.github.io/japan-law-as-code/#results/rule/wage-commission) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wage-commission) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wage-commission) |
| [就業規則の届出](https://muratataturo.github.io/japan-law-as-code/#rule/regulations) | [労働基準法第89条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.89.1) | [1 / 5](#regulations) | [1,010](https://muratataturo.github.io/japan-law-as-code/#results/rule/regulations) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/regulations) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/regulations) |
| [休業と解雇制限](https://muratataturo.github.io/japan-law-as-code/#rule/protection) | [労働基準法第19条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.19.1) | [1 / 6](#protection) | [2,208](https://muratataturo.github.io/japan-law-as-code/#results/rule/protection) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/protection) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/protection) |
| [法定労働時間](https://muratataturo.github.io/japan-law-as-code/#rule/hours) | [労働基準法第32条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.32.1) | [1 / 7](#hours) | [21,616](https://muratataturo.github.io/japan-law-as-code/#results/rule/hours) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/hours) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/hours) |
| [法定休日の日数](https://muratataturo.github.io/japan-law-as-code/#rule/dayoff) | [労働基準法第35条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.35.1) | [1 / 7](#dayoff) | [96](https://muratataturo.github.io/japan-law-as-code/#results/rule/dayoff) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/dayoff) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/dayoff) |
| [36協定の原則限度](https://muratataturo.github.io/japan-law-as-code/#rule/overtime) | [労働基準法第36条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.36.4) | [1 / 6](#overtime) | [49,638](https://muratataturo.github.io/japan-law-as-code/#results/rule/overtime) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/overtime) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/overtime) |
| [休日労働込みの上限](https://muratataturo.github.io/japan-law-as-code/#rule/workload) | [労働基準法第36条第6項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.36.6) | [1 / 7](#workload) | [128,132](https://muratataturo.github.io/japan-law-as-code/#results/rule/workload) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/workload) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/workload) |
| [残業・休日・深夜の割増率](https://muratataturo.github.io/japan-law-as-code/#rule/premium) | [労働基準法第37条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.37.1) | [1 / 7](#premium) | [17](https://muratataturo.github.io/japan-law-as-code/#results/rule/premium) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/premium) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/premium) |
| [休業手当の下限](https://muratataturo.github.io/japan-law-as-code/#rule/suspension) | [労働基準法第26条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.26.1) | [1 / 5](#suspension) | [60,015](https://muratataturo.github.io/japan-law-as-code/#results/rule/suspension) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/suspension) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/suspension) |
| [退職時の賃金と金品返還](https://muratataturo.github.io/japan-law-as-code/#rule/finalpay) | [労働基準法第23条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.23.1) | [1 / 5](#finalpay) | [376](https://muratataturo.github.io/japan-law-as-code/#results/rule/finalpay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/finalpay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/finalpay) |
| [産前休業の期間](https://muratataturo.github.io/japan-law-as-code/#rule/prenatal) | [労働基準法第65条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.65.1) | [1 / 4](#prenatal) | [6](https://muratataturo.github.io/japan-law-as-code/#results/rule/prenatal) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/prenatal) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/prenatal) |
| [育児時間の請求](https://muratataturo.github.io/japan-law-as-code/#rule/feeding) | [労働基準法第67条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.67.1) | [1 / 5](#feeding) | [491](https://muratataturo.github.io/japan-law-as-code/#results/rule/feeding) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/feeding) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/feeding) |
| [定年年齢と雇用確保](https://muratataturo.github.io/japan-law-as-code/#rule/retirement) | [高年齢者等の雇用の安定等に関する法律第8条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/elder.8.1) | [1 / 6](#retirement) | [259](https://muratataturo.github.io/japan-law-as-code/#results/rule/retirement) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/retirement) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/retirement) |
| [子の看護等休暇](https://muratataturo.github.io/japan-law-as-code/#rule/childcare) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第16条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_2.1) | [1 / 6](#childcare) | [36,615](https://muratataturo.github.io/japan-law-as-code/#results/rule/childcare) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childcare) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childcare) |
| [介護休暇](https://muratataturo.github.io/japan-law-as-code/#rule/carebreak) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第16条の5第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_5.1) | [1 / 5](#carebreak) | [36,615](https://muratataturo.github.io/japan-law-as-code/#results/rule/carebreak) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/carebreak) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/carebreak) |
| [介護休業](https://muratataturo.github.io/japan-law-as-code/#rule/careleave) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第11条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.11.2) | [1 / 7](#careleave) | [5,490](https://muratataturo.github.io/japan-law-as-code/#results/rule/careleave) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/careleave) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/careleave) |
| [産後パパ育休](https://muratataturo.github.io/japan-law-as-code/#rule/papaleave) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第9条の2第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.9_2.2) | [1 / 6](#papaleave) | [5,490](https://muratataturo.github.io/japan-law-as-code/#results/rule/papaleave) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/papaleave) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/papaleave) |

### 暮らし

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [祝日と休日](https://muratataturo.github.io/japan-law-as-code/#rule/holiday) | [国民の祝日に関する法律第2条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/holiday.2.1) | [4 / 8](#holiday) | [2,196](https://muratataturo.github.io/japan-law-as-code/#results/rule/holiday) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/holiday) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/holiday) |
| [成年年齢](https://muratataturo.github.io/japan-law-as-code/#rule/adult) | [民法第4条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.4.1) | [2 / 7](#adult) | [14,619](https://muratataturo.github.io/japan-law-as-code/#results/rule/adult) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/adult) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/adult) |
| [民法の期間計算](https://muratataturo.github.io/japan-law-as-code/#rule/period) | [民法第140条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.140.1) | [2 / 10](#period) | [46,771](https://muratataturo.github.io/japan-law-as-code/#results/rule/period) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/period) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/period) |
| [出生届・死亡届](https://muratataturo.github.io/japan-law-as-code/#rule/registry) | [戸籍法第43条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/registry.43.1) | [1 / 5](#registry) | [2,933](https://muratataturo.github.io/japan-law-as-code/#results/rule/registry) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/registry) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/registry) |
| [婚姻適齢](https://muratataturo.github.io/japan-law-as-code/#rule/marriage) | [民法第731条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.731.1) | [2 / 6](#marriage) | [22,812](https://muratataturo.github.io/japan-law-as-code/#results/rule/marriage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/marriage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/marriage) |
| [飲酒の年齢制限](https://muratataturo.github.io/japan-law-as-code/#rule/alcohol) | [二十歳未満ノ者ノ飲酒ノ禁止ニ関スル法律第1条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/drinking.1.1) | [1 / 4](#alcohol) | [132](https://muratataturo.github.io/japan-law-as-code/#results/rule/alcohol) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/alcohol) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/alcohol) |
| [喫煙の年齢制限](https://muratataturo.github.io/japan-law-as-code/#rule/tobacco) | [二十歳未満ノ者ノ喫煙ノ禁止ニ関スル法律第1条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/smoking.1.1) | [1 / 4](#tobacco) | [132](https://muratataturo.github.io/japan-law-as-code/#results/rule/tobacco) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/tobacco) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/tobacco) |

### 公法

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [選挙の年齢要件](https://muratataturo.github.io/japan-law-as-code/#rule/election) | [公職選挙法第10条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/election.10.2) | [1 / 6](#election) | [51,147](https://muratataturo.github.io/japan-law-as-code/#results/rule/election) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/election) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/election) |
| [審査請求の期間](https://muratataturo.github.io/japan-law-as-code/#rule/appeal) | [行政不服審査法第18条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/appeals.18.1) | [2 / 6](#appeal) | [4,548](https://muratataturo.github.io/japan-law-as-code/#results/rule/appeal) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/appeal) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/appeal) |
| [取消訴訟の出訴期間](https://muratataturo.github.io/japan-law-as-code/#rule/suit) | [行政事件訴訟法第14条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/admin.14.1) | [2 / 7](#suit) | [4,548](https://muratataturo.github.io/japan-law-as-code/#results/rule/suit) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/suit) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/suit) |
| [裁判の期間と休日](https://muratataturo.github.io/japan-law-as-code/#rule/court-day) | [民事訴訟法第95条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/procedure.95.3) | [2 / 7](#court-day) | [2,199](https://muratataturo.github.io/japan-law-as-code/#results/rule/court-day) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/court-day) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/court-day) |
| [国会の定足数](https://muratataturo.github.io/japan-law-as-code/#rule/quorum) | [日本国憲法第56条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/constitution.56.1) | [2 / 6](#quorum) | [502,511](https://muratataturo.github.io/japan-law-as-code/#results/rule/quorum) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/quorum) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/quorum) |
| [衆議院の再可決](https://muratataturo.github.io/japan-law-as-code/#rule/repass) | [日本国憲法第59条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/constitution.59.2) | [3 / 8](#repass) | [176,866](https://muratataturo.github.io/japan-law-as-code/#results/rule/repass) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/repass) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/repass) |
| [憲法改正の発議](https://muratataturo.github.io/japan-law-as-code/#rule/amendment) | [日本国憲法第96条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/constitution.96.1) | [2 / 6](#amendment) | [116,055](https://muratataturo.github.io/japan-law-as-code/#results/rule/amendment) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/amendment) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/amendment) |

### 相続

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [法定相続分](https://muratataturo.github.io/japan-law-as-code/#rule/inheritance) | [民法第900条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.900.1) | [3 / 10](#inheritance) | [632](https://muratataturo.github.io/japan-law-as-code/#results/rule/inheritance) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/inheritance) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/inheritance) |
| [相続税の基礎控除](https://muratataturo.github.io/japan-law-as-code/#rule/allowance) | [相続税法第15条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.15.1) | [3 / 6](#allowance) | [395](https://muratataturo.github.io/japan-law-as-code/#results/rule/allowance) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/allowance) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/allowance) |
| [相続税の総額](https://muratataturo.github.io/japan-law-as-code/#rule/estate) | [相続税法第16条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.16.1) | [1 / 6](#estate) | [20,005](https://muratataturo.github.io/japan-law-as-code/#results/rule/estate) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/estate) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/estate) |

### 税金

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [所得税の累進税率](https://muratataturo.github.io/japan-law-as-code/#rule/income) | [所得税法第89条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.89.1) | [1 / 7](#income) | [330,010](https://muratataturo.github.io/japan-law-as-code/#results/rule/income) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/income) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/income) |
| [贈与税の暦年課税](https://muratataturo.github.io/japan-law-as-code/#rule/gift) | [租税特別措置法第70条の2の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/special.70_2_4.1) | [4 / 8](#gift) | [105,017](https://muratataturo.github.io/japan-law-as-code/#results/rule/gift) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/gift) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/gift) |

### 契約

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [貸付利息の上限](https://muratataturo.github.io/japan-law-as-code/#rule/interest) | [利息制限法第1条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/interest.1.1) | [3 / 7](#interest) | [105,061](https://muratataturo.github.io/japan-law-as-code/#results/rule/interest) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/interest) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/interest) |
| [貸付の遅延損害金](https://muratataturo.github.io/japan-law-as-code/#rule/damages) | [利息制限法第4条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/interest.4.1) | [3 / 8](#damages) | [18,020](https://muratataturo.github.io/japan-law-as-code/#results/rule/damages) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/damages) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/damages) |
| [消費者の解約料](https://muratataturo.github.io/japan-law-as-code/#rule/cancellation) | [消費者契約法第9条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/consumer.9.1) | [4 / 8](#cancellation) | [7,018](https://muratataturo.github.io/japan-law-as-code/#results/rule/cancellation) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cancellation) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cancellation) |
| [消費者契約の遅延損害金](https://muratataturo.github.io/japan-law-as-code/#rule/consumer-delay) | [消費者契約法第9条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/consumer.9.1) | [2 / 8](#consumer-delay) | [3,010](https://muratataturo.github.io/japan-law-as-code/#results/rule/consumer-delay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/consumer-delay) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/consumer-delay) |
| [クーリング・オフ](https://muratataturo.github.io/japan-law-as-code/#rule/cooling) | [特定商取引に関する法律第9条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.9.1) | [11 / 14](#cooling) | [55,281](https://muratataturo.github.io/japan-law-as-code/#results/rule/cooling) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cooling) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cooling) |
| [通信販売の返品](https://muratataturo.github.io/japan-law-as-code/#rule/mail-return) | [特定商取引に関する法律第15条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.15_3.1) | [3 / 6](#mail-return) | [4,391](https://muratataturo.github.io/japan-law-as-code/#results/rule/mail-return) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/mail-return) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/mail-return) |
| [未成年者の同意](https://muratataturo.github.io/japan-law-as-code/#rule/minor) | [民法第5条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.5.1) | [3 / 8](#minor) | [9](https://muratataturo.github.io/japan-law-as-code/#results/rule/minor) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/minor) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/minor) |
| [普通借地権の期間](https://muratataturo.github.io/japan-law-as-code/#rule/land) | [借地借家法第3条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/lease.3.1) | [3 / 9](#land) | [3,012](https://muratataturo.github.io/japan-law-as-code/#results/rule/land) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/land) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/land) |
| [建物賃貸借の期間](https://muratataturo.github.io/japan-law-as-code/#rule/building) | [借地借家法第29条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/lease.29.1) | [3 / 9](#building) | [3,609](https://muratataturo.github.io/japan-law-as-code/#results/rule/building) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/building) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/building) |

### 会社

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [株主総会の決議](https://muratataturo.github.io/japan-law-as-code/#rule/stock) | [会社法第309条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/company.309.1) | [4 / 9](#stock) | [353,722](https://muratataturo.github.io/japan-law-as-code/#results/rule/stock) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/stock) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/stock) |

### 道路交通

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [チャイルドシートの使用義務](https://muratataturo.github.io/japan-law-as-code/#rule/childseat) | [道路交通法第71条の3第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71_3.3) | [1 / 6](#childseat) | [387](https://muratataturo.github.io/japan-law-as-code/#results/rule/childseat) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childseat) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childseat) |
| [普通自転車の歩道通行](https://muratataturo.github.io/japan-law-as-code/#rule/sidewalk) | [道路交通法第63条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_4.1) | [1 / 8](#sidewalk) | [1,902](https://muratataturo.github.io/japan-law-as-code/#results/rule/sidewalk) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sidewalk) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sidewalk) |
| [自転車のヘルメット](https://muratataturo.github.io/japan-law-as-code/#rule/helmet) | [道路交通法第63条の11第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_11.1) | [1 / 5](#helmet) | [7](https://muratataturo.github.io/japan-law-as-code/#results/rule/helmet) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/helmet) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/helmet) |
| [自転車の青切符の対象年齢](https://muratataturo.github.io/japan-law-as-code/#rule/blueticket) | [道路交通法第125条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.125.2) | [1 / 4](#blueticket) | [132](https://muratataturo.github.io/japan-law-as-code/#results/rule/blueticket) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/blueticket) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/blueticket) |
| [普通免許の受験と取得年齢](https://muratataturo.github.io/japan-law-as-code/#rule/license) | [道路交通法第96条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.96.1) | [1 / 5](#license) | [1,523](https://muratataturo.github.io/japan-law-as-code/#results/rule/license) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/license) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/license) |
| [駐車と停車の区別](https://muratataturo.github.io/japan-law-as-code/#rule/stoptype) | [道路交通法第2条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.2.1) | [1 / 7](#stoptype) | [22](https://muratataturo.github.io/japan-law-as-code/#results/rule/stoptype) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/stoptype) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/stoptype) |
| [駐停車禁止の距離](https://muratataturo.github.io/japan-law-as-code/#rule/nostop) | [道路交通法第44条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.44.1) | [1 / 6](#nostop) | [8,426](https://muratataturo.github.io/japan-law-as-code/#results/rule/nostop) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nostop) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nostop) |
| [駐車禁止の距離](https://muratataturo.github.io/japan-law-as-code/#rule/nopark) | [道路交通法第45条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.45.1) | [1 / 6](#nopark) | [6,022](https://muratataturo.github.io/japan-law-as-code/#results/rule/nopark) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nopark) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nopark) |
| [駐車時の右側の余地](https://muratataturo.github.io/japan-law-as-code/#rule/clearance) | [道路交通法第45条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.45.2) | [1 / 5](#clearance) | [2,411](https://muratataturo.github.io/japan-law-as-code/#results/rule/clearance) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/clearance) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/clearance) |

### 刑事

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [刑事責任の年齢](https://muratataturo.github.io/japan-law-as-code/#rule/criminalage) | [刑法第41条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/penal.41.1) | [1 / 4](#criminalage) | [132](https://muratataturo.github.io/japan-law-as-code/#results/rule/criminalage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/criminalage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/criminalage) |

### 年金

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [国民年金の加入区分](https://muratataturo.github.io/japan-law-as-code/#rule/national) | [国民年金法第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.7.1) | [1 / 7](#national) | [272](https://muratataturo.github.io/japan-law-as-code/#results/rule/national) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/national) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/national) |
| [厚生年金の加入年齢](https://muratataturo.github.io/japan-law-as-code/#rule/kosei) | [厚生年金保険法第9条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.9.1) | [1 / 6](#kosei) | [141](https://muratataturo.github.io/japan-law-as-code/#results/rule/kosei) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/kosei) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/kosei) |
| [老齢基礎年金の受給要件](https://muratataturo.github.io/japan-law-as-code/#rule/pensionbase) | [国民年金法第26条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.26.1) | [1 / 7](#pensionbase) | [30,616](https://muratataturo.github.io/japan-law-as-code/#results/rule/pensionbase) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pensionbase) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pensionbase) |
| [老齢厚生年金の受給要件](https://muratataturo.github.io/japan-law-as-code/#rule/pensionwork) | [厚生年金保険法第42条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.42.1) | [1 / 6](#pensionwork) | [91,821](https://muratataturo.github.io/japan-law-as-code/#results/rule/pensionwork) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pensionwork) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pensionwork) |
| [年金の最初の対象月](https://muratataturo.github.io/japan-law-as-code/#rule/pensionstart) | [国民年金法第18条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.18.1) | [1 / 6](#pensionstart) | [29,959](https://muratataturo.github.io/japan-law-as-code/#results/rule/pensionstart) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pensionstart) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pensionstart) |
| [年金の定期振込日](https://muratataturo.github.io/japan-law-as-code/#rule/pensionpay) | [国民年金法第18条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.18.3) | [1 / 6](#pensionpay) | [2,200](https://muratataturo.github.io/japan-law-as-code/#results/rule/pensionpay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pensionpay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pensionpay) |
| [国民年金の納付期限](https://muratataturo.github.io/japan-law-as-code/#rule/pensiondue) | [国民年金法第91条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.91.1) | [1 / 6](#pensiondue) | [2,200](https://muratataturo.github.io/japan-law-as-code/#results/rule/pensiondue) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pensiondue) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pensiondue) |
| [国民年金の保険料](https://muratataturo.github.io/japan-law-as-code/#rule/pensionfee) | [国民年金法第87条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.87.3) | [2 / 6](#pensionfee) | [12](https://muratataturo.github.io/japan-law-as-code/#results/rule/pensionfee) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pensionfee) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pensionfee) |

### 雇用保険

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [雇用保険の加入条件](https://muratataturo.github.io/japan-law-as-code/#rule/jobcover) | [雇用保険法第6条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.6.1) | [1 / 6](#jobcover) | [226,878](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobcover) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobcover) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobcover) |
| [被保険者期間の1か月](https://muratataturo.github.io/japan-law-as-code/#rule/jobmonth) | [雇用保険法第14条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.14.1) | [1 / 8](#jobmonth) | [384,079](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobmonth) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobmonth) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobmonth) |
| [失業給付の受給資格期間](https://muratataturo.github.io/japan-law-as-code/#rule/jobqual) | [雇用保険法第13条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.13.1) | [1 / 8](#jobqual) | [665](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobqual) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobqual) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobqual) |
| [基本手当の待期](https://muratataturo.github.io/japan-law-as-code/#rule/jobwait) | [雇用保険法第21条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.21.1) | [1 / 5](#jobwait) | [1,468](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobwait) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobwait) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobwait) |
| [基本手当の所定給付日数](https://muratataturo.github.io/japan-law-as-code/#rule/jobdays) | [雇用保険法第22条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.22.1) | [2 / 8](#jobdays) | [25,953](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobdays) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobdays) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobdays) |
| [高年齢求職者給付金](https://muratataturo.github.io/japan-law-as-code/#rule/jobsenior) | [雇用保険法第37条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.37_4.1) | [1 / 6](#jobsenior) | [42,105](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobsenior) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobsenior) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobsenior) |

## 事例と検査の内訳

「情報不足」「入力エラー」は判定を止めるべき入力です。条件に届かない結果が返るケースも、必要な情報がそろっていれば通常の判定に含めます。

### break

**休憩時間**　[実装](../src/rules/labor.ts#L8)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.34.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

一般の労働者について、1日の実労働と途中で自由に使えた休憩の合計を分単位で比較します。一斉付与や労働時間規制全体は別に確認します。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-overtime)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-unknown)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-impossible)
- 出典付きの例　[アルバイトで朝8時から18時まで休憩なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-ten-hours)　[参照資料](https://www.check-roudou.mhlw.go.jp/qa/roudousya/roudoujikan/q1.html)
- 生成方法　1日内の実労働と休憩の組合せを1分刻みで調べ、合計が1日を1分超える入力も検査
- 各区分の件数と先頭の入力　[条件を満たす 976,291](https://muratataturo.github.io/japan-law-as-code/#probe/break/1)　[条件に届かない 61,230](https://muratataturo.github.io/japan-law-as-code/#probe/break/455582)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/break/1040402)　[入力エラー 2,891](https://muratataturo.github.io/japan-law-as-code/#probe/break/2)
- Lean 照合 1,441 回　[break_exact](../proofs/JapanLaw.lean#L15)　[break_monotone](../proofs/JapanLaw.lean#L23)　[shortfall_minimal](../proofs/JapanLaw.lean#L30)

### leave

**年次有給休暇**　[実装](../src/rules/labor.ts#L96)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.39.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

通常の基準日に新たに発生する日数です。出勤みなしや除外日を反映した日数を使います。繰越残高、斉一的取扱い、前倒し付与は対象外です。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/leave-four)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/leave-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/leave-extra)
- 出典付きの例　[週3日・1日5時間のパートの初回年休](https://muratataturo.github.io/japan-law-as-code/#logs/public/leave-saitama)　[参照資料](https://www.pref.saitama.lg.jp/a0816/rodo/912-2007-1207-187.html)
- 生成方法　全労働日1〜366日の全出勤数を欠勤許容日数で判定。比例付与表は全7列・日数・週30時間の前後を照合
- 各区分の件数と先頭の入力　[条件に届かない 54,909](https://muratataturo.github.io/japan-law-as-code/#probe/leave/1)　[計算結果 28,722](https://muratataturo.github.io/japan-law-as-code/#probe/leave/2)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/leave/83998)　[入力エラー 391](https://muratataturo.github.io/japan-law-as-code/#probe/leave/3)
- Lean 照合 67,527 回　[attendance_exact](../proofs/JapanLaw.lean#L46)　[full_time](../proofs/JapanLaw.lean#L56)

### designation

**年休の年5日取得**　[実装](../src/rules/labor.ts#L211)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.39.7)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

通常の基準日から1年のうち、本人の請求と計画年休で既に取得した全日分を控除します。使用者による時季指定前を想定します。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/designation-three)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/designation-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/designation-malformed)
- 出典付きの例　[本人の請求で3日取得した](https://muratataturo.github.io/japan-law-as-code/#logs/public/designation-three)　[参照資料](https://www.mhlw.go.jp/content/000350327.pdf#page=1)
- 生成方法　法定付与0〜20日、請求・計画取得0〜40日を全組合せで比較
- 各区分の件数と先頭の入力　[計算結果 861](https://muratataturo.github.io/japan-law-as-code/#probe/designation/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/designation/862)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/designation/863)
- Lean 照合 861 回　[designate_exact](../proofs/JapanLaw.lean#L64)

### notice

**解雇予告手当**　[実装](../src/rules/labor.ts#L255)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.20.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

原則が適用される解雇の予告日数だけを確認します。平均賃金の算定、解雇理由の妥当性や解雇の有効性は判断しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/notice-twenty)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/notice-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/notice-malformed)
- 出典付きの例　[解雇の20日前に予告した](https://muratataturo.github.io/japan-law-as-code/#logs/public/notice-twenty)　[参照資料](https://jsite.mhlw.go.jp/tokyo-roudoukyoku/content/contents/002093685.pdf#page=27)
- 生成方法　予告期間0〜3,650日と、30日に届くまでの最小の追加日数を照合
- 各区分の件数と先頭の入力　[計算結果 3,651](https://muratataturo.github.io/japan-law-as-code/#probe/notice/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/notice/3652)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/notice/3653)
- Lean 照合 3,651 回　[notice_exact](../proofs/JapanLaw.lean#L38)

### conversion

**無期転換の申込み**　[実装](../src/rules/labor.ts#L297)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/contract.18.1)　[e-Gov](https://laws.e-gov.go.jp/law/419AC0000000128/20200401_430AC0000000071)　[一覧へ](#ルールから探す)

同じ使用者との、2013年4月以降に始まる連続した有期契約を満月単位で確認します。すでに始まった現契約は満了までの期間を含めます。申込み自体は別途必要です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/conversion-three)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/conversion-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/conversion-malformed)
- 出典付きの例　[3年契約を1回更新した](https://muratataturo.github.io/japan-law-as-code/#logs/public/conversion-three)　[参照資料](https://muki.mhlw.go.jp/)
- 生成方法　契約1〜60件・通算1〜240か月で、月数と契約数の矛盾を含め検査
- 各区分の件数と先頭の入力　[条件を満たす 10,620](https://muratataturo.github.io/japan-law-as-code/#probe/conversion/301)　[条件に届かない 2,010](https://muratataturo.github.io/japan-law-as-code/#probe/conversion/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/conversion/14401)　[入力エラー 1,781](https://muratataturo.github.io/japan-law-as-code/#probe/conversion/241)
- Lean 照合 7,260 回　[conversion_boundary](../proofs/JapanLaw.lean#L72)

### postpartum

**産後の就業制限**　[実装](../src/rules/labor.ts#L345)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.65.2)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

出産翌日を1日目として第65条第2項だけを確認します。医学的な就業可否や他の休業制度は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/postpartum-week6)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/postpartum-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/postpartum-malformed)
- 出典付きの例　[産後42日目に本人が復職を希望](https://muratataturo.github.io/japan-law-as-code/#logs/public/postpartum-week6)　[参照資料](https://www.bosei-navi.mhlw.go.jp/ninshin/sanzen_sango.html)
- 生成方法　産後365日 × 本人の請求3区分 × 医師の判断3区分。未確認の分岐を含む
- 各区分の件数と先頭の入力　[計算結果 3,243](https://muratataturo.github.io/japan-law-as-code/#probe/postpartum/1)　[個別確認 42](https://muratataturo.github.io/japan-law-as-code/#probe/postpartum/381)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/postpartum/3286)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/postpartum/3287)
- Lean 照合 1,460 回　[protected_six_weeks](../proofs/JapanLaw.lean#L81)

### wage

**地域別最低賃金**　[実装](../src/rules/wages.ts#L30)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wage.4.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000137/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

2022年1月1日〜2026年12月18日の地域別公表額と、算入する賃金が時給だけの場合の比較です。対象日当時の全法令の復元、業種別の特定最低賃金・減額・未払総額の判定は含みません。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-tokyo-before)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-no-day)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-area)
- 出典付きの例　[東京で時給1,226円、改定の前日](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-tokyo-before)　[参照資料](https://www.mhlw.go.jp/content/11200000/001753406.pdf#page=1)
- 生成方法　47都道府県で2022年1月1日から収録最終日まで全日付を走査。公表額の1円下・同額・1円上を比較
- 各区分の件数と先頭の入力　[条件を満たす 170,422](https://muratataturo.github.io/japan-law-as-code/#probe/wage/2)　[条件に届かない 85,211](https://muratataturo.github.io/japan-law-as-code/#probe/wage/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/wage/255634)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/wage/255635)　[入力エラー 12](https://muratataturo.github.io/japan-law-as-code/#probe/wage/255636)
- Lean 照合 85,211 回　[shortfall_minimal](../proofs/JapanLaw.lean#L30)　[newest_none](../proofs/JapanLaw.lean#L288)　[newest_maximum](../proofs/JapanLaw.lean#L297)　[wage_revision_gap](../proofs/JapanLaw.lean#L320)

### wage-conversion

**日給・月給の時間換算**　[実装](../src/rules/wages.ts#L188)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageOrder.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/334M50002000016/20240331_505M60000100164)　[一覧へ](#ルールから探す)

1日の所定時間が一定で、日給と月給の一方または両方がある場合。日給は対象分のみ、月給部分は除外前の金額と除外額を入力します。時間額・週給・出来高払などは含めません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-a)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-too-large)
- 出典付きの例　[月給22万円から通勤手当と時間外手当を除く](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-a)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43899.html)
- 生成方法　日給から逆算した必要月額の上下1円。年間1〜366日・日ごとの所定時間・除外賃金を変え、整数で切り上げた必要額と照合
- 各区分の件数と先頭の入力　[条件を満たす 105,408](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/2)　[条件に届かない 43,188](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/158113)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/158114)　[入力エラー 9,543](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/19)
- Lean 照合 39,528 回　[rate_without_rounding](../proofs/JapanLaw.lean#L328)　[rate_rescale](../proofs/JapanLaw.lean#L333)　[monthly_threshold](../proofs/JapanLaw.lean#L344)

### wage-commission

**歩合給の時間換算**　[実装](../src/rules/wages.ts#L256)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageOrder.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/334M50002000016/20240331_505M60000100164)　[一覧へ](#ルールから探す)

月単位の歩合給で、その月の総労働時間と算入賃金を確認できる場合。固定月給を併給する場合は、年間の1か月平均所定時間で別に換算します。日給・週給や賃金保障の扱いは別途確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-commission-c)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-commission-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-commission-zero)
- 出典付きの例　[完全歩合給で、残業した月の時間額を確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-commission-c)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43899.html)
- 生成方法　月間の総労働時間1〜744時間。所定時間・固定給を変え、必要な歩合給を有理数で逆算し境界の1円前後を比較
- 各区分の件数と先頭の入力　[条件を満たす 59,520](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/2)　[条件に届かない 23,064](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/89281)　[情報不足 6](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/89282)　[入力エラー 6,719](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/7)
- Lean 照合 26,784 回　[rate_without_rounding](../proofs/JapanLaw.lean#L328)　[rate_rescale](../proofs/JapanLaw.lean#L333)　[commission_threshold](../proofs/JapanLaw.lean#L354)　[pure_commission](../proofs/JapanLaw.lean#L360)　[same_hours](../proofs/JapanLaw.lean#L366)

### holiday

**祝日と休日**　[実装](../src/rules/holidays.ts#L79)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/holiday.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/323AC1000000178/20200101_430AC1000000057)　[一覧へ](#ルールから探す)

2022〜2027年の国民の祝日、振替休日、国民の祝日に挟まれた休日を対象とします。会社の休業日や官公庁の閉庁日は別です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/holiday-foundation)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/holiday-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/holiday-bad)
- 出典付きの例　[政令で定める建国記念の日](https://muratataturo.github.io/japan-law-as-code/#logs/public/holiday-foundation)　[参照資料](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)
- 生成方法　2022〜2027年の毎日を内閣府のCSVで照合。休日の内訳は同府の備考と比較
- 各区分の件数と先頭の入力　[計算結果 2,191](https://muratataturo.github.io/japan-law-as-code/#probe/holiday/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/holiday/2192)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/holiday/2193)
- Lean 照合 2,191 回　[firstOpen_minimal](../proofs/JapanLaw.lean#L428)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L449)　[bridge_exact](../proofs/JapanLaw.lean#L477)

### adult

**成年年齢**　[実装](../src/rules/calendar.ts#L16)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.4.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

2022年4月1日以降の日の開始時点で、民法第4条の年齢だけを確認します。過去の成年擬制、契約能力や個別の資格は判定しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/adult-reform)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/adult-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/adult-future)
- 出典付きの例　[2004年4月1日生まれで施行日を迎えた](https://muratataturo.github.io/japan-law-as-code/#logs/public/adult-reform)　[参照資料](https://www.moj.go.jp/MINJI/minji07_00238.html)
- 生成方法　連続8年分の生年月日を18年後の前後5日間で検査。2月29日の年繰上げを含む
- 各区分の件数と先頭の入力　[条件を満たす 8,766](https://muratataturo.github.io/japan-law-as-code/#probe/adult/3)　[条件に届かない 5,844](https://muratataturo.github.io/japan-law-as-code/#probe/adult/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/adult/14611)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/adult/14612)
- Lean 照合 4,383 回　[monthEnd_exists](../proofs/JapanLaw.lean#L377)　[monthEnd_missing](../proofs/JapanLaw.lean#L383)　[age_difference](../proofs/JapanLaw.lean#L401)

### election

**選挙の年齢要件**　[実装](../src/rules/calendar.ts#L58)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/election.10.2)　[e-Gov](https://laws.e-gov.go.jp/law/325AC1000000100/20260903_508AC0000000027)　[一覧へ](#ルールから探す)

日本国民の選挙期日当日の年齢だけを扱います。選挙人名簿、住所、欠格事由、地方議員の選挙権要件、期日前投票等は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/election-eve)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/election-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/election-malformed)
- 出典付きの例　[選挙の翌日が18歳の誕生日](https://muratataturo.github.io/japan-law-as-code/#logs/public/election-eve)　[参照資料](https://www.city.niigata.lg.jp/shisei/senkyo/keihatsu/quiz.html)
- 生成方法　国政選挙の投票と6種類の被選挙権を年齢の境界5日間で比較
- 各区分の件数と先頭の入力　[条件を満たす 40,908](https://muratataturo.github.io/japan-law-as-code/#probe/election/2)　[条件に届かない 10,227](https://muratataturo.github.io/japan-law-as-code/#probe/election/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/election/51136)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/election/51137)
- Lean 照合 13,149 回　[monthEnd_exists](../proofs/JapanLaw.lean#L377)　[monthEnd_missing](../proofs/JapanLaw.lean#L383)　[age_difference](../proofs/JapanLaw.lean#L401)

### period

**民法の期間計算**　[実装](../src/rules/calendar.ts#L116)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.140.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

民法の原則による暦日の計算です。法令や契約に別段の定めがある場合は、その規定を優先します。休日については選択した取引慣習を仮定します。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/period-leap)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/period-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/period-malformed)
- 出典付きの例　[9月18日の日中から4日間、土日祝に取引しない](https://muratataturo.github.io/japan-law-as-code/#logs/public/period-bridge)　[参照資料](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)
- 生成方法　初日算入・不算入と、日・週・月・年の末日を暦計算の別式で比較
- 各区分の件数と先頭の入力　[計算結果 46,752](https://muratataturo.github.io/japan-law-as-code/#probe/period/1)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/period/46753)　[入力エラー 14](https://muratataturo.github.io/japan-law-as-code/#probe/period/46754)
- Lean 照合 41,629 回　[monthEnd_exists](../proofs/JapanLaw.lean#L377)　[monthEnd_missing](../proofs/JapanLaw.lean#L383)　[midnight_boundary](../proofs/JapanLaw.lean#L391)　[firstOpen_minimal](../proofs/JapanLaw.lean#L428)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L449)

### registry

**出生届・死亡届**　[実装](../src/rules/calendar.ts#L191)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/registry.43.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000224/20260903_508AC0000000027)　[一覧へ](#ルールから探す)

通常の届出期間を計算します。閉庁日の延長、国籍留保、在外公館への到達日などは含みません。届出先に早めに確認してください。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/registry-birth)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/registry-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/registry-malformed)
- 出典付きの例　[国内で4月1日に出生](https://muratataturo.github.io/japan-law-as-code/#logs/public/registry-birth)　[参照資料](https://www.moj.go.jp/ONLINE/FAMILYREGISTER/5-1.html)
- 生成方法　国内の出生と死亡の届出期間を4年分の日付から初日算入で確認
- 各区分の件数と先頭の入力　[計算結果 2,922](https://muratataturo.github.io/japan-law-as-code/#probe/registry/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/registry/2923)　[入力エラー 8](https://muratataturo.github.io/japan-law-as-code/#probe/registry/2924)
- Lean 照合 734 回　[inclusive_window](../proofs/JapanLaw.lean#L278)　[monthEnd_exists](../proofs/JapanLaw.lean#L377)　[monthEnd_missing](../proofs/JapanLaw.lean#L383)

### appeal

**審査請求の期間**　[実装](../src/rules/calendar.ts#L235)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/appeals.18.1)　[e-Gov](https://laws.e-gov.go.jp/law/426AC0000000068/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

通常の処分について休日等の調整前の期間を比較します。実際の期限や提出の可否は判断しません。例外、送付方法、閉庁日、特別法などは窓口や専門家にご確認ください。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/appeal-short)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/appeal-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/appeal-invalid)
- 出典付きの例　[1月30日に処分を知り、4月に応当日がない](https://muratataturo.github.io/japan-law-as-code/#logs/public/appeal-january)　[参照資料](https://www.city.shinjuku.lg.jp/kusei/soumu02_002009.html)
- 生成方法　毎月1〜27日に処分があり、知った日まで0〜13か月空いた場合の二つの期間を比較
- 各区分の件数と先頭の入力　[計算結果 4,536](https://muratataturo.github.io/japan-law-as-code/#probe/appeal/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/appeal/4537)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/appeal/4538)
- Lean 照合 13,146 回　[monthEnd_exists](../proofs/JapanLaw.lean#L377)　[monthEnd_missing](../proofs/JapanLaw.lean#L383)　[both_windows](../proofs/JapanLaw.lean#L413)　[late_notice](../proofs/JapanLaw.lean#L418)

### suit

**取消訴訟の出訴期間**　[実装](../src/rules/calendar.ts#L235)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/admin.14.1)　[e-Gov](https://laws.e-gov.go.jp/law/337AC0000000139/20261001_507AC0000000070)　[一覧へ](#ルールから探す)

通常の処分について休日等の調整前の期間を比較します。実際の期限や提出の可否は判断しません。例外、送付方法、閉庁日、特別法などは窓口や専門家にご確認ください。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-normal)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-malformed)
- 出典付きの例　[八丁味噌の登録をめぐり組合が審査請求](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-miso)　[参照資料](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-91290.pdf#page=3)
- 生成方法　毎月1〜27日に処分があり、知った日まで0〜13か月空いた場合の二つの期間を比較
- 各区分の件数と先頭の入力　[計算結果 4,536](https://muratataturo.github.io/japan-law-as-code/#probe/suit/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/suit/4537)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/suit/4538)
- Lean 照合 13,146 回　[monthEnd_exists](../proofs/JapanLaw.lean#L377)　[monthEnd_missing](../proofs/JapanLaw.lean#L383)　[both_windows](../proofs/JapanLaw.lean#L413)　[late_notice](../proofs/JapanLaw.lean#L418)

### court-day

**裁判の期間と休日**　[実装](../src/rules/calendar.ts#L303)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/procedure.95.3)　[e-Gov](https://laws.e-gov.go.jp/law/408AC0000000109/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

民事訴訟法第95条第3項による休日調整だけを扱います。入力前の期間計算、裁判所が定めた期日や特別法の例外は別に確認してください。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/court-day-year)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/court-day-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/court-day-malformed)
- 出典付きの例　[民事訴訟の期間の末日が9月22日なら](https://muratataturo.github.io/japan-law-as-code/#logs/public/court-day-september)　[参照資料](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)
- 生成方法　民事訴訟の休日調整を内閣府データ・土日・年末年始から逆順に計算
- 各区分の件数と先頭の入力　[計算結果 2,188](https://muratataturo.github.io/japan-law-as-code/#probe/court-day/4)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/court-day/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/court-day/2192)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/court-day/2193)
- Lean 照合 2,191 回　[firstOpen_minimal](../proofs/JapanLaw.lean#L428)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L449)

### inheritance

**法定相続分**　[実装](../src/rules/inheritance.ts#L95)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.900.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

単純な家族構成と、先に亡くなった子1人を孫が代襲する場合を扱います。遺言・協議、特別受益、寄与分、債務、実際の分割額は扱いません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/inheritance-two)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/inheritance-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/inheritance-malformed)
- 出典付きの例　[配偶者と子2人が相続する](https://muratataturo.github.io/japan-law-as-code/#logs/public/inheritance-two)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4155.htm)
- 生成方法　配偶者の有無と第1〜第3順位の人数を変化。均等な取り分の逆数で確認
- 各区分の件数と先頭の入力　[計算結果 600](https://muratataturo.github.io/japan-law-as-code/#probe/inheritance/1)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/inheritance/601)　[入力エラー 25](https://muratataturo.github.io/japan-law-as-code/#probe/inheritance/602)
- Lean 照合 40,600 回　[sibling_pool](../proofs/JapanLaw.lean#L148)　[represented_branch](../proofs/JapanLaw.lean#L151)　[represented_all](../proofs/JapanLaw.lean#L541)　[siblings_all](../proofs/JapanLaw.lean#L548)

### allowance

**相続税の基礎控除**　[実装](../src/rules/tax.ts#L212)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.15.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

放棄がなかったものとした相続人を数えます。実子扱いの特別養子等は「普通養子以外」に含めます。民法上の相続分や申告要否は別に判断します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/allowance-three)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/allowance-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/allowance-malformed)
- 出典付きの例　[法定相続人が3人の場合](https://muratataturo.github.io/japan-law-as-code/#logs/public/allowance-three)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4102.htm)
- 生成方法　養子の算入人数、実子の有無と上限を検査。実子あり・他の相続人0人は保留
- 各区分の件数と先頭の入力　[計算結果 357](https://muratataturo.github.io/japan-law-as-code/#probe/allowance/2)　[個別確認 21](https://muratataturo.github.io/japan-law-as-code/#probe/allowance/1)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/allowance/379)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/allowance/380)
- Lean 照合 101 回　[allowance_increment](../proofs/JapanLaw.lean#L158)

### estate

**相続税の総額**　[実装](../src/rules/tax.ts#L274)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.16.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

基礎控除を引いた後の課税遺産総額を入力します。各人への実際の配分、2割加算、配偶者軽減等を反映する前の計算です。放棄や養子の人数制限等がある事案は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/estate-nta)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/estate-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/estate-malformed)
- 出典付きの例　[課税遺産1億5,200万円、配偶者と子2人](https://muratataturo.github.io/japan-law-as-code/#logs/public/estate-nta)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4155.htm)
- 生成方法　配偶者と子1〜6人の仮定取得額を国税庁の速算表で計算し、総額と比較
- 各区分の件数と先頭の入力　[計算結果 19,968](https://muratataturo.github.io/japan-law-as-code/#probe/estate/1)　[情報不足 8](https://muratataturo.github.io/japan-law-as-code/#probe/estate/19969)　[入力エラー 29](https://muratataturo.github.io/japan-law-as-code/#probe/estate/19970)
- Lean 照合 56,949 回　[estate_equals_quick](../proofs/JapanLaw.lean#L258)

### income

**所得税の累進税率**　[実装](../src/rules/tax.ts#L72)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.89.1)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年分の居住者の総合課税分のみ。給与年収や売上を直接入れないでください。税額控除・特別税・分離課税・源泉徴収額は含めず、最終納付額は計算しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-nta)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-bad)
- 出典付きの例　[課税所得700万円の本税](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-nta)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm)
- 生成方法　0〜3億3,000万円まで1,000円ごとに所得税速算表の控除方式で照合
- 各区分の件数と先頭の入力　[計算結果 330,001](https://muratataturo.github.io/japan-law-as-code/#probe/income/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/income/330002)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/income/330003)
- Lean 照合 50,001 回　[rounded_bounds](../proofs/JapanLaw.lean#L165)　[rounded_idempotent](../proofs/JapanLaw.lean#L169)　[income_equals_quick](../proofs/JapanLaw.lean#L189)　[income_monotone](../proofs/JapanLaw.lean#L194)

### gift

**贈与税の暦年課税**　[実装](../src/rules/tax.ts#L129)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/special.70_2_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/332AC0000000026/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

特例適用の要件を確認した暦年課税の計算明細段階です。配偶者控除、相続時精算課税、外国税額控除等は対象外。納付時の100円未満の端数処理前です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/gift-mixed)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/gift-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/gift-malformed)
- 出典付きの例　[一般100万円と特例400万円の混合](https://muratataturo.github.io/japan-law-as-code/#logs/public/gift-mixed)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4408.htm)
- 生成方法　控除後5,000万円まで両税率を1,000円ごとに照合。混合の按分・端数も比較
- 各区分の件数と先頭の入力　[計算結果 105,003](https://muratataturo.github.io/japan-law-as-code/#probe/gift/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/gift/105004)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/gift/105005)
- Lean 照合 100,002 回　[rounded_bounds](../proofs/JapanLaw.lean#L165)　[rounded_idempotent](../proofs/JapanLaw.lean#L169)　[general_equals_quick](../proofs/JapanLaw.lean#L216)　[special_equals_quick](../proofs/JapanLaw.lean#L237)

### interest

**貸付利息の上限**　[実装](../src/rules/interest.ts#L32)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/interest.1.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000100/20100618_418AC0000000115)　[一覧へ](#ルールから探す)

単一または同じ営業貸主からの追加・同時の金銭消費貸借で、新規貸付の固定単利年率だけを比較します。保証料、天引き、手数料等を含む場合は個別確認です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/interest-limit)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/interest-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/interest-zero)
- 出典付きの例　[元本10万円、年18%で契約](https://muratataturo.github.io/japan-law-as-code/#logs/public/interest-limit)　[参照資料](https://www.fsa.go.jp/policy/kashikin/04.pdf#page=6)
- 生成方法　10万・100万円の前後10円を1円刻み、年0〜25%を0.01ポイント刻みで照合
- 各区分の件数と先頭の入力　[条件を満たす 74,342](https://muratataturo.github.io/japan-law-as-code/#probe/interest/1)　[条件に届かない 30,700](https://muratataturo.github.io/japan-law-as-code/#probe/interest/2002)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/interest/105043)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/interest/105044)
- Lean 照合 11 回　[shortfall_minimal](../proofs/JapanLaw.lean#L30)　[cap_exact](../proofs/JapanLaw.lean#L89)　[cap_nonincreasing](../proofs/JapanLaw.lean#L97)　[excess_split](../proofs/JapanLaw.lean#L485)

### damages

**貸付の遅延損害金**　[実装](../src/rules/interest.ts#L92)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/interest.4.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000100/20100618_418AC0000000115)　[一覧へ](#ルールから探す)

利息制限法上の単一の金銭消費貸借で、違約金を含めた予定賠償額の年率だけを比較します。他法令の特則・追加貸付等は対象外です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/damages-private)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/damages-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/damages-malformed)
- 出典付きの例　[2000年の貸付約定をそのまま評価できるか](https://muratataturo.github.io/japan-law-as-code/#logs/public/damages-old)　[参照資料](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-84341.pdf#page=2)
- 生成方法　営業・非営業、元本区分ごとに年0〜30%を0.01ポイント刻みで検査
- 各区分の件数と先頭の入力　[条件を満たす 13,744](https://muratataturo.github.io/japan-law-as-code/#probe/damages/1)　[条件に届かない 4,262](https://muratataturo.github.io/japan-law-as-code/#probe/damages/2002)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/damages/18007)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/damages/18008)
- Lean 照合 22 回　[no_rate_rounding](../proofs/JapanLaw.lean#L105)　[excess_split](../proofs/JapanLaw.lean#L485)

### cancellation

**消費者の解約料**　[実装](../src/rules/interest.ts#L139)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/consumer.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/412AC0000000061/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

同種契約の解除事由・時期等の区分に応じた平均的な損害が別途確認できている場合の差額に限ります。損害自体の認定はしません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-venue)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-malformed)
- 出典付きの例　[保守契約の残月数と月額料金で計算する中途解約金](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-membership)　[参照資料](https://www.caa.go.jp/policies/policy/consumer_system/collective_litigation_system/about_system/case_examples_of_injunction/assets/consumer_system_cms204_260413_16.pdf#page=41)
- 生成方法　解約料と確認済みの平均的損害を1円単位の差額から検査
- 各区分の件数と先頭の入力　[条件を満たす 3,004](https://muratataturo.github.io/japan-law-as-code/#probe/cancellation/1)　[条件に届かない 4,000](https://muratataturo.github.io/japan-law-as-code/#probe/cancellation/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/cancellation/7005)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/cancellation/7006)
- Lean 照合 35 回　[shortfall_minimal](../proofs/JapanLaw.lean#L30)　[excess_split](../proofs/JapanLaw.lean#L485)

### consumer-delay

**消費者契約の遅延損害金**　[実装](../src/rules/interest.ts#L185)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/consumer.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/412AC0000000061/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

未払額に対する損害賠償予定と違約金の合算単利年率が判明している消費者契約だけを扱います。日数や請求総額は計算しません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/consumer-delay-limit)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/consumer-delay-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/consumer-delay-malformed)
- 出典付きの例　[保守サービスの会員規約に年15%の延滞利息](https://muratataturo.github.io/japan-law-as-code/#logs/public/consumer-delay-support)　[参照資料](https://www.caa.go.jp/policies/policy/consumer_system/collective_litigation_system/about_system/case_examples_of_injunction/assets/consumer_system_cms204_260413_16.pdf#page=41)
- 生成方法　単利年率0〜30%で境界と超過分を検査
- 各区分の件数と先頭の入力　[条件を満たす 1,461](https://muratataturo.github.io/japan-law-as-code/#probe/consumer-delay/1)　[条件に届かない 1,540](https://muratataturo.github.io/japan-law-as-code/#probe/consumer-delay/1462)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/consumer-delay/3002)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/consumer-delay/3003)
- Lean 照合 100,011 回　[excess_split](../proofs/JapanLaw.lean#L485)　[consumer_below](../proofs/JapanLaw.lean#L494)　[consumer_hold](../proofs/JapanLaw.lean#L499)

### cooling

**クーリング・オフ**　[実装](../src/rules/contracts.ts#L36)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

対象取引・起算日を確認済みの場合に、通常の8日または20日の暦日を比較します。妨害、書面不備、適用除外や期間経過後の他の救済は別に確認します。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-last)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-malformed)
- 出典付きの例　[通販で注文した衣類の色を間違えた](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-online)　[参照資料](https://www.kokusen.go.jp/mimamori/kmj_mailmag/kmj-support211.html)
- 生成方法　うるう年366日 × 6類型 × 受領から25日分と通販の保留
- 各区分の件数と先頭の入力　[条件を満たす 26,352](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/1)　[条件に届かない 28,548](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/9)　[個別確認 366](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/151)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/55267)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/55268)
- Lean 照合 734 回　[inclusive_window](../proofs/JapanLaw.lean#L278)

### mail-return

**通信販売の返品**　[実装](../src/rules/contracts.ts#L121)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.15_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

広告を見て申し込んだ通常の通信販売の商品が対象です。返品特約、契約不適合、誤認表示、事業用取引等がある場合は別途確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/mail-return-no-terms)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/mail-return-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/mail-return-malformed)
- 出典付きの例　[返品送料の表示があった通販の事例](https://muratataturo.github.io/japan-law-as-code/#logs/public/mail-return-terms)　[参照資料](https://www.kokusen.go.jp/mimamori/kmj_mailmag/kmj-support211.html)
- 生成方法　4年分の引渡日ごとに、特約なし・表示あり・未確認を比較
- 各区分の件数と先頭の入力　[計算結果 1,461](https://muratataturo.github.io/japan-law-as-code/#probe/mail-return/1)　[個別確認 2,922](https://muratataturo.github.io/japan-law-as-code/#probe/mail-return/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/mail-return/4384)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/mail-return/4385)
- Lean 照合 367 回　[inclusive_window](../proofs/JapanLaw.lean#L278)

### minor

**未成年者の同意**　[実装](../src/rules/contracts.ts#L171)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.5.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

2022年4月以降の未成年者の行為類型について、第5条の同意の要否を確認します。取消しの成否、意思能力、追認や返金の可否は判断しません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/minor-pocket)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/minor-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/minor-malformed)
- 出典付きの例　[自由に使ってよいお小遣いの範囲](https://muratataturo.github.io/japan-law-as-code/#logs/public/minor-pocket)　[参照資料](https://www.moj.go.jp/seinen/chapter_02/commentary.html)
- 生成方法　有償の契約と例外3類型、事実評価が必要な場合を全件比較
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/minor/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/minor/5)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/minor/6)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/minor/7)
- Lean 照合 5 回　[consent_partition](../proofs/JapanLaw.lean#L512)

### land

**普通借地権の期間**　[実装](../src/rules/contracts.ts#L222)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/lease.3.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000090/20260521_504AC0000000048)　[一覧へ](#ルールから探す)

借地借家法が適用される建物所有目的の普通借地で、当事者が設定・更新するときの年単位の存続期間です。更新の成否は扱いません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/land-new)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/land-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/land-malformed)
- 出典付きの例　[当初15年とした普通借地権](https://muratataturo.github.io/japan-law-as-code/#logs/public/land-ordinary)　[参照資料](https://www.mlit.go.jp/totikensangyo/totikensangyo_tk5_000106.html)
- 生成方法　設定・初回更新・2回目以降の更新それぞれで合意期間0〜999年を検査
- 各区分の件数と先頭の入力　[計算結果 3,000](https://muratataturo.github.io/japan-law-as-code/#probe/land/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/land/3001)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/land/3002)
- Lean 照合 303 回　[land_least](../proofs/JapanLaw.lean#L266)

### building

**建物賃貸借の期間**　[実装](../src/rules/contracts.ts#L271)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/lease.29.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000090/20260521_504AC0000000048)　[一覧へ](#ルールから探す)

合意した期間について、借地借家法第29条第1項の扱いを確認します。定期借家契約の有効性や、更新・退去の可否は別の問題です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/building-short)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/building-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/building-malformed)
- 出典付きの例　[6か月だけの普通建物賃貸借](https://muratataturo.github.io/japan-law-as-code/#logs/public/building-six)　[参照資料](https://www.mlit.go.jp/jutakukentiku/house/content/001399558.pdf#page=39)
- 生成方法　普通借家・定期借家・未確認を1〜1,200か月で比較
- 各区分の件数と先頭の入力　[計算結果 2,400](https://muratataturo.github.io/japan-law-as-code/#probe/building/1)　[個別確認 1,200](https://muratataturo.github.io/japan-law-as-code/#probe/building/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/building/3601)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/building/3602)
- Lean 照合 3,600 回　[short_lease](../proofs/JapanLaw.lean#L522)

### marriage

**婚姻適齢**　[実装](../src/rules/contracts.ts#L315)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.731.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

現行の年齢要件だけを、確認済みの満年齢で評価します。婚姻の成立や他の要件、年齢引上げ前の経過措置は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/marriage-both)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/marriage-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/marriage-bad)
- 出典付きの例　[一方が17歳、相手が20歳のとき](https://muratataturo.github.io/japan-law-as-code/#logs/public/marriage-before)　[参照資料](https://www.moj.go.jp/content/001300586.pdf#page=6)
- 生成方法　双方の満年齢0〜150歳の組合せを個別の不等式で確認
- 各区分の件数と先頭の入力　[条件を満たす 17,689](https://muratataturo.github.io/japan-law-as-code/#probe/marriage/2737)　[条件に届かない 5,112](https://muratataturo.github.io/japan-law-as-code/#probe/marriage/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/marriage/22802)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/marriage/22803)
- Lean 照合 22,801 回　[marriage_condition](../proofs/JapanLaw.lean#L272)

### quorum

**国会の定足数**　[実装](../src/rules/votes.ts#L9)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/constitution.56.1)　[e-Gov](https://laws.e-gov.go.jp/law/321CONSTITUTION/19470503_000000000000000)　[一覧へ](#ルールから探す)

各議院で総議員数を確定した後の出席数だけを検査します。欠員の取扱い、議事の内容や可否同数の議決等は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/quorum-third)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/quorum-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/quorum-extra)
- 出典付きの例　[参院の定数で出席83人を試す](https://muratataturo.github.io/japan-law-as-code/#logs/public/quorum-upper-seat)　[参照資料](https://www.shugiin.go.jp/internet/itdb_annai.nsf/html/statics/kokkai/kokkai_kousei.htm)
- 生成方法　総議員1〜1,000人の全出席数と総数超過の矛盾を確認
- 各区分の件数と先頭の入力　[条件を満たす 334,333](https://muratataturo.github.io/japan-law-as-code/#probe/quorum/2)　[条件に届かない 167,167](https://muratataturo.github.io/japan-law-as-code/#probe/quorum/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/quorum/502501)　[入力エラー 1,009](https://muratataturo.github.io/japan-law-as-code/#probe/quorum/3)
- Lean 照合 3,000 回　[quorum_exact](../proofs/JapanLaw.lean#L117)

### repass

**衆議院の再可決**　[実装](../src/rules/votes.ts#L35)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/constitution.59.2)　[e-Gov](https://laws.e-gov.go.jp/law/321CONSTITUTION/19470503_000000000000000)　[一覧へ](#ルールから探す)

衆議院可決後に参議院が異なる議決をした法律案を想定します。みなし否決の手続、両院協議会や法律の成立自体は扱いません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/repass-two-thirds)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/repass-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/repass-malformed)
- 出典付きの例　[海賊対処法案の再可決・467票中335票](https://muratataturo.github.io/japan-law-as-code/#logs/public/repass-piracy)　[参照資料](https://www.shugiin.go.jp/internet/itdb_kaigirokua.nsf/html/kaigirokua/000117120090619041.htm)
- 生成方法　総議員1〜100人で全出席・賛成数を変化させ、分母2種類を照合
- 各区分の件数と先頭の入力　[条件を満たす 53,351](https://muratataturo.github.io/japan-law-as-code/#probe/repass/3)　[条件に届かない 123,499](https://muratataturo.github.io/japan-law-as-code/#probe/repass/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/repass/176851)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/repass/176852)
- Lean 照合 3,000 回　[quorum_exact](../proofs/JapanLaw.lean#L117)　[two_thirds_exact](../proofs/JapanLaw.lean#L121)　[repeat_two_bases](../proofs/JapanLaw.lean#L535)

### amendment

**憲法改正の発議**　[実装](../src/rules/votes.ts#L66)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/constitution.96.1)　[e-Gov](https://laws.e-gov.go.jp/law/321CONSTITUTION/19470503_000000000000000)　[一覧へ](#ルールから探す)

各議院の総議員数に対する賛成者数だけを検査します。国民投票での承認や改正手続全体の成否は判定しません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/amendment-both)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/amendment-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/amendment-impossible)
- 出典付きの例　[衆院309人、参院248人が賛成したら](https://muratataturo.github.io/japan-law-as-code/#logs/public/amendment-lower-short)　[参照資料](https://www.shugiin.go.jp/internet/itdb_annai.nsf/html/statics/kokkai/kokkai_kousei.htm)
- 生成方法　衆院465人・参院248人を仮定し、それぞれの全賛成数を独立に比較
- 各区分の件数と先頭の入力　[条件を満たす 12,948](https://muratataturo.github.io/japan-law-as-code/#probe/amendment/77357)　[条件に届かない 103,086](https://muratataturo.github.io/japan-law-as-code/#probe/amendment/1)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/amendment/116035)　[入力エラー 17](https://muratataturo.github.io/japan-law-as-code/#probe/amendment/116036)
- Lean 照合 1,000 回　[two_thirds_exact](../proofs/JapanLaw.lean#L121)　[amendment_both](../proofs/JapanLaw.lean#L143)

### stock

**株主総会の決議**　[実装](../src/rules/votes.ts#L104)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/company.309.1)　[e-Gov](https://laws.e-gov.go.jp/law/417AC0000000086/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

会社法第309条第1項・第2項の原則を、株主数ではなく議決権数で評価します。定款の変更要件、役員選任等の特則、特殊決議や決議の有効性は対象外です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/stock-special)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/stock-reported)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/stock-bad)
- 出典付きの例　[賛成は約88.7%と記載、正確な個数は不明](https://muratataturo.github.io/japan-law-as-code/#logs/public/stock-reported)　[参照資料](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-34882.pdf#page=14)
- 生成方法　行使可能な議決権1〜100個の全出席・賛成数を普通決議・特別決議の両方で確認
- 各区分の件数と先頭の入力　[条件を満たす 109,650](https://muratataturo.github.io/japan-law-as-code/#probe/stock/5)　[条件に届かない 244,050](https://muratataturo.github.io/japan-law-as-code/#probe/stock/1)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/stock/353701)　[入力エラー 17](https://muratataturo.github.io/japan-law-as-code/#probe/stock/353702)
- Lean 照合 1,000 回　[two_thirds_exact](../proofs/JapanLaw.lean#L121)　[majority_exact](../proofs/JapanLaw.lean#L125)　[supermajority_implies_majority](../proofs/JapanLaw.lean#L129)　[stock_special](../proofs/JapanLaw.lean#L136)

### childseat

**チャイルドシートの使用義務**　[実装](../src/rules/road.ts#L36)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71_3.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自動車の運転者が子どもに使用させる義務を確認します。一般旅客の例外は、一般旅客自動車運送事業の車に旅客として乗る場合に限ります。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childseat-five)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childseat-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childseat-malformed)
- 出典付きの例　[5歳の子を自家用車に乗せる](https://muratataturo.github.io/japan-law-as-code/#logs/public/childseat-five)　[参照資料](https://www.npa.go.jp/bureau/traffic/anzen/childseat.html)
- 生成方法　0〜125歳で年齢条件と一般旅客・免除未確認を交差
- 各区分の件数と先頭の入力　[計算結果 372](https://muratataturo.github.io/japan-law-as-code/#probe/childseat/1)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/childseat/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/childseat/379)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/childseat/380)
- Lean 照合 252 回　[seat_duty_exact](../proofs/JapanLaw.lean#L555)

### sidewalk

**普通自転車の歩道通行**　[実装](../src/rules/road.ts#L90)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

けん引していない普通自転車が、歩道を通れる例外に当たるかを確認します。道路の危険性や障害の認定は行いません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-twelve)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-malformed)
- 出典付きの例　[12歳が標識のない歩道を通る](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-twelve)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/info.html)
- 生成方法　全年齢に標識・障害・安全・判断保留と指示の全パターンを組み合わせる
- 各区分の件数と先頭の入力　[条件を満たす 516](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/1)　[条件に届かない 687](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/6)　[個別確認 687](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/11)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/1891)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/1892)
- Lean 照合 1,008 回　[sidewalk_limits](../proofs/JapanLaw.lean#L562)　[sidewalk_override](../proofs/JapanLaw.lean#L566)

### helmet

**自転車のヘルメット**　[実装](../src/rules/road.ts#L182)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_11.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自転車の運転者本人、同乗者を乗せる運転者、運転する児童・幼児の保護責任者について、法律上の努力義務を区別します。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/helmet-self)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/helmet-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/helmet-malformed)
- 出典付きの例　[大人が自分で自転車を運転](https://muratataturo.github.io/japan-law-as-code/#logs/public/helmet-self)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/rule.html)
- 生成方法　運転者、同乗者に着用させる運転者、保護責任者の3区分
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/helmet/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/helmet/4)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/helmet/5)
- Lean 照合 3 回　[helmet_roles](../proofs/JapanLaw.lean#L574)

### blueticket

**自転車の青切符の対象年齢**　[実装](../src/rules/road.ts#L221)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.125.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

2026年4月1日以後の自転車の運転者について、年齢条件だけを確認します。取締りの結果、個々の違反の種類・金額は判定しません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/blueticket-sixteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/blueticket-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/blueticket-malformed)
- 出典付きの例　[16歳の自転車運転者](https://muratataturo.github.io/japan-law-as-code/#logs/public/blueticket-sixteen)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/system.html)
- 生成方法　0〜125歳で16歳未満の対象外を確認
- 各区分の件数と先頭の入力　[条件を満たす 110](https://muratataturo.github.io/japan-law-as-code/#probe/blueticket/17)　[条件に届かない 16](https://muratataturo.github.io/japan-law-as-code/#probe/blueticket/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/blueticket/127)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/blueticket/128)
- Lean 照合 126 回　[ticket_penal_ages](../proofs/JapanLaw.lean#L581)

### license

**普通免許の受験と取得年齢**　[実装](../src/rules/road.ts#L255)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.96.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

2026年4月1日以後の普通免許・準中型免許（第一種）の本免許試験と取得の年齢だけを確認します。仮免許、適性、欠格事由、試験合格の有無は別です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/license-exam)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/license-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/license-malformed)
- 出典付きの例　[17歳6か月で本免許試験を希望](https://muratataturo.github.io/japan-law-as-code/#logs/public/license-exam)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/exam_age.html)
- 生成方法　各歳の全12か月で受験と取得の年齢条件を独立に比較
- 各区分の件数と先頭の入力　[計算結果 1,512](https://muratataturo.github.io/japan-law-as-code/#probe/license/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/license/1513)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/license/1514)
- Lean 照合 1,512 回　[licence_exam_gap](../proofs/JapanLaw.lean#L592)　[licence_issue_implies_exam](../proofs/JapanLaw.lean#L596)

### stoptype

**駐車と停車の区別**　[実装](../src/rules/road.ts#L298)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

特定自動運行を除く車両の停止について、客待ち・荷待ち、乗降、積み下ろしの典型例を区別します。そこで停止してよいかは別の問題です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoptype-load)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoptype-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoptype-malformed)
- 出典付きの例　[5分だけ荷下ろし。すぐ運転できる](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoptype-load)　[参照資料](https://www.police.pref.osaka.lg.jp/kotsu/tyusya/21011.html)
- 生成方法　目的と運転者の状態で、独立に成立する2つの駐車条件と未確定を全件確認
- 各区分の件数と先頭の入力　[計算結果 11](https://muratataturo.github.io/japan-law-as-code/#probe/stoptype/1)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/stoptype/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/stoptype/16)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/stoptype/17)
- Lean 照合 30 回　[loading_time](../proofs/JapanLaw.lean#L604)　[away_counts](../proofs/JapanLaw.lean#L608)

### nostop

**駐停車禁止の距離**　[実装](../src/rules/road.ts#L386)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.44.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

一般車について選んだ端の外側の距離を判定します。バス停等はその系統の運行時間中に限ります。交差点内やトンネル内など距離によらず禁止される場所もあります。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nostop-crosswalk)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nostop-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nostop-malformed)
- 出典付きの例　[横断歩道の端から5m](https://muratataturo.github.io/japan-law-as-code/#logs/public/nostop-crosswalk)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=58)
- 生成方法　場所と禁止距離の対応をメートルで定め、0〜12mまで1cm刻みで境界を照合
- 各区分の件数と先頭の入力　[計算結果 8,407](https://muratataturo.github.io/japan-law-as-code/#probe/nostop/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/nostop/1202)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/nostop/8415)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/nostop/8416)
- Lean 照合 8,407 回　[distance_inclusive](../proofs/JapanLaw.lean#L614)

### nopark

**駐車禁止の距離**　[実装](../src/rules/road.ts#L441)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.45.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

駐車に当たる停止について、車庫、消防設備、工事区域などとの距離だけを判定します。駐停車禁止場所や道路の余地も別途確認してください。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nopark-garage)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nopark-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nopark-malformed)
- 出典付きの例　[車庫の出入口から3mに駐車](https://muratataturo.github.io/japan-law-as-code/#logs/public/nopark-garage)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=58)
- 生成方法　場所と禁止距離の対応をメートルで定め、0〜12mまで1cm刻みで境界を照合
- 各区分の件数と先頭の入力　[計算結果 6,005](https://muratataturo.github.io/japan-law-as-code/#probe/nopark/1)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/nopark/1202)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/nopark/6011)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/nopark/6012)
- Lean 照合 6,005 回　[distance_inclusive](../proofs/JapanLaw.lean#L614)

### clearance

**駐車時の右側の余地**　[実装](../src/rules/road.ts#L487)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.45.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路交通法47条2項・3項の方法で駐車するとき、標識で距離の指定がない場合の原則を判定します。道路全体の幅ではありません。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/clearance-enough)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/clearance-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/clearance-malformed)
- 出典付きの例　[車の右側にちょうど3.5m残る](https://muratataturo.github.io/japan-law-as-code/#logs/public/clearance-enough)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=58)
- 生成方法　0〜12mで右側余地の不足分と、指定・例外未確認の保留を比較
- 各区分の件数と先頭の入力　[条件を満たす 851](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/701)　[条件に届かない 350](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/1)　[個別確認 1,201](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/2403)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/2404)
- Lean 照合 1,201 回　[clearance_minimum](../proofs/JapanLaw.lean#L620)

### alcohol

**飲酒の年齢制限**　[実装](../src/rules/restrictions.ts#L13)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/drinking.1.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC1000000020/20220401_430AC0000000059)　[一覧へ](#ルールから探す)

酒類を飲用する本人への年齢制限だけを確認します。販売・提供・運転や、健康への影響は扱いません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/alcohol-adult)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/alcohol-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/alcohol-malformed)
- 出典付きの例　[成年になった18歳の飲酒](https://muratataturo.github.io/japan-law-as-code/#logs/public/alcohol-adult)　[参照資料](https://www.moj.go.jp/MINJI/minji07_00238.html)
- 生成方法　0〜125歳で成年年齢と20歳の境界を区別
- 各区分の件数と先頭の入力　[条件を満たす 106](https://muratataturo.github.io/japan-law-as-code/#probe/alcohol/21)　[条件に届かない 20](https://muratataturo.github.io/japan-law-as-code/#probe/alcohol/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/alcohol/127)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/alcohol/128)
- Lean 照合 126 回　[adult_twenty_gap](../proofs/JapanLaw.lean#L585)

### tobacco

**喫煙の年齢制限**　[実装](../src/rules/restrictions.ts#L38)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/smoking.1.1)　[e-Gov](https://laws.e-gov.go.jp/law/133AC1000000033/20220401_430AC0000000059)　[一覧へ](#ルールから探す)

たばこを吸う本人への年齢制限だけを確認します。製品の区分、販売、喫煙場所、受動喫煙の規制は扱いません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/tobacco-nineteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/tobacco-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/tobacco-malformed)
- 出典付きの例　[19歳の喫煙](https://muratataturo.github.io/japan-law-as-code/#logs/public/tobacco-nineteen)　[参照資料](https://www.moj.go.jp/MINJI/minji07_00238.html)
- 生成方法　0〜125歳で成年年齢と20歳の境界を区別
- 各区分の件数と先頭の入力　[条件を満たす 106](https://muratataturo.github.io/japan-law-as-code/#probe/tobacco/21)　[条件に届かない 20](https://muratataturo.github.io/japan-law-as-code/#probe/tobacco/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/tobacco/127)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/tobacco/128)
- Lean 照合 126 回　[adult_twenty_gap](../proofs/JapanLaw.lean#L585)

### criminalage

**刑事責任の年齢**　[実装](../src/rules/restrictions.ts#L64)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/penal.41.1)　[e-Gov](https://laws.e-gov.go.jp/law/140AC0000000045/20260521_507AC0000000039)　[一覧へ](#ルールから探す)

刑法41条の年齢だけを確認します。事件の成立・処分、少年法に基づく手続、児童福祉上の対応や民事責任は扱いません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/criminalage-thirteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/criminalage-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/criminalage-malformed)
- 出典付きの例　[行為時13歳の刑法41条](https://muratataturo.github.io/japan-law-as-code/#logs/public/criminalage-thirteen)　[参照資料](https://www.police.pref.osaka.lg.jp/material/files/group/2/shonenhiko_gaiyo_r07.pdf#page=4)
- 生成方法　0〜125歳で刑法41条の除外と非除外を比較
- 各区分の件数と先頭の入力　[計算結果 126](https://muratataturo.github.io/japan-law-as-code/#probe/criminalage/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/criminalage/127)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/criminalage/128)
- Lean 照合 126 回　[ticket_penal_ages](../proofs/JapanLaw.lean#L581)

### regulations

**就業規則の届出**　[実装](../src/rules/workplace.ts#L83)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.89.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

労基法が適用される一つの事業場で、常時使用する人数による義務を確認します。規則の内容や変更の有効性は別に確認します。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/regulations-ten)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/regulations-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/regulations-invalid)
- 出典付きの例　[1店舗で常時10人を雇う](https://muratataturo.github.io/japan-law-as-code/#logs/public/regulations-ten)　[参照資料](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/syuugyoukisoku/q1.html)
- 生成方法　常用1〜1,000人と事業場単位が不明な場合を確認
- 各区分の件数と先頭の入力　[計算結果 1,000](https://muratataturo.github.io/japan-law-as-code/#probe/regulations/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/regulations/1001)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/regulations/1002)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/regulations/1003)
- Lean 照合 365 回　[regulations_monotone](../proofs/JapanLaw.lean#L628)

### protection

**休業と解雇制限**　[実装](../src/rules/workplace.ts#L131)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.19.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

業務上の負傷・疾病の療養休業か労基法65条の産前産後休業に限定。私傷病・通勤災害・育休や、解雇予告と解雇の有効性は別に確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/protection-end)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/protection-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/protection-invalid)
- 出典付きの例　[労災の療養休業が終わって30日目](https://muratataturo.github.io/japan-law-as-code/#logs/public/protection-end)　[参照資料](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/kaiko/q2.html)
- 生成方法　業務災害・産休について休業中から終了後365日目までと例外を照合
- 各区分の件数と先頭の入力　[計算結果 732](https://muratataturo.github.io/japan-law-as-code/#probe/protection/1)　[個別確認 1,464](https://muratataturo.github.io/japan-law-as-code/#probe/protection/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/protection/2197)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/protection/2198)
- Lean 照合 732 回　[protection_end](../proofs/JapanLaw.lean#L635)

### hours

**法定労働時間**　[実装](../src/rules/workplace.ts#L192)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.32.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

通常の労働時間制で同じ1週間の実労働を原則の枠と比較します。法定休日労働を除き、延長の適法性や時間外の総分数は判断しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/hours-exact)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/hours-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/hours-impossible)
- 出典付きの例　[最長8時間、週40時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/hours-exact)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/roudouzikan/index.html)
- 生成方法　日と週の枠を別々に比較し、実現できない合計は入力エラーにする
- 各区分の件数と先頭の入力　[条件を満たす 2,935](https://muratataturo.github.io/japan-law-as-code/#probe/hours/1)　[条件に届かない 9,165](https://muratataturo.github.io/japan-law-as-code/#probe/hours/5148)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/hours/21602)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/hours/21603)　[入力エラー 9,512](https://muratataturo.github.io/japan-law-as-code/#probe/hours/2)
- Lean 照合 7,617 回　[normal_hours_both](../proofs/JapanLaw.lean#L641)

### dayoff

**法定休日の日数**　[実装](../src/rules/workplace.ts#L235)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.35.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

労基法35条が適用される場合の休日数です。法定休日労働、振替の有効性、適用除外は個別確認です。年休は休日に含めません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/dayoff-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/dayoff-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/dayoff-eight)
- 出典付きの例　[毎週1日休み](https://muratataturo.github.io/japan-law-as-code/#logs/public/dayoff-one)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/roudouzikan/index.html)
- 生成方法　休日0〜28日と毎週制・4週制・制度未確認を組み合わせる
- 各区分の件数と先頭の入力　[条件を満たす 32](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/2)　[条件に届かない 5](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/1)　[個別確認 29](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/59)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/88)　[入力エラー 28](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/9)
- Lean 照合 37 回　[rest_day_gap](../proofs/JapanLaw.lean#L649)

### overtime

**36協定の原則限度**　[実装](../src/rules/workplace.ts#L289)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.36.4)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

特別条項等のない一般の36協定で月または年の時間外労働だけを比較します。法定休日労働を除き、協定の成立・個別の協定時間は別に確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/overtime-month)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/overtime-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/overtime-invalid)
- 出典付きの例　[一般の協定で月45時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/overtime-month)　[参照資料](https://www.startup-roudou.mhlw.go.jp/36_pact.html)
- 生成方法　1年単位の変形制と一般について年・月の限度を1分刻みで比較
- 各区分の件数と先頭の入力　[条件を満たす 46,024](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/1)　[条件に届かない 3,600](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/2702)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/49625)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/49627)　[入力エラー 10](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/49626)
- Lean 照合 46,264 回　[extension_limit](../proofs/JapanLaw.lean#L657)　[extension_stricter](../proofs/JapanLaw.lean#L662)

### workload

**休日労働込みの上限**　[実装](../src/rules/workplace.ts#L344)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.36.6)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

一般の上限規制について指定した一つの期間を確認します。単月と各2～6か月平均の全期間、年の時間外労働、協定等をすべて満たすかは別途確認してください。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/workload-hundred)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/workload-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/workload-invalid)
- 出典付きの例　[休日労働と合わせ単月100時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/workload-hundred)　[参照資料](https://www.startup-roudou.mhlw.go.jp/36_pact.html)
- 生成方法　単月と連続2〜6か月の各合計を1分刻みで、別計算の月平均から判定
- 各区分の件数と先頭の入力　[条件を満たす 102,005](https://muratataturo.github.io/japan-law-as-code/#probe/workload/1)　[条件に届かない 26,101](https://muratataturo.github.io/japan-law-as-code/#probe/workload/6001)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/workload/6103)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/workload/128119)　[入力エラー 17](https://muratataturo.github.io/japan-law-as-code/#probe/workload/6102)
- Lean 照合 102,366 回　[combined_strict](../proofs/JapanLaw.lean#L669)

### premium

**残業・休日・深夜の割増率**　[実装](../src/rules/workplace.ts#L405)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.37.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

一般の制度で、区分の確定した一つの時間帯の法定最低割増率です。月60時間をまたぐ場合は区間を分けます。契約での上乗せ、金額や端数処理は対象外です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/premium-night)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/premium-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/premium-invalid)
- 出典付きの例　[月60時間を超えた時間外かつ深夜](https://muratataturo.github.io/japan-law-as-code/#logs/public/premium-night)　[参照資料](https://www.check-roudou.mhlw.go.jp/pdf/shakaijinmukeshiryou_2_1.pdf#page=9)
- 生成方法　深夜と昼の割増率表全8区分と区分不明を比較
- 各区分の件数と先頭の入力　[計算結果 8](https://muratataturo.github.io/japan-law-as-code/#probe/premium/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/premium/9)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/premium/11)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/premium/12)
- Lean 照合 8 回　[night_increment](../proofs/JapanLaw.lean#L681)　[night_rate_bounds](../proofs/JapanLaw.lean#L685)

### suspension

**休業手当の下限**　[実装](../src/rules/workplace.ts#L458)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.26.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

使用者の責に帰すべき事由で丸1日休業し、確定した平均賃金が整数円のときの比率比較です。民事上の賃金全額請求や労災の休業補償は別です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/suspension-minimum)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/suspension-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/suspension-invalid)
- 出典付きの例　[平均賃金1万円で手当6千円](https://muratataturo.github.io/japan-law-as-code/#logs/public/suspension-minimum)　[参照資料](https://www.mhlw.go.jp/bunya/roudoukijun/faq_kijyunhou_26.html)
- 生成方法　平均賃金1円〜2万円について6割以上の最小整数円の直前・一致・直後を比較
- 各区分の件数と先頭の入力　[条件を満たす 40,000](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/2)　[条件に届かない 20,000](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/60001)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/60002)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/60003)
- Lean 照合 60,000 回　[pay_ratio](../proofs/JapanLaw.lean#L693)

### finalpay

**退職時の賃金と金品返還**　[実装](../src/rules/workplace.ts#L513)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.23.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

死亡・退職後に権利者が請求した通常の賃金・金品のうち争いのない部分。法定の起算と休日等を確認済みの日数を比較します。退職金は除きます。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/finalpay-seven)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/finalpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/finalpay-invalid)
- 出典付きの例　[退職後に請求し7日目に賃金を受領](https://muratataturo.github.io/japan-law-as-code/#logs/public/finalpay-seven)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/yokuaru_goshitsumon/jigyounushi/taisyoku.html)
- 生成方法　請求から0〜365日と争いがある金品を比較
- 各区分の件数と先頭の入力　[条件を満たす 8](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/1)　[条件に届かない 358](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/9)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/367)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/368)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/369)
- Lean 照合 366 回　[requested_wages_gap](../proofs/JapanLaw.lean#L700)

### prenatal

**産前休業の期間**　[実装](../src/rules/workplace.ts#L554)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.65.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

出産前に本人が休業を請求する場合の法定の週数です。出産が予定日を過ぎた場合や実際の開始日・給付額の計算は含みません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/prenatal-single)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/prenatal-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/prenatal-invalid)
- 出典付きの例　[単胎妊娠で産前休業を希望](https://muratataturo.github.io/japan-law-as-code/#logs/public/prenatal-single)　[参照資料](https://www.bosei-navi.mhlw.go.jp/ninshin/sanzen_sango.html)
- 生成方法　単胎と多胎のそれぞれの週数と暦日数を確認
- 各区分の件数と先頭の入力　[計算結果 2](https://muratataturo.github.io/japan-law-as-code/#probe/prenatal/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/prenatal/3)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/prenatal/4)
- Lean 照合 2 回　[prenatal_difference](../proofs/JapanLaw.lean#L707)

### feeding

**育児時間の請求**　[実装](../src/rules/workplace.ts#L584)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.67.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

子を育てる女性が1日4時間を超えて働く場合の法定の育児時間です。短時間勤務制度、育児休業、時間中の賃金は除きます。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/feeding-eleven)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/feeding-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/feeding-invalid)
- 出典付きの例　[11か月の子を育てる女性](https://muratataturo.github.io/japan-law-as-code/#logs/public/feeding-eleven)　[参照資料](https://www.bosei-navi.mhlw.go.jp/glossary/returntowork01.html)
- 生成方法　0〜240か月と短時間等の要確認を照合
- 各区分の件数と先頭の入力　[計算結果 241](https://muratataturo.github.io/japan-law-as-code/#probe/feeding/1)　[個別確認 241](https://muratataturo.github.io/japan-law-as-code/#probe/feeding/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/feeding/483)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/feeding/484)
- Lean 照合 241 回　[infant_time_age](../proofs/JapanLaw.lean#L712)

### retirement

**定年年齢と雇用確保**　[実装](../src/rules/workplace.ts#L626)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/elder.8.1)　[e-Gov](https://laws.e-gov.go.jp/law/346AC0000000068/20221001_504AC0000000012)　[一覧へ](#ルールから探す)

一般の民間事業主が定年制を設ける場合。制度上の下限と65歳までの措置の要否についてです。再雇用時の処遇や個人の採否は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/retirement-sixty)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/retirement-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/retirement-invalid)
- 出典付きの例　[定年60歳の会社](https://muratataturo.github.io/japan-law-as-code/#logs/public/retirement-sixty)　[参照資料](https://www.kourei-koyou.mhlw.go.jp/businessowner.html)
- 生成方法　定年1〜125歳で下限60歳と確保措置65歳の2条件を照合
- 各区分の件数と先頭の入力　[計算結果 125](https://muratataturo.github.io/japan-law-as-code/#probe/retirement/1)　[個別確認 125](https://muratataturo.github.io/japan-law-as-code/#probe/retirement/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/retirement/251)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/retirement/252)
- Lean 照合 125 回　[retirement_interval](../proofs/JapanLaw.lean#L720)

### childcare

**子の看護等休暇**　[実装](../src/rules/workplace.ts#L692)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

小学校3年生修了までの対象の子を養育する労働者の法定日数。対象の事由・対象者であることを確認済みで、1日単位の利用に限ります。育児休業とは別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childcare-two)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childcare-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childcare-invalid)
- 出典付きの例　[対象の子2人で取得済み3日](https://muratataturo.github.io/japan-law-as-code/#logs/public/childcare-two)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/nursing/)
- 生成方法　1〜100人・0〜365日の全域で年度上限と残日数、上乗せ利用の保留を確認
- 各区分の件数と先頭の入力　[計算結果 1,095](https://muratataturo.github.io/japan-law-as-code/#probe/childcare/1)　[個別確認 35,506](https://muratataturo.github.io/japan-law-as-code/#probe/childcare/7)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/childcare/36602)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/childcare/36603)
- Lean 照合 1,095 回　[annual_leave_limit](../proofs/JapanLaw.lean#L727)　[annual_leave_balance](../proofs/JapanLaw.lean#L731)

### carebreak

**介護休暇**　[実装](../src/rules/workplace.ts#L741)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_5.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

要介護状態の対象家族がいる労働者の法定日数。対象者・取得事由を確認済みで、1日単位の利用に限ります。介護休業とは別の枠です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/carebreak-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/carebreak-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/carebreak-invalid)
- 出典付きの例　[要介護状態の親1人、利用2日](https://muratataturo.github.io/japan-law-as-code/#logs/public/carebreak-one)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/shorttime-leave/)
- 生成方法　1〜100人・0〜365日の全域で年度上限と残日数、上乗せ利用の保留を確認
- 各区分の件数と先頭の入力　[計算結果 1,095](https://muratataturo.github.io/japan-law-as-code/#probe/carebreak/1)　[個別確認 35,506](https://muratataturo.github.io/japan-law-as-code/#probe/carebreak/7)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/carebreak/36602)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/carebreak/36603)
- Lean 照合 1,095 回　[annual_leave_limit](../proofs/JapanLaw.lean#L727)　[annual_leave_balance](../proofs/JapanLaw.lean#L731)

### careleave

**介護休業**　[実装](../src/rules/workplace.ts#L803)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.11.2)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

同じ対象家族1人について過去と予定を含めた通算の暦日数・分割回数を確認。契約更新などの特例や申出手続は含みません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/careleave-max)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/careleave-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/careleave-mismatch)
- 出典付きの例　[父の介護で3回に分け計93日](https://muratataturo.github.io/japan-law-as-code/#logs/public/careleave-max)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/leave/index.html)
- 生成方法　1〜365日と1〜15回を組み合わせ、回数と日数を個別に確認
- 各区分の件数と先頭の入力　[条件を満たす 276](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/1)　[条件に届かない 5,094](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/49)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/5476)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/5477)　[入力エラー 116](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/2)
- Lean 照合 705 回　[period_caps](../proofs/JapanLaw.lean#L741)　[split_last_day](../proofs/JapanLaw.lean#L745)

### papaleave

**産後パパ育休**　[実装](../src/rules/workplace.ts#L860)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.9_2.2)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

同じ子について産後パパ育休の対象期間内で、本人の対象要件、申出と分割の手続を確認済みの場合。通常の育児休業・給付は別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/papaleave-max)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/papaleave-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/papaleave-invalid)
- 出典付きの例　[産後パパ育休を2回に分け計28日](https://muratataturo.github.io/japan-law-as-code/#logs/public/papaleave-max)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/paternity/)
- 生成方法　1〜365日と1〜15回を組み合わせ、回数と日数を個別に確認
- 各区分の件数と先頭の入力　[条件を満たす 55](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/1)　[条件に届かない 5,315](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/33)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/5476)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/5477)　[入力エラー 116](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/2)
- Lean 照合 705 回　[period_caps](../proofs/JapanLaw.lean#L741)　[split_last_day](../proofs/JapanLaw.lean#L745)

### national

**国民年金の加入区分**　[実装](../src/rules/insurance.ts#L86)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

日本に住所があり、厚生年金に加入せず、法定の除外もない方の第1号・第3号への強制加入だけを確認します。扶養認定は別に必要です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/national-student)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/national-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/national-invalid)
- 出典付きの例　[20歳になった国内の学生。厚生年金なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/national-student)　[参照資料](https://www.nenkin.go.jp/service/kokunen/kanyu/20140710-04.html)
- 生成方法　年齢0〜130歳と扶養の有無を全て組み合わせる。対象外なら区分0。
- 各区分の件数と先頭の入力　[計算結果 262](https://muratataturo.github.io/japan-law-as-code/#probe/national/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/national/263)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/national/264)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/national/265)
- Lean 照合 262 回　[domestic_window](../proofs/JapanLaw.lean#L755)

### kosei

**厚生年金の加入年齢**　[実装](../src/rules/insurance.ts#L137)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000115/20261201_507AC0000000074)　[一覧へ](#ルールから探す)

厚生年金の適用事業所で常用される通常の従業員で、法定の適用除外がない場合の70歳未満の要件です。健康保険は別制度です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/kosei-young)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/kosei-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/kosei-invalid)
- 出典付きの例　[18歳の常用社員](https://muratataturo.github.io/japan-law-as-code/#logs/public/kosei-young)　[参照資料](https://www.nenkin.go.jp/service/kounen/tekiyo/jigyosho/20150518.html)
- 生成方法　通常の常用従業員を0〜130歳で比較。70歳から外す。
- 各区分の件数と先頭の入力　[計算結果 131](https://muratataturo.github.io/japan-law-as-code/#probe/kosei/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/kosei/132)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/kosei/133)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/kosei/134)
- Lean 照合 131 回　[staff_member_limit](../proofs/JapanLaw.lean#L761)

### pensionbase

**老齢基礎年金の受給要件**　[実装](../src/rules/insurance.ts#L221)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.26.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

国民年金法26条の対象となる納付済み又は免除期間があり、通常の受給資格期間を確認済みとした場合の原則です。年金額は計算しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionbase-ten)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionbase-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionbase-timeline)
- 出典付きの例　[65歳で受給資格期間10年](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionbase-ten)　[参照資料](https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20150401-02.html)
- 生成方法　受給資格1〜600か月と50〜100歳。厚生年金なし・1か月・1年を比較。
- 各区分の件数と先頭の入力　[条件を満たす 17,316](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/9120)　[条件に届かない 13,284](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/30602)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/30603)　[入力エラー 12](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/30601)
- Lean 照合 19,680 回　[pension_shortfalls](../proofs/JapanLaw.lean#L768)

### pensionwork

**老齢厚生年金の受給要件**　[実装](../src/rules/insurance.ts#L247)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.42.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000115/20261201_507AC0000000074)　[一覧へ](#ルールから探す)

原則65歳からの老齢厚生年金について、年齢、確認済みの受給資格期間と厚生年金に加入した期間の有無を確かめます。特別支給、在職中の支給停止は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionwork-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionwork-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionwork-invalid)
- 出典付きの例　[受給資格10年のうち厚生年金1か月](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionwork-one)　[参照資料](https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20140421-01.html)
- 生成方法　受給資格1〜600か月と50〜100歳。厚生年金なし・1か月・1年を比較。
- 各区分の件数と先頭の入力　[条件を満たす 34,632](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/27359)　[条件に届かない 57,168](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/91802)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/91803)　[入力エラー 16](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/91801)
- Lean 照合 59,040 回　[staff_period](../proofs/JapanLaw.lean#L773)

### pensionstart

**年金の最初の対象月**　[実装](../src/rules/insurance.ts#L274)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.18.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

65歳到達時に受給資格を満たし、その時点から受け取る場合です。将来は基準日の規定を当てはめた試算です。実際の初回入金は審査の時期で変わります。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionstart-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionstart-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionstart-invalid)
- 出典付きの例　[1961年4月1日生まれ](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionstart-first)　[参照資料](https://www.nenkin.go.jp/service/jukyu/tetsuduki/rourei/seikyu/gaiyou.html)
- 生成方法　1954〜2035年の全ての誕生日を走査。1日生まれ、うるう日、年またぎを暦で確認。
- 各区分の件数と先頭の入力　[計算結果 29,950](https://muratataturo.github.io/japan-law-as-code/#probe/pensionstart/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/pensionstart/29951)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pensionstart/29952)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/pensionstart/29953)
- Lean 照合 25,933 回　[first_benefit_date](../proofs/JapanLaw.lean#L782)

### pensionpay

**年金の定期振込日**　[実装](../src/rules/insurance.ts#L330)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.18.3)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

老齢基礎年金の通常の支払。対象月以後の最初の支払期の15日を土日・祝日で調整します。初回入金や金融機関独自の休業は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionpay-sunday)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionpay-invalid)
- 出典付きの例　[12月分が翌年の2月15日の日曜に当たる](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionpay-sunday)　[参照資料](https://www.nenkin.go.jp/section/faq/jukyu/uketori/uketori/shiharaiduki/20140421-01.html)
- 生成方法　2022〜2027年の全日付を対象に内閣府の休日表で前・後の金融機関営業日を別計算。
- 各区分の件数と先頭の入力　[計算結果 2,160](https://muratataturo.github.io/japan-law-as-code/#probe/pensionpay/1)　[個別確認 32](https://muratataturo.github.io/japan-law-as-code/#probe/pensionpay/2161)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pensionpay/2193)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/pensionpay/2194)
- Lean 照合 71 回　[payment_month_pair](../proofs/JapanLaw.lean#L789)

### pensiondue

**国民年金の納付期限**　[実装](../src/rules/insurance.ts#L370)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.91.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

第1号の通常の毎月納付。対象月の翌月末が土日・祝日、年末年始なら次の金融機関の営業日に調整します。特例や臨時休業は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensiondue-yearend)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensiondue-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensiondue-invalid)
- 出典付きの例　[11月分の翌月末が年末休業](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensiondue-yearend)　[参照資料](https://www.nenkin.go.jp/service/kokunen/hokenryo/hokenryo.html)
- 生成方法　2022〜2027年の全日付を対象に内閣府の休日表で前・後の金融機関営業日を別計算。
- 各区分の件数と先頭の入力　[計算結果 2,130](https://muratataturo.github.io/japan-law-as-code/#probe/pensiondue/1)　[個別確認 62](https://muratataturo.github.io/japan-law-as-code/#probe/pensiondue/2131)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pensiondue/2193)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/pensiondue/2194)
- Lean 照合 70 回　[contribution_end_last](../proofs/JapanLaw.lean#L796)

### pensionfee

**国民年金の保険料**　[実装](../src/rules/insurance.ts#L419)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.87.3)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

2026・2027年度に第1号が全額を毎月納める場合です。12か月分は同じ条件で1年納めた場合の合計です。前納割引は含めません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfee-eight)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfee-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfee-invalid)
- 出典付きの例　[令和8年度の毎月納付](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfee-eight)　[参照資料](https://www.nenkin.go.jp/service/kokunen/hokenryo/hokenryo.html)
- 生成方法　日本年金機構の公表月額と12か月の合計を付加保険料の有無で照合。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfee/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfee/5)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfee/6)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfee/7)
- Lean 照合 4 回　[premium_rounding](../proofs/JapanLaw.lean#L805)　[contribution_years](../proofs/JapanLaw.lean#L810)

### jobcover

**雇用保険の加入条件**　[実装](../src/rules/insurance.ts#L473)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.6.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

基準日現在、適用事業で働く通常の労働者の2条件を確認します。学生、日雇い、季節、過去の雇用実績による例外、複数事業所の特例は別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobcover-both)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobcover-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobcover-invalid)
- 出典付きの例　[週20時間で31日の雇用見込み](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobcover-both)　[参照資料](https://jsite.mhlw.go.jp/tokushima-roudoukyoku/newpage_02059.html)
- 生成方法　0〜週60時間まで1分刻みで継続見込み0〜62日と比較。
- 各区分の件数と先頭の入力　[条件を満たす 76,832](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/75632)　[条件に届かない 150,031](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/226864)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/226865)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/226866)
- Lean 照合 25,207 回　[employment_entry_both](../proofs/JapanLaw.lean#L817)

### jobmonth

**被保険者期間の1か月**　[実装](../src/rules/insurance.ts#L514)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.14.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

離職日から遡って区切った完全な1か月で、賃金支払基礎日数・時間が確定している場合です。80時間の基準は11日基準で必要な月数に足りないときだけ使います。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobmonth-eleven)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobmonth-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobmonth-combination)
- 出典付きの例　[賃金の基礎日数がちょうど11日](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobmonth-eleven)　[参照資料](https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html)
- 生成方法　0〜31日と100時間までの全分を通常と再集計で比較。時間が日数の範囲を超える入力も含む。
- 各区分の件数と先頭の入力　[条件を満たす 260,209](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/57610)　[条件に届かない 92,655](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/384065)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/384066)　[入力エラー 31,211](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/3)
- Lean 照合 27,338 回　[month_credit_extra](../proofs/JapanLaw.lean#L825)

### jobqual

**失業給付の受給資格期間**　[実装](../src/rules/insurance.ts#L566)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.13.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

65歳未満で失業の要件を満たし、算定対象期間の延長や除外を処理した場合の月数だけを確認します。離職理由の認定と実際の給付は別です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobqual-twelve)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobqual-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobqual-overlap)
- 出典付きの例　[離職前2年に12か月](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobqual-twelve)　[参照資料](https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html)
- 生成方法　2年と直近1年の月数であり得ない内訳を区別し、離職区分ごとに必要期間を照合。
- 各区分の件数と先頭の入力　[条件を満たす 203](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/170)　[条件に届かない 135](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/651)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/652)　[入力エラー 323](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/3)
- Lean 照合 338 回　[duration_exception](../proofs/JapanLaw.lean#L833)

### jobwait

**基本手当の待期**　[実装](../src/rules/insurance.ts#L622)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.21.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

離職後、最初にハローワークで求職を申し込んだ日から通算した失業日数を使い、各日の終了時に確認します。給付制限期間や振込日は別です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobwait-seven)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobwait-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobwait-invalid)
- 出典付きの例　[申込日から通算7日目の終了時](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobwait-seven)　[参照資料](https://www.hellowork.mhlw.go.jp/help/question05.html)
- 生成方法　通算0〜1461日。初日と7日満了の残り日数を確認。
- 各区分の件数と先頭の入力　[条件を満たす 1,455](https://muratataturo.github.io/japan-law-as-code/#probe/jobwait/8)　[条件に届かない 7](https://muratataturo.github.io/japan-law-as-code/#probe/jobwait/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobwait/1463)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/jobwait/1464)
- Lean 照合 1,462 回　[wait_exact](../proofs/JapanLaw.lean#L841)

### jobdays

**基本手当の所定給付日数**　[実装](../src/rules/insurance.ts#L659)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.22.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

65歳未満の受給資格者の離職時年齢と算定基礎期間の満年数を使います。離職理由・就職困難者の認定、延長給付、実際に受給できる期間は扱いません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdays-twenty)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdays-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdays-invalid)
- 出典付きの例　[一般の離職で20年](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdays-twenty)　[参照資料](https://www.hellowork.mhlw.go.jp/insurance/insurance_benefitdays.html)
- 生成方法　給付日数の公表表を年数ごとに転置。離職区分3種、年齢0〜130歳、年数0〜65年を走査。
- 各区分の件数と先頭の入力　[計算結果 3,975](https://muratataturo.github.io/japan-law-as-code/#probe/jobdays/2971)　[個別確認 15,529](https://muratataturo.github.io/japan-law-as-code/#probe/jobdays/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobdays/25940)　[入力エラー 6,446](https://muratataturo.github.io/japan-law-as-code/#probe/jobdays/4)
- Lean 照合 3,975 回　[ordinary_days_monotone](../proofs/JapanLaw.lean#L862)　[jobdays_limits](../proofs/JapanLaw.lean#L868)

### jobsenior

**高年齢求職者給付金**　[実装](../src/rules/insurance.ts#L735)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.37_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

高年齢被保険者で離職前1年に通算6か月以上などの受給資格を確認済みの方について、一時金の算定日数を確認します。日額の決定は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobsenior-year)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobsenior-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobsenior-invalid)
- 出典付きの例　[1年以上で受給期限まで余裕あり](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobsenior-year)　[参照資料](https://jsite.mhlw.go.jp/oita-roudoukyoku/content/contents/001051200.pdf#page=2)
- 生成方法　算定基礎期間6〜120か月で、受給期限までの全日数を上限と比較。
- 各区分の件数と先頭の入力　[計算結果 42,090](https://muratataturo.github.io/japan-law-as-code/#probe/jobsenior/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobsenior/42091)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobsenior/42092)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/jobsenior/42093)
- Lean 照合 15,738 回　[senior_cap](../proofs/JapanLaw.lean#L885)

---
[生成スクリプト](../scripts/coverage.ts) から作成しました。変更後は `npm run coverage -- --update` で更新し、`npm run verify` で照合します。
