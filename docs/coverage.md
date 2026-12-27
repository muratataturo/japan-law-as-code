# 条文と検証の対応表

法令基準日 2026-12-18　·　437ルール　·　[検証レポート](https://muratataturo.github.io/japan-law-as-code/#results)　·　[公開ログを全件照合](https://muratataturo.github.io/japan-law-as-code/#results/audit)

判定コード、引用する条文、事例、検査結果、証明をルールごとにたどれます。全ルールに通常の計算・判定、情報不足、入力エラーの公開ログと、出典がある事例を収録しました。

## 数え方

- 公開事例 5360 件のうち、出典付きは 1453 件です。公的設例 73 件、公的資料を基に設定した例 1323 件、公表事例を再構成した例 57 件に分かれます。残り 3907 件は独自に作成しました。出典と補足資料は計 455 点です。
- 収録した 2969 項のうち 1319 項が事例ログに現れます。条項を引用することと、その全要件を実装することは異なります。[法令索引](https://muratataturo.github.io/japan-law-as-code/#laws/articles)で引用先を確認できます。
- [生成した入力](../checks/README.md) 13,595,562 件には、項目の欠落 55,307 件、入力エラー 450,827 件、個別確認 566,023 件が含まれます。行番号のリンクは同じ入力と期待値を再生成します。
- [Lean の定理](../proofs/README.md)は 1299 件です。TypeScript との比較は 4,127,280 行、延べ 4,368,563 回です。1行で複数のルールを呼ぶ場合があります。
- 判定コードへの意図的な変更 1403 種類中 1403 種類を検出しました。同じ変更や定理が複数のルールに関係するため、列の合計は総数に一致しません。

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
| [職場の健康診断の時期と間隔](https://muratataturo.github.io/japan-law-as-code/#rule/examtime) | [労働安全衛生規則第44条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.44.1) | [3 / 6](#examtime) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/examtime) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/examtime) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/examtime) |
| [雇入れ時健診と前の健康診断の証明](https://muratataturo.github.io/japan-law-as-code/#rule/examentry) | [労働安全衛生規則第43条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.43.1) | [3 / 8](#examentry) | [12](https://muratataturo.github.io/japan-law-as-code/#results/rule/examentry) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/examentry) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/examentry) |
| [パート・有期雇用の一般健康診断の対象](https://muratataturo.github.io/japan-law-as-code/#rule/exampart) | [労働安全衛生法第66条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safety.66.1) | [4 / 16](#exampart) | [118,803](https://muratataturo.github.io/japan-law-as-code/#results/rule/exampart) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/exampart) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/exampart) |
| [健診結果の労働基準監督署への報告](https://muratataturo.github.io/japan-law-as-code/#rule/examreport) | [労働安全衛生規則第52条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.52.1) | [4 / 11](#examreport) | [2,014](https://muratataturo.github.io/japan-law-as-code/#results/rule/examreport) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/examreport) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/examreport) |
| [職場の健診の記録・本人通知と医師の意見](https://muratataturo.github.io/japan-law-as-code/#rule/examrecord) | [労働安全衛生規則第51条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.51.1) | [3 / 6](#examrecord) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/examrecord) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/examrecord) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/examrecord) |
| [職場の休憩設備と有害な作業場の例外](https://muratataturo.github.io/japan-law-as-code/#rule/restspace) | [労働安全衛生規則第613条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.613.1) | [2 / 7](#restspace) | [11](https://muratataturo.github.io/japan-law-as-code/#results/rule/restspace) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/restspace) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/restspace) |
| [横になれる休養室・休養所の設置人数](https://muratataturo.github.io/japan-law-as-code/#rule/liespace) | [労働安全衛生規則第618条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.618.1) | [3 / 17](#liespace) | [3,682](https://muratataturo.github.io/japan-law-as-code/#results/rule/liespace) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/liespace) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/liespace) |
| [勤務中に仮眠や睡眠を取るための設備](https://muratataturo.github.io/japan-law-as-code/#rule/napspace) | [労働安全衛生規則第616条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.616.1) | [2 / 10](#napspace) | [21](https://muratataturo.github.io/japan-law-as-code/#results/rule/napspace) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/napspace) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/napspace) |
| [立ち仕事の途中で座るためのいす](https://muratataturo.github.io/japan-law-as-code/#rule/standseat) | [労働安全衛生規則第615条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.615.1) | [1 / 9](#standseat) | [19](https://muratataturo.github.io/japan-law-as-code/#results/rule/standseat) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/standseat) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/standseat) |
| [曜日別の実働と週の法定時間外労働](https://muratataturo.github.io/japan-law-as-code/#rule/weekextra) | [労働基準法第32条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.32.1) | [4 / 30](#weekextra) | [93,498](https://muratataturo.github.io/japan-law-as-code/#results/rule/weekextra) | [19](https://muratataturo.github.io/japan-law-as-code/#results/mutations/weekextra) | [20](https://muratataturo.github.io/japan-law-as-code/#results/proofs/weekextra) |
| [月給制の残業代・休日と深夜の割増賃金](https://muratataturo.github.io/japan-law-as-code/#rule/paymonth) | [労働基準法第37条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.37.1) | [4 / 29](#paymonth) | [106,401](https://muratataturo.github.io/japan-law-as-code/#results/rule/paymonth) | [21](https://muratataturo.github.io/japan-law-as-code/#results/mutations/paymonth) | [18](https://muratataturo.github.io/japan-law-as-code/#results/proofs/paymonth) |
| [倒産時の未払賃金立替払の対象](https://muratataturo.github.io/japan-law-as-code/#rule/fundcase) | [賃金の支払の確保等に関する法律第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageSecurity.7.1) | [1 / 9](#fundcase) | [90](https://muratataturo.github.io/japan-law-as-code/#results/rule/fundcase) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/fundcase) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/fundcase) |
| [事実上の倒産と中小企業の範囲](https://muratataturo.github.io/japan-law-as-code/#rule/fundsize) | [賃金の支払の確保等に関する法律施行令第2条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageBankruptcy.2.2) | [1 / 7](#fundsize) | [46,242](https://muratataturo.github.io/japan-law-as-code/#results/rule/fundsize) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/fundsize) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/fundsize) |
| [立替払の対象になる退職時期](https://muratataturo.github.io/japan-law-as-code/#rule/fundend) | [賃金の支払の確保等に関する法律施行令第3条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageBankruptcy.3.1) | [1 / 9](#fundend) | [32,386](https://muratataturo.github.io/japan-law-as-code/#results/rule/fundend) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/fundend) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/fundend) |
| [倒産の認定申請・立替払の請求期限](https://muratataturo.github.io/japan-law-as-code/#rule/fundwhen) | [賃金の支払の確保等に関する法律施行規則第17条第5項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageSecurityRules.17.5) | [1 / 7](#fundwhen) | [6,582](https://muratataturo.github.io/japan-law-as-code/#results/rule/fundwhen) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/fundwhen) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/fundwhen) |
| [立替払に含める賃金と支払期日](https://muratataturo.github.io/japan-law-as-code/#rule/funditem) | [賃金の支払の確保等に関する法律施行令第4条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageBankruptcy.4.2) | [1 / 10](#funditem) | [17,262](https://muratataturo.github.io/japan-law-as-code/#results/rule/funditem) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/funditem) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/funditem) |
| [未払賃金の立替払額と年齢別上限](https://muratataturo.github.io/japan-law-as-code/#rule/fundsum) | [賃金の支払の確保等に関する法律施行令第4条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageBankruptcy.4.1) | [5 / 14](#fundsum) | [116,487](https://muratataturo.github.io/japan-law-as-code/#results/rule/fundsum) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/fundsum) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/fundsum) |
| [退職後の未払賃金の遅延利息](https://muratataturo.github.io/japan-law-as-code/#rule/paylate) | [賃金の支払の確保等に関する法律第6条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageSecurity.6.1) | [1 / 9](#paylate) | [46,248](https://muratataturo.github.io/japan-law-as-code/#results/rule/paylate) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/paylate) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/paylate) |
| [平均賃金を計算する3か月間](https://muratataturo.github.io/japan-law-as-code/#rule/avgspan) | [労働基準法第12条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.12.1) | [3 / 13](#avgspan) | [32,902](https://muratataturo.github.io/japan-law-as-code/#results/rule/avgspan) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/avgspan) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/avgspan) |
| [平均賃金に含めるもの](https://muratataturo.github.io/japan-law-as-code/#rule/wageitem) | [労働基準法第12条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.12.1) | [8 / 13](#wageitem) | [17](https://muratataturo.github.io/japan-law-as-code/#results/rule/wageitem) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wageitem) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wageitem) |
| [1日分の平均賃金](https://muratataturo.github.io/japan-law-as-code/#rule/avgwage) | [労働基準法第12条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.12.1) | [3 / 13](#avgwage) | [86,602](https://muratataturo.github.io/japan-law-as-code/#results/rule/avgwage) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/avgwage) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/avgwage) |
| [休業手当の支払額](https://muratataturo.github.io/japan-law-as-code/#rule/offamount) | [労働基準法第26条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.26.1) | [2 / 12](#offamount) | [18,465](https://muratataturo.github.io/japan-law-as-code/#results/rule/offamount) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/offamount) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/offamount) |
| [解雇予告手当の支払額](https://muratataturo.github.io/japan-law-as-code/#rule/fireamount) | [労働基準法第20条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.20.1) | [2 / 12](#fireamount) | [17,959](https://muratataturo.github.io/japan-law-as-code/#results/rule/fireamount) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/fireamount) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/fireamount) |
| [非常時の賃金の前払い](https://muratataturo.github.io/japan-law-as-code/#rule/advancepay) | [労働基準法第25条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.25.1) | [6 / 14](#advancepay) | [593](https://muratataturo.github.io/japan-law-as-code/#results/rule/advancepay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/advancepay) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/advancepay) |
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
| [子の看護等休暇の年齢上限](https://muratataturo.github.io/japan-law-as-code/#rule/nurseage) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第16条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_2.1) | [1 / 6](#nurseage) | [9,868](https://muratataturo.github.io/japan-law-as-code/#results/rule/nurseage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nurseage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nurseage) |
| [子の看護等休暇を取る理由](https://muratataturo.github.io/japan-law-as-code/#rule/nursecause) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第16条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_2.1) | [1 / 8](#nursecause) | [15](https://muratataturo.github.io/japan-law-as-code/#results/rule/nursecause) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nursecause) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nursecause) |
| [有期契約と育休の対象](https://muratataturo.github.io/japan-law-as-code/#rule/parententry) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第5条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.5.1) | [1 / 6](#parententry) | [18](https://muratataturo.github.io/japan-law-as-code/#results/rule/parententry) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parententry) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parententry) |
| [通常の育休の分割回数](https://muratataturo.github.io/japan-law-as-code/#rule/parentparts) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第5条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.5.2) | [1 / 6](#parentparts) | [112](https://muratataturo.github.io/japan-law-as-code/#results/rule/parentparts) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parentparts) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parentparts) |
| [育児休業の年齢別の最終日](https://muratataturo.github.io/japan-law-as-code/#rule/parentend) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第9条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.9.2) | [1 / 7](#parentend) | [438,304](https://muratataturo.github.io/japan-law-as-code/#results/rule/parentend) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parentend) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parentend) |
| [パパ・ママ育休プラスの最終日](https://muratataturo.github.io/japan-law-as-code/#rule/parentplus) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第9条の6第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.9_6.1) | [1 / 9](#parentplus) | [204,646](https://muratataturo.github.io/japan-law-as-code/#results/rule/parentplus) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parentplus) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parentplus) |
| [育休の申出日と開始予定日](https://muratataturo.github.io/japan-law-as-code/#rule/parentnotice) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第6条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.6.3) | [1 / 9](#parentnotice) | [65,762](https://muratataturo.github.io/japan-law-as-code/#results/rule/parentnotice) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parentnotice) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parentnotice) |
| [育児短時間勤務と所定労働時間](https://muratataturo.github.io/japan-law-as-code/#rule/shortshift) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第23条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.23.1) | [1 / 6](#shortshift) | [1,452](https://muratataturo.github.io/japan-law-as-code/#results/rule/shortshift) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/shortshift) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/shortshift) |
| [育児と両立できる働き方の選択肢](https://muratataturo.github.io/japan-law-as-code/#rule/flexwork) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第23条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.23_3.1) | [1 / 6](#flexwork) | [18](https://muratataturo.github.io/japan-law-as-code/#results/rule/flexwork) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/flexwork) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/flexwork) |
| [育児のテレワーク措置の日数](https://muratataturo.github.io/japan-law-as-code/#rule/flexremote) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律施行規則第75条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childcareRule.75_3.1) | [1 / 5](#flexremote) | [44](https://muratataturo.github.io/japan-law-as-code/#results/rule/flexremote) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/flexremote) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/flexremote) |
| [養育両立支援休暇の年日数](https://muratataturo.github.io/japan-law-as-code/#rule/flexdays) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律施行規則第75条の3第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childcareRule.75_3.4) | [1 / 5](#flexdays) | [379](https://muratataturo.github.io/japan-law-as-code/#results/rule/flexdays) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/flexdays) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/flexdays) |
| [育児・介護の残業免除の期間](https://muratataturo.github.io/japan-law-as-code/#rule/familyexempt) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第16条の8第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_8.2) | [1 / 6](#familyexempt) | [257](https://muratataturo.github.io/japan-law-as-code/#results/rule/familyexempt) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/familyexempt) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/familyexempt) |
| [育児・介護中の時間外労働の制限](https://muratataturo.github.io/japan-law-as-code/#rule/familyhours) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第17条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.17.1) | [2 / 8](#familyhours) | [41,784](https://muratataturo.github.io/japan-law-as-code/#results/rule/familyhours) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/familyhours) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/familyhours) |
| [育児・介護の深夜業制限](https://muratataturo.github.io/japan-law-as-code/#rule/familynight) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第19条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.19.2) | [2 / 6](#familynight) | [257](https://muratataturo.github.io/japan-law-as-code/#results/rule/familynight) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/familynight) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/familynight) |
| [育児休業の取得状況を公表する義務](https://muratataturo.github.io/japan-law-as-code/#rule/parentpublish) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第22条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.22_2.1) | [1 / 4](#parentpublish) | [10,009](https://muratataturo.github.io/japan-law-as-code/#results/rule/parentpublish) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parentpublish) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parentpublish) |
| [介護のための短時間勤務等の期間と回数](https://muratataturo.github.io/japan-law-as-code/#rule/careoptions) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律第23条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.23.3) | [1 / 6](#careoptions) | [14,428](https://muratataturo.github.io/japan-law-as-code/#results/rule/careoptions) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/careoptions) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/careoptions) |
| [40歳の介護制度の情報提供期間](https://muratataturo.github.io/japan-law-as-code/#rule/careinfo) | [育児休業、介護休業等育児又は家族介護を行う労働者の福祉に関する法律施行規則第69条の13第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childcareRule.69_13.1) | [1 / 6](#careinfo) | [87,671](https://muratataturo.github.io/japan-law-as-code/#results/rule/careinfo) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/careinfo) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/careinfo) |
| [雇止めの予告と30日前の期限](https://muratataturo.github.io/japan-law-as-code/#rule/termnotice) | [労働基準法第14条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.14.2) | [15 / 26](#termnotice) | [209](https://muratataturo.github.io/japan-law-as-code/#results/rule/termnotice) | [15](https://muratataturo.github.io/japan-law-as-code/#results/mutations/termnotice) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/termnotice) |
| [雇止めの理由証明書](https://muratataturo.github.io/japan-law-as-code/#rule/termletter) | [労働基準法第14条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.14.2) | [5 / 11](#termletter) | [122](https://muratataturo.github.io/japan-law-as-code/#results/rule/termletter) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/termletter) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/termletter) |
| [更新上限を新設・短縮する理由の説明](https://muratataturo.github.io/japan-law-as-code/#rule/termcap) | [労働基準法第14条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.14.2) | [4 / 9](#termcap) | [35](https://muratataturo.github.io/japan-law-as-code/#results/rule/termcap) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/termcap) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/termcap) |
| [更新する契約期間を長くする配慮](https://muratataturo.github.io/japan-law-as-code/#rule/termlong) | [労働基準法第14条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.14.2) | [5 / 10](#termlong) | [100](https://muratataturo.github.io/japan-law-as-code/#results/rule/termlong) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/termlong) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/termlong) |
| [雇止めと更新申込みの扱い](https://muratataturo.github.io/japan-law-as-code/#rule/termrenew) | [労働契約法第19条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/contract.19.1) | [6 / 14](#termrenew) | [112](https://muratataturo.github.io/japan-law-as-code/#results/rule/termrenew) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/termrenew) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/termrenew) |
| [懲戒による減給の上限](https://muratataturo.github.io/japan-law-as-code/#rule/wagecut) | [労働基準法第91条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.91.1) | [4 / 20](#wagecut) | [276,395](https://muratataturo.github.io/japan-law-as-code/#results/rule/wagecut) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wagecut) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wagecut) |
| [労働契約の違約金と賠償予定](https://muratataturo.github.io/japan-law-as-code/#rule/workpenalty) | [労働基準法第16条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.16.1) | [3 / 9](#workpenalty) | [19](https://muratataturo.github.io/japan-law-as-code/#results/rule/workpenalty) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/workpenalty) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/workpenalty) |
| [賃金の全額払いと控除](https://muratataturo.github.io/japan-law-as-code/#rule/paydeduct) | [労働基準法第24条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.24.1) | [4 / 11](#paydeduct) | [25](https://muratataturo.github.io/japan-law-as-code/#results/rule/paydeduct) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/paydeduct) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/paydeduct) |
| [賃金の毎月払いと一定期日](https://muratataturo.github.io/japan-law-as-code/#rule/paycycle) | [労働基準法第24条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.24.2) | [5 / 12](#paycycle) | [31](https://muratataturo.github.io/japan-law-as-code/#results/rule/paycycle) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/paycycle) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/paycycle) |
| [退職証明書に記載する事項](https://muratataturo.github.io/japan-law-as-code/#rule/exitproof) | [労働基準法第22条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.22.1) | [4 / 13](#exitproof) | [28](https://muratataturo.github.io/japan-law-as-code/#results/rule/exitproof) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/exitproof) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/exitproof) |
| [解雇予告後の理由の証明](https://muratataturo.github.io/japan-law-as-code/#rule/dismissproof) | [労働基準法第22条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.22.2) | [3 / 10](#dismissproof) | [23](https://muratataturo.github.io/japan-law-as-code/#results/rule/dismissproof) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/dismissproof) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/dismissproof) |
| [妊婦健診のための通院時間](https://muratataturo.github.io/japan-law-as-code/#rule/visitweeks) | [雇用の分野における男女の均等な機会及び待遇の確保等に関する法律第17条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/equality.17.1) | [7 / 12](#visitweeks) | [196](https://muratataturo.github.io/japan-law-as-code/#results/rule/visitweeks) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/visitweeks) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/visitweeks) |
| [妊娠中・出産後の解雇の特則](https://muratataturo.github.io/japan-law-as-code/#rule/pregend) | [雇用の分野における男女の均等な機会及び待遇の確保等に関する法律第9条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/equality.9.4) | [3 / 8](#pregend) | [23](https://muratataturo.github.io/japan-law-as-code/#results/rule/pregend) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pregend) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pregend) |
| [募集・配置などの性別による差別](https://muratataturo.github.io/japan-law-as-code/#rule/sexbias) | [雇用の分野における男女の均等な機会及び待遇の確保等に関する法律第5条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/equality.5.1) | [4 / 10](#sexbias) | [31](https://muratataturo.github.io/japan-law-as-code/#results/rule/sexbias) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sexbias) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sexbias) |
| [職場のパワハラに当たる3要素](https://muratataturo.github.io/japan-law-as-code/#rule/powercheck) | [労働施策の総合的な推進並びに労働者の雇用の安定及び職業生活の充実等に関する法律第31条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentMeasures.31.1) | [3 / 9](#powercheck) | [37](https://muratataturo.github.io/japan-law-as-code/#results/rule/powercheck) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/powercheck) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/powercheck) |
| [職場のカスハラに当たる3要素](https://muratataturo.github.io/japan-law-as-code/#rule/customercheck) | [労働施策の総合的な推進並びに労働者の雇用の安定及び職業生活の充実等に関する法律第33条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentMeasures.33.1) | [2 / 8](#customercheck) | [37](https://muratataturo.github.io/japan-law-as-code/#results/rule/customercheck) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/customercheck) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/customercheck) |
| [ハラスメント相談・事実の説明と不利益取扱い](https://muratataturo.github.io/japan-law-as-code/#rule/reportharm) | [労働施策の総合的な推進並びに労働者の雇用の安定及び職業生活の充実等に関する法律第31条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentMeasures.31.2) | [4 / 12](#reportharm) | [82](https://muratataturo.github.io/japan-law-as-code/#results/rule/reportharm) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/reportharm) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/reportharm) |
| [パート・有期の均等待遇](https://muratataturo.github.io/japan-law-as-code/#rule/equalpart) | [短時間労働者及び有期雇用労働者の雇用管理の改善等に関する法律第9条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/partTime.9.1) | [4 / 9](#equalpart) | [55](https://muratataturo.github.io/japan-law-as-code/#results/rule/equalpart) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/equalpart) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/equalpart) |
| [パート・有期の待遇差の説明](https://muratataturo.github.io/japan-law-as-code/#rule/explainpart) | [短時間労働者及び有期雇用労働者の雇用管理の改善等に関する法律第14条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/partTime.14.2) | [3 / 8](#explainpart) | [27](https://muratataturo.github.io/japan-law-as-code/#results/rule/explainpart) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/explainpart) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/explainpart) |
| [組合加入などを理由とする不利益取扱い](https://muratataturo.github.io/japan-law-as-code/#rule/unionharm) | [労働組合法第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/union.7.1) | [1 / 8](#unionharm) | [27](https://muratataturo.github.io/japan-law-as-code/#results/rule/unionharm) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/unionharm) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/unionharm) |
| [労働組合との団体交渉の拒否](https://muratataturo.github.io/japan-law-as-code/#rule/bargain) | [労働組合法第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/union.7.1) | [1 / 7](#bargain) | [19](https://muratataturo.github.io/japan-law-as-code/#results/rule/bargain) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/bargain) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/bargain) |
| [ストライキの直接無記名投票と過半数](https://muratataturo.github.io/japan-law-as-code/#rule/strikevote) | [労働組合法第5条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/union.5.2) | [4 / 13](#strikevote) | [252,544](https://muratataturo.github.io/japan-law-as-code/#results/rule/strikevote) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/strikevote) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/strikevote) |
| [仕事中のけがと労災の適用](https://muratataturo.github.io/japan-law-as-code/#rule/acccover) | [労働者災害補償保険法第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.7.1) | [5 / 9](#acccover) | [20](https://muratataturo.github.io/japan-law-as-code/#results/rule/acccover) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/acccover) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/acccover) |
| [通勤災害の経路と寄り道](https://muratataturo.github.io/japan-law-as-code/#rule/commuteway) | [労働者災害補償保険法第7条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.7.2) | [6 / 12](#commuteway) | [33](https://muratataturo.github.io/japan-law-as-code/#results/rule/commuteway) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/commuteway) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/commuteway) |
| [労災の治療費と病院への手続](https://muratataturo.github.io/japan-law-as-code/#rule/accmed) | [労働者災害補償保険法第13条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.13.1) | [5 / 10](#accmed) | [19](https://muratataturo.github.io/japan-law-as-code/#results/rule/accmed) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/accmed) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/accmed) |
| [労災の待期と休業日数](https://muratataturo.github.io/japan-law-as-code/#rule/accdays) | [労働者災害補償保険法第14条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.14.1) | [6 / 18](#accdays) | [14,724](https://muratataturo.github.io/japan-law-as-code/#results/rule/accdays) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/accdays) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/accdays) |
| [労災の休業給付と特別支給金の日額](https://muratataturo.github.io/japan-law-as-code/#rule/accpay) | [労働者災害補償保険法第14条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.14.1) | [3 / 11](#accpay) | [120,023](https://muratataturo.github.io/japan-law-as-code/#results/rule/accpay) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/accpay) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/accpay) |
| [月末締めの労災給付基礎日額](https://muratataturo.github.io/japan-law-as-code/#rule/accbase) | [労働者災害補償保険法第8条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.8.1) | [3 / 12](#accbase) | [50,044](https://muratataturo.github.io/japan-law-as-code/#results/rule/accbase) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/accbase) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/accbase) |
| [通勤災害の一部負担金](https://muratataturo.github.io/japan-law-as-code/#rule/acccharge) | [労働者災害補償保険法第22条の2第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.22_2.3) | [2 / 13](#acccharge) | [7,514](https://muratataturo.github.io/japan-law-as-code/#results/rule/acccharge) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/acccharge) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/acccharge) |
| [労災給付の請求時効](https://muratataturo.github.io/japan-law-as-code/#rule/accclaim) | [労働者災害補償保険法第42条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.42.1) | [8 / 12](#accclaim) | [14](https://muratataturo.github.io/japan-law-as-code/#results/rule/accclaim) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/accclaim) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/accclaim) |
| [労災申請と事業主の協力](https://muratataturo.github.io/japan-law-as-code/#rule/accassist) | [労働者災害補償保険法施行規則第23条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/accidentRules.23.2) | [3 / 7](#accassist) | [9](https://muratataturo.github.io/japan-law-as-code/#results/rule/accassist) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/accassist) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/accassist) |
| [労働者死傷病報告の時期](https://muratataturo.github.io/japan-law-as-code/#rule/injuryreport) | [労働安全衛生規則第97条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.97.1) | [3 / 15](#injuryreport) | [43,828](https://muratataturo.github.io/japan-law-as-code/#results/rule/injuryreport) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/injuryreport) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/injuryreport) |

### 暮らし

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [祝日と休日](https://muratataturo.github.io/japan-law-as-code/#rule/holiday) | [国民の祝日に関する法律第2条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/holiday.2.1) | [4 / 8](#holiday) | [2,196](https://muratataturo.github.io/japan-law-as-code/#results/rule/holiday) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/holiday) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/holiday) |
| [成年年齢](https://muratataturo.github.io/japan-law-as-code/#rule/adult) | [民法第4条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.4.1) | [2 / 7](#adult) | [14,619](https://muratataturo.github.io/japan-law-as-code/#results/rule/adult) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/adult) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/adult) |
| [民法の期間計算](https://muratataturo.github.io/japan-law-as-code/#rule/period) | [民法第140条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.140.1) | [2 / 10](#period) | [46,771](https://muratataturo.github.io/japan-law-as-code/#results/rule/period) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/period) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/period) |
| [出生届・死亡届](https://muratataturo.github.io/japan-law-as-code/#rule/registry) | [戸籍法第43条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/registry.43.1) | [2 / 6](#registry) | [2,933](https://muratataturo.github.io/japan-law-as-code/#results/rule/registry) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/registry) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/registry) |
| [婚姻適齢](https://muratataturo.github.io/japan-law-as-code/#rule/marriage) | [民法第731条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.731.1) | [2 / 6](#marriage) | [22,812](https://muratataturo.github.io/japan-law-as-code/#results/rule/marriage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/marriage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/marriage) |
| [住民票・除票の写しを請求する資格](https://muratataturo.github.io/japan-law-as-code/#rule/copyrequest) | [住民基本台帳法第12条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.12.1) | [6 / 19](#copyrequest) | [55](https://muratataturo.github.io/japan-law-as-code/#results/rule/copyrequest) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/copyrequest) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/copyrequest) |
| [住民票の続柄・本籍・個人番号の表示](https://muratataturo.github.io/japan-law-as-code/#rule/copyentry) | [住民基本台帳法第12条第5項](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.12.5) | [5 / 16](#copyentry) | [31](https://muratataturo.github.io/japan-law-as-code/#results/rule/copyentry) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/copyentry) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/copyentry) |
| [住民票の写しの広域交付](https://muratataturo.github.io/japan-law-as-code/#rule/copywide) | [住民基本台帳法第12条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.12_4.1) | [4 / 13](#copywide) | [26](https://muratataturo.github.io/japan-law-as-code/#results/rule/copywide) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/copywide) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/copywide) |
| [戸籍証明書の広域交付](https://muratataturo.github.io/japan-law-as-code/#rule/familywide) | [戸籍法第120条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/registry.120_2.1) | [5 / 16](#familywide) | [65](https://muratataturo.github.io/japan-law-as-code/#results/rule/familywide) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/familywide) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/familywide) |
| [飲酒の年齢制限](https://muratataturo.github.io/japan-law-as-code/#rule/alcohol) | [二十歳未満ノ者ノ飲酒ノ禁止ニ関スル法律第1条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/drinking.1.1) | [1 / 4](#alcohol) | [132](https://muratataturo.github.io/japan-law-as-code/#results/rule/alcohol) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/alcohol) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/alcohol) |
| [喫煙の年齢制限](https://muratataturo.github.io/japan-law-as-code/#rule/tobacco) | [二十歳未満ノ者ノ喫煙ノ禁止ニ関スル法律第1条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/smoking.1.1) | [1 / 4](#tobacco) | [132](https://muratataturo.github.io/japan-law-as-code/#results/rule/tobacco) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/tobacco) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/tobacco) |
| [住所・氏名の変更登記](https://muratataturo.github.io/japan-law-as-code/#rule/landname) | [不動産登記法第76条の5第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/property.76_5.1) | [1 / 6](#landname) | [3,846](https://muratataturo.github.io/japan-law-as-code/#results/rule/landname) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/landname) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/landname) |
| [転入届の期限](https://muratataturo.github.io/japan-law-as-code/#rule/movein) | [住民基本台帳法第22条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.22.1) | [1 / 6](#movein) | [3,846](https://muratataturo.github.io/japan-law-as-code/#results/rule/movein) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/movein) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/movein) |
| [転居届の期限](https://muratataturo.github.io/japan-law-as-code/#rule/movewithin) | [住民基本台帳法第23条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.23.1) | [1 / 6](#movewithin) | [3,846](https://muratataturo.github.io/japan-law-as-code/#results/rule/movewithin) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/movewithin) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/movewithin) |
| [転出届の事前届出](https://muratataturo.github.io/japan-law-as-code/#rule/moveout) | [住民基本台帳法第24条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.24.1) | [1 / 6](#moveout) | [113,256](https://muratataturo.github.io/japan-law-as-code/#results/rule/moveout) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/moveout) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/moveout) |
| [世帯変更届の期限](https://muratataturo.github.io/japan-law-as-code/#rule/household) | [住民基本台帳法第25条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.25.1) | [1 / 6](#household) | [3,846](https://muratataturo.github.io/japan-law-as-code/#results/rule/household) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/household) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/household) |
| [小中学校の入学年度と義務教育の終期](https://muratataturo.github.io/japan-law-as-code/#rule/schoolstart) | [学校教育法第17条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/school.17.1) | [1 / 6](#schoolstart) | [146,103](https://muratataturo.github.io/japan-law-as-code/#results/rule/schoolstart) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/schoolstart) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/schoolstart) |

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
| [相続放棄の熟慮期間](https://muratataturo.github.io/japan-law-as-code/#rule/renounce) | [民法第915条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.915.1) | [1 / 6](#renounce) | [3,846](https://muratataturo.github.io/japan-law-as-code/#results/rule/renounce) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renounce) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renounce) |
| [遺留分侵害額請求の期間](https://muratataturo.github.io/japan-law-as-code/#rule/legitime) | [民法第1048条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.1048.1) | [1 / 7](#legitime) | [38,384](https://muratataturo.github.io/japan-law-as-code/#results/rule/legitime) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/legitime) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/legitime) |
| [相続登記の申請期限](https://muratataturo.github.io/japan-law-as-code/#rule/landheir) | [不動産登記法第76条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/property.76_2.1) | [1 / 6](#landheir) | [26,872](https://muratataturo.github.io/japan-law-as-code/#results/rule/landheir) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/landheir) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/landheir) |
| [遺産分割後の追加登記](https://muratataturo.github.io/japan-law-as-code/#rule/landdivide) | [不動産登記法第76条の2第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/property.76_2.2) | [1 / 7](#landdivide) | [7,683](https://muratataturo.github.io/japan-law-as-code/#results/rule/landdivide) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/landdivide) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/landdivide) |
| [基礎控除後の課税遺産総額](https://muratataturo.github.io/japan-law-as-code/#rule/estateprice) | [相続税法第15条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.15.1) | [1 / 9](#estateprice) | [736](https://muratataturo.github.io/japan-law-as-code/#results/rule/estateprice) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/estateprice) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/estateprice) |
| [死亡保険金の非課税枠](https://muratataturo.github.io/japan-law-as-code/#rule/lifeallowance) | [相続税法第12条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.12.1) | [1 / 9](#lifeallowance) | [1,660](https://muratataturo.github.io/japan-law-as-code/#results/rule/lifeallowance) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lifeallowance) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lifeallowance) |
| [死亡退職金の非課税枠](https://muratataturo.github.io/japan-law-as-code/#rule/deathpay) | [相続税法第12条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.12.1) | [2 / 9](#deathpay) | [1,660](https://muratataturo.github.io/japan-law-as-code/#results/rule/deathpay) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/deathpay) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/deathpay) |
| [相続税の未成年者控除](https://muratataturo.github.io/japan-law-as-code/#rule/minorcredit) | [相続税法第19条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19_3.1) | [1 / 7](#minorcredit) | [136](https://muratataturo.github.io/japan-law-as-code/#results/rule/minorcredit) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/minorcredit) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/minorcredit) |
| [相続税の障害者控除](https://muratataturo.github.io/japan-law-as-code/#rule/disabilitycredit) | [相続税法第19条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19_4.1) | [1 / 8](#disabilitycredit) | [265](https://muratataturo.github.io/japan-law-as-code/#results/rule/disabilitycredit) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/disabilitycredit) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/disabilitycredit) |
| [配偶者の税額軽減の範囲](https://muratataturo.github.io/japan-law-as-code/#rule/spousecap) | [相続税法第19条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19_2.1) | [1 / 9](#spousecap) | [52,242](https://muratataturo.github.io/japan-law-as-code/#results/rule/spousecap) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/spousecap) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/spousecap) |
| [相続税額の2割加算](https://muratataturo.github.io/japan-law-as-code/#rule/surcharge) | [相続税法第18条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.18.1) | [1 / 8](#surcharge) | [15](https://muratataturo.github.io/japan-law-as-code/#results/rule/surcharge) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/surcharge) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/surcharge) |
| [相続税で引ける葬式費用](https://muratataturo.github.io/japan-law-as-code/#rule/funeral) | [相続税法第13条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.13.1) | [1 / 8](#funeral) | [15](https://muratataturo.github.io/japan-law-as-code/#results/rule/funeral) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/funeral) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/funeral) |
| [墓地・仏壇などの相続税](https://muratataturo.github.io/japan-law-as-code/#rule/ritualasset) | [相続税法第12条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.12.1) | [1 / 6](#ritualasset) | [11](https://muratataturo.github.io/japan-law-as-code/#results/rule/ritualasset) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/ritualasset) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/ritualasset) |
| [生前贈与の加算対象期間](https://muratataturo.github.io/japan-law-as-code/#rule/giftperiod) | [相続税法第19条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19.1) | [1 / 9](#giftperiod) | [4,392](https://muratataturo.github.io/japan-law-as-code/#results/rule/giftperiod) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/giftperiod) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/giftperiod) |
| [暦年贈与の相続税への加算額](https://muratataturo.github.io/japan-law-as-code/#rule/giftadd) | [相続税法第19条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19.1) | [1 / 8](#giftadd) | [8,587](https://muratataturo.github.io/japan-law-as-code/#results/rule/giftadd) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/giftadd) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/giftadd) |

### 税金

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [所得税の累進税率](https://muratataturo.github.io/japan-law-as-code/#rule/income) | [所得税法第89条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.89.1) | [1 / 7](#income) | [330,010](https://muratataturo.github.io/japan-law-as-code/#results/rule/income) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/income) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/income) |
| [贈与税の暦年課税](https://muratataturo.github.io/japan-law-as-code/#rule/gift) | [租税特別措置法第70条の2の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/special.70_2_4.1) | [4 / 8](#gift) | [105,017](https://muratataturo.github.io/japan-law-as-code/#results/rule/gift) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/gift) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/gift) |
| [転居した年の個人住民税の課税先](https://muratataturo.github.io/japan-law-as-code/#rule/resplace) | [地方税法第318条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.318.1) | [1 / 7](#resplace) | [2,094](https://muratataturo.github.io/japan-law-as-code/#results/rule/resplace) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/resplace) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/resplace) |
| [住民税の普通徴収の各期額](https://muratataturo.github.io/japan-law-as-code/#rule/resbill) | [地方税法第320条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.320.1) | [3 / 9](#resbill) | [60,015](https://muratataturo.github.io/japan-law-as-code/#results/rule/resbill) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/resbill) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/resbill) |
| [給与天引きの住民税の月額](https://muratataturo.github.io/japan-law-as-code/#rule/respay) | [地方税法第321条の5第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_5.1) | [2 / 8](#respay) | [60,015](https://muratataturo.github.io/japan-law-as-code/#results/rule/respay) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/respay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/respay) |
| [年金から引く住民税の本徴収額](https://muratataturo.github.io/japan-law-as-code/#rule/respension) | [地方税法第321条の7の8第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_8.2) | [2 / 8](#respension) | [48,001](https://muratataturo.github.io/japan-law-as-code/#results/rule/respension) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/respension) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/respension) |
| [退職時の住民税の一括徴収](https://muratataturo.github.io/japan-law-as-code/#rule/resexit) | [地方税法第321条の5第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_5.2) | [1 / 10](#resexit) | [60,023](https://muratataturo.github.io/japan-law-as-code/#results/rule/resexit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/resexit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/resexit) |
| [通常の医療費控除の金額](https://muratataturo.github.io/japan-law-as-code/#rule/medcost) | [所得税法第73条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.1) | [1 / 16](#medcost) | [7,952](https://muratataturo.github.io/japan-law-as-code/#results/rule/medcost) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/medcost) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/medcost) |
| [医療費ごとの保険金と差引額](https://muratataturo.github.io/japan-law-as-code/#rule/mednet) | [所得税法第73条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.1) | [2 / 9](#mednet) | [8,251](https://muratataturo.github.io/japan-law-as-code/#results/rule/mednet) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/mednet) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/mednet) |
| [セルフメディケーション税制の控除額](https://muratataturo.github.io/japan-law-as-code/#rule/medotc) | [租税特別措置法第41条の17第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/special.41_17.1) | [2 / 13](#medotc) | [100,254](https://muratataturo.github.io/japan-law-as-code/#results/rule/medotc) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/medotc) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/medotc) |
| [医療費控除の明細書と領収書の保存](https://muratataturo.github.io/japan-law-as-code/#rule/medfile) | [所得税法第120条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.120.4) | [2 / 7](#medfile) | [9](https://muratataturo.github.io/japan-law-as-code/#results/rule/medfile) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/medfile) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/medfile) |
| [医療費控除に含める通院費](https://muratataturo.github.io/japan-law-as-code/#rule/medvisit) | [所得税法第73条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.2) | [3 / 10](#medvisit) | [110](https://muratataturo.github.io/japan-law-as-code/#results/rule/medvisit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/medvisit) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/medvisit) |
| [医療費控除の対象となる薬・歯列矯正・入院費](https://muratataturo.github.io/japan-law-as-code/#rule/meditem) | [所得税法第73条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.2) | [5 / 13](#meditem) | [31](https://muratataturo.github.io/japan-law-as-code/#results/rule/meditem) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/meditem) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/meditem) |
| [医療費通知と実際に支払った医療費](https://muratataturo.github.io/japan-law-as-code/#rule/mednotice) | [所得税法第73条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.1) | [1 / 7](#mednotice) | [8,251](https://muratataturo.github.io/japan-law-as-code/#results/rule/mednotice) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/mednotice) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/mednotice) |
| [住民税の年税額と内訳の照合](https://muratataturo.github.io/japan-law-as-code/#rule/resmatch) | [地方税法第321条の7の5第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_5.1) | [1 / 10](#resmatch) | [974](https://muratataturo.github.io/japan-law-as-code/#results/rule/resmatch) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/resmatch) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/resmatch) |
| [住民税の年金天引き初年度の5回分](https://muratataturo.github.io/japan-law-as-code/#rule/resstart) | [地方税法第321条の7の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_2.1) | [2 / 11](#resstart) | [65,013](https://muratataturo.github.io/japan-law-as-code/#results/rule/resstart) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/resstart) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/resstart) |
| [年金から引く住民税の仮徴収額](https://muratataturo.github.io/japan-law-as-code/#rule/resprior) | [地方税法第321条の7の8第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_8.1) | [1 / 9](#resprior) | [42,011](https://muratataturo.github.io/japan-law-as-code/#results/rule/resprior) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/resprior) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/resprior) |
| [住民税を年金から引く主な条件](https://muratataturo.github.io/japan-law-as-code/#rule/resqual) | [地方税法第321条の7の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_2.1) | [3 / 14](#resqual) | [33,032](https://muratataturo.github.io/japan-law-as-code/#results/rule/resqual) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/resqual) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/resqual) |
| [転出後の住民税の年金天引き](https://muratataturo.github.io/japan-law-as-code/#rule/resmove) | [地方税法第321条の7の9第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_9.1) | [2 / 6](#resmove) | [11](https://muratataturo.github.io/japan-law-as-code/#results/rule/resmove) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/resmove) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/resmove) |
| [年金の住民税額変更後の本徴収](https://muratataturo.github.io/japan-law-as-code/#rule/resadjust) | [地方税法施行令第48条の9の15第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTaxOrder.48_9_15.1) | [4 / 14](#resadjust) | [70,493](https://muratataturo.github.io/japan-law-as-code/#results/rule/resadjust) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/resadjust) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/resadjust) |
| [準確定申告期限](https://muratataturo.github.io/japan-law-as-code/#rule/lastreturn) | [所得税法第125条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.125.1) | [1 / 6](#lastreturn) | [3,846](https://muratataturo.github.io/japan-law-as-code/#results/rule/lastreturn) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lastreturn) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lastreturn) |
| [相続税の申告期限](https://muratataturo.github.io/japan-law-as-code/#rule/estatefile) | [相続税法第27条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.27.1) | [1 / 6](#estatefile) | [3,846](https://muratataturo.github.io/japan-law-as-code/#results/rule/estatefile) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/estatefile) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/estatefile) |
| [贈与税の申告期間](https://muratataturo.github.io/japan-law-as-code/#rule/giftfile) | [相続税法第28条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.28.1) | [1 / 6](#giftfile) | [16](https://muratataturo.github.io/japan-law-as-code/#results/rule/giftfile) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/giftfile) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/giftfile) |
| [給与所得者の確定申告不要制度](https://muratataturo.github.io/japan-law-as-code/#rule/payfile) | [所得税法第121条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.121.1) | [13 / 23](#payfile) | [65,842](https://muratataturo.github.io/japan-law-as-code/#results/rule/payfile) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/payfile) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/payfile) |
| [公的年金等の確定申告不要制度](https://muratataturo.github.io/japan-law-as-code/#rule/pensionfile) | [所得税法第121条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.121.3) | [6 / 11](#pensionfile) | [40,626](https://muratataturo.github.io/japan-law-as-code/#results/rule/pensionfile) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pensionfile) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pensionfile) |
| [給与や副業がある人の住民税申告](https://muratataturo.github.io/japan-law-as-code/#rule/townfile) | [地方税法第317条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.317_2.1) | [2 / 10](#townfile) | [33](https://muratataturo.github.io/japan-law-as-code/#results/rule/townfile) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/townfile) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/townfile) |
| [12月の年末調整の対象](https://muratataturo.github.io/japan-law-as-code/#rule/yearadjust) | [所得税法第190条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.190.1) | [8 / 12](#yearadjust) | [36,034](https://muratataturo.github.io/japan-law-as-code/#results/rule/yearadjust) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/yearadjust) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/yearadjust) |
| [ふるさと納税のワンストップ特例](https://muratataturo.github.io/japan-law-as-code/#rule/onestop) | [地方税法附則第7条第8項](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.root_7.8) | [5 / 12](#onestop) | [50,018](https://muratataturo.github.io/japan-law-as-code/#results/rule/onestop) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/onestop) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/onestop) |
| [副業の雑所得と必要経費](https://muratataturo.github.io/japan-law-as-code/#rule/sideprofit) | [所得税法第35条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.35.2) | [5 / 13](#sideprofit) | [17,041](https://muratataturo.github.io/japan-law-as-code/#results/rule/sideprofit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sideprofit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sideprofit) |
| [所得税の確定申告期間と納期限](https://muratataturo.github.io/japan-law-as-code/#rule/fileday) | [所得税法第120条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.120.1) | [4 / 11](#fileday) | [33](https://muratataturo.github.io/japan-law-as-code/#results/rule/fileday) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/fileday) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/fileday) |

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
| [継続サービスの期間と金額](https://muratataturo.github.io/japan-law-as-code/#rule/svcqual) | [特定商取引に関する法律第41条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.41.1) | [5 / 15](#svcqual) | [39,377](https://muratataturo.github.io/japan-law-as-code/#results/rule/svcqual) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/svcqual) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/svcqual) |
| [継続サービスの中途解約の可否](https://muratataturo.github.io/japan-law-as-code/#rule/svcquit) | [特定商取引に関する法律第49条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.49.1) | [2 / 10](#svcquit) | [35](https://muratataturo.github.io/japan-law-as-code/#results/rule/svcquit) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/svcquit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/svcquit) |
| [継続サービスの解約料の上限](https://muratataturo.github.io/japan-law-as-code/#rule/svcfee) | [特定商取引に関する法律第49条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.49.2) | [14 / 24](#svcfee) | [98,952](https://muratataturo.github.io/japan-law-as-code/#results/rule/svcfee) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/svcfee) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/svcfee) |
| [継続サービスの関連商品の解除](https://muratataturo.github.io/japan-law-as-code/#rule/svcgoods) | [特定商取引に関する法律第48条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.48.2) | [3 / 12](#svcgoods) | [71](https://muratataturo.github.io/japan-law-as-code/#results/rule/svcgoods) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/svcgoods) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/svcgoods) |
| [訪問販売の取引場所](https://muratataturo.github.io/japan-law-as-code/#rule/visitkind) | [特定商取引に関する法律第2条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.2.1) | [3 / 10](#visitkind) | [58](https://muratataturo.github.io/japan-law-as-code/#results/rule/visitkind) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/visitkind) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/visitkind) |
| [少額の現金取引の例外](https://muratataturo.github.io/japan-law-as-code/#rule/cashsale) | [特定商取引に関する法律第26条第5項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.26.5) | [3 / 10](#cashsale) | [72,013](https://muratataturo.github.io/japan-law-as-code/#results/rule/cashsale) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cashsale) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cashsale) |
| [クーリング・オフの通知方法](https://muratataturo.github.io/japan-law-as-code/#rule/coolnotice) | [特定商取引に関する法律第9条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.9.2) | [3 / 9](#coolnotice) | [40](https://muratataturo.github.io/japan-law-as-code/#results/rule/coolnotice) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/coolnotice) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/coolnotice) |
| [クーリング・オフ後の費用](https://muratataturo.github.io/japan-law-as-code/#rule/coolcost) | [特定商取引に関する法律第9条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.9.4) | [4 / 12](#coolcost) | [40](https://muratataturo.github.io/japan-law-as-code/#results/rule/coolcost) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/coolcost) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/coolcost) |
| [一方的に届いた商品の返還請求](https://muratataturo.github.io/japan-law-as-code/#rule/unordered) | [特定商取引に関する法律第59条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.59.1) | [2 / 12](#unordered) | [71](https://muratataturo.github.io/japan-law-as-code/#results/rule/unordered) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/unordered) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/unordered) |

### 雇用保険

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [雇用保険の資格取得届の期限](https://muratataturo.github.io/japan-law-as-code/#rule/jobenter) | [雇用保険法施行規則第6条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.6.1) | [4 / 15](#jobenter) | [2,201](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobenter) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobenter) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobenter) |
| [雇用保険の資格喪失届の期限](https://muratataturo.github.io/japan-law-as-code/#rule/jobexit) | [雇用保険法施行規則第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.7.1) | [5 / 17](#jobexit) | [4,394](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobexit) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobexit) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobexit) |
| [雇用保険の転勤届の期限と提出先](https://muratataturo.github.io/japan-law-as-code/#rule/jobshift) | [雇用保険法施行規則第13条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.13.1) | [3 / 15](#jobshift) | [2,203](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobshift) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobshift) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobshift) |
| [離職票のための離職証明書の添付と後日の請求](https://muratataturo.github.io/japan-law-as-code/#rule/jobletter) | [雇用保険法施行規則第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.7.1) | [4 / 13](#jobletter) | [180](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobletter) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobletter) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobletter) |
| [雇用保険の加入条件](https://muratataturo.github.io/japan-law-as-code/#rule/jobcover) | [雇用保険法第6条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.6.1) | [1 / 6](#jobcover) | [226,878](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobcover) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobcover) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobcover) |
| [被保険者期間の1か月](https://muratataturo.github.io/japan-law-as-code/#rule/jobmonth) | [雇用保険法第14条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.14.1) | [1 / 8](#jobmonth) | [384,079](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobmonth) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobmonth) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobmonth) |
| [失業給付の受給資格期間](https://muratataturo.github.io/japan-law-as-code/#rule/jobqual) | [雇用保険法第13条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.13.1) | [1 / 8](#jobqual) | [665](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobqual) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobqual) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobqual) |
| [基本手当の待期](https://muratataturo.github.io/japan-law-as-code/#rule/jobwait) | [雇用保険法第21条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.21.1) | [1 / 5](#jobwait) | [1,468](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobwait) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobwait) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobwait) |
| [基本手当の所定給付日数](https://muratataturo.github.io/japan-law-as-code/#rule/jobdays) | [雇用保険法第22条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.22.1) | [2 / 8](#jobdays) | [25,953](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobdays) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobdays) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobdays) |
| [高年齢求職者給付金](https://muratataturo.github.io/japan-law-as-code/#rule/jobsenior) | [雇用保険法第37条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.37_4.1) | [1 / 6](#jobsenior) | [42,105](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobsenior) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobsenior) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobsenior) |
| [雇用保険の基本手当日額](https://muratataturo.github.io/japan-law-as-code/#rule/jobdaily) | [雇用保険法第16条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.16.1) | [18 / 54](#jobdaily) | [152,281](https://muratataturo.github.io/japan-law-as-code/#results/rule/jobdaily) | [28](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jobdaily) | [25](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jobdaily) |
| [再就職手当の金額と支給率](https://muratataturo.github.io/japan-law-as-code/#rule/rejob) | [雇用保険法第56条の3第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.56_3.3) | [3 / 44](#rejob) | [128,650](https://muratataturo.github.io/japan-law-as-code/#results/rule/rejob) | [23](https://muratataturo.github.io/japan-law-as-code/#results/mutations/rejob) | [22](https://muratataturo.github.io/japan-law-as-code/#results/proofs/rejob) |
| [育児・介護休業給付の加入月数](https://muratataturo.github.io/japan-law-as-code/#rule/benefitqual) | [雇用保険法第61条の7第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_7.1) | [1 / 6](#benefitqual) | [94](https://muratataturo.github.io/japan-law-as-code/#results/rule/benefitqual) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/benefitqual) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/benefitqual) |
| [育児休業給付の年齢による最終日](https://muratataturo.github.io/japan-law-as-code/#rule/benefitend) | [雇用保険法第61条の7第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_7.1) | [1 / 6](#benefitend) | [35,076](https://muratataturo.github.io/japan-law-as-code/#results/rule/benefitend) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/benefitend) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/benefitend) |
| [育児・介護休業給付の支給日数](https://muratataturo.github.io/japan-law-as-code/#rule/benefitdays) | [雇用保険法第61条の7第6項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_7.6) | [1 / 7](#benefitdays) | [24,172](https://muratataturo.github.io/japan-law-as-code/#results/rule/benefitdays) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/benefitdays) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/benefitdays) |
| [育休給付と休業中の就業時間](https://muratataturo.github.io/japan-law-as-code/#rule/childwork) | [雇用保険法施行規則第101条の22第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_22.1) | [1 / 7](#childwork) | [425](https://muratataturo.github.io/japan-law-as-code/#results/rule/childwork) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childwork) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childwork) |
| [出生時育児休業給付の就業上限](https://muratataturo.github.io/japan-law-as-code/#rule/birthwork) | [雇用保険法施行規則第101条の31第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_31.1) | [1 / 9](#birthwork) | [11,496](https://muratataturo.github.io/japan-law-as-code/#results/rule/birthwork) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/birthwork) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/birthwork) |
| [介護休業給付の就業日数](https://muratataturo.github.io/japan-law-as-code/#rule/carework) | [雇用保険法施行規則第101条の16第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_16.1) | [1 / 6](#carework) | [1,104](https://muratataturo.github.io/japan-law-as-code/#results/rule/carework) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/carework) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/carework) |
| [育児休業給付金の金額](https://muratataturo.github.io/japan-law-as-code/#rule/leavepay) | [雇用保険法第61条の7第6項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_7.6) | [3 / 11](#leavepay) | [42,793](https://muratataturo.github.io/japan-law-as-code/#results/rule/leavepay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/leavepay) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/leavepay) |
| [出生時育児休業給付金の金額](https://muratataturo.github.io/japan-law-as-code/#rule/birthpay) | [雇用保険法第61条の8第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_8.4) | [2 / 7](#birthpay) | [3,254](https://muratataturo.github.io/japan-law-as-code/#results/rule/birthpay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/birthpay) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/birthpay) |
| [出生後休業支援給付金の上乗せ](https://muratataturo.github.io/japan-law-as-code/#rule/supportpay) | [雇用保険法第61条の10第6項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_10.6) | [1 / 7](#supportpay) | [4,410](https://muratataturo.github.io/japan-law-as-code/#results/rule/supportpay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/supportpay) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/supportpay) |
| [介護休業給付金の金額](https://muratataturo.github.io/japan-law-as-code/#rule/carepay) | [雇用保険法第61条の4第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_4.4) | [1 / 6](#carepay) | [3,584](https://muratataturo.github.io/japan-law-as-code/#results/rule/carepay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/carepay) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/carepay) |
| [育児時短就業給付金の金額](https://muratataturo.github.io/japan-law-as-code/#rule/shortpay) | [雇用保険法第61条の12第6項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_12.6) | [3 / 10](#shortpay) | [48,190](https://muratataturo.github.io/japan-law-as-code/#results/rule/shortpay) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/shortpay) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/shortpay) |
| [初回の育児休業給付の申請期限](https://muratataturo.github.io/japan-law-as-code/#rule/leavefile) | [雇用保険法施行規則第101条の30第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_30.1) | [1 / 7](#leavefile) | [2,200](https://muratataturo.github.io/japan-law-as-code/#results/rule/leavefile) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/leavefile) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/leavefile) |
| [介護休業給付の申請期限](https://muratataturo.github.io/japan-law-as-code/#rule/carefile) | [雇用保険法施行規則第101条の19第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_19.1) | [1 / 6](#carefile) | [2,200](https://muratataturo.github.io/japan-law-as-code/#results/rule/carefile) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/carefile) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/carefile) |

### 社会保険

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [健康保険・厚生年金の資格取得届の期間](https://muratataturo.github.io/japan-law-as-code/#rule/hirein) | [健康保険法施行規則第24条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/healthRules.24.1) | [3 / 13](#hirein) | [5,488](https://muratataturo.github.io/japan-law-as-code/#results/rule/hirein) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/hirein) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/hirein) |
| [健康保険・厚生年金の資格喪失日と届出期間](https://muratataturo.github.io/japan-law-as-code/#rule/hireout) | [健康保険法施行規則第29条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/healthRules.29.1) | [4 / 14](#hireout) | [10,968](https://muratataturo.github.io/japan-law-as-code/#results/rule/hireout) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/hireout) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/hireout) |
| [育休中の月額保険料の免除](https://muratataturo.github.io/japan-law-as-code/#rule/leavepremium) | [健康保険法第159条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.159.1) | [1 / 9](#leavepremium) | [24,901](https://muratataturo.github.io/japan-law-as-code/#results/rule/leavepremium) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/leavepremium) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/leavepremium) |
| [育休中の賞与保険料の免除](https://muratataturo.github.io/japan-law-as-code/#rule/leavebonus) | [厚生年金保険法第81条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.81_2.1) | [1 / 8](#leavebonus) | [98,837](https://muratataturo.github.io/japan-law-as-code/#results/rule/leavebonus) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/leavebonus) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/leavebonus) |
| [産休中の保険料の免除](https://muratataturo.github.io/japan-law-as-code/#rule/motherpremium) | [健康保険法第159条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.159_3.1) | [1 / 5](#motherpremium) | [24,901](https://muratataturo.github.io/japan-law-as-code/#results/rule/motherpremium) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/motherpremium) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/motherpremium) |
| [養育期間の年金特例を遡れる月](https://muratataturo.github.io/japan-law-as-code/#rule/carepension) | [厚生年金保険法第26条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.26.1) | [1 / 7](#carepension) | [22,705](https://muratataturo.github.io/japan-law-as-code/#results/rule/carepension) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/carepension) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/carepension) |

### 道路交通

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [積載物の長さと前後へのはみ出し](https://muratataturo.github.io/japan-law-as-code/#rule/loadlength) | [道路交通法施行令第22条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.22.1) | [4 / 16](#loadlength) | [50,149](https://muratataturo.github.io/japan-law-as-code/#results/rule/loadlength) | [9](https://muratataturo.github.io/japan-law-as-code/#results/mutations/loadlength) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/loadlength) |
| [積載物の幅と左右へのはみ出し](https://muratataturo.github.io/japan-law-as-code/#rule/loadwidth) | [道路交通法施行令第22条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.22.1) | [4 / 16](#loadwidth) | [50,149](https://muratataturo.github.io/japan-law-as-code/#results/rule/loadwidth) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/loadwidth) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/loadwidth) |
| [積載物の高さと積む場所の地上高](https://muratataturo.github.io/japan-law-as-code/#rule/loadheight) | [道路交通法施行令第22条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.22.1) | [4 / 15](#loadheight) | [32,131](https://muratataturo.github.io/japan-law-as-code/#results/rule/loadheight) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/loadheight) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/loadheight) |
| [積載物の重量と最大積載量](https://muratataturo.github.io/japan-law-as-code/#rule/loadmass) | [道路交通法第57条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.57.1) | [1 / 18](#loadmass) | [25,030](https://muratataturo.github.io/japan-law-as-code/#results/rule/loadmass) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/loadmass) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/loadmass) |
| [車庫証明・軽の届出と路上保管の適用地域](https://muratataturo.github.io/japan-law-as-code/#rule/garagearea) | [自動車の保管場所の確保等に関する法律施行令附則第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/storageOrder.root_body.2) | [5 / 14](#garagearea) | [852](https://muratataturo.github.io/japan-law-as-code/#results/rule/garagearea) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/garagearea) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/garagearea) |
| [道路を車庫にする行為と長時間駐車](https://muratataturo.github.io/japan-law-as-code/#rule/roadtime) | [自動車の保管場所の確保等に関する法律第11条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/storage.11.2) | [4 / 17](#roadtime) | [145,882](https://muratataturo.github.io/japan-law-as-code/#results/rule/roadtime) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/roadtime) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/roadtime) |
| [車庫の距離と保管場所の要件](https://muratataturo.github.io/japan-law-as-code/#rule/garagefit) | [自動車の保管場所の確保等に関する法律施行令第1条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/storageOrder.1.1) | [4 / 14](#garagefit) | [4,636](https://muratataturo.github.io/japan-law-as-code/#results/rule/garagefit) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/garagefit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/garagefit) |
| [登録車の車庫証明と車庫だけの変更](https://muratataturo.github.io/japan-law-as-code/#rule/garageproof) | [自動車の保管場所の確保等に関する法律第4条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/storage.4.1) | [4 / 12](#garageproof) | [172](https://muratataturo.github.io/japan-law-as-code/#results/rule/garageproof) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/garageproof) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/garageproof) |
| [軽自動車の保管場所届出](https://muratataturo.github.io/japan-law-as-code/#rule/garagekei) | [自動車の保管場所の確保等に関する法律第5条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/storage.5.1) | [3 / 12](#garagekei) | [132](https://muratataturo.github.io/japan-law-as-code/#results/rule/garagekei) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/garagekei) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/garagekei) |
| [放置違反金の金額](https://muratataturo.github.io/japan-law-as-code/#rule/parkamount) | [道路交通法施行令第17条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.17_3.1) | [15 / 20](#parkamount) | [53](https://muratataturo.github.io/japan-law-as-code/#results/rule/parkamount) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parkamount) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parkamount) |
| [放置車両確認標章の翌日から30日目](https://muratataturo.github.io/japan-law-as-code/#rule/parkday) | [道路交通法第51条の4第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_4.4) | [1 / 11](#parkday) | [64,304](https://muratataturo.github.io/japan-law-as-code/#results/rule/parkday) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parkday) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parkday) |
| [放置駐車による車両使用制限の回数基準](https://muratataturo.github.io/japan-law-as-code/#rule/parkuse) | [道路交通法第75条の2第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_2.2) | [3 / 14](#parkuse) | [90,075](https://muratataturo.github.io/japan-law-as-code/#results/rule/parkuse) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parkuse) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parkuse) |
| [放置違反金の返還・還付](https://muratataturo.github.io/japan-law-as-code/#rule/parkcredit) | [道路交通法第51条の4第16項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_4.16) | [1 / 10](#parkcredit) | [35](https://muratataturo.github.io/japan-law-as-code/#results/rule/parkcredit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parkcredit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parkcredit) |
| [駐車監視員資格者証の交付条件](https://muratataturo.github.io/japan-law-as-code/#rule/wardencard) | [道路交通法第51条の13第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_13.1) | [2 / 14](#wardencard) | [10,175](https://muratataturo.github.io/japan-law-as-code/#results/rule/wardencard) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wardencard) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wardencard) |
| [駐車監視員の認定審査と経歴](https://muratataturo.github.io/japan-law-as-code/#rule/wardencareer) | [確認事務の委託の手続等に関する規則第10条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/enforcement.10.1) | [2 / 11](#wardencareer) | [417](https://muratataturo.github.io/japan-law-as-code/#results/rule/wardencareer) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wardencareer) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wardencareer) |
| [駐車監視員の資格者証・修了証明書・認定書の手続](https://muratataturo.github.io/japan-law-as-code/#rule/wardendoc) | [確認事務の委託の手続等に関する規則第13条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/enforcement.13.2) | [3 / 11](#wardendoc) | [32](https://muratataturo.github.io/japan-law-as-code/#results/rule/wardendoc) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wardendoc) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wardendoc) |
| [駐車監視員の選任・表示と携帯義務](https://muratataturo.github.io/japan-law-as-code/#rule/wardenwork) | [道路交通法第51条の12第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_12.3) | [1 / 11](#wardenwork) | [1,296](https://muratataturo.github.io/japan-law-as-code/#results/rule/wardenwork) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wardenwork) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wardenwork) |
| [放置車両の確認事務を受託する法人の登録](https://muratataturo.github.io/japan-law-as-code/#rule/wardencorp) | [道路交通法第51条の8第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_8.4) | [1 / 11](#wardencorp) | [4,115](https://muratataturo.github.io/japan-law-as-code/#results/rule/wardencorp) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wardencorp) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wardencorp) |
| [駐車監視員資格者講習の受講申込書と写真](https://muratataturo.github.io/japan-law-as-code/#rule/wardencourse) | [確認事務の委託の手続等に関する規則第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/enforcement.7.1) | [1 / 7](#wardencourse) | [23](https://muratataturo.github.io/japan-law-as-code/#results/rule/wardencourse) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/wardencourse) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/wardencourse) |
| [交通反則金の仮納付と本納付の日数](https://muratataturo.github.io/japan-law-as-code/#rule/ticketdays) | [道路交通法第128条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.128.1) | [2 / 22](#ticketdays) | [93,601](https://muratataturo.github.io/japan-law-as-code/#results/rule/ticketdays) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/ticketdays) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/ticketdays) |
| [交通反則金の納付書の再交付](https://muratataturo.github.io/japan-law-as-code/#rule/ticketslip) | [道路交通法施行令第52条第5項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.52.5) | [2 / 11](#ticketslip) | [43](https://muratataturo.github.io/japan-law-as-code/#results/rule/ticketslip) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/ticketslip) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/ticketslip) |
| [交通反則金の分割納付](https://muratataturo.github.io/japan-law-as-code/#rule/ticketpay) | [道路交通法施行令第52条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.52.4) | [1 / 8](#ticketpay) | [22](https://muratataturo.github.io/japan-law-as-code/#results/rule/ticketpay) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/ticketpay) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/ticketpay) |
| [交通反則金と公訴・家裁審判の制限](https://muratataturo.github.io/japan-law-as-code/#rule/ticketcase) | [道路交通法第130条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.130.1) | [2 / 13](#ticketcase) | [72](https://muratataturo.github.io/japan-law-as-code/#results/rule/ticketcase) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/ticketcase) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/ticketcase) |
| [青切符の対象から外れる条件](https://muratataturo.github.io/japan-law-as-code/#rule/ticketperson) | [道路交通法第125条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.125.2) | [3 / 28](#ticketperson) | [75,753](https://muratataturo.github.io/japan-law-as-code/#results/rule/ticketperson) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/ticketperson) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/ticketperson) |
| [青切符を書面で告知する際の例外](https://muratataturo.github.io/japan-law-as-code/#rule/ticketnotice) | [道路交通法第126条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.126.1) | [1 / 9](#ticketnotice) | [24](https://muratataturo.github.io/japan-law-as-code/#results/rule/ticketnotice) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/ticketnotice) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/ticketnotice) |
| [反則金の通告書の送付費用](https://muratataturo.github.io/japan-law-as-code/#rule/ticketsend) | [道路交通法第127条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.127.1) | [1 / 9](#ticketsend) | [27](https://muratataturo.github.io/japan-law-as-code/#results/rule/ticketsend) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/ticketsend) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/ticketsend) |
| [仮納付した反則金の充当と返還](https://muratataturo.github.io/japan-law-as-code/#rule/ticketcredit) | [道路交通法第129条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.129.3) | [2 / 8](#ticketcredit) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/ticketcredit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/ticketcredit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/ticketcredit) |
| [オンライン更新時講習の受講前の確認](https://muratataturo.github.io/japan-law-as-code/#rule/lessonready) | [道路交通法施行規則第38条第11項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.38.11) | [8 / 19](#lessonready) | [592](https://muratataturo.github.io/japan-law-as-code/#results/rule/lessonready) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lessonready) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lessonready) |
| [免許更新の講習時間](https://muratataturo.github.io/japan-law-as-code/#rule/lessontime) | [道路交通法施行規則第38条第11項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.38.11) | [4 / 8](#lessontime) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/lessontime) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lessontime) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lessontime) |
| [オンライン講習の完了と免許更新](https://muratataturo.github.io/japan-law-as-code/#rule/lessonafter) | [運転免許に係る講習等に関する規則第5条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/lectureLaw.5.3) | [4 / 9](#lessonafter) | [23](https://muratataturo.github.io/japan-law-as-code/#results/rule/lessonafter) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lessonafter) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lessonafter) |
| [通常の更新時講習の免除](https://muratataturo.github.io/japan-law-as-code/#rule/lessonskip) | [道路交通法施行令第37条の6第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.37_6.1) | [3 / 11](#lessonskip) | [57](https://muratataturo.github.io/japan-law-as-code/#results/rule/lessonskip) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lessonskip) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lessonskip) |
| [東京都の免許更新と講習の手数料](https://muratataturo.github.io/japan-law-as-code/#rule/lessonfee) | [道路交通法施行令第43条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.43.1) | [5 / 17](#lessonfee) | [375](https://muratataturo.github.io/japan-law-as-code/#results/rule/lessonfee) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lessonfee) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lessonfee) |
| [運転時の免許証の携帯](https://muratataturo.github.io/japan-law-as-code/#rule/liccarry) | [道路交通法第95条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.95.1) | [3 / 12](#liccarry) | [36](https://muratataturo.github.io/japan-law-as-code/#results/rule/liccarry) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/liccarry) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/liccarry) |
| [警察官に対する免許証の提示](https://muratataturo.github.io/japan-law-as-code/#rule/licshow) | [道路交通法第95条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.95.2) | [1 / 12](#licshow) | [71](https://muratataturo.github.io/japan-law-as-code/#results/rule/licshow) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licshow) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licshow) |
| [運転免許証の再交付事由](https://muratataturo.github.io/japan-law-as-code/#rule/licreissue) | [道路交通法第94条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.94.2) | [5 / 13](#licreissue) | [48](https://muratataturo.github.io/japan-law-as-code/#results/rule/licreissue) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licreissue) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licreissue) |
| [従来の運転免許証の返納義務](https://muratataturo.github.io/japan-law-as-code/#rule/licfound) | [道路交通法第106条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.106_3.1) | [2 / 8](#licfound) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/licfound) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licfound) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licfound) |
| [運転免許の住所・氏名・本籍の変更届](https://muratataturo.github.io/japan-law-as-code/#rule/licaddress) | [道路交通法第94条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.94.1) | [6 / 15](#licaddress) | [75](https://muratataturo.github.io/japan-law-as-code/#results/rule/licaddress) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licaddress) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licaddress) |
| [運転免許の自主返納の主な条件](https://muratataturo.github.io/japan-law-as-code/#rule/licquit) | [道路交通法第104条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.104_4.1) | [4 / 11](#licquit) | [33](https://muratataturo.github.io/japan-law-as-code/#results/rule/licquit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licquit) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licquit) |
| [免許の一部取消しと代わりに受ける種類](https://muratataturo.github.io/japan-law-as-code/#rule/licpartial) | [道路交通法第104条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.104_4.1) | [3 / 51](#licpartial) | [190](https://muratataturo.github.io/japan-law-as-code/#results/rule/licpartial) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licpartial) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licpartial) |
| [運転経歴証明書等の新規申請](https://muratataturo.github.io/japan-law-as-code/#rule/licproof) | [道路交通法第105条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.105_2.1) | [5 / 14](#licproof) | [149](https://muratataturo.github.io/japan-law-as-code/#results/rule/licproof) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licproof) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licproof) |
| [失効後に同じ運転免許を再取得する際の試験免除](https://muratataturo.github.io/japan-law-as-code/#rule/licagain) | [道路交通法第97条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.1) | [5 / 15](#licagain) | [239](https://muratataturo.github.io/japan-law-as-code/#results/rule/licagain) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licagain) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licagain) |
| [免許失効後の仮免許の試験免除](https://muratataturo.github.io/japan-law-as-code/#rule/lictemp) | [道路交通法第97条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.1) | [4 / 13](#lictemp) | [83](https://muratataturo.github.io/japan-law-as-code/#results/rule/lictemp) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lictemp) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lictemp) |
| [マイナ免許証の免許情報の抹消義務](https://muratataturo.github.io/japan-law-as-code/#rule/licerasure) | [道路交通法第106条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.106_4.1) | [1 / 10](#licerasure) | [26](https://muratataturo.github.io/japan-law-as-code/#results/rule/licerasure) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licerasure) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licerasure) |
| [外免切替の免許と発給国での滞在期間](https://muratataturo.github.io/japan-law-as-code/#rule/swapstay) | [道路交通法第97条の2第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.3) | [6 / 26](#swapstay) | [120,133](https://muratataturo.github.io/japan-law-as-code/#results/rule/swapstay) | [15](https://muratataturo.github.io/japan-law-as-code/#results/mutations/swapstay) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/swapstay) |
| [外免切替で必要な知識・技能の確認](https://muratataturo.github.io/japan-law-as-code/#rule/swapcheck) | [道路交通法第97条の2第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.3) | [12 / 21](#swapcheck) | [235](https://muratataturo.github.io/japan-law-as-code/#results/rule/swapcheck) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/swapcheck) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/swapcheck) |
| [外免切替の正解数と実技点の基準](https://muratataturo.github.io/japan-law-as-code/#rule/swapmarks) | [道路交通法第97条の2第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.3) | [5 / 20](#swapmarks) | [16,862](https://muratataturo.github.io/japan-law-as-code/#results/rule/swapmarks) | [11](https://muratataturo.github.io/japan-law-as-code/#results/mutations/swapmarks) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/swapmarks) |
| [外国の免許で日本を運転するための証書](https://muratataturo.github.io/japan-law-as-code/#rule/visitdocs) | [道路交通法第107条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_2.1) | [11 / 26](#visitdocs) | [2,983](https://muratataturo.github.io/japan-law-as-code/#results/rule/visitdocs) | [13](https://muratataturo.github.io/japan-law-as-code/#results/mutations/visitdocs) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/visitdocs) |
| [日本での国際免許等の上陸日と運転期間](https://muratataturo.github.io/japan-law-as-code/#rule/visitperiod) | [道路交通法第107条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_2.1) | [7 / 31](#visitperiod) | [243,699](https://muratataturo.github.io/japan-law-as-code/#results/rule/visitperiod) | [11](https://muratataturo.github.io/japan-law-as-code/#results/mutations/visitperiod) | [17](https://muratataturo.github.io/japan-law-as-code/#results/proofs/visitperiod) |
| [国際免許等で日本を運転する用途と携帯](https://muratataturo.github.io/japan-law-as-code/#rule/visituse) | [道路交通法第107条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_2.1) | [1 / 15](#visituse) | [493](https://muratataturo.github.io/japan-law-as-code/#results/rule/visituse) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/visituse) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/visituse) |
| [国外運転免許証の申請と指定区分](https://muratataturo.github.io/japan-law-as-code/#rule/idpissue) | [道路交通法第107条の7第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_7.1) | [7 / 24](#idpissue) | [334](https://muratataturo.github.io/japan-law-as-code/#results/rule/idpissue) | [14](https://muratataturo.github.io/japan-law-as-code/#results/mutations/idpissue) | [11](https://muratataturo.github.io/japan-law-as-code/#results/proofs/idpissue) |
| [国外運転免許証の失効・停止と返納](https://muratataturo.github.io/japan-law-as-code/#rule/idpreturn) | [道路交通法第107条の10第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_10.1) | [1 / 14](#idpreturn) | [106](https://muratataturo.github.io/japan-law-as-code/#results/rule/idpreturn) | [9](https://muratataturo.github.io/japan-law-as-code/#results/mutations/idpreturn) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/idpreturn) |
| [国外運転免許証の申請写真](https://muratataturo.github.io/japan-law-as-code/#rule/idpphoto) | [道路交通法施行規則第37条の9第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.37_9.2) | [2 / 17](#idpphoto) | [251,043](https://muratataturo.github.io/japan-law-as-code/#results/rule/idpphoto) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/idpphoto) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/idpphoto) |
| [運転免許の更新期間](https://muratataturo.github.io/japan-law-as-code/#rule/renewwindow) | [道路交通法第101条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101.1) | [6 / 16](#renewwindow) | [9,027](https://muratataturo.github.io/japan-law-as-code/#results/rule/renewwindow) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renewwindow) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renewwindow) |
| [更新後の運転免許の有効年数](https://muratataturo.github.io/japan-law-as-code/#rule/renewterm) | [道路交通法第95条の6第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.95_6.1) | [5 / 12](#renewterm) | [60](https://muratataturo.github.io/japan-law-as-code/#results/rule/renewterm) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renewterm) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renewterm) |
| [免許更新時の高齢者講習](https://muratataturo.github.io/japan-law-as-code/#rule/renewsenior) | [道路交通法第101条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_4.1) | [2 / 8](#renewsenior) | [20](https://muratataturo.github.io/japan-law-as-code/#results/rule/renewsenior) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renewsenior) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renewsenior) |
| [免許更新時の認知機能検査](https://muratataturo.github.io/japan-law-as-code/#rule/renewmind) | [道路交通法第101条の4第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_4.2) | [2 / 9](#renewmind) | [20](https://muratataturo.github.io/japan-law-as-code/#results/rule/renewmind) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renewmind) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renewmind) |
| [免許更新時の運転技能検査](https://muratataturo.github.io/japan-law-as-code/#rule/renewskill) | [道路交通法第101条の4第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_4.3) | [3 / 10](#renewskill) | [48](https://muratataturo.github.io/japan-law-as-code/#results/rule/renewskill) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renewskill) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renewskill) |
| [住所地以外での免許の経由更新](https://muratataturo.github.io/japan-law-as-code/#rule/renewaway) | [道路交通法第101条の2の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_2_2.1) | [9 / 18](#renewaway) | [193](https://muratataturo.github.io/japan-law-as-code/#results/rule/renewaway) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renewaway) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renewaway) |
| [運転免許の期間前更新](https://muratataturo.github.io/japan-law-as-code/#rule/renewearly) | [道路交通法第101条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_2.1) | [3 / 11](#renewearly) | [29](https://muratataturo.github.io/japan-law-as-code/#results/rule/renewearly) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renewearly) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renewearly) |
| [免許証の2枚持ちと同時更新](https://muratataturo.github.io/japan-law-as-code/#rule/renewpair) | [道路交通法第101条第7項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101.7) | [2 / 8](#renewpair) | [21](https://muratataturo.github.io/japan-law-as-code/#results/rule/renewpair) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renewpair) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renewpair) |
| [更新しなかった運転免許の失効](https://muratataturo.github.io/japan-law-as-code/#rule/renewexpire) | [道路交通法第105条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.105.1) | [4 / 12](#renewexpire) | [28](https://muratataturo.github.io/japan-law-as-code/#results/rule/renewexpire) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/renewexpire) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/renewexpire) |
| [接触のない事故と物の損壊](https://muratataturo.github.io/japan-law-as-code/#rule/crashcase) | [道路交通法第67条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.67.2) | [4 / 12](#crashcase) | [56](https://muratataturo.github.io/japan-law-as-code/#results/rule/crashcase) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crashcase) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crashcase) |
| [交通事故での停止と救護](https://muratataturo.github.io/japan-law-as-code/#rule/crashaid) | [道路交通法第72条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.72.1) | [4 / 12](#crashaid) | [57](https://muratataturo.github.io/japan-law-as-code/#results/rule/crashaid) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crashaid) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crashaid) |
| [交通事故の報告者と報告先](https://muratataturo.github.io/japan-law-as-code/#rule/crashreport) | [道路交通法第72条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.72.1) | [4 / 10](#crashreport) | [19](https://muratataturo.github.io/japan-law-as-code/#results/rule/crashreport) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crashreport) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crashreport) |
| [事故現場の待機命令と警察官の指示](https://muratataturo.github.io/japan-law-as-code/#rule/crashwait) | [道路交通法第72条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.72.2) | [2 / 10](#crashwait) | [24](https://muratataturo.github.io/japan-law-as-code/#results/rule/crashwait) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crashwait) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crashwait) |
| [業務中の事故と他の乗務員への対応の引継ぎ](https://muratataturo.github.io/japan-law-as-code/#rule/crashresume) | [道路交通法第72条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.72.4) | [2 / 13](#crashresume) | [102](https://muratataturo.github.io/japan-law-as-code/#results/rule/crashresume) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crashresume) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crashresume) |
| [事故の同乗者による妨害の禁止](https://muratataturo.github.io/japan-law-as-code/#rule/crashride) | [道路交通法第73条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.73.1) | [2 / 9](#crashride) | [23](https://muratataturo.github.io/japan-law-as-code/#results/rule/crashride) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crashride) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crashride) |
| [交通事故証明書を申請できる人](https://muratataturo.github.io/japan-law-as-code/#rule/crashcert) | [自動車安全運転センター法第29条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenter.29.1) | [6 / 13](#crashcert) | [72](https://muratataturo.github.io/japan-law-as-code/#results/rule/crashcert) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crashcert) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crashcert) |
| [交通事故証明書を申請できる期間](https://muratataturo.github.io/japan-law-as-code/#rule/crashyears) | [自動車安全運転センター法第29条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenter.29.1) | [4 / 11](#crashyears) | [22](https://muratataturo.github.io/japan-law-as-code/#results/rule/crashyears) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crashyears) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crashyears) |
| [交通事故証明書のネット申請](https://muratataturo.github.io/japan-law-as-code/#rule/crashnet) | [自動車安全運転センター法第29条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenter.29.1) | [5 / 10](#crashnet) | [48](https://muratataturo.github.io/japan-law-as-code/#results/rule/crashnet) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crashnet) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crashnet) |
| [チャイルドシートの使用義務](https://muratataturo.github.io/japan-law-as-code/#rule/childseat) | [道路交通法第71条の3第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71_3.3) | [1 / 6](#childseat) | [387](https://muratataturo.github.io/japan-law-as-code/#results/rule/childseat) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childseat) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childseat) |
| [普通自転車の歩道通行](https://muratataturo.github.io/japan-law-as-code/#rule/sidewalk) | [道路交通法第63条の4第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_4.1) | [1 / 8](#sidewalk) | [1,902](https://muratataturo.github.io/japan-law-as-code/#results/rule/sidewalk) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sidewalk) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sidewalk) |
| [自転車のヘルメット](https://muratataturo.github.io/japan-law-as-code/#rule/helmet) | [道路交通法第63条の11第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_11.1) | [1 / 5](#helmet) | [7](https://muratataturo.github.io/japan-law-as-code/#results/rule/helmet) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/helmet) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/helmet) |
| [自転車の青切符の対象年齢](https://muratataturo.github.io/japan-law-as-code/#rule/blueticket) | [道路交通法第125条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.125.2) | [1 / 4](#blueticket) | [132](https://muratataturo.github.io/japan-law-as-code/#results/rule/blueticket) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/blueticket) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/blueticket) |
| [普通免許の受験と取得年齢](https://muratataturo.github.io/japan-law-as-code/#rule/license) | [道路交通法第96条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.96.1) | [1 / 5](#license) | [1,523](https://muratataturo.github.io/japan-law-as-code/#results/rule/license) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/license) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/license) |
| [駐車と停車の区別](https://muratataturo.github.io/japan-law-as-code/#rule/stoptype) | [道路交通法第2条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.2.1) | [1 / 7](#stoptype) | [22](https://muratataturo.github.io/japan-law-as-code/#results/rule/stoptype) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/stoptype) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/stoptype) |
| [駐停車禁止の距離](https://muratataturo.github.io/japan-law-as-code/#rule/nostop) | [道路交通法第44条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.44.1) | [1 / 6](#nostop) | [8,426](https://muratataturo.github.io/japan-law-as-code/#results/rule/nostop) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nostop) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nostop) |
| [駐車禁止の距離](https://muratataturo.github.io/japan-law-as-code/#rule/nopark) | [道路交通法第45条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.45.1) | [1 / 6](#nopark) | [6,022](https://muratataturo.github.io/japan-law-as-code/#results/rule/nopark) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nopark) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nopark) |
| [駐車時の右側の余地](https://muratataturo.github.io/japan-law-as-code/#rule/clearance) | [道路交通法第45条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.45.2) | [1 / 5](#clearance) | [2,411](https://muratataturo.github.io/japan-law-as-code/#results/rule/clearance) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/clearance) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/clearance) |
| [歩行者が歩く側と場所](https://muratataturo.github.io/japan-law-as-code/#rule/walkedge) | [道路交通法第10条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.10.1) | [1 / 8](#walkedge) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/walkedge) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/walkedge) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/walkedge) |
| [歩行者の横断場所と斜め横断](https://muratataturo.github.io/japan-law-as-code/#rule/footcross) | [道路交通法第12条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.12.1) | [1 / 9](#footcross) | [90](https://muratataturo.github.io/japan-law-as-code/#results/rule/footcross) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/footcross) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/footcross) |
| [自転車で通れる路側帯](https://muratataturo.github.io/japan-law-as-code/#rule/bikestrip) | [道路交通法第17条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17_3.1) | [1 / 9](#bikestrip) | [19](https://muratataturo.github.io/japan-law-as-code/#results/rule/bikestrip) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/bikestrip) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/bikestrip) |
| [歩道を走る普通自転車の位置・徐行・停止](https://muratataturo.github.io/japan-law-as-code/#rule/bikefoot) | [道路交通法第63条の4第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_4.2) | [1 / 8](#bikefoot) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/bikefoot) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/bikefoot) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/bikefoot) |
| [車が自転車の右側を通るとき](https://muratataturo.github.io/japan-law-as-code/#rule/bikepass) | [道路交通法第18条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.18.3) | [1 / 6](#bikepass) | [8](https://muratataturo.github.io/japan-law-as-code/#results/rule/bikepass) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/bikepass) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/bikepass) |
| [横断歩道への接近と歩行者優先](https://muratataturo.github.io/japan-law-as-code/#rule/crossyield) | [道路交通法第38条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.1) | [1 / 7](#crossyield) | [9](https://muratataturo.github.io/japan-law-as-code/#results/rule/crossyield) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crossyield) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crossyield) |
| [横断歩道付近の停止車の脇を通るとき](https://muratataturo.github.io/japan-law-as-code/#rule/crossblind) | [道路交通法第38条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.2) | [1 / 5](#crossblind) | [7](https://muratataturo.github.io/japan-law-as-code/#results/rule/crossblind) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crossblind) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crossblind) |
| [横断歩道手前の追越し・追抜き](https://muratataturo.github.io/japan-law-as-code/#rule/crosspass) | [道路交通法第38条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.3) | [1 / 12](#crosspass) | [400,013](https://muratataturo.github.io/japan-law-as-code/#results/rule/crosspass) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/crosspass) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/crosspass) |
| [横断歩道のない交差点と歩行者](https://muratataturo.github.io/japan-law-as-code/#rule/unmarked) | [道路交通法第38条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38_2.1) | [1 / 6](#unmarked) | [8](https://muratataturo.github.io/japan-law-as-code/#results/rule/unmarked) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/unmarked) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/unmarked) |
| [「止まれ」と一時停止の位置](https://muratataturo.github.io/japan-law-as-code/#rule/stopline) | [道路交通法第43条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.43.1) | [1 / 7](#stopline) | [9](https://muratataturo.github.io/japan-law-as-code/#results/rule/stopline) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/stopline) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/stopline) |
| [徐行の標識・交差点・曲がり角と坂](https://muratataturo.github.io/japan-law-as-code/#rule/slowzone) | [道路交通法第42条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.42.1) | [1 / 9](#slowzone) | [13](https://muratataturo.github.io/japan-law-as-code/#results/rule/slowzone) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/slowzone) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/slowzone) |
| [踏切前の停止と進入禁止](https://muratataturo.github.io/japan-law-as-code/#rule/railstop) | [道路交通法第33条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.33.1) | [1 / 11](#railstop) | [23](https://muratataturo.github.io/japan-law-as-code/#results/rule/railstop) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/railstop) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/railstop) |
| [緊急自動車に進路を譲る方法](https://muratataturo.github.io/japan-law-as-code/#rule/emergency) | [道路交通法第40条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.40.1) | [1 / 7](#emergency) | [19](https://muratataturo.github.io/japan-law-as-code/#results/rule/emergency) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/emergency) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/emergency) |
| [クラクション・自転車のベルの使用](https://muratataturo.github.io/japan-law-as-code/#rule/horn) | [道路交通法第54条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.54.1) | [1 / 7](#horn) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/horn) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/horn) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/horn) |
| [渋滞時の交差点・横断歩道等への進入](https://muratataturo.github.io/japan-law-as-code/#rule/jamblock) | [道路交通法第50条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.50.1) | [1 / 8](#jamblock) | [11](https://muratataturo.github.io/japan-law-as-code/#results/rule/jamblock) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jamblock) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jamblock) |
| [通学通園バスのそばを通るとき](https://muratataturo.github.io/japan-law-as-code/#rule/schoolbus) | [道路交通法第71条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71.1) | [1 / 7](#schoolbus) | [9](https://muratataturo.github.io/japan-law-as-code/#results/rule/schoolbus) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/schoolbus) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/schoolbus) |
| [信号のない交差点の優先関係](https://muratataturo.github.io/japan-law-as-code/#rule/junction) | [道路交通法第36条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.36.1) | [1 / 9](#junction) | [25](https://muratataturo.github.io/japan-law-as-code/#results/rule/junction) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/junction) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/junction) |
| [信号の色・点滅と進行の条件](https://muratataturo.github.io/japan-law-as-code/#rule/lightphase) | [道路交通法第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.7.1) | [1 / 13](#lightphase) | [62](https://muratataturo.github.io/japan-law-as-code/#results/rule/lightphase) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lightphase) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lightphase) |
| [普通乗用車の最高速度](https://muratataturo.github.io/japan-law-as-code/#rule/speedlimit) | [道路交通法第22条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.22.1) | [1 / 13](#speedlimit) | [111](https://muratataturo.github.io/japan-law-as-code/#results/rule/speedlimit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/speedlimit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/speedlimit) |
| [シートベルトの着用義務と例外](https://muratataturo.github.io/japan-law-as-code/#rule/seatbelt) | [道路交通法第71条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71_3.1) | [1 / 9](#seatbelt) | [31](https://muratataturo.github.io/japan-law-as-code/#results/rule/seatbelt) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/seatbelt) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/seatbelt) |
| [運転中の通話と画面の注視](https://muratataturo.github.io/japan-law-as-code/#rule/drivephone) | [道路交通法第71条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71.1) | [1 / 8](#drivephone) | [32](https://muratataturo.github.io/japan-law-as-code/#results/rule/drivephone) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/drivephone) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/drivephone) |
| [飲酒運転と車・酒の提供、同乗](https://muratataturo.github.io/japan-law-as-code/#rule/drivealcohol) | [道路交通法第65条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.65.1) | [1 / 8](#drivealcohol) | [11](https://muratataturo.github.io/japan-law-as-code/#results/rule/drivealcohol) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/drivealcohol) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/drivealcohol) |
| [急ブレーキの禁止と危険回避](https://muratataturo.github.io/japan-law-as-code/#rule/hardbrake) | [道路交通法第24条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.24.1) | [1 / 7](#hardbrake) | [19](https://muratataturo.github.io/japan-law-as-code/#results/rule/hardbrake) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/hardbrake) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/hardbrake) |
| [自転車で横に並んで走る条件](https://muratataturo.github.io/japan-law-as-code/#rule/sidebyside) | [道路交通法第19条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.19.1) | [1 / 7](#sidebyside) | [22](https://muratataturo.github.io/japan-law-as-code/#results/rule/sidebyside) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sidebyside) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sidebyside) |
| [信号無視の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/sigrate) | [道路交通法第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.7.1) | [10 / 35](#sigrate) | [499](https://muratataturo.github.io/japan-law-as-code/#results/rule/sigrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sigrate) | [11](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sigrate) |
| [一時不停止と踏切の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/stoprate) | [道路交通法第43条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.43.1) | [15 / 41](#stoprate) | [580](https://muratataturo.github.io/japan-law-as-code/#results/rule/stoprate) | [10](https://muratataturo.github.io/japan-law-as-code/#results/mutations/stoprate) | [12](https://muratataturo.github.io/japan-law-as-code/#results/proofs/stoprate) |
| [車間距離不保持の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/gaprate) | [道路交通法第26条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26.1) | [8 / 35](#gaprate) | [499](https://muratataturo.github.io/japan-law-as-code/#results/rule/gaprate) | [10](https://muratataturo.github.io/japan-law-as-code/#results/mutations/gaprate) | [12](https://muratataturo.github.io/japan-law-as-code/#results/proofs/gaprate) |
| [合図不履行・合図制限違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/winkrate) | [道路交通法第53条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.1) | [10 / 35](#winkrate) | [499](https://muratataturo.github.io/japan-law-as-code/#results/rule/winkrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/mutations/winkrate) | [11](https://muratataturo.github.io/japan-law-as-code/#results/proofs/winkrate) |
| [横断歩行者等妨害等の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/walkrate) | [道路交通法第38条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.1) | [5 / 18](#walkrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/walkrate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/walkrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/walkrate) |
| [追越し違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/passrate) | [道路交通法第28条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.28.1) | [5 / 18](#passrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/passrate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/passrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/passrate) |
| [割込み等の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/cutrate) | [道路交通法第32条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.32.1) | [5 / 18](#cutrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/cutrate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cutrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cutrate) |
| [乗合自動車発進妨害の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/busrate) | [道路交通法第31条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31_2.1) | [5 / 18](#busrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/busrate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/busrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/busrate) |
| [路面電車後方不停止の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/tramrate) | [道路交通法第31条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31.1) | [5 / 18](#tramrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/tramrate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/tramrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/tramrate) |
| [追い付かれた車両の義務違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/giverate) | [道路交通法第27条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.27.1) | [5 / 18](#giverate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/giverate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/giverate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/giverate) |
| [進路変更禁止違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/lanerate) | [道路交通法第26条の2第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26_2.2) | [5 / 18](#lanerate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/lanerate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lanerate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lanerate) |
| [安全運転義務違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/saferate) | [道路交通法第70条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.70.1) | [5 / 18](#saferate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/saferate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/saferate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/saferate) |
| [通行区分違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/sectionrate) | [道路交通法第17条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17.1) | [5 / 18](#sectionrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/sectionrate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sectionrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sectionrate) |
| [通行帯違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/bandrate) | [道路交通法第20条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20.1) | [5 / 18](#bandrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/bandrate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/bandrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/bandrate) |
| [指定通行区分違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/arrowrate) | [道路交通法第35条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.35.1) | [4 / 18](#arrowrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/arrowrate) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/arrowrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/arrowrate) |
| [路線バス等優先通行帯違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/priorityrate) | [道路交通法第20条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20_2.1) | [3 / 18](#priorityrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/priorityrate) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/priorityrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/priorityrate) |
| [牽引自動車本線車道通行帯違反の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/towrate) | [道路交通法第75条の8の2第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_8_2.2) | [2 / 18](#towrate) | [91](https://muratataturo.github.io/japan-law-as-code/#results/rule/towrate) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/towrate) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/towrate) |
| [違反点数の累積と加算しない条件](https://muratataturo.github.io/japan-law-as-code/#rule/pointcarry) | [道路交通法施行令第33条の2第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.33_2.3) | [7 / 29](#pointcarry) | [248](https://muratataturo.github.io/japan-law-as-code/#results/rule/pointcarry) | [14](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pointcarry) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pointcarry) |
| [現在の点数と運転記録の調べ方](https://muratataturo.github.io/japan-law-as-code/#rule/pointdoc) | [自動車安全運転センター法施行規則第9条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenterRules.9.1) | [5 / 8](#pointdoc) | [12](https://muratataturo.github.io/japan-law-as-code/#results/rule/pointdoc) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pointdoc) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pointdoc) |
| [累積点数通知書の対象と対応](https://muratataturo.github.io/japan-law-as-code/#rule/pointnotice) | [自動車安全運転センター法施行規則第8条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenterRules.8.1) | [14 / 23](#pointnotice) | [227](https://muratataturo.github.io/japan-law-as-code/#results/rule/pointnotice) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pointnotice) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pointnotice) |
| [ながらスマホの反則金・点数と罰則](https://muratataturo.github.io/japan-law-as-code/#rule/phonefine) | [道路交通法第71条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71.1) | [18 / 35](#phonefine) | [346](https://muratataturo.github.io/japan-law-as-code/#results/rule/phonefine) | [18](https://muratataturo.github.io/japan-law-as-code/#results/mutations/phonefine) | [14](https://muratataturo.github.io/japan-law-as-code/#results/proofs/phonefine) |
| [免許証不携帯・免許条件違反・無免許運転の違い](https://muratataturo.github.io/japan-law-as-code/#rule/licfine) | [道路交通法第95条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.95.1) | [20 / 36](#licfine) | [304](https://muratataturo.github.io/japan-law-as-code/#results/rule/licfine) | [20](https://muratataturo.github.io/japan-law-as-code/#results/mutations/licfine) | [16](https://muratataturo.github.io/japan-law-as-code/#results/proofs/licfine) |
| [バス優先レーンと専用レーンの通行](https://muratataturo.github.io/japan-law-as-code/#rule/buslane) | [道路交通法第20条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20_2.1) | [14 / 23](#buslane) | [107](https://muratataturo.github.io/japan-law-as-code/#results/rule/buslane) | [10](https://muratataturo.github.io/japan-law-as-code/#results/mutations/buslane) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/buslane) |
| [交差点の進行方向別通行区分](https://muratataturo.github.io/japan-law-as-code/#rule/arrowlane) | [道路交通法第35条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.35.1) | [10 / 20](#arrowlane) | [111](https://muratataturo.github.io/japan-law-as-code/#results/rule/arrowlane) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/arrowlane) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/arrowlane) |
| [トレーラーをけん引する車の本線車道の通行帯](https://muratataturo.github.io/japan-law-as-code/#rule/towlane) | [道路交通法第75条の8の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_8_2.1) | [11 / 23](#towlane) | [60,832](https://muratataturo.github.io/japan-law-as-code/#results/rule/towlane) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/towlane) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/towlane) |
| [走行中の点灯義務とトンネルの照明](https://muratataturo.github.io/japan-law-as-code/#rule/carlamp) | [道路交通法第52条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.52.1) | [13 / 24](#carlamp) | [10,089](https://muratataturo.github.io/japan-law-as-code/#results/rule/carlamp) | [10](https://muratataturo.github.io/japan-law-as-code/#results/mutations/carlamp) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/carlamp) |
| [夜間・濃霧での駐停車とハザード](https://muratataturo.github.io/japan-law-as-code/#rule/parklamp) | [道路交通法施行令第18条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.18.2) | [13 / 24](#parklamp) | [70,086](https://muratataturo.github.io/japan-law-as-code/#results/rule/parklamp) | [13](https://muratataturo.github.io/japan-law-as-code/#results/mutations/parklamp) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/parklamp) |
| [対向車・前車とハイビームの切替え](https://muratataturo.github.io/japan-law-as-code/#rule/lowbeam) | [道路交通法第52条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.52.2) | [12 / 22](#lowbeam) | [72,132](https://muratataturo.github.io/japan-law-as-code/#results/rule/lowbeam) | [10](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lowbeam) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lowbeam) |
| [水たまり・ぬかるみでの泥はね防止](https://muratataturo.github.io/japan-law-as-code/#rule/mudsplash) | [道路交通法第71条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71.1) | [5 / 12](#mudsplash) | [28](https://muratataturo.github.io/japan-law-as-code/#results/rule/mudsplash) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/mudsplash) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/mudsplash) |
| [速度超過の反則金と基礎点数](https://muratataturo.github.io/japan-law-as-code/#rule/speedfine) | [道路交通法第125条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.125.1) | [34 / 86](#speedfine) | [160,004](https://muratataturo.github.io/japan-law-as-code/#results/rule/speedfine) | [37](https://muratataturo.github.io/japan-law-as-code/#results/mutations/speedfine) | [25](https://muratataturo.github.io/japan-law-as-code/#results/proofs/speedfine) |
| [前車との車間距離を保つ義務](https://muratataturo.github.io/japan-law-as-code/#rule/followgap) | [道路交通法第26条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26.1) | [1 / 5](#followgap) | [9](https://muratataturo.github.io/japan-law-as-code/#results/rule/followgap) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/followgap) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/followgap) |
| [高速道路の車間距離の目安](https://muratataturo.github.io/japan-law-as-code/#rule/highgap) | [道路交通法第26条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26.1) | [4 / 35](#highgap) | [4,218](https://muratataturo.github.io/japan-law-as-code/#results/rule/highgap) | [13](https://muratataturo.github.io/japan-law-as-code/#results/mutations/highgap) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/highgap) |
| [停車中の路面電車の後ろでの停止と徐行](https://muratataturo.github.io/japan-law-as-code/#rule/tramstop) | [道路交通法第31条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31.1) | [3 / 30](#tramstop) | [30,041](https://muratataturo.github.io/japan-law-as-code/#results/rule/tramstop) | [11](https://muratataturo.github.io/japan-law-as-code/#results/mutations/tramstop) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/tramstop) |
| [停留所から発進する路線バスなどの保護](https://muratataturo.github.io/japan-law-as-code/#rule/busstart) | [道路交通法第31条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31_2.1) | [6 / 21](#busstart) | [36](https://muratataturo.github.io/japan-law-as-code/#results/rule/busstart) | [10](https://muratataturo.github.io/japan-law-as-code/#results/mutations/busstart) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/busstart) |
| [停止する車列への割込みと横切り](https://muratataturo.github.io/japan-law-as-code/#rule/passcut) | [道路交通法第32条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.32.1) | [4 / 29](#passcut) | [55](https://muratataturo.github.io/japan-law-as-code/#results/rule/passcut) | [9](https://muratataturo.github.io/japan-law-as-code/#results/mutations/passcut) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/passcut) |
| [追い付かれた側の加速の禁止](https://muratataturo.github.io/japan-law-as-code/#rule/passgain) | [道路交通法第27条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.27.1) | [2 / 12](#passgain) | [20](https://muratataturo.github.io/japan-law-as-code/#results/rule/passgain) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/passgain) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/passgain) |
| [追い付かれた側が左に寄って譲る条件](https://muratataturo.github.io/japan-law-as-code/#rule/yieldpass) | [道路交通法第27条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.27.2) | [2 / 22](#yieldpass) | [63](https://muratataturo.github.io/japan-law-as-code/#results/rule/yieldpass) | [11](https://muratataturo.github.io/japan-law-as-code/#results/mutations/yieldpass) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/yieldpass) |
| [追越しと追抜きの区別](https://muratataturo.github.io/japan-law-as-code/#rule/passkind) | [道路交通法第2条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.2.1) | [2 / 6](#passkind) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/passkind) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/passkind) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/passkind) |
| [追越し禁止の場所と手前30m](https://muratataturo.github.io/japan-law-as-code/#rule/passzone) | [道路交通法第30条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.30.1) | [13 / 72](#passzone) | [312,114](https://muratataturo.github.io/japan-law-as-code/#results/rule/passzone) | [24](https://muratataturo.github.io/japan-law-as-code/#results/mutations/passzone) | [15](https://muratataturo.github.io/japan-law-as-code/#results/proofs/passzone) |
| [追越しで中央線を越える条件](https://muratataturo.github.io/japan-law-as-code/#rule/passcentre) | [道路交通法第17条第5項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17.5) | [1 / 31](#passcentre) | [33,617](https://muratataturo.github.io/japan-law-as-code/#results/rule/passcentre) | [12](https://muratataturo.github.io/japan-law-as-code/#results/mutations/passcentre) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/passcentre) |
| [追越しで通る側と前車の位置](https://muratataturo.github.io/japan-law-as-code/#rule/passside) | [道路交通法第28条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.28.1) | [3 / 8](#passside) | [12](https://muratataturo.github.io/japan-law-as-code/#results/rule/passside) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/passside) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/passside) |
| [二重追越しを始めてはいけない場合](https://muratataturo.github.io/japan-law-as-code/#rule/passdouble) | [道路交通法第29条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.29.1) | [1 / 8](#passdouble) | [12](https://muratataturo.github.io/japan-law-as-code/#results/rule/passdouble) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/passdouble) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/passdouble) |
| [追越し車線に出るときと戻る車線](https://muratataturo.github.io/japan-law-as-code/#rule/passkeep) | [道路交通法第20条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20.1) | [1 / 24](#passkeep) | [51](https://muratataturo.github.io/japan-law-as-code/#results/rule/passkeep) | [9](https://muratataturo.github.io/japan-law-as-code/#results/mutations/passkeep) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/passkeep) |
| [右左折や転回の合図と距離](https://muratataturo.github.io/japan-law-as-code/#rule/sigturn) | [道路交通法第53条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.1) | [5 / 8](#sigturn) | [12](https://muratataturo.github.io/japan-law-as-code/#results/rule/sigturn) | [6](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sigturn) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sigturn) |
| [車線変更などの合図と秒数](https://muratataturo.github.io/japan-law-as-code/#rule/siglane) | [道路交通法第53条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.1) | [3 / 6](#siglane) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/siglane) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/siglane) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/siglane) |
| [環状交差点の出口と左の合図](https://muratataturo.github.io/japan-law-as-code/#rule/siground) | [道路交通法第53条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.2) | [3 / 6](#siground) | [10](https://muratataturo.github.io/japan-law-as-code/#results/rule/siground) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/siground) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/siground) |
| [方向指示器・ブレーキ灯・後退灯と手の合図](https://muratataturo.github.io/japan-law-as-code/#rule/siglamp) | [道路交通法施行令第21条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.21.1) | [6 / 9](#siglamp) | [13](https://muratataturo.github.io/japan-law-as-code/#results/rule/siglamp) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/siglamp) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/siglamp) |
| [3秒の距離と30mの所要時間](https://muratataturo.github.io/japan-law-as-code/#rule/sigscale) | [道路交通法施行令第21条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.21.1) | [3 / 45](#sigscale) | [268](https://muratataturo.github.io/japan-law-as-code/#results/rule/sigscale) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sigscale) | [13](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sigscale) |
| [進路変更の禁止と黄色の境界線](https://muratataturo.github.io/japan-law-as-code/#rule/lanechange) | [道路交通法第26条の2第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26_2.3) | [5 / 28](#lanechange) | [685](https://muratataturo.github.io/japan-law-as-code/#results/rule/lanechange) | [15](https://muratataturo.github.io/japan-law-as-code/#results/mutations/lanechange) | [10](https://muratataturo.github.io/japan-law-as-code/#results/proofs/lanechange) |
| [右左折の前に寄る位置と徐行](https://muratataturo.github.io/japan-law-as-code/#rule/turnpath) | [道路交通法第34条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.34.1) | [7 / 22](#turnpath) | [122](https://muratataturo.github.io/japan-law-as-code/#results/rule/turnpath) | [9](https://muratataturo.github.io/japan-law-as-code/#results/mutations/turnpath) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/turnpath) |
| [合図した前車と後続車の進路変更の妨害禁止](https://muratataturo.github.io/japan-law-as-code/#rule/laneassist) | [道路交通法第34条第6項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.34.6) | [2 / 23](#laneassist) | [106](https://muratataturo.github.io/japan-law-as-code/#results/rule/laneassist) | [8](https://muratataturo.github.io/japan-law-as-code/#results/mutations/laneassist) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/laneassist) |
| [普通自転車の大きさ・構造・けん引](https://muratataturo.github.io/japan-law-as-code/#rule/cyclefit) | [道路交通法第63条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_3.1) | [1 / 10](#cyclefit) | [57,098](https://muratataturo.github.io/japan-law-as-code/#results/rule/cyclefit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cyclefit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cyclefit) |
| [自転車のブレーキの基準](https://muratataturo.github.io/japan-law-as-code/#rule/cyclebrake) | [道路交通法第63条の9第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_9.1) | [1 / 9](#cyclebrake) | [27](https://muratataturo.github.io/japan-law-as-code/#results/rule/cyclebrake) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cyclebrake) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cyclebrake) |
| [自転車の夜間と昼間の点灯義務](https://muratataturo.github.io/japan-law-as-code/#rule/cyclelamp) | [道路交通法第52条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.52.1) | [1 / 10](#cyclelamp) | [22](https://muratataturo.github.io/japan-law-as-code/#results/rule/cyclelamp) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cyclelamp) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cyclelamp) |
| [自転車の後方反射器材と尾灯](https://muratataturo.github.io/japan-law-as-code/#rule/cyclerear) | [道路交通法第63条の9第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_9.2) | [1 / 11](#cyclerear) | [31](https://muratataturo.github.io/japan-law-as-code/#results/rule/cyclerear) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cyclerear) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cyclerear) |
| [普通自転車と自転車道の通行義務](https://muratataturo.github.io/japan-law-as-code/#rule/cyclepath) | [道路交通法第63条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_3.1) | [1 / 9](#cyclepath) | [23](https://muratataturo.github.io/japan-law-as-code/#results/rule/cyclepath) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cyclepath) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cyclepath) |
| [自転車横断帯と乗ったままの横断](https://muratataturo.github.io/japan-law-as-code/#rule/cyclecross) | [道路交通法第63条の6第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_6.1) | [1 / 9](#cyclecross) | [23](https://muratataturo.github.io/japan-law-as-code/#results/rule/cyclecross) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cyclecross) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cyclecross) |
| [自転車の左折・二段階右折](https://muratataturo.github.io/japan-law-as-code/#rule/cycleturn) | [道路交通法第34条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.34.3) | [1 / 9](#cycleturn) | [19](https://muratataturo.github.io/japan-law-as-code/#results/rule/cycleturn) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/cycleturn) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/cycleturn) |
| [電動アシストの速度別上限](https://muratataturo.github.io/japan-law-as-code/#rule/assistlimit) | [道路交通法施行規則第1条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.1_3.1) | [1 / 13](#assistlimit) | [609](https://muratataturo.github.io/japan-law-as-code/#results/rule/assistlimit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/assistlimit) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/assistlimit) |
| [電動アシストの実測比率](https://muratataturo.github.io/japan-law-as-code/#rule/assistcheck) | [道路交通法施行規則第1条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.1_3.1) | [1 / 15](#assistcheck) | [181,814](https://muratataturo.github.io/japan-law-as-code/#results/rule/assistcheck) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/assistcheck) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/assistcheck) |
| [特定小型原付の車体基準](https://muratataturo.github.io/japan-law-as-code/#rule/smallmotor) | [道路交通法施行規則第1条の2の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.1_2_2.1) | [1 / 14](#smallmotor) | [6,504](https://muratataturo.github.io/japan-law-as-code/#results/rule/smallmotor) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/smallmotor) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/smallmotor) |
| [特定小型原付の運転年齢](https://muratataturo.github.io/japan-law-as-code/#rule/smallage) | [道路交通法第64条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.64_2.1) | [1 / 9](#smallage) | [402](https://muratataturo.github.io/japan-law-as-code/#results/rule/smallage) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/smallage) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/smallage) |
| [特定小型原付の歩道通行](https://muratataturo.github.io/japan-law-as-code/#rule/smallwalk) | [道路交通法第17条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17_2.1) | [1 / 13](#smallwalk) | [90](https://muratataturo.github.io/japan-law-as-code/#results/rule/smallwalk) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/smallwalk) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/smallwalk) |
| [モペットのペダル走行と運転免許](https://muratataturo.github.io/japan-law-as-code/#rule/pedaluse) | [道路交通法第2条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.2.1) | [2 / 10](#pedaluse) | [22](https://muratataturo.github.io/japan-law-as-code/#results/rule/pedaluse) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/pedaluse) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/pedaluse) |

### 医療・介護

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [65歳の介護保険料の開始月](https://muratataturo.github.io/japan-law-as-code/#rule/careturn) | [介護保険法第9条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nursingInsurance.9.1) | [3 / 12](#careturn) | [63,574](https://muratataturo.github.io/japan-law-as-code/#results/rule/careturn) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/careturn) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/careturn) |
| [資格喪失日からの国保加入](https://muratataturo.github.io/japan-law-as-code/#rule/nhistart) | [国民健康保険法第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.7.1) | [1 / 10](#nhistart) | [63,574](https://muratataturo.github.io/japan-law-as-code/#results/rule/nhistart) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nhistart) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nhistart) |
| [就職時に国保で受診できる最終日](https://muratataturo.github.io/japan-law-as-code/#rule/nhiexit) | [国民健康保険法第56条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.56.1) | [1 / 9](#nhiexit) | [63,574](https://muratataturo.github.io/japan-law-as-code/#results/rule/nhiexit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nhiexit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nhiexit) |
| [任意継続の最終日と資格喪失日](https://muratataturo.github.io/japan-law-as-code/#rule/volend) | [健康保険法第38条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.38.1) | [2 / 15](#volend) | [95,383](https://muratataturo.github.io/japan-law-as-code/#results/rule/volend) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/volend) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/volend) |
| [離職理由と国保料の軽減](https://muratataturo.github.io/japan-law-as-code/#rule/nhiloss) | [国民健康保険法施行令第29条の7の2第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthOrder.29_7_2.2) | [19 / 36](#nhiloss) | [174,257](https://muratataturo.github.io/japan-law-as-code/#results/rule/nhiloss) | [21](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nhiloss) | [11](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nhiloss) |
| [国保料の離職軽減の対象期間](https://muratataturo.github.io/japan-law-as-code/#rule/nhispan) | [国民健康保険法施行令第29条の7の2第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthOrder.29_7_2.2) | [2 / 17](#nhispan) | [2,609](https://muratataturo.github.io/japan-law-as-code/#results/rule/nhispan) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nhispan) | [9](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nhispan) |
| [離職軽減後の給与所得](https://muratataturo.github.io/japan-law-as-code/#rule/nhiincome) | [国民健康保険法施行令第29条の7の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthOrder.29_7_2.1) | [7 / 21](#nhiincome) | [32,933](https://muratataturo.github.io/japan-law-as-code/#results/rule/nhiincome) | [11](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nhiincome) | [8](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nhiincome) |
| [台東区の国保料の年額と内訳](https://muratataturo.github.io/japan-law-as-code/#rule/taitofee) | [国民健康保険法施行令第29条の7第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthOrder.29_7.1) | [41 / 75](#taitofee) | [45,960](https://muratataturo.github.io/japan-law-as-code/#results/rule/taitofee) | [41](https://muratataturo.github.io/japan-law-as-code/#results/mutations/taitofee) | [28](https://muratataturo.github.io/japan-law-as-code/#results/proofs/taitofee) |
| [台東区の国保料を10期で納付](https://muratataturo.github.io/japan-law-as-code/#rule/taitopay) | [国民健康保険法第76条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.76_3.1) | [8 / 21](#taitopay) | [60,027](https://muratataturo.github.io/japan-law-as-code/#results/rule/taitopay) | [5](https://muratataturo.github.io/japan-law-as-code/#results/mutations/taitopay) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/taitopay) |
| [国保の保険料がかかる月数](https://muratataturo.github.io/japan-law-as-code/#rule/nhimonths) | [国民健康保険法第81条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.81.1) | [12 / 26](#nhimonths) | [3,133](https://muratataturo.github.io/japan-law-as-code/#results/rule/nhimonths) | [12](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nhimonths) | [10](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nhimonths) |
| [国保を抜けた後の請求と家族分](https://muratataturo.github.io/japan-law-as-code/#rule/nhibill) | [国民健康保険法第76条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.76.1) | [7 / 19](#nhibill) | [74](https://muratataturo.github.io/japan-law-as-code/#results/rule/nhibill) | [12](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nhibill) | [7](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nhibill) |
| [国保料の精算と未納への充当](https://muratataturo.github.io/japan-law-as-code/#rule/nhibalance) | [国民健康保険法第110条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.110.1) | [3 / 21](#nhibalance) | [178,773](https://muratataturo.github.io/japan-law-as-code/#results/rule/nhibalance) | [9](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nhibalance) | [11](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nhibalance) |
| [健康保険の標準報酬月額](https://muratataturo.github.io/japan-law-as-code/#rule/standardpay) | [健康保険法第40条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.40.1) | [1 / 8](#standardpay) | [260](https://muratataturo.github.io/japan-law-as-code/#results/rule/standardpay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/standardpay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/standardpay) |
| [傷病手当金の待期と金額](https://muratataturo.github.io/japan-law-as-code/#rule/sick) | [健康保険法第99条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.99.1) | [1 / 8](#sick) | [31,585](https://muratataturo.github.io/japan-law-as-code/#results/rule/sick) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/sick) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/sick) |
| [出産手当金の期間と金額](https://muratataturo.github.io/japan-law-as-code/#rule/maternity) | [健康保険法第102条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.102.1) | [1 / 7](#maternity) | [8,178](https://muratataturo.github.io/japan-law-as-code/#results/rule/maternity) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/maternity) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/maternity) |
| [出産育児一時金](https://muratataturo.github.io/japan-law-as-code/#rule/baby) | [健康保険法第101条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.101.1) | [1 / 6](#baby) | [30](https://muratataturo.github.io/japan-law-as-code/#results/rule/baby) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/baby) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/baby) |
| [健康保険給付の請求時効](https://muratataturo.github.io/japan-law-as-code/#rule/benefitlimit) | [健康保険法第193条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.193.1) | [1 / 7](#benefitlimit) | [48,225](https://muratataturo.github.io/japan-law-as-code/#results/rule/benefitlimit) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/benefitlimit) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/benefitlimit) |
| [健康保険の任意継続](https://muratataturo.github.io/japan-law-as-code/#rule/voluntary) | [健康保険法第37条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.37.1) | [2 / 8](#voluntary) | [2,204](https://muratataturo.github.io/japan-law-as-code/#results/rule/voluntary) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/voluntary) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/voluntary) |
| [退職後の国保加入の届出](https://muratataturo.github.io/japan-law-as-code/#rule/nhi) | [国民健康保険法施行規則第3条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthRules.3.1) | [1 / 6](#nhi) | [12,063](https://muratataturo.github.io/japan-law-as-code/#results/rule/nhi) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/nhi) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/nhi) |
| [75歳未満の医療費の負担割合](https://muratataturo.github.io/japan-law-as-code/#rule/copay) | [国民健康保険法第42条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.42.1) | [1 / 10](#copay) | [39,469](https://muratataturo.github.io/japan-law-as-code/#results/rule/copay) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/copay) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/copay) |
| [後期高齢者医療の加入年齢](https://muratataturo.github.io/japan-law-as-code/#rule/seniorcover) | [高齢者の医療の確保に関する法律第50条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/seniorHealth.50.1) | [1 / 7](#seniorcover) | [272](https://muratataturo.github.io/japan-law-as-code/#results/rule/seniorcover) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/seniorcover) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/seniorcover) |
| [後期高齢者医療の窓口負担](https://muratataturo.github.io/japan-law-as-code/#rule/seniorrate) | [高齢者の医療の確保に関する法律第67条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/seniorHealth.67.1) | [1 / 6](#seniorrate) | [8](https://muratataturo.github.io/japan-law-as-code/#results/rule/seniorrate) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/seniorrate) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/seniorrate) |
| [介護保険の加入区分](https://muratataturo.github.io/japan-law-as-code/#rule/carecover) | [介護保険法第9条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/nursingInsurance.9.1) | [1 / 8](#carecover) | [272](https://muratataturo.github.io/japan-law-as-code/#results/rule/carecover) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/carecover) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/carecover) |

### 子育て

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [第2子以降の児童手当の増額月](https://muratataturo.github.io/japan-law-as-code/#rule/childmore) | [児童手当法第9条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.9.1) | [1 / 14](#childmore) | [153,443](https://muratataturo.github.io/japan-law-as-code/#results/rule/childmore) | [3](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childmore) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childmore) |
| [児童手当で上の子を数える条件](https://muratataturo.github.io/japan-law-as-code/#rule/childrank) | [児童手当法第6条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.6.2) | [2 / 18](#childrank) | [253,159](https://muratataturo.github.io/japan-law-as-code/#results/rule/childrank) | [4](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childrank) | [5](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childrank) |
| [生計費の負担等が終わった後の児童手当の減額月](https://muratataturo.github.io/japan-law-as-code/#rule/childdrop) | [児童手当法第9条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.9.3) | [1 / 8](#childdrop) | [31,797](https://muratataturo.github.io/japan-law-as-code/#results/rule/childdrop) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childdrop) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childdrop) |
| [児童手当の月額](https://muratataturo.github.io/japan-law-as-code/#rule/childamount) | [児童手当法第6条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.6.1) | [1 / 9](#childamount) | [29,811](https://muratataturo.github.io/japan-law-as-code/#results/rule/childamount) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childamount) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childamount) |
| [児童手当の年齢の区切り](https://muratataturo.github.io/japan-law-as-code/#rule/childage) | [児童手当法第3条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.3.1) | [1 / 7](#childage) | [12,063](https://muratataturo.github.io/japan-law-as-code/#results/rule/childage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childage) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childage) |
| [児童手当の申請と開始月](https://muratataturo.github.io/japan-law-as-code/#rule/childrequest) | [児童手当法第8条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.8.2) | [1 / 8](#childrequest) | [108,127](https://muratataturo.github.io/japan-law-as-code/#results/rule/childrequest) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childrequest) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childrequest) |
| [児童手当の支払月](https://muratataturo.github.io/japan-law-as-code/#rule/childmonth) | [児童手当法第8条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.8.4) | [1 / 7](#childmonth) | [2,124](https://muratataturo.github.io/japan-law-as-code/#results/rule/childmonth) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/childmonth) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/childmonth) |

### 所得税

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [立替払金・退職手当の所得区分と源泉徴収](https://muratataturo.github.io/japan-law-as-code/#rule/fundtax) | [租税特別措置法第29条の5第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/special.29_5.1) | [2 / 8](#fundtax) | [45,023](https://muratataturo.github.io/japan-law-as-code/#results/rule/fundtax) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/fundtax) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/fundtax) |
| [育児・介護休業給付の非課税](https://muratataturo.github.io/japan-law-as-code/#rule/benefitfree) | [雇用保険法第12条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.12.1) | [1 / 6](#benefitfree) | [53](https://muratataturo.github.io/japan-law-as-code/#results/rule/benefitfree) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/benefitfree) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/benefitfree) |

### 会社

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [株主総会の決議](https://muratataturo.github.io/japan-law-as-code/#rule/stock) | [会社法第309条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/company.309.1) | [4 / 9](#stock) | [353,722](https://muratataturo.github.io/japan-law-as-code/#results/rule/stock) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/stock) | [4](https://muratataturo.github.io/japan-law-as-code/#results/proofs/stock) |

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
| [国民年金の免除と所得の審査対象](https://muratataturo.github.io/japan-law-as-code/#rule/penrelief) | [国民年金法第90条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.90.1) | [11 / 30](#penrelief) | [1,063](https://muratataturo.github.io/japan-law-as-code/#results/rule/penrelief) | [15](https://muratataturo.github.io/japan-law-as-code/#results/mutations/penrelief) | [10](https://muratataturo.github.io/japan-law-as-code/#results/proofs/penrelief) |
| [失業による国民年金の特例期間](https://muratataturo.github.io/japan-law-as-code/#rule/penwindow) | [国民年金法施行規則第77条の7第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pensionRules.77_7.1) | [14 / 26](#penwindow) | [8,937](https://muratataturo.github.io/japan-law-as-code/#results/rule/penwindow) | [12](https://muratataturo.github.io/japan-law-as-code/#results/mutations/penwindow) | [10](https://muratataturo.github.io/japan-law-as-code/#results/proofs/penwindow) |
| [国民年金の免除等の年度と所得の年](https://muratataturo.github.io/japan-law-as-code/#rule/penyear) | [国民年金法施行規則第77条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pensionRules.77_2.1) | [12 / 21](#penyear) | [8,937](https://muratataturo.github.io/japan-law-as-code/#results/rule/penyear) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/penyear) | [6](https://muratataturo.github.io/japan-law-as-code/#results/proofs/penyear) |
| [国民年金の免除等の申請期限](https://muratataturo.github.io/japan-law-as-code/#rule/penlimit) | [国民年金法第102条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.102.4) | [12 / 20](#penlimit) | [2,981](https://muratataturo.github.io/japan-law-as-code/#results/rule/penlimit) | [7](https://muratataturo.github.io/japan-law-as-code/#results/mutations/penlimit) | [3](https://muratataturo.github.io/japan-law-as-code/#results/proofs/penlimit) |

### 家族

| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |
| --- | --- | ---: | ---: | ---: | ---: |
| [法定養育費の月額](https://muratataturo.github.io/japan-law-as-code/#rule/legalcare) | [民法第766条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.766_3.1) | [1 / 9](#legalcare) | [2,416](https://muratataturo.github.io/japan-law-as-code/#results/rule/legalcare) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/legalcare) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/legalcare) |
| [養育費の先取特権の上限](https://muratataturo.github.io/japan-law-as-code/#rule/carepriority) | [民法第308条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.308_2.1) | [1 / 10](#carepriority) | [4,018](https://muratataturo.github.io/japan-law-as-code/#results/rule/carepriority) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/carepriority) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/carepriority) |
| [財産分与の申立期間](https://muratataturo.github.io/japan-law-as-code/#rule/assetlimit) | [民法第768条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.768.2) | [2 / 10](#assetlimit) | [13,682](https://muratataturo.github.io/japan-law-as-code/#results/rule/assetlimit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/assetlimit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/assetlimit) |
| [離婚時の年金分割請求期間](https://muratataturo.github.io/japan-law-as-code/#rule/splitlimit) | [厚生年金保険法第78条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.78_2.1) | [2 / 10](#splitlimit) | [13,682](https://muratataturo.github.io/japan-law-as-code/#results/rule/splitlimit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/mutations/splitlimit) | [2](https://muratataturo.github.io/japan-law-as-code/#results/proofs/splitlimit) |
| [共同親権での単独行使](https://muratataturo.github.io/japan-law-as-code/#rule/jointcare) | [民法第824条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.824_2.1) | [1 / 8](#jointcare) | [17](https://muratataturo.github.io/japan-law-as-code/#results/rule/jointcare) | [1](https://muratataturo.github.io/japan-law-as-code/#results/mutations/jointcare) | [1](https://muratataturo.github.io/japan-law-as-code/#results/proofs/jointcare) |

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
- Lean 照合 85,211 回　[shortfall_minimal](../proofs/JapanLaw.lean#L30)　[newest_none](../proofs/JapanLaw.lean#L311)　[newest_maximum](../proofs/JapanLaw.lean#L320)　[wage_revision_gap](../proofs/JapanLaw.lean#L343)

### wage-conversion

**日給・月給の時間換算**　[実装](../src/rules/wages.ts#L188)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageOrder.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/334M50002000016/20240331_505M60000100164)　[一覧へ](#ルールから探す)

1日の所定時間が一定で、日給と月給の一方または両方がある場合。日給は対象分のみ、月給部分は除外前の金額と除外額を入力します。時間額・週給・出来高払などは含めません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-a)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-too-large)
- 出典付きの例　[月給22万円から通勤手当と時間外手当を除く](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-a)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43899.html)
- 生成方法　日給から逆算した必要月額の上下1円。年間1〜366日・日ごとの所定時間・除外賃金を変え、整数で切り上げた必要額と照合
- 各区分の件数と先頭の入力　[条件を満たす 105,408](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/2)　[条件に届かない 43,188](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/158113)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/158114)　[入力エラー 9,543](https://muratataturo.github.io/japan-law-as-code/#probe/wage-conversion/19)
- Lean 照合 39,528 回　[rate_without_rounding](../proofs/JapanLaw.lean#L351)　[rate_rescale](../proofs/JapanLaw.lean#L356)　[monthly_threshold](../proofs/JapanLaw.lean#L367)

### wage-commission

**歩合給の時間換算**　[実装](../src/rules/wages.ts#L256)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageOrder.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/334M50002000016/20240331_505M60000100164)　[一覧へ](#ルールから探す)

月単位の歩合給で、その月の総労働時間と算入賃金を確認できる場合。固定月給を併給する場合は、年間の1か月平均所定時間で別に換算します。日給・週給や賃金保障の扱いは別途確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-commission-c)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-commission-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-commission-zero)
- 出典付きの例　[完全歩合給で、残業した月の時間額を確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-commission-c)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43899.html)
- 生成方法　月間の総労働時間1〜744時間。所定時間・固定給を変え、必要な歩合給を有理数で逆算し境界の1円前後を比較
- 各区分の件数と先頭の入力　[条件を満たす 59,520](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/2)　[条件に届かない 23,064](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/89281)　[情報不足 6](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/89282)　[入力エラー 6,719](https://muratataturo.github.io/japan-law-as-code/#probe/wage-commission/7)
- Lean 照合 26,784 回　[rate_without_rounding](../proofs/JapanLaw.lean#L351)　[rate_rescale](../proofs/JapanLaw.lean#L356)　[commission_threshold](../proofs/JapanLaw.lean#L377)　[pure_commission](../proofs/JapanLaw.lean#L383)　[same_hours](../proofs/JapanLaw.lean#L389)

### holiday

**祝日と休日**　[実装](../src/rules/holidays.ts#L79)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/holiday.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/323AC1000000178/20200101_430AC1000000057)　[一覧へ](#ルールから探す)

2022〜2027年の国民の祝日、振替休日、国民の祝日に挟まれた休日を対象とします。会社の休業日や官公庁の閉庁日は別です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/holiday-foundation)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/holiday-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/holiday-bad)
- 出典付きの例　[政令で定める建国記念の日](https://muratataturo.github.io/japan-law-as-code/#logs/public/holiday-foundation)　[参照資料](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)
- 生成方法　2022〜2027年の毎日を内閣府のCSVで照合。休日の内訳は同府の備考と比較
- 各区分の件数と先頭の入力　[計算結果 2,191](https://muratataturo.github.io/japan-law-as-code/#probe/holiday/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/holiday/2192)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/holiday/2193)
- Lean 照合 2,191 回　[firstOpen_minimal](../proofs/JapanLaw.lean#L451)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L472)　[bridge_exact](../proofs/JapanLaw.lean#L500)

### adult

**成年年齢**　[実装](../src/rules/calendar.ts#L17)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.4.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

2022年4月1日以降の日の開始時点で、民法第4条の年齢だけを確認します。過去の成年擬制、契約能力や個別の資格は判定しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/adult-reform)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/adult-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/adult-future)
- 出典付きの例　[2004年4月1日生まれで施行日を迎えた](https://muratataturo.github.io/japan-law-as-code/#logs/public/adult-reform)　[参照資料](https://www.moj.go.jp/MINJI/minji07_00238.html)
- 生成方法　連続8年分の生年月日を18年後の前後5日間で検査。2月29日の年繰上げを含む
- 各区分の件数と先頭の入力　[条件を満たす 8,766](https://muratataturo.github.io/japan-law-as-code/#probe/adult/3)　[条件に届かない 5,844](https://muratataturo.github.io/japan-law-as-code/#probe/adult/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/adult/14611)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/adult/14612)
- Lean 照合 4,383 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[age_difference](../proofs/JapanLaw.lean#L424)

### election

**選挙の年齢要件**　[実装](../src/rules/calendar.ts#L59)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/election.10.2)　[e-Gov](https://laws.e-gov.go.jp/law/325AC1000000100/20260903_508AC0000000027)　[一覧へ](#ルールから探す)

日本国民の選挙期日当日の年齢だけを扱います。選挙人名簿、住所、欠格事由、地方議員の選挙権要件、期日前投票等は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/election-eve)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/election-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/election-malformed)
- 出典付きの例　[選挙の翌日が18歳の誕生日](https://muratataturo.github.io/japan-law-as-code/#logs/public/election-eve)　[参照資料](https://www.city.niigata.lg.jp/shisei/senkyo/keihatsu/quiz.html)
- 生成方法　国政選挙の投票と6種類の被選挙権を年齢の境界5日間で比較
- 各区分の件数と先頭の入力　[条件を満たす 40,908](https://muratataturo.github.io/japan-law-as-code/#probe/election/2)　[条件に届かない 10,227](https://muratataturo.github.io/japan-law-as-code/#probe/election/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/election/51136)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/election/51137)
- Lean 照合 13,149 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[age_difference](../proofs/JapanLaw.lean#L424)

### period

**民法の期間計算**　[実装](../src/rules/calendar.ts#L117)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.140.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

民法の原則による暦日の計算です。法令や契約に別段の定めがある場合は、その規定を優先します。休日については選択した取引慣習を仮定します。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/period-leap)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/period-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/period-malformed)
- 出典付きの例　[9月18日の日中から4日間、土日祝に取引しない](https://muratataturo.github.io/japan-law-as-code/#logs/public/period-bridge)　[参照資料](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)
- 生成方法　初日算入・不算入と、日・週・月・年の末日を暦計算の別式で比較
- 各区分の件数と先頭の入力　[計算結果 46,752](https://muratataturo.github.io/japan-law-as-code/#probe/period/1)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/period/46753)　[入力エラー 14](https://muratataturo.github.io/japan-law-as-code/#probe/period/46754)
- Lean 照合 41,629 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[midnight_boundary](../proofs/JapanLaw.lean#L414)　[firstOpen_minimal](../proofs/JapanLaw.lean#L451)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L472)

### registry

**出生届・死亡届**　[実装](../src/rules/calendar.ts#L192)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/registry.43.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000224/20260903_508AC0000000027)　[一覧へ](#ルールから探す)

通常の届出期間を計算します。閉庁日の延長、国籍留保、在外公館への到達日などは含みません。届出先に早めに確認してください。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/registry-birth)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/registry-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/registry-malformed)
- 出典付きの例　[国内で4月1日に出生](https://muratataturo.github.io/japan-law-as-code/#logs/public/registry-birth)　[参照資料](https://www.moj.go.jp/ONLINE/FAMILYREGISTER/5-1.html)
- 生成方法　国内の出生と死亡の届出期間を4年分の日付から初日算入で確認
- 各区分の件数と先頭の入力　[計算結果 2,922](https://muratataturo.github.io/japan-law-as-code/#probe/registry/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/registry/2923)　[入力エラー 8](https://muratataturo.github.io/japan-law-as-code/#probe/registry/2924)
- Lean 照合 734 回　[inclusive_window](../proofs/JapanLaw.lean#L301)　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)

### appeal

**審査請求の期間**　[実装](../src/rules/calendar.ts#L237)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/appeals.18.1)　[e-Gov](https://laws.e-gov.go.jp/law/426AC0000000068/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

通常の処分について休日等の調整前の期間を比較します。実際の期限や提出の可否は判断しません。例外、送付方法、閉庁日、特別法などは窓口や専門家にご確認ください。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/appeal-short)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/appeal-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/appeal-invalid)
- 出典付きの例　[1月30日に処分を知り、4月に応当日がない](https://muratataturo.github.io/japan-law-as-code/#logs/public/appeal-january)　[参照資料](https://www.city.shinjuku.lg.jp/kusei/soumu02_002009.html)
- 生成方法　毎月1〜27日に処分があり、知った日まで0〜13か月空いた場合の二つの期間を比較
- 各区分の件数と先頭の入力　[計算結果 4,536](https://muratataturo.github.io/japan-law-as-code/#probe/appeal/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/appeal/4537)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/appeal/4538)
- Lean 照合 13,146 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[both_windows](../proofs/JapanLaw.lean#L436)　[late_notice](../proofs/JapanLaw.lean#L441)

### suit

**取消訴訟の出訴期間**　[実装](../src/rules/calendar.ts#L237)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/admin.14.1)　[e-Gov](https://laws.e-gov.go.jp/law/337AC0000000139/20261001_507AC0000000070)　[一覧へ](#ルールから探す)

通常の処分について休日等の調整前の期間を比較します。実際の期限や提出の可否は判断しません。例外、送付方法、閉庁日、特別法などは窓口や専門家にご確認ください。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-normal)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-malformed)
- 出典付きの例　[八丁味噌の登録をめぐり組合が審査請求](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-miso)　[参照資料](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-91290.pdf#page=3)
- 生成方法　毎月1〜27日に処分があり、知った日まで0〜13か月空いた場合の二つの期間を比較
- 各区分の件数と先頭の入力　[計算結果 4,536](https://muratataturo.github.io/japan-law-as-code/#probe/suit/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/suit/4537)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/suit/4538)
- Lean 照合 13,146 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[both_windows](../proofs/JapanLaw.lean#L436)　[late_notice](../proofs/JapanLaw.lean#L441)

### court-day

**裁判の期間と休日**　[実装](../src/rules/calendar.ts#L305)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/procedure.95.3)　[e-Gov](https://laws.e-gov.go.jp/law/408AC0000000109/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

民事訴訟法第95条第3項による休日調整だけを扱います。入力前の期間計算、裁判所が定めた期日や特別法の例外は別に確認してください。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/court-day-year)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/court-day-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/court-day-malformed)
- 出典付きの例　[民事訴訟の期間の末日が9月22日なら](https://muratataturo.github.io/japan-law-as-code/#logs/public/court-day-september)　[参照資料](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)
- 生成方法　民事訴訟の休日調整を内閣府データ・土日・年末年始から逆順に計算
- 各区分の件数と先頭の入力　[計算結果 2,188](https://muratataturo.github.io/japan-law-as-code/#probe/court-day/4)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/court-day/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/court-day/2192)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/court-day/2193)
- Lean 照合 2,191 回　[firstOpen_minimal](../proofs/JapanLaw.lean#L451)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L472)

### inheritance

**法定相続分**　[実装](../src/rules/inheritance.ts#L95)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.900.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

単純な家族構成と、先に亡くなった子1人を孫が代襲する場合を扱います。遺言・協議、特別受益、寄与分、債務、実際の分割額は扱いません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/inheritance-two)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/inheritance-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/inheritance-malformed)
- 出典付きの例　[配偶者と子2人が相続する](https://muratataturo.github.io/japan-law-as-code/#logs/public/inheritance-two)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4155.htm)
- 生成方法　配偶者の有無と第1〜第3順位の人数を変化。均等な取り分の逆数で確認
- 各区分の件数と先頭の入力　[計算結果 600](https://muratataturo.github.io/japan-law-as-code/#probe/inheritance/1)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/inheritance/601)　[入力エラー 25](https://muratataturo.github.io/japan-law-as-code/#probe/inheritance/602)
- Lean 照合 40,600 回　[sibling_pool](../proofs/JapanLaw.lean#L148)　[represented_branch](../proofs/JapanLaw.lean#L151)　[represented_all](../proofs/JapanLaw.lean#L564)　[siblings_all](../proofs/JapanLaw.lean#L571)

### allowance

**相続税の基礎控除**　[実装](../src/rules/tax.ts#L236)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.15.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

放棄がなかったものとした相続人を数えます。実子扱いの特別養子等は「普通養子以外」に含めます。民法上の相続分や申告要否は別に判断します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/allowance-three)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/allowance-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/allowance-malformed)
- 出典付きの例　[法定相続人が3人の場合](https://muratataturo.github.io/japan-law-as-code/#logs/public/allowance-three)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4102.htm)
- 生成方法　養子の算入人数、実子の有無と上限を検査。実子あり・他の相続人0人は保留
- 各区分の件数と先頭の入力　[計算結果 357](https://muratataturo.github.io/japan-law-as-code/#probe/allowance/2)　[個別確認 21](https://muratataturo.github.io/japan-law-as-code/#probe/allowance/1)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/allowance/379)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/allowance/380)
- Lean 照合 101 回　[allowance_increment](../proofs/JapanLaw.lean#L158)

### estate

**相続税の総額**　[実装](../src/rules/tax.ts#L298)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.16.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

基礎控除を引いた後の課税遺産総額を入力します。各人への実際の配分、2割加算、配偶者軽減等を反映する前の計算です。放棄や養子の人数制限等がある事案は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/estate-nta)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/estate-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/estate-malformed)
- 出典付きの例　[課税遺産1億5,200万円、配偶者と子2人](https://muratataturo.github.io/japan-law-as-code/#logs/public/estate-nta)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4155.htm)
- 生成方法　配偶者と子1〜6人の仮定取得額を国税庁の速算表で計算し、総額と比較
- 各区分の件数と先頭の入力　[計算結果 19,968](https://muratataturo.github.io/japan-law-as-code/#probe/estate/1)　[情報不足 8](https://muratataturo.github.io/japan-law-as-code/#probe/estate/19969)　[入力エラー 29](https://muratataturo.github.io/japan-law-as-code/#probe/estate/19970)
- Lean 照合 56,949 回　[estate_equals_quick](../proofs/JapanLaw.lean#L281)

### income

**所得税の累進税率**　[実装](../src/rules/tax.ts#L76)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.89.1)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年分の居住者の総合課税分で税額控除がない場合の所得税と復興特別所得税です。給与年収や売上を直接入れないでください。源泉徴収額や予定納税額を精算した最終納付額は計算しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-nta)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-bad)
- 出典付きの例　[課税所得700万円の本税](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-nta)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm)
- 生成方法　0〜3億3,000万円まで1,000円ごとに速算表と102.1%の整数計算で国税2項目を照合
- 各区分の件数と先頭の入力　[計算結果 330,001](https://muratataturo.github.io/japan-law-as-code/#probe/income/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/income/330002)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/income/330003)
- Lean 照合 50,001 回　[rounded_bounds](../proofs/JapanLaw.lean#L165)　[rounded_idempotent](../proofs/JapanLaw.lean#L169)　[income_equals_quick](../proofs/JapanLaw.lean#L189)　[income_monotone](../proofs/JapanLaw.lean#L194)　[combined_matches_quick](../proofs/JapanLaw.lean#L204)　[combined_monotone](../proofs/JapanLaw.lean#L210)　[recovery_product_in_range](../proofs/JapanLaw.lean#L216)

### gift

**贈与税の暦年課税**　[実装](../src/rules/tax.ts#L153)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/special.70_2_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/332AC0000000026/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

特例適用の要件を確認した暦年課税の計算明細段階です。配偶者控除、相続時精算課税、外国税額控除等は対象外。納付時の100円未満の端数処理前です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/gift-mixed)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/gift-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/gift-malformed)
- 出典付きの例　[一般100万円と特例400万円の混合](https://muratataturo.github.io/japan-law-as-code/#logs/public/gift-mixed)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4408.htm)
- 生成方法　控除後5,000万円まで両税率を1,000円ごとに照合。混合の按分・端数も比較
- 各区分の件数と先頭の入力　[計算結果 105,003](https://muratataturo.github.io/japan-law-as-code/#probe/gift/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/gift/105004)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/gift/105005)
- Lean 照合 100,002 回　[rounded_bounds](../proofs/JapanLaw.lean#L165)　[rounded_idempotent](../proofs/JapanLaw.lean#L169)　[general_equals_quick](../proofs/JapanLaw.lean#L239)　[special_equals_quick](../proofs/JapanLaw.lean#L260)

### resplace

**転居した年の個人住民税の課税先**　[実装](../src/rules/resident.ts#L33)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.318.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

国内で市区町村をまたいで一度引っ越した人の、通常の住所地課税です。指定年度と前年の対応を収録日の規定で示します。転居日から新住所を利用し、住民登録も同じ前提です。退職金への課税、過去の法改正や納付済みかは判定しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/resplace-after)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/resplace-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/resplace-invalid)
- 出典付きの例　[1月2日から別の市に居住](https://muratataturo.github.io/japan-law-as-code/#logs/public/resplace-after)　[参照資料](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/somu-seimu/20211022132416063.html)
- 生成方法　1901〜2099年度について前年末、元日、1月2日、年度初日、年末を対照。2025〜2027年は年間の全日付も照合。
- 各区分の件数と先頭の入力　[計算結果 2,078](https://muratataturo.github.io/japan-law-as-code/#probe/resplace/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/resplace/2081)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/resplace/2080)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/resplace/2079)
- Lean 照合 995 回　[january_first_address](../proofs/JapanLaw.lean#L1696)

### resbill

**住民税の普通徴収の各期額**　[実装](../src/rules/resident.ts#L156)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.320.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

通知書にある本人納付分を、年4回の通常の納期で等分し、千円未満の端数を第1期にまとめる例です。納期は条例で異なり、納税通知書で確認します。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/resbill-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/resbill-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/resbill-invalid)
- 出典付きの例　[新潟市・給与所得者①を普通徴収にした場合](https://muratataturo.github.io/japan-law-as-code/#logs/public/resbill-first)　[参照資料](https://www.city.niigata.lg.jp/kurashi/zei/siraberu/kojin/keisanrei.html)
- 生成方法　通知年額100円〜300万円を100円刻みで走査。回数×端数単位で割った余りを初回だけに加算し、小額・1円差・上限も検査。
- 各区分の件数と先頭の入力　[計算結果 29,964](https://muratataturo.github.io/japan-law-as-code/#probe/resbill/79)　[個別確認 40](https://muratataturo.github.io/japan-law-as-code/#probe/resbill/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/resbill/60005)　[入力エラー 30,008](https://muratataturo.github.io/japan-law-as-code/#probe/resbill/2)
- Lean 照合 9,961 回　[ordinary_four_parts](../proofs/JapanLaw.lean#L1707)

### respay

**給与天引きの住民税の月額**　[実装](../src/rules/resident.ts#L188)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_5.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

当初の税額通知にある給与の特別徴収分を6月から翌5月の12回で徴収する通常の場合です。年収からの概算や年の途中の変更は含みません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/respay-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/respay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/respay-invalid)
- 出典付きの例　[新潟市・給与所得者①の月割額](https://muratataturo.github.io/japan-law-as-code/#logs/public/respay-first)　[参照資料](https://www.city.niigata.lg.jp/kurashi/zei/siraberu/kojin/keisanrei.html)
- 生成方法　通知年額100円〜300万円を100円刻みで走査。回数×端数単位で割った余りを初回だけに加算し、小額・1円差・上限も検査。
- 各区分の件数と先頭の入力　[計算結果 29,992](https://muratataturo.github.io/japan-law-as-code/#probe/respay/23)　[個別確認 12](https://muratataturo.github.io/japan-law-as-code/#probe/respay/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/respay/60005)　[入力エラー 30,008](https://muratataturo.github.io/japan-law-as-code/#probe/respay/2)
- Lean 照合 9,989 回　[wage_twelve_parts](../proofs/JapanLaw.lean#L1712)

### respension

**年金から引く住民税の本徴収額**　[実装](../src/rules/resident.ts#L221)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_8.2)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

年金天引きが継続し、4・6・8月に仮徴収済みで、残りを10・12・翌2月の3回に分ける例です。年金分の住民税等だけを使います。年金の受給額や仮徴収額を推定しません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/respension-ordinary)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/respension-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/respension-invalid)
- 出典付きの例　[新潟市・仮徴収後に年金から3回で本徴収](https://muratataturo.github.io/japan-law-as-code/#logs/public/respension-ordinary)　[参照資料](https://www.city.niigata.lg.jp/kurashi/zei/siraberu/kojin/keisanrei.html)
- 生成方法　仮徴収済み合計と年税額を別々に変え、過大徴収、残額0、端数を10月に寄せる場合を検査。
- 各区分の件数と先頭の入力　[計算結果 40,752](https://muratataturo.github.io/japan-law-as-code/#probe/respension/1)　[個別確認 7,233](https://muratataturo.github.io/japan-law-as-code/#probe/respension/3)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/respension/47986)　[入力エラー 12](https://muratataturo.github.io/japan-law-as-code/#probe/respension/47985)
- Lean 照合 50,000 回　[pension_three_parts](../proofs/JapanLaw.lean#L1720)　[pension_overpayment](../proofs/JapanLaw.lean#L1726)

### resexit

**退職時の住民税の一括徴収**　[実装](../src/rules/resident.ts#L283)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_5.2)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

給与から住民税を特別徴収中で、退職して旧勤務先から通常の給与を受けなくなった場合です。翌月以降の残額について、旧勤務先の一括徴収義務を確認します。税額そのものや退職所得の計算は行いません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/resexit-winter)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/resexit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/resexit-invalid)
- 出典付きの例　[1月の退職で本人からの申出がない](https://muratataturo.github.io/japan-law-as-code/#logs/public/resexit-winter)　[参照資料](https://www.pref.saitama.lg.jp/a0210/z-kurashiindex/z-kyuyo-tokucho-qa.html)
- 生成方法　残額100〜100万円を100円刻みで設定。退職月・申出の別に5月末までの支払いを残額の1円前・同額・1円後で照合。
- 各区分の件数と先頭の入力　[条件に届かない 2](https://muratataturo.github.io/japan-law-as-code/#probe/resexit/60001)　[計算結果 60,000](https://muratataturo.github.io/japan-law-as-code/#probe/resexit/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/resexit/60005)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/resexit/60003)　[入力エラー 14](https://muratataturo.github.io/japan-law-as-code/#probe/resexit/60004)
- Lean 照合 12,000 回　[lump_strict](../proofs/JapanLaw.lean#L1737)　[lump_months](../proofs/JapanLaw.lean#L1742)

### interest

**貸付利息の上限**　[実装](../src/rules/interest.ts#L32)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/interest.1.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000100/20100618_418AC0000000115)　[一覧へ](#ルールから探す)

単一または同じ営業貸主からの追加・同時の金銭消費貸借で、新規貸付の固定単利年率だけを比較します。保証料、天引き、手数料等を含む場合は個別確認です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/interest-limit)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/interest-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/interest-zero)
- 出典付きの例　[元本10万円、年18%で契約](https://muratataturo.github.io/japan-law-as-code/#logs/public/interest-limit)　[参照資料](https://www.fsa.go.jp/policy/kashikin/04.pdf#page=6)
- 生成方法　10万・100万円の前後10円を1円刻み、年0〜25%を0.01ポイント刻みで照合
- 各区分の件数と先頭の入力　[条件を満たす 74,342](https://muratataturo.github.io/japan-law-as-code/#probe/interest/1)　[条件に届かない 30,700](https://muratataturo.github.io/japan-law-as-code/#probe/interest/2002)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/interest/105043)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/interest/105044)
- Lean 照合 11 回　[shortfall_minimal](../proofs/JapanLaw.lean#L30)　[cap_exact](../proofs/JapanLaw.lean#L89)　[cap_nonincreasing](../proofs/JapanLaw.lean#L97)　[excess_split](../proofs/JapanLaw.lean#L508)

### damages

**貸付の遅延損害金**　[実装](../src/rules/interest.ts#L92)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/interest.4.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000100/20100618_418AC0000000115)　[一覧へ](#ルールから探す)

利息制限法上の単一の金銭消費貸借で、違約金を含めた予定賠償額の年率だけを比較します。他法令の特則・追加貸付等は対象外です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/damages-private)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/damages-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/damages-malformed)
- 出典付きの例　[2000年の貸付約定をそのまま評価できるか](https://muratataturo.github.io/japan-law-as-code/#logs/public/damages-old)　[参照資料](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-84341.pdf#page=2)
- 生成方法　営業・非営業、元本区分ごとに年0〜30%を0.01ポイント刻みで検査
- 各区分の件数と先頭の入力　[条件を満たす 13,744](https://muratataturo.github.io/japan-law-as-code/#probe/damages/1)　[条件に届かない 4,262](https://muratataturo.github.io/japan-law-as-code/#probe/damages/2002)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/damages/18007)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/damages/18008)
- Lean 照合 22 回　[no_rate_rounding](../proofs/JapanLaw.lean#L105)　[excess_split](../proofs/JapanLaw.lean#L508)

### cancellation

**消費者の解約料**　[実装](../src/rules/interest.ts#L139)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/consumer.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/412AC0000000061/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

同種契約の解除事由・時期等の区分に応じた平均的な損害が別途確認できている場合の差額に限ります。損害自体の認定はしません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-venue)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-malformed)
- 出典付きの例　[保守契約の残月数と月額料金で計算する中途解約金](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-membership)　[参照資料](https://www.caa.go.jp/policies/policy/consumer_system/collective_litigation_system/about_system/case_examples_of_injunction/assets/consumer_system_cms204_260413_16.pdf#page=41)
- 生成方法　解約料と確認済みの平均的損害を1円単位の差額から検査
- 各区分の件数と先頭の入力　[条件を満たす 3,004](https://muratataturo.github.io/japan-law-as-code/#probe/cancellation/1)　[条件に届かない 4,000](https://muratataturo.github.io/japan-law-as-code/#probe/cancellation/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/cancellation/7005)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/cancellation/7006)
- Lean 照合 35 回　[shortfall_minimal](../proofs/JapanLaw.lean#L30)　[excess_split](../proofs/JapanLaw.lean#L508)

### consumer-delay

**消費者契約の遅延損害金**　[実装](../src/rules/interest.ts#L185)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/consumer.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/412AC0000000061/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

未払額に対する損害賠償予定と違約金の合算単利年率が判明している消費者契約だけを扱います。日数や請求総額は計算しません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/consumer-delay-limit)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/consumer-delay-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/consumer-delay-malformed)
- 出典付きの例　[保守サービスの会員規約に年15%の延滞利息](https://muratataturo.github.io/japan-law-as-code/#logs/public/consumer-delay-support)　[参照資料](https://www.caa.go.jp/policies/policy/consumer_system/collective_litigation_system/about_system/case_examples_of_injunction/assets/consumer_system_cms204_260413_16.pdf#page=41)
- 生成方法　単利年率0〜30%で境界と超過分を検査
- 各区分の件数と先頭の入力　[条件を満たす 1,461](https://muratataturo.github.io/japan-law-as-code/#probe/consumer-delay/1)　[条件に届かない 1,540](https://muratataturo.github.io/japan-law-as-code/#probe/consumer-delay/1462)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/consumer-delay/3002)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/consumer-delay/3003)
- Lean 照合 100,011 回　[excess_split](../proofs/JapanLaw.lean#L508)　[consumer_below](../proofs/JapanLaw.lean#L517)　[consumer_hold](../proofs/JapanLaw.lean#L522)

### cooling

**クーリング・オフ**　[実装](../src/rules/contracts.ts#L36)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

対象取引・起算日を確認済みの場合に、通常の8日または20日の暦日を比較します。妨害、書面不備、適用除外や期間経過後の他の救済は別に確認します。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-last)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-malformed)
- 出典付きの例　[通販で注文した衣類の色を間違えた](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-online)　[参照資料](https://www.kokusen.go.jp/mimamori/kmj_mailmag/kmj-support211.html)
- 生成方法　うるう年366日 × 6類型 × 受領から25日分と通販の保留
- 各区分の件数と先頭の入力　[条件を満たす 26,352](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/1)　[条件に届かない 28,548](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/9)　[個別確認 366](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/151)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/55267)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/cooling/55268)
- Lean 照合 734 回　[inclusive_window](../proofs/JapanLaw.lean#L301)

### mail-return

**通信販売の返品**　[実装](../src/rules/contracts.ts#L121)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.15_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

広告を見て申し込んだ通常の通信販売の商品が対象です。返品特約、契約不適合、誤認表示、事業用取引等がある場合は別途確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/mail-return-no-terms)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/mail-return-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/mail-return-malformed)
- 出典付きの例　[返品送料の表示があった通販の事例](https://muratataturo.github.io/japan-law-as-code/#logs/public/mail-return-terms)　[参照資料](https://www.kokusen.go.jp/mimamori/kmj_mailmag/kmj-support211.html)
- 生成方法　4年分の引渡日ごとに、特約なし・表示あり・未確認を比較
- 各区分の件数と先頭の入力　[計算結果 1,461](https://muratataturo.github.io/japan-law-as-code/#probe/mail-return/1)　[個別確認 2,922](https://muratataturo.github.io/japan-law-as-code/#probe/mail-return/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/mail-return/4384)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/mail-return/4385)
- Lean 照合 367 回　[inclusive_window](../proofs/JapanLaw.lean#L301)

### minor

**未成年者の同意**　[実装](../src/rules/contracts.ts#L171)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.5.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

2022年4月以降の未成年者の行為類型について、第5条の同意の要否を確認します。取消しの成否、意思能力、追認や返金の可否は判断しません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/minor-pocket)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/minor-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/minor-malformed)
- 出典付きの例　[自由に使ってよいお小遣いの範囲](https://muratataturo.github.io/japan-law-as-code/#logs/public/minor-pocket)　[参照資料](https://www.moj.go.jp/seinen/chapter_02/commentary.html)
- 生成方法　有償の契約と例外3類型、事実評価が必要な場合を全件比較
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/minor/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/minor/5)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/minor/6)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/minor/7)
- Lean 照合 5 回　[consent_partition](../proofs/JapanLaw.lean#L535)

### land

**普通借地権の期間**　[実装](../src/rules/contracts.ts#L222)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/lease.3.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000090/20260521_504AC0000000048)　[一覧へ](#ルールから探す)

借地借家法が適用される建物所有目的の普通借地で、当事者が設定・更新するときの年単位の存続期間です。更新の成否は扱いません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/land-new)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/land-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/land-malformed)
- 出典付きの例　[当初15年とした普通借地権](https://muratataturo.github.io/japan-law-as-code/#logs/public/land-ordinary)　[参照資料](https://www.mlit.go.jp/totikensangyo/totikensangyo_tk5_000106.html)
- 生成方法　設定・初回更新・2回目以降の更新それぞれで合意期間0〜999年を検査
- 各区分の件数と先頭の入力　[計算結果 3,000](https://muratataturo.github.io/japan-law-as-code/#probe/land/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/land/3001)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/land/3002)
- Lean 照合 303 回　[land_least](../proofs/JapanLaw.lean#L289)

### building

**建物賃貸借の期間**　[実装](../src/rules/contracts.ts#L271)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/lease.29.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000090/20260521_504AC0000000048)　[一覧へ](#ルールから探す)

合意した期間について、借地借家法第29条第1項の扱いを確認します。定期借家契約の有効性や、更新・退去の可否は別の問題です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/building-short)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/building-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/building-malformed)
- 出典付きの例　[6か月だけの普通建物賃貸借](https://muratataturo.github.io/japan-law-as-code/#logs/public/building-six)　[参照資料](https://www.mlit.go.jp/jutakukentiku/house/content/001399558.pdf#page=39)
- 生成方法　普通借家・定期借家・未確認を1〜1,200か月で比較
- 各区分の件数と先頭の入力　[計算結果 2,400](https://muratataturo.github.io/japan-law-as-code/#probe/building/1)　[個別確認 1,200](https://muratataturo.github.io/japan-law-as-code/#probe/building/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/building/3601)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/building/3602)
- Lean 照合 3,600 回　[short_lease](../proofs/JapanLaw.lean#L545)

### marriage

**婚姻適齢**　[実装](../src/rules/contracts.ts#L315)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.731.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

現行の年齢要件だけを、確認済みの満年齢で評価します。婚姻の成立や他の要件、年齢引上げ前の経過措置は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/marriage-both)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/marriage-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/marriage-bad)
- 出典付きの例　[一方が17歳、相手が20歳のとき](https://muratataturo.github.io/japan-law-as-code/#logs/public/marriage-before)　[参照資料](https://www.moj.go.jp/content/001300586.pdf#page=6)
- 生成方法　双方の満年齢0〜150歳の組合せを個別の不等式で確認
- 各区分の件数と先頭の入力　[条件を満たす 17,689](https://muratataturo.github.io/japan-law-as-code/#probe/marriage/2737)　[条件に届かない 5,112](https://muratataturo.github.io/japan-law-as-code/#probe/marriage/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/marriage/22802)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/marriage/22803)
- Lean 照合 22,801 回　[marriage_condition](../proofs/JapanLaw.lean#L295)

### examtime

**職場の健康診断の時期と間隔**　[実装](../src/rules/occupation.ts#L73)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.44.1)　[e-Gov](https://laws.e-gov.go.jp/law/347M50002000032/20261001_508M60000100116)　[一覧へ](#ルールから探す)

事業者が行う一般健康診断の基本と、歯に有害な業務での歯科健診を区別します。各検査項目の省略可否や受診日、違法性は判定しません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/examtime-year)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/examtime-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/examtime-clinic)
- 出典付きの例　[常用の人を雇い入れた後に行う定期健診](https://muratataturo.github.io/japan-law-as-code/#logs/public/examtime-year)　[参照資料](https://www.pref.miyagi.jp/site/soudannqa/soudan9-1.html)
- 生成方法　一般、特定業務、歯科の間隔・配置替え、胸部検査の特則を別々に照合。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/examtime/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/examtime/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/examtime/6)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/examtime/5)
- Lean 照合 3 回　[occ_exam_intervals](../proofs/JapanLaw.lean#L4192)　[occ_exam_general](../proofs/JapanLaw.lean#L4195)

### examentry

**雇入れ時健診と前の健康診断の証明**　[実装](../src/rules/occupation.ts#L165)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.43.1)　[e-Gov](https://laws.e-gov.go.jp/law/347M50002000032/20261001_508M60000100116)　[一覧へ](#ルールから探す)

常時使用する人を雇い入れる場合の医師による一般健康診断です。採用選考や特殊健診は含みません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/examentry-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/examentry-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/examentry-ninety)
- 出典付きの例　[入社前に受けた健診なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/examentry-first)　[参照資料](https://www.mhlw.go.jp/web/t_doc?dataId=74003000&dataType=0&pageNo=2)
- 生成方法　受診歴、期間経過、証明と項目の一致ごとに再検査を必要とする項目が残るかを確認。
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/examentry/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/examentry/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/examentry/7)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/examentry/8)
- Lean 照合 5 回　[occ_proof_needed](../proofs/JapanLaw.lean#L4197)　[occ_partial](../proofs/JapanLaw.lean#L4200)　[occ_recent_only](../proofs/JapanLaw.lean#L4202)

### exampart

**パート・有期雇用の一般健康診断の対象**　[実装](../src/rules/occupation.ts#L218)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safety.66.1)　[e-Gov](https://laws.e-gov.go.jp/law/347AC0000000057/20261001_507AC0000000033)　[一覧へ](#ルールから探す)

直接雇用の短時間・有期雇用で、同じ事業場の同種業務の通常の労働者と比較できる場合。一般健診の実施義務に関する通達上の条件を確認します。特殊健診や派遣は別です。

- 公開ログ 16件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/exampart-equal)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/exampart-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/exampart-zero)
- 出典付きの例　[通常40時間に対し週30時間で無期雇用](https://muratataturo.github.io/japan-law-as-code/#logs/public/exampart-equal)　[参照資料](https://www.mhlw.go.jp/web/t_doc?dataId=00tc4731&dataType=1&pageNo=1)
- 生成方法　本人の週分数を1分ずつ変えて比較。通常の週分数から4分の1の整数部分を引き、1分未満の差、雇用期間と特定業務の有無を独立に照合。
- 各区分の件数と先頭の入力　[条件を満たす 29,765](https://muratataturo.github.io/japan-law-as-code/#probe/exampart/1)　[条件に届かない 88,993](https://muratataturo.github.io/japan-law-as-code/#probe/exampart/3)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/exampart/118756)　[情報不足 8](https://muratataturo.github.io/japan-law-as-code/#probe/exampart/118762)　[入力エラー 34](https://muratataturo.github.io/japan-law-as-code/#probe/exampart/118758)
- Lean 照合 44,958 回　[occ_week_iff](../proofs/JapanLaw.lean#L4205)　[occ_week_minimal](../proofs/JapanLaw.lean#L4207)　[occ_week_exact](../proofs/JapanLaw.lean#L4209)　[occ_all_terms](../proofs/JapanLaw.lean#L4211)　[occ_six_window](../proofs/JapanLaw.lean#L4215)

### examreport

**健診結果の労働基準監督署への報告**　[実装](../src/rules/occupation.ts#L335)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.52.1)　[e-Gov](https://laws.e-gov.go.jp/law/347M50002000032/20261001_508M60000100116)　[一覧へ](#ルールから探す)

安衛則52条の定期報告です。対象人数は事業場の常時使用者数。企業全体・受診者数とは区別し、派遣等の人数に迷うときは確認します。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/examreport-fifty)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/examreport-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/examreport-minus)
- 出典付きの例　[事業場で常時50人。一般健診の定期分](https://muratataturo.github.io/japan-law-as-code/#logs/public/examreport-fifty)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/newpage_50800.html)
- 生成方法　常時1〜500人の一般の定期分、人数を条件にしない有害業務の定期歯科健診と雇入れ時のみの健診を照合。
- 各区分の件数と先頭の入力　[計算結果 502](https://muratataturo.github.io/japan-law-as-code/#probe/examreport/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/examreport/2005)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/examreport/2001)　[入力エラー 1,508](https://muratataturo.github.io/japan-law-as-code/#probe/examreport/2)
- Lean 照合 502 回　[occ_periodic](../proofs/JapanLaw.lean#L4218)　[occ_hazard_dental](../proofs/JapanLaw.lean#L4220)

### examrecord

**職場の健診の記録・本人通知と医師の意見**　[実装](../src/rules/occupation.ts#L424)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.51.1)　[e-Gov](https://laws.e-gov.go.jp/law/347M50002000032/20261001_508M60000100116)　[一覧へ](#ルールから探す)

安衛則51条の健康診断個人票と有所見時の意見聴取。特殊健診の別の保存年限・診療録・ストレスチェック・任意検診は計算しません。氏名・病名や検査値は入力しないでください。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/examrecord-keep)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/examrecord-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/examrecord-bad)
- 出典付きの例　[会社の一般健診後、個人票に記録し本人に通知](https://muratataturo.github.io/japan-law-as-code/#logs/public/examrecord-keep)　[参照資料](https://jsite.mhlw.go.jp/nagasaki-roudoukyoku/content/contents/nagasaki-22083102.pdf#page=1)
- 生成方法　通常、別の医師、自発的の3経路ごとに保存年数と有所見時の意見聴取の月数を照合。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/examrecord/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/examrecord/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/examrecord/5)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/examrecord/6)
- Lean 照合 3 回　[occ_two_periods](../proofs/JapanLaw.lean#L4222)

### restspace

**職場の休憩設備と有害な作業場の例外**　[実装](../src/rules/occupation.ts#L532)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.613.1)　[e-Gov](https://laws.e-gov.go.jp/law/347M50002000032/20261001_508M60000100116)　[一覧へ](#ルールから探す)

休憩を有効に取るための設備です。横になれる休養室・仮眠場所や休憩時間の長さはそれぞれ別に確認します。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/restspace-care)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/restspace-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/restspace-bad)
- 出典付きの例　[介護施設の通常の作業場に休憩室がない](https://muratataturo.github.io/japan-law-as-code/#logs/public/restspace-care)　[参照資料](https://www.pref.miyagi.jp/site/soudannqa/soudan9-2.html)
- 生成方法　事務所、通常の作業場、有害な現場、坑内の例外と適用関係不明を比較。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/restspace/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/restspace/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/restspace/6)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/restspace/7)
- Lean 照合 3 回　[occ_workplace](../proofs/JapanLaw.lean#L4223)

### liespace

**横になれる休養室・休養所の設置人数**　[実装](../src/rules/occupation.ts#L589)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.618.1)　[e-Gov](https://laws.e-gov.go.jp/law/347M50002000032/20261001_508M60000100116)　[一覧へ](#ルールから探す)

同じ事業場で常時使う労働者の人数を確認します。通常の休憩場所や仮眠の設備は別です。

- 公開ログ 17件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/liespace-desk)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/liespace-need)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/liespace-part)
- 出典付きの例　[常時50人。総数のみで該当](https://muratataturo.github.io/japan-law-as-code/#logs/public/liespace-fifty)　[参照資料](https://www.mhlw.go.jp/content/11300000/000905329.pdf#page=6)
- 生成方法　事務所・現場別に1〜500人を検査し、総数が30〜49人なら内数の全組合せを照合。範囲外や不要な値を拒否。
- 各区分の件数と先頭の入力　[計算結果 2,582](https://muratataturo.github.io/japan-law-as-code/#probe/liespace/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/liespace/3667)　[情報不足 43](https://muratataturo.github.io/japan-law-as-code/#probe/liespace/59)　[入力エラー 1,056](https://muratataturo.github.io/japan-law-as-code/#probe/liespace/2)
- Lean 照合 1,780 回　[occ_bed_unneeded](../proofs/JapanLaw.lean#L4225)　[occ_only_when_relevant](../proofs/JapanLaw.lean#L4227)　[occ_no_prompt](../proofs/JapanLaw.lean#L4242)　[occ_bed_preserved](../proofs/JapanLaw.lean#L4248)

### napspace

**勤務中に仮眠や睡眠を取るための設備**　[実装](../src/rules/occupation.ts#L667)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.616.1)　[e-Gov](https://laws.e-gov.go.jp/law/347M50002000032/20261001_508M60000100116)　[一覧へ](#ルールから探す)

夜間の睡眠の必要性や就業中の仮眠の機会を基に設備を確認します。仮眠中の労働時間・賃金は別です。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/napspace-night)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/napspace-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/napspace-bad)
- 出典付きの例　[事務所で夜間に睡眠を与える必要がある](https://muratataturo.github.io/japan-law-as-code/#logs/public/napspace-night)　[参照資料](https://www.mhlw.go.jp/web/t_doc?dataId=74089000)
- 生成方法　睡眠の必要性・仮眠の機会の真理値4組と不明、不要な追加値を両方の規則で確認。
- 各区分の件数と先頭の入力　[計算結果 8](https://muratataturo.github.io/japan-law-as-code/#probe/napspace/1)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/napspace/5)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/napspace/6)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/napspace/14)
- Lean 照合 8 回　[occ_nap_alone](../proofs/JapanLaw.lean#L4252)　[occ_sleep_missing](../proofs/JapanLaw.lean#L4253)

### standseat

**立ち仕事の途中で座るためのいす**　[実装](../src/rules/occupation.ts#L716)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.615.1)　[e-Gov](https://laws.e-gov.go.jp/law/347M50002000032/20261001_508M60000100116)　[一覧へ](#ルールから探す)

持続的な立ち仕事の途中で座れる場合の設備。個別の医療上の配慮や業種独自の基準は別です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/standseat-desk)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/standseat-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/standseat-bad)
- 出典付きの例　[事務所で立ち仕事の途中にしばしば座れる](https://muratataturo.github.io/japan-law-as-code/#logs/public/standseat-desk)　[参照資料](https://www.mhlw.go.jp/web/t_doc?dataId=74089000)
- 生成方法　継続的な立ち仕事と座る機会の2条件、その不明と欠落を両方の規則で確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/standseat/1)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/standseat/4)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/standseat/5)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/standseat/12)
- Lean 照合 6 回　[occ_during_work](../proofs/JapanLaw.lean#L4255)

### jobenter

**雇用保険の資格取得届の期限**　[実装](../src/rules/employer.ts#L99)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.6.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50002000003/20261022_508M60000100149)　[一覧へ](#ルールから探す)

事業主が管轄のハローワークに行う通常の届出です。日雇・特例・遡及処理や加入の可否、個々の受理日は扱いません。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobenter-april)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobenter-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobenter-invalid)
- 出典付きの例　[4月1日に資格を取得。翌月10日は日曜](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobenter-april)　[参照資料](https://jsite.mhlw.go.jp/okayama-roudoukyoku/news_topics/_70188/33030_00010.html)
- 生成方法　毎日の資格取得に対して翌月10日を別に生成。内閣府CSVと曜日・年末年始から逆順に作った開庁日表と照合。
- 各区分の件数と先頭の入力　[計算結果 2,160](https://muratataturo.github.io/japan-law-as-code/#probe/jobenter/1)　[個別確認 33](https://muratataturo.github.io/japan-law-as-code/#probe/jobenter/2161)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/jobenter/2194)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/jobenter/2195)
- Lean 照合 2,191 回　[emp_tenth_days](../proofs/JapanLaw.lean#L4143)　[emp_open](../proofs/JapanLaw.lean#L4145)　[emp_calendar_end](../proofs/JapanLaw.lean#L4150)

### jobexit

**雇用保険の資格喪失届の期限**　[実装](../src/rules/employer.ts#L129)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50002000003/20261022_508M60000100149)　[一覧へ](#ルールから探す)

通常の退職か、資格を喪失した日が確定した場合。事業主が管轄のハローワークに行う通常の届出です。日雇・特例・遡及処理や加入の可否、個々の受理日は扱いません。

- 公開ログ 17件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobexit-march)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobexit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobexit-invalid)
- 出典付きの例　[3月末に退職。10日目が土曜](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobexit-march)　[参照資料](https://jsite.mhlw.go.jp/nagasaki-roudoukyoku/content/contents/no50-25122201.pdf#page=2)
- 生成方法　退職日と喪失日の2経路を全日付で比較。1日目を定め、9を足して開庁日表を参照。
- 各区分の件数と先頭の入力　[計算結果 4,355](https://muratataturo.github.io/japan-law-as-code/#probe/jobexit/1)　[個別確認 31](https://muratataturo.github.io/japan-law-as-code/#probe/jobexit/2179)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/jobexit/4387)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/jobexit/4388)
- Lean 照合 4,382 回　[emp_ten_inclusive](../proofs/JapanLaw.lean#L4135)　[emp_retirement_shift](../proofs/JapanLaw.lean#L4137)　[emp_retirement_match](../proofs/JapanLaw.lean#L4139)　[emp_retirement_first](../proofs/JapanLaw.lean#L4141)　[emp_open](../proofs/JapanLaw.lean#L4145)　[emp_calendar_end](../proofs/JapanLaw.lean#L4150)　[emp_from_known_loss](../proofs/JapanLaw.lean#L4153)

### jobshift

**雇用保険の転勤届の期限と提出先**　[実装](../src/rules/employer.ts#L177)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.13.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50002000003/20261022_508M60000100149)　[一覧へ](#ルールから探す)

同じ事業主の下で雇用保険の事業所を移ったとき。事業主が管轄のハローワークに行う通常の届出です。日雇・特例・遡及処理や加入の可否、個々の受理日は扱いません。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobshift-april)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobshift-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobshift-invalid)
- 出典付きの例　[4月1日付で他の適用事業所に転勤](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobshift-april)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/koyouhoken/tetsuduki_ichiran01.html)
- 生成方法　転勤日を全日付で動かし、開庁日表に照合。同一事業所で不要な日付を指定すれば拒否。
- 各区分の件数と先頭の入力　[条件に届かない 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobshift/2194)　[計算結果 2,178](https://muratataturo.github.io/japan-law-as-code/#probe/jobshift/1)　[個別確認 15](https://muratataturo.github.io/japan-law-as-code/#probe/jobshift/2179)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/jobshift/2196)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/jobshift/2195)
- Lean 照合 2,192 回　[emp_ten_inclusive](../proofs/JapanLaw.lean#L4135)　[emp_open](../proofs/JapanLaw.lean#L4145)　[emp_calendar_end](../proofs/JapanLaw.lean#L4150)

### jobletter

**離職票のための離職証明書の添付と後日の請求**　[実装](../src/rules/employer.ts#L228)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50002000003/20261022_508M60000100149)　[一覧へ](#ルールから探す)

通常の離職に伴う雇用保険の資格喪失届と、本人からの後日の求め。特別な添付省略・遡及処理や再交付、労基法上の退職証明書は扱いません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobletter-want)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobletter-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobletter-invalid)
- 出典付きの例　[離職時58歳で不要と明示](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobletter-before)　[参照資料](https://jsite.mhlw.go.jp/saitama-roudoukyoku/content/contents/002510667.pdf#page=7)
- 生成方法　本人が希望しないときの全年齢と、希望・明示なし・提出前後の表を照合。不要な年齢の混入を拒否。
- 各区分の件数と先頭の入力　[計算結果 135](https://muratataturo.github.io/japan-law-as-code/#probe/jobletter/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobletter/164)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/jobletter/172)　[入力エラー 42](https://muratataturo.github.io/japan-law-as-code/#probe/jobletter/133)
- Lean 照合 136 回　[emp_omit_iff](../proofs/JapanLaw.lean#L4163)　[emp_required](../proofs/JapanLaw.lean#L4166)　[emp_58_59](../proofs/JapanLaw.lean#L4168)　[emp_later](../proofs/JapanLaw.lean#L4170)

### hirein

**健康保険・厚生年金の資格取得届の期間**　[実装](../src/rules/employer.ts#L381)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/healthRules.24.1)　[e-Gov](https://laws.e-gov.go.jp/law/215M10000008036/20261028_508M60000100151)　[一覧へ](#ルールから探す)

適用事業所の通常の被用者に関する健康保険・厚生年金の届出を扱います。該当する制度の資格と届出義務を確認済みとし、船員、任意継続、同日得喪、年齢到達や特例を除きます。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/hirein-april)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/hirein-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/hirein-invalid)
- 出典付きの例　[4月1日に資格を取得](https://muratataturo.github.io/japan-law-as-code/#logs/public/hirein-april)　[参照資料](https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha1/20150422.html)
- 生成方法　15年分の日付を通算日に置き換え、取得当日を数える場合と数えない場合の5日目を比較。
- 各区分の件数と先頭の入力　[計算結果 5,477](https://muratataturo.github.io/japan-law-as-code/#probe/hirein/1)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/hirein/5478)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/hirein/5481)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/hirein/5482)
- Lean 照合 2,191 回　[emp_five_first](../proofs/JapanLaw.lean#L4155)　[emp_five_next](../proofs/JapanLaw.lean#L4157)　[emp_five_compare](../proofs/JapanLaw.lean#L4159)

### hireout

**健康保険・厚生年金の資格喪失日と届出期間**　[実装](../src/rules/employer.ts#L412)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/healthRules.29.1)　[e-Gov](https://laws.e-gov.go.jp/law/215M10000008036/20261028_508M60000100151)　[一覧へ](#ルールから探す)

適用事業所の通常の被用者に関する健康保険・厚生年金の届出を扱います。該当する制度の資格と届出義務を確認済みとし、船員、任意継続、同日得喪、年齢到達や特例を除きます。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/hireout-march)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/hireout-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/hireout-invalid)
- 出典付きの例　[3月末に退職し4月1日に資格喪失](https://muratataturo.github.io/japan-law-as-code/#logs/public/hireout-march)　[参照資料](https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha1/20150407-02.html)
- 生成方法　退職と喪失の2経路。世紀末を含む15年分の暦日を通算日から逆算。
- 各区分の件数と先頭の入力　[計算結果 10,953](https://muratataturo.github.io/japan-law-as-code/#probe/hireout/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/hireout/5477)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/hireout/10961)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/hireout/10962)
- Lean 照合 4,382 回　[emp_five_first](../proofs/JapanLaw.lean#L4155)　[emp_five_next](../proofs/JapanLaw.lean#L4157)　[emp_five_compare](../proofs/JapanLaw.lean#L4159)　[emp_five_exit](../proofs/JapanLaw.lean#L4161)

### copyrequest

**住民票・除票の写しを請求する資格**　[実装](../src/rules/copies.ts#L68)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.12.1)　[e-Gov](https://laws.e-gov.go.jp/law/342AC0000000081/20261024_508AC0000000066)　[一覧へ](#ルールから探す)

現在の住民票を備える市区町村、または除票を保存する市区町村での申請経路を確かめます。一般の個人向け窓口手続です。公用・職務上請求、支援措置、特別な記録の取扱いは窓口で確認してください。

- 公開ログ 19件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/copyrequest-self)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/copyrequest-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/copyrequest-invalid)
- 出典付きの例　[今の同一世帯員が請求](https://muratataturo.github.io/japan-law-as-code/#logs/public/copyrequest-house)　[参照資料](https://www.city.bunkyo.lg.jp/b013/p000198/index.html)
- 生成方法　現在・転出等・死亡と請求者の組み合わせを表にし、第三者の理由を全列挙。
- 各区分の件数と先頭の入力　[条件に届かない 5](https://muratataturo.github.io/japan-law-as-code/#probe/copyrequest/8)　[計算結果 20](https://muratataturo.github.io/japan-law-as-code/#probe/copyrequest/1)　[個別確認 14](https://muratataturo.github.io/japan-law-as-code/#probe/copyrequest/9)　[情報不足 8](https://muratataturo.github.io/japan-law-as-code/#probe/copyrequest/4)　[入力エラー 8](https://muratataturo.github.io/japan-law-as-code/#probe/copyrequest/26)
- Lean 照合 39 回　[copies_self](../proofs/JapanLaw.lean#L4056)　[copies_house_current](../proofs/JapanLaw.lean#L4059)　[copies_house_previous](../proofs/JapanLaw.lean#L4061)　[copies_search](../proofs/JapanLaw.lean#L4065)　[copies_petition](../proofs/JapanLaw.lean#L4070)　[copies_dead](../proofs/JapanLaw.lean#L4075)

### copyentry

**住民票の続柄・本籍・個人番号の表示**　[実装](../src/rules/copies.ts#L195)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.12.5)　[e-Gov](https://laws.e-gov.go.jp/law/342AC0000000081/20261024_508AC0000000066)　[一覧へ](#ルールから探す)

住民票の写しの記載項目を1つずつ確認します。本人等が請求できることや、必要な情報が記録されていることを前提にします。外国人住民の固有の記載は扱いません。一般の個人向け窓口手続です。公用・職務上請求、支援措置、特別な記録の取扱いは窓口で確認してください。

- 公開ログ 16件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/copyentry-name)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/copyentry-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/copyentry-invalid)
- 出典付きの例　[住所地で世帯主と続柄を指定](https://muratataturo.github.io/japan-law-as-code/#logs/public/copyentry-name)　[参照資料](https://www.city.bunkyo.lg.jp/b013/p000301.html)
- 生成方法　請求経路と記載項目を掛け合わせ、追加審査・省略・請求・保留の別表で照合。
- 各区分の件数と先頭の入力　[条件を満たす 11](https://muratataturo.github.io/japan-law-as-code/#probe/copyentry/1)　[条件に届かない 5](https://muratataturo.github.io/japan-law-as-code/#probe/copyentry/6)　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/copyentry/13)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/copyentry/21)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/copyentry/25)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/copyentry/26)
- Lean 照合 24 回　[copies_mark_hidden](../proofs/JapanLaw.lean#L4085)　[copies_mark_finding](../proofs/JapanLaw.lean#L4089)　[copies_domicile](../proofs/JapanLaw.lean#L4093)　[copies_relation](../proofs/JapanLaw.lean#L4094)

### copywide

**住民票の写しの広域交付**　[実装](../src/rules/copies.ts#L331)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.12_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/342AC0000000081/20261024_508AC0000000066)　[一覧へ](#ルールから探す)

住所地以外の市区町村で、住基ネットを使って住民票の写しを請求する場合の要件です。一般の個人向け窓口手続です。公用・職務上請求、支援措置、特別な記録の取扱いは窓口で確認してください。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/copywide-self)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/copywide-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/copywide-invalid)
- 出典付きの例　[本人が住所地以外で請求](https://muratataturo.github.io/japan-law-as-code/#logs/public/copywide-self)　[参照資料](https://www.city.bunkyo.lg.jp/b013/p000200.html)
- 生成方法　書類・同一世帯・代理・本人確認の組み合わせを広域住民票の対象表で照合。
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/copywide/3)　[条件に届かない 7](https://muratataturo.github.io/japan-law-as-code/#probe/copywide/4)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/copywide/5)　[情報不足 6](https://muratataturo.github.io/japan-law-as-code/#probe/copywide/1)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/copywide/18)
- Lean 照合 13 回　[copies_desk_resident](../proofs/JapanLaw.lean#L4104)　[copies_desk_agent](../proofs/JapanLaw.lean#L4112)　[copies_desk_kind](../proofs/JapanLaw.lean#L4115)　[copies_desk_proof](../proofs/JapanLaw.lean#L4118)

### familywide

**戸籍証明書の広域交付**　[実装](../src/rules/copies.ts#L404)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/registry.120_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000224/20260903_508AC0000000027)　[一覧へ](#ルールから探す)

本籍地以外の指定市区町村で、住民票の広域交付とは別に戸籍証明書等を請求する場合の基本条件です。一般の個人向け窓口手続です。公用・職務上請求、支援措置、特別な記録の取扱いは窓口で確認してください。

- 公開ログ 16件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/familywide-self)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/familywide-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/familywide-invalid)
- 出典付きの例　[記載されている本人の戸籍謄本](https://muratataturo.github.io/japan-law-as-code/#logs/public/familywide-self)　[参照資料](https://www.city.bunkyo.lg.jp/b013/p007524.html)
- 生成方法　戸籍の種類、直系・配偶者・兄弟姉妹、請求方法と本人確認の全経路。
- 各区分の件数と先頭の入力　[条件を満たす 9](https://muratataturo.github.io/japan-law-as-code/#probe/familywide/3)　[条件に届かない 21](https://muratataturo.github.io/japan-law-as-code/#probe/familywide/4)　[個別確認 13](https://muratataturo.github.io/japan-law-as-code/#probe/familywide/5)　[情報不足 15](https://muratataturo.github.io/japan-law-as-code/#probe/familywide/1)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/familywide/57)
- Lean 照合 43 回　[copies_desk_registry](../proofs/JapanLaw.lean#L4108)　[copies_desk_agent](../proofs/JapanLaw.lean#L4112)　[copies_desk_kind](../proofs/JapanLaw.lean#L4115)　[copies_desk_proof](../proofs/JapanLaw.lean#L4118)

### loadlength

**積載物の長さと前後へのはみ出し**　[実装](../src/rules/cargo.ts#L96)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.22.1)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

一つの荷物または一体に計測した全体の長さと、前後それぞれのはみ出しを確認します。制限外の許可の可否、道路法の特殊車両通行手続や道路標識に基づく通行の可否は判定しません。

- 公開ログ 16件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadlength-limit)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadlength-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadlength-wrong)
- 出典付きの例　[四輪車で長さの上限だけを確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadlength-limit)　[参照資料](https://www.police.pref.nara.jp/0000005068.html)
- 生成方法　四輪車の長さと前後のはみ出しを整数の不等式で照合。自動二輪と原付で装置長と前後300mm、合計300mmを別に検査。
- 各区分の件数と先頭の入力　[条件を満たす 29,057](https://muratataturo.github.io/japan-law-as-code/#probe/loadlength/2)　[条件に届かない 20,856](https://muratataturo.github.io/japan-law-as-code/#probe/loadlength/3)　[計算結果 27](https://muratataturo.github.io/japan-law-as-code/#probe/loadlength/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/loadlength/50121)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/loadlength/50122)　[入力エラー 201](https://muratataturo.github.io/japan-law-as-code/#probe/loadlength/49881)
- Lean 照合 4,356 回　[cargo_four_ratios](../proofs/JapanLaw.lean#L3970)　[cargo_tenth_floor](../proofs/JapanLaw.lean#L3975)　[cargo_offset](../proofs/JapanLaw.lean#L3980)　[cargo_two_limits](../proofs/JapanLaw.lean#L3985)　[cargo_axis_symmetry](../proofs/JapanLaw.lean#L3993)　[cargo_projection](../proofs/JapanLaw.lean#L3997)　[cargo_four_size_of_sides](../proofs/JapanLaw.lean#L4000)　[cargo_device_total](../proofs/JapanLaw.lean#L4005)

### loadwidth

**積載物の幅と左右へのはみ出し**　[実装](../src/rules/cargo.ts#L96)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.22.1)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

一つの荷物または一体に計測した全体の幅と、左右それぞれのはみ出しを確認します。制限外の許可の可否、道路法の特殊車両通行手続や道路標識に基づく通行の可否は判定しません。

- 公開ログ 16件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadwidth-limit)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadwidth-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadwidth-wrong)
- 出典付きの例　[四輪車で幅の上限だけを確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadwidth-limit)　[参照資料](https://www.police.pref.nara.jp/0000005068.html)
- 生成方法　車幅の1.2倍と左右各1割を比較。自動二輪と原付で左右150mm、全体300mmの両側と測り方の矛盾を検査。
- 各区分の件数と先頭の入力　[条件を満たす 28,051](https://muratataturo.github.io/japan-law-as-code/#probe/loadwidth/2)　[条件に届かない 21,862](https://muratataturo.github.io/japan-law-as-code/#probe/loadwidth/3)　[計算結果 27](https://muratataturo.github.io/japan-law-as-code/#probe/loadwidth/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/loadwidth/50121)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/loadwidth/50122)　[入力エラー 201](https://muratataturo.github.io/japan-law-as-code/#probe/loadwidth/49881)
- Lean 照合 4,356 回　[cargo_four_ratios](../proofs/JapanLaw.lean#L3970)　[cargo_tenth_floor](../proofs/JapanLaw.lean#L3975)　[cargo_offset](../proofs/JapanLaw.lean#L3980)　[cargo_two_width](../proofs/JapanLaw.lean#L3989)　[cargo_axis_symmetry](../proofs/JapanLaw.lean#L3993)　[cargo_projection](../proofs/JapanLaw.lean#L3997)　[cargo_four_size_of_sides](../proofs/JapanLaw.lean#L4000)

### loadheight

**積載物の高さと積む場所の地上高**　[実装](../src/rules/cargo.ts#L237)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.22.1)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

一般の積載制限と、公安委員会が対象車両・道路について定めた高さを確認済みの場合を扱います。道路標識・橋・トンネルの通行高さは別です。制限外の許可の可否、道路法の特殊車両通行手続や道路標識に基づく通行の可否は判定しません。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadheight-limit)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadheight-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadheight-outside)
- 出典付きの例　[積載面が1.2mのときの残り](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadheight-limit)　[参照資料](https://www.police.pref.nara.jp/0000005068.html)
- 生成方法　車両区分ごとの地上高から積載面を1mmずつ動かし、荷物の上限の前後と指定値3,800〜4,100mmを網羅。
- 各区分の件数と先頭の入力　[条件を満たす 21,198](https://muratataturo.github.io/japan-law-as-code/#probe/loadheight/1)　[条件に届かない 10,605](https://muratataturo.github.io/japan-law-as-code/#probe/loadheight/3)　[計算結果 301](https://muratataturo.github.io/japan-law-as-code/#probe/loadheight/30902)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/loadheight/32107)　[情報不足 6](https://muratataturo.github.io/japan-law-as-code/#probe/loadheight/32108)　[入力エラー 20](https://muratataturo.github.io/japan-law-as-code/#probe/loadheight/30901)
- Lean 照合 375 回　[cargo_bed](../proofs/JapanLaw.lean#L4016)　[cargo_bed_order](../proofs/JapanLaw.lean#L4019)　[cargo_height_designation](../proofs/JapanLaw.lean#L4021)

### loadmass

**積載物の重量と最大積載量**　[実装](../src/rules/cargo.ts#L354)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.57.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

最大積載重量の記録・記載がある一般の車両と、政令に定める一部の車両の積載重量だけを扱います。特定普通自動車等、条約上の締約国登録自動車、牽引の可否は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadmass-limit)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadmass-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadmass-empty)
- 出典付きの例　[検査証の上限ちょうど](https://muratataturo.github.io/japan-law-as-code/#logs/public/loadmass-full)　[参照資料](https://www.police.pref.nara.jp/0000005068.html)
- 生成方法　検査証の1〜5,000kgの1g境界と、車両別の政令上限の前後各1,000gを照合。
- 各区分の件数と先頭の入力　[条件を満たす 15,005](https://muratataturo.github.io/japan-law-as-code/#probe/loadmass/2)　[条件に届かない 10,000](https://muratataturo.github.io/japan-law-as-code/#probe/loadmass/1003)　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/loadmass/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/loadmass/25012)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/loadmass/25011)　[入力エラー 14](https://muratataturo.github.io/japan-law-as-code/#probe/loadmass/25013)
- Lean 照合 210 回　[cargo_weight_units](../proofs/JapanLaw.lean#L4034)　[cargo_weight_excess](../proofs/JapanLaw.lean#L4039)　[cargo_weight_one](../proofs/JapanLaw.lean#L4042)

### garagearea

**車庫証明・軽の届出と路上保管の適用地域**　[実装](../src/rules/roadside.ts#L43)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/storageOrder.root_body.2)　[e-Gov](https://laws.e-gov.go.jp/law/337CO0000000329/20260527_508CO0000000176)　[一覧へ](#ルールから探す)

適用地域だけを確認します。手続では使用の本拠、路上での行為ではその場所を、それぞれ当時の区域で選択します。現在の住所からの自動変換、手続や違反の最終判断は行いません。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagearea-wards)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagearea-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagearea-ambiguous)
- 出典付きの例　[当時の町が合併で今は市に](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagearea-town)　[参照資料](https://www.police.pref.kanagawa.jp/tetsuzuki/kotsukankei/mesf1084.html)
- 生成方法　別表の31村・247市を都道府県と郡も含めて全件確認し、修飾を欠く地名、現在の表記、当時の町と特別区などを検査。
- 各区分の件数と先頭の入力　[計算結果 282](https://muratataturo.github.io/japan-law-as-code/#probe/garagearea/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/garagearea/839)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/garagearea/840)　[入力エラー 567](https://muratataturo.github.io/japan-law-as-code/#probe/garagearea/2)
- Lean 照合 6 回　[garage_both_areas](../proofs/JapanLaw.lean#L3917)　[garage_only_areas](../proofs/JapanLaw.lean#L3922)　[street_area_current](../proofs/JapanLaw.lean#L3927)

### roadtime

**道路を車庫にする行為と長時間駐車**　[実装](../src/rules/roadside.ts#L112)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/storage.11.2)　[e-Gov](https://laws.e-gov.go.jp/law/337AC0000000145/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

保管場所法11条の禁止に当たるかを、適用地域内の一般の自動車で確認します。同一の場所での連続した1回が対象です。違反の認定、反則金や罰則、標識による駐車の可否は扱いません。

- 公開ログ 17件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/roadtime-store)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/roadtime-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/roadtime-more)
- 出典付きの例　[保管場所として道路を使用](https://muratataturo.github.io/japan-law-as-code/#logs/public/roadtime-store)　[参照資料](https://www.police.pref.hyogo.lg.jp/online/data/setsumei3.pdf)
- 生成方法　8時間から12時間未満の連続駐車で、夜間0分から全体を1分超えるまでの全組合せを確認。適用地域・例外・車庫代わり・不明も検査。
- 各区分の件数と先頭の入力　[条件を満たす 29,649](https://muratataturo.github.io/japan-law-as-code/#probe/roadtime/962)　[条件に届かない 115,688](https://muratataturo.github.io/japan-law-as-code/#probe/roadtime/1)　[個別確認 32](https://muratataturo.github.io/japan-law-as-code/#probe/roadtime/145803)　[情報不足 246](https://muratataturo.github.io/japan-law-as-code/#probe/roadtime/481)　[入力エラー 267](https://muratataturo.github.io/japan-law-as-code/#probe/roadtime/963)
- Lean 照合 7,205 回　[street_storage_regardless](../proofs/JapanLaw.lean#L3935)　[street_below_limits](../proofs/JapanLaw.lean#L3938)　[street_short_night](../proofs/JapanLaw.lean#L3942)　[street_night_needed](../proofs/JapanLaw.lean#L3947)　[street_continuous_limits](../proofs/JapanLaw.lean#L3957)

### garagefit

**車庫の距離と保管場所の要件**　[実装](../src/rules/garage.ts#L66)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/storageOrder.1.1)　[e-Gov](https://laws.e-gov.go.jp/law/337CO0000000329/20260527_508CO0000000176)　[一覧へ](#ルールから探す)

自家用の登録車・四輪の軽自動車の一般的な確保要件です。直線距離はメートル単位の確定値で入力します。測量結果、権原書類の有効性、証明書が交付されるかは判定しません。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagefit-limit)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagefit-route)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagefit-negative)
- 出典付きの例　[路上に保管する予定](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagefit-road)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/hokan/syako_syousai/youken.html)
- 生成方法　距離18種と4条件の肯定・否定・不明・空欄を総当たりし、2,000mの前後と入力異常を照合。
- 各区分の件数と先頭の入力　[条件を満たす 8](https://muratataturo.github.io/japan-law-as-code/#probe/garagefit/1)　[条件に届かない 184](https://muratataturo.github.io/japan-law-as-code/#probe/garagefit/2)　[個別確認 2,276](https://muratataturo.github.io/japan-law-as-code/#probe/garagefit/3)　[情報不足 868](https://muratataturo.github.io/japan-law-as-code/#probe/garagefit/4)　[入力エラー 1,300](https://muratataturo.github.io/japan-law-as-code/#probe/garagefit/3073)
- Lean 照合 160 回　[garage_distance](../proofs/JapanLaw.lean#L3867)　[garage_upper_edge](../proofs/JapanLaw.lean#L3872)　[garage_nearer](../proofs/JapanLaw.lean#L3877)

### garageproof

**登録車の車庫証明と車庫だけの変更**　[実装](../src/rules/garage.ts#L230)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/storage.4.1)　[e-Gov](https://laws.e-gov.go.jp/law/337AC0000000145/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

自家用の登録自動車の新規登録、使用の本拠を変える変更・移転登録、車庫だけの変更等。登録そのものの要否、運送事業用からの転用は扱いません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/garageproof-new)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/garageproof-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/garageproof-wrong)
- 出典付きの例　[自家用の登録車を新規登録](https://muratataturo.github.io/japan-law-as-code/#logs/public/garageproof-new)　[参照資料](https://www.npa.go.jp/bureau/traffic/seibi2/shinsei-todokede/hokanbasyo-shinsei.html)
- 生成方法　登録車の手続区分に本拠の適用地域と適用範囲を掛け合わせ、証明・届出・不要・個別確認の分岐を検査。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/garageproof/1)　[条件に届かない 6](https://muratataturo.github.io/japan-law-as-code/#probe/garageproof/5)　[個別確認 48](https://muratataturo.github.io/japan-law-as-code/#probe/garageproof/6)　[情報不足 30](https://muratataturo.github.io/japan-law-as-code/#probe/garageproof/7)　[入力エラー 84](https://muratataturo.github.io/japan-law-as-code/#probe/garageproof/8)
- Lean 照合 10 回　[registered_garage_certificate](../proofs/JapanLaw.lean#L3895)　[registered_garage_period](../proofs/JapanLaw.lean#L3899)

### garagekei

**軽自動車の保管場所届出**　[実装](../src/rules/garage.ts#L277)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/storage.5.1)　[e-Gov](https://laws.e-gov.go.jp/law/337AC0000000145/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

自家用の四輪軽自動車の新規運行、届出済みの保管場所の変更、適用地域外からの転入で車庫も変える場合を扱います。名義変更だけの場合や運送事業用からの転用等は個別確認です。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagekei-start)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagekei-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagekei-wrong)
- 出典付きの例　[自家用の軽自動車を新規に運行](https://muratataturo.github.io/japan-law-as-code/#logs/public/garagekei-start)　[参照資料](https://www.police.pref.osaka.lg.jp/tetsuduki/shako/kei/12301.html)
- 生成方法　軽自動車の新規運行、既届出の変更、適用地域への転入を分け、15日を表示する条件を検査。
- 各区分の件数と先頭の入力　[条件を満たす 3](https://muratataturo.github.io/japan-law-as-code/#probe/garagekei/1)　[条件に届かない 2](https://muratataturo.github.io/japan-law-as-code/#probe/garagekei/7)　[個別確認 37](https://muratataturo.github.io/japan-law-as-code/#probe/garagekei/4)　[情報不足 22](https://muratataturo.github.io/japan-law-as-code/#probe/garagekei/5)　[入力エラー 68](https://muratataturo.github.io/japan-law-as-code/#probe/garagekei/6)
- Lean 照合 5 回　[light_garage_no_certificate](../proofs/JapanLaw.lean#L3903)　[light_garage_period](../proofs/JapanLaw.lean#L3907)

### parkamount

**放置違反金の金額**　[実装](../src/rules/parking.ts#L72)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.17_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

1件の放置車両に対する使用者の放置違反金の本体額です。道路交通法施行令別表第一の区分を指定して比較します。違反の成立、納付義務の有無、運転者の反則金、延滞金・手数料の判定は含みません。

- 公開ログ 20件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkamount-standing-large)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkamount-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkamount-invalid)
- 出典付きの例　[駐停車禁止場所等の一般区分の大型車](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkamount-standing-large)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　警視庁の額を千円単位で転記し、普通・専用の差額と時間制限の額を3車種で照合。放置以外や未確認も検査。
- 各区分の件数と先頭の入力　[計算結果 15](https://muratataturo.github.io/japan-law-as-code/#probe/parkamount/1)　[個別確認 10](https://muratataturo.github.io/japan-law-as-code/#probe/parkamount/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/parkamount/6)　[入力エラー 17](https://muratataturo.github.io/japan-law-as-code/#probe/parkamount/8)
- Lean 照合 15 回　[parked_extra](../proofs/JapanLaw.lean#L3799)　[parked_order](../proofs/JapanLaw.lean#L3804)

### parkday

**放置車両確認標章の翌日から30日目**　[実装](../src/rules/parking.ts#L122)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_4.4)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路交通法51条の4第4項ただし書の暦日上の区間だけを示します。現在の規定で2024年以降の日を例示。休日による期間の扱い、個別事件の納付命令の可否や執行日は判定しません。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkday-middle)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkday-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkday-invalid)
- 出典付きの例　[月の初日の標章](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkday-middle)　[参照資料](https://www.police.pref.osaka.lg.jp/kotsu/tyusya/ihankin/6043.html)
- 生成方法　2024〜2199年の暦日を列挙。標章取付日の1行後と30行後を比較し、うるう日・年越し・範囲外を点検。
- 各区分の件数と先頭の入力　[計算結果 64,252](https://muratataturo.github.io/japan-law-as-code/#probe/parkday/1)　[個別確認 33](https://muratataturo.github.io/japan-law-as-code/#probe/parkday/64253)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/parkday/64292)　[入力エラー 14](https://muratataturo.github.io/japan-law-as-code/#probe/parkday/64285)
- Lean 照合 2,922 回　[parked_interval](../proofs/JapanLaw.lean#L3811)　[parked_last](../proofs/JapanLaw.lean#L3816)

### parkuse

**放置駐車による車両使用制限の回数基準**　[実装](../src/rules/parking.ts#L193)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_2.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

今回の標章について納付命令がある場合に、政令の回数基準と車種別の期間上限を確認します。実際の命令には著しい交通の危険・妨害のおそれ等の判断が必要です。免許停止の日数は扱いません。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkuse-example)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkuse-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkuse-negative)
- 出典付きの例　[4件目の違反、前歴なしで以前の命令3回](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkuse-example)　[参照資料](https://www.police.pref.kanagawa.jp/kotsu/ihochusha/mesf2026.html)
- 生成方法　対象の納付命令0〜9,999回、前歴3区分、車種3区分を全列挙。回数と前歴（最大2）の和が3に届くかと期間上限を確認。
- 各区分の件数と先頭の入力　[条件を満たす 89,982](https://muratataturo.github.io/japan-law-as-code/#probe/parkuse/16)　[条件に届かない 24](https://muratataturo.github.io/japan-law-as-code/#probe/parkuse/1)　[個別確認 11](https://muratataturo.github.io/japan-law-as-code/#probe/parkuse/20)　[情報不足 19](https://muratataturo.github.io/japan-law-as-code/#probe/parkuse/19)　[入力エラー 39](https://muratataturo.github.io/japan-law-as-code/#probe/parkuse/5)
- Lean 照合 180 回　[past_orders_criterion](../proofs/JapanLaw.lean#L3825)　[more_restrictions](../proofs/JapanLaw.lean#L3830)　[use_first_ever](../proofs/JapanLaw.lean#L3835)　[use_period_ceiling](../proofs/JapanLaw.lean#L3840)

### parkcredit

**放置違反金の返還・還付**　[実装](../src/rules/parking.ts#L292)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_4.16)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

同じ違反と確認でき、まだ返還・還付を受けていない場合を扱います。納付命令の前後、納付・徴収の有無、運転者の手続で分けます。返金日、実際の入金や手続の進捗は確認できません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkcredit-prior)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkcredit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkcredit-invalid)
- 出典付きの例　[両方納付した同一の駐車違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkcredit-fine)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/ihan/hansoku.html)
- 生成方法　仮納付・命令・納付の段階と運転者の手続を交差させ、命令の取消しと金銭の返還・還付の要否を別々に確認。
- 各区分の件数と先頭の入力　[条件を満たす 11](https://muratataturo.github.io/japan-law-as-code/#probe/parkcredit/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/parkcredit/4)　[情報不足 6](https://muratataturo.github.io/japan-law-as-code/#probe/parkcredit/5)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/parkcredit/6)
- Lean 照合 16 回　[relief_unconfirmed](../proofs/JapanLaw.lean#L3852)　[relief_stages](../proofs/JapanLaw.lean#L3856)　[relief_without_order](../proofs/JapanLaw.lean#L3860)

### wardencard

**駐車監視員資格者証の交付条件**　[実装](../src/rules/warden.ts#L77)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_13.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路交通法51条の13第1項の資格要件です。講習の申込み、実際の交付、就職や選任は別に確認します。年齢は交付時の満年齢です。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencard-adult)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencard-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencard-invalid)
- 出典付きの例　[満18歳で資格者講習を修了](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencard-adult)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/chusha_kanshiin/shikaku.html)
- 生成方法　0〜125歳、資格の経路、欠格、返納日からの期間。未記入と明示した未確認を全組合せで分離
- 各区分の件数と先頭の入力　[条件を満たす 216](https://muratataturo.github.io/japan-law-as-code/#probe/wardencard/1542)　[条件に届かない 6,236](https://muratataturo.github.io/japan-law-as-code/#probe/wardencard/3)　[個別確認 2,616](https://muratataturo.github.io/japan-law-as-code/#probe/wardencard/4)　[情報不足 1,096](https://muratataturo.github.io/japan-law-as-code/#probe/wardencard/1)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/wardencard/10162)
- Lean 照合 4,536 回　[ward_minor](../proofs/JapanLaw.lean#L4433)　[ward_card_iff](../proofs/JapanLaw.lean#L4435)　[ward_recognition](../proofs/JapanLaw.lean#L4439)　[ward_return](../proofs/JapanLaw.lean#L4441)　[ward_no_upper_cap](../proofs/JapanLaw.lean#L4443)

### wardencareer

**駐車監視員の認定審査と経歴**　[実装](../src/rules/warden.ts#L177)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/enforcement.10.1)　[e-Gov](https://laws.e-gov.go.jp/law/416M60400000023/20261001_508M60400000021)　[一覧へ](#ルールから探す)

選んだ経歴ひとつについての年数要件です。異なる職種の期間は合算しません。同等の経歴は別に審査されます。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencareer-control)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencareer-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencareer-invalid)
- 出典付きの例　[交通違反の取締り事務が通算3年](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencareer-control)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/chusha_kanshiin/nintei.html)
- 生成方法　0〜100年、経歴の区別と同等性審査、入力の欠落。満年数の下限を独立の表と比較
- 各区分の件数と先頭の入力　[条件を満たす 194](https://muratataturo.github.io/japan-law-as-code/#probe/wardencareer/107)　[条件に届かない 8](https://muratataturo.github.io/japan-law-as-code/#probe/wardencareer/104)　[個別確認 102](https://muratataturo.github.io/japan-law-as-code/#probe/wardencareer/307)　[情報不足 106](https://muratataturo.github.io/japan-law-as-code/#probe/wardencareer/1)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/wardencareer/410)
- Lean 照合 303 回　[ward_control](../proofs/JapanLaw.lean#L4452)　[ward_supervise](../proofs/JapanLaw.lean#L4454)　[ward_equivalence](../proofs/JapanLaw.lean#L4456)　[ward_different_roles](../proofs/JapanLaw.lean#L4457)

### wardendoc

**駐車監視員の資格者証・修了証明書・認定書の手続**　[実装](../src/rules/warden.ts#L244)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/enforcement.13.2)　[e-Gov](https://laws.e-gov.go.jp/law/416M60400000023/20261001_508M60400000021)　[一覧へ](#ルールから探す)

交付済みの書類について、亡失・滅失と記載事項の変更を区別します。費用や受付時間、本人確認資料は交付した都道府県で確認してください。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardendoc-lost)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardendoc-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardendoc-invalid)
- 出典付きの例　[資格者証を紛失した](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardendoc-lost)　[参照資料](https://www.police.pref.osaka.lg.jp/tetsuduki/hochisharyo/shikakushasho/12944.html)
- 生成方法　3書類と判別不能、亡失・記載変更・変更なし・その他の対応表。資格者証以外には写真数を移さない
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/wardendoc/7)　[条件に届かない 1](https://muratataturo.github.io/japan-law-as-code/#probe/wardendoc/9)　[個別確認 11](https://muratataturo.github.io/japan-law-as-code/#probe/wardendoc/10)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/wardendoc/1)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/wardendoc/27)
- Lean 照合 16 回　[ward_reissue](../proofs/JapanLaw.lean#L4468)　[ward_rewrite](../proofs/JapanLaw.lean#L4472)　[ward_certificate](../proofs/JapanLaw.lean#L4476)　[ward_photos](../proofs/JapanLaw.lean#L4479)

### wardenwork

**駐車監視員の選任・表示と携帯義務**　[実装](../src/rules/warden.ts#L342)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_12.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

警察署長の委託を受けた放置車両確認機関が行わせる確認・標章の取付けに関する人的条件です。個別の標章の効力や雇用の可否は判断しません。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardenwork-chosen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardenwork-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardenwork-invalid)
- 出典付きの例　[交付・選任の上で制服と記章を着用し携帯](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardenwork-chosen)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/ihan/hochi.html)
- 生成方法　交付・選任・表示方法・記章・携帯の全組合せ。どれか1つの明示的不適合と未入力の優先順位
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/wardenwork/422)　[条件に届かない 956](https://muratataturo.github.io/japan-law-as-code/#probe/wardenwork/3)　[個別確認 46](https://muratataturo.github.io/japan-law-as-code/#probe/wardenwork/424)　[情報不足 281](https://muratataturo.github.io/japan-law-as-code/#probe/wardenwork/1)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/wardenwork/1282)
- Lean 照合 324 回　[ward_check_pass](../proofs/JapanLaw.lean#L4486)　[ward_field_iff](../proofs/JapanLaw.lean#L4489)　[ward_no_badge](../proofs/JapanLaw.lean#L4493)　[ward_other_display](../proofs/JapanLaw.lean#L4495)

### wardencorp

**放置車両の確認事務を受託する法人の登録**　[実装](../src/rules/warden.ts#L399)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_8.4)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

申請法人の登録・更新の実体要件を確認します。個人の資格や各都道府県の入札条件、契約の成立は対象外です。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencorp-company)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencorp-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencorp-invalid)
- 出典付きの例　[申請法人がすべてに適合](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencorp-company)　[参照資料](https://www.police.pref.gunma.jp/site/police/28639.html)
- 生成方法　法人格・取消し・役員・機材・人員・事務所。各条件の独立性と3年更新を全組合せで比較
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/wardencorp/1366)　[条件に届かない 3,367](https://muratataturo.github.io/japan-law-as-code/#probe/wardencorp/3)　[個別確認 63](https://muratataturo.github.io/japan-law-as-code/#probe/wardencorp/1368)　[情報不足 671](https://muratataturo.github.io/japan-law-as-code/#probe/wardencorp/1)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/wardencorp/4098)
- Lean 照合 729 回　[ward_registration](../proofs/JapanLaw.lean#L4502)　[ward_no_office](../proofs/JapanLaw.lean#L4505)　[ward_no_director](../proofs/JapanLaw.lean#L4507)　[ward_cycle_iff](../proofs/JapanLaw.lean#L4509)

### wardencourse

**駐車監視員資格者講習の受講申込書と写真**　[実装](../src/rules/warden.ts#L480)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/enforcement.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/416M60400000023/20261001_508M60400000021)　[一覧へ](#ルールから探す)

規則7条の申込書の記載と写真です。開催予定、申込期間、定員、地域ごとの追加手続、受講料は実施地の公示で確認してください。実際の氏名や住所は入力しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencourse-form)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencourse-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencourse-invalid)
- 出典付きの例　[記載と貼付写真を確認済み](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardencourse-form)　[参照資料](https://www.police.pref.gunma.jp/28638.html)
- 生成方法　申込書の記載と写真それぞれの適合・不足・未確認・未記入の直積
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/wardencourse/6)　[条件に届かない 7](https://muratataturo.github.io/japan-law-as-code/#probe/wardencourse/3)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/wardencourse/8)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/wardencourse/1)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/wardencourse/18)
- Lean 照合 9 回　[ward_no_photo](../proofs/JapanLaw.lean#L4512)　[ward_unknown_photo](../proofs/JapanLaw.lean#L4513)　[ward_application](../proofs/JapanLaw.lean#L4514)

### medcost

**通常の医療費控除の金額**　[実装](../src/rules/health-expenses.ts#L85)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.1)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年中に居住者本人が、自分か生計を一にする配偶者・親族のために支払った分です。 通常の医療費控除を選ぶ場合の所得控除額を求めます。総所得金額等は別途計算済みとし、税額は求めません。

- 公開ログ 16件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/medcost-low)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/medcost-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/medcost-invalid)
- 出典付きの例　[総所得金額等120万円で負担9万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/medcost-low)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1120.htm)
- 生成方法　5％を100分の1円単位で計算。所得200万円前後の全端数と負担額の下限・上限、未記入と保留
- 各区分の件数と先頭の入力　[計算結果 1,578](https://muratataturo.github.io/japan-law-as-code/#probe/medcost/2774)　[個別確認 3,568](https://muratataturo.github.io/japan-law-as-code/#probe/medcost/2901)　[情報不足 2,795](https://muratataturo.github.io/japan-law-as-code/#probe/medcost/1)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/medcost/7940)
- Lean 照合 192 回　[med_excess_floor](../proofs/JapanLaw.lean#L4527)　[med_excess_cap](../proofs/JapanLaw.lean#L4531)　[med_excess_paid_mono](../proofs/JapanLaw.lean#L4535)　[med_excess_income_anti](../proofs/JapanLaw.lean#L4539)　[med_exact_iff](../proofs/JapanLaw.lean#L4543)　[med_exact_ceiling](../proofs/JapanLaw.lean#L4550)　[med_high_income](../proofs/JapanLaw.lean#L4555)　[med_low_income](../proofs/JapanLaw.lean#L4560)

### mednet

**医療費ごとの保険金と差引額**　[実装](../src/rules/health-expenses.ts#L150)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.1)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年中に居住者本人が、自分か生計を一にする配偶者・親族のために支払った分です。 保険金や給付金とその対象費用を一組にし、ほかの費用には別の補てんを反映済みとします。所得控除の基準を引く前の金額です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/mednet-excess)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/mednet-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/mednet-invalid)
- 出典付きの例　[入院費12万円に給付15万円、ほかの通院費4万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/mednet-excess)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1120.htm)
- 生成方法　一組の医療費と給付、別支出の1円差から10億円まで。給付が余っても別支出は減らさない
- 各区分の件数と先頭の入力　[計算結果 2,197](https://muratataturo.github.io/japan-law-as-code/#probe/mednet/2956)　[個別確認 2,744](https://muratataturo.github.io/japan-law-as-code/#probe/mednet/5489)　[情報不足 3,295](https://muratataturo.github.io/japan-law-as-code/#probe/mednet/1)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/mednet/8234)
- Lean 照合 432 回　[med_net_conservation](../proofs/JapanLaw.lean#L4569)　[med_net_excess](../proofs/JapanLaw.lean#L4573)　[med_net_local](../proofs/JapanLaw.lean#L4577)　[med_net_bounds](../proofs/JapanLaw.lean#L4581)

### medotc

**セルフメディケーション税制の控除額**　[実装](../src/rules/health-expenses.ts#L210)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/special.41_17.1)　[e-Gov](https://laws.e-gov.go.jp/law/332AC0000000026/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年中に居住者本人が、自分か生計を一にする配偶者・親族のために支払った分です。 2026年分の特例を選ぶ場合の試算です。対象品目や健診の適否、申告後の変更は別に確認します。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/medotc-work)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/medotc-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/medotc-invalid)
- 出典付きの例　[申告者本人が職場の定期健康診断を受け、対象薬が年5万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/medotc-work)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1133.htm)
- 生成方法　0円〜10万1円の購入額を全数確認し、家族のみ・本人要件・対象品の未確認と入力欠落を別に検査
- 各区分の件数と先頭の入力　[条件に届かない 96](https://muratataturo.github.io/japan-law-as-code/#probe/medotc/100099)　[計算結果 100,017](https://muratataturo.github.io/japan-law-as-code/#probe/medotc/1)　[個別確認 80](https://muratataturo.github.io/japan-law-as-code/#probe/medotc/100035)　[情報不足 52](https://muratataturo.github.io/japan-law-as-code/#probe/medotc/100003)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/medotc/100244)
- Lean 照合 88 回　[med_otc_formula](../proofs/JapanLaw.lean#L4589)　[med_otc_floor](../proofs/JapanLaw.lean#L4592)　[med_otc_cap](../proofs/JapanLaw.lean#L4595)　[med_self_action](../proofs/JapanLaw.lean#L4598)　[med_no_family_substitute](../proofs/JapanLaw.lean#L4602)

### medfile

**医療費控除の明細書と領収書の保存**　[実装](../src/rules/health-expenses.ts#L287)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.120.4)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年分の通常の医療費控除で、紙で申告する場合です。通知を添付する部分と、領収書を基に明細を作る部分を分けます。別の証明書や電子申告は別途確認します。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/medfile-manual)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/medfile-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/medfile-invalid)
- 出典付きの例　[領収書から明細書を作る](https://muratataturo.github.io/japan-law-as-code/#logs/public/medfile-manual)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2026/pdf/008.pdf)
- 生成方法　通常の申告での内訳別に、通知添付の有無と領収書の保存を独立に検査
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/medfile/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/medfile/5)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/medfile/6)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/medfile/7)
- Lean 照合 5 回　[med_all_notice](../proofs/JapanLaw.lean#L4609)　[med_other_receipts](../proofs/JapanLaw.lean#L4613)　[med_incomplete_notice](../proofs/JapanLaw.lean#L4617)

### medvisit

**医療費控除に含める通院費**　[実装](../src/rules/health-expenses.ts#L371)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.2)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

通常の医療費控除で治療のための交通費が対象費目かを確認します。診療の必要性、支払者や家族の要件、控除額の算定は別です。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/medvisit-rail)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/medvisit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/medvisit-invalid)
- 出典付きの例　[小さい子の通院に必要な付添人のバス代](https://muratataturo.github.io/japan-law-as-code/#logs/public/medvisit-child)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1128.htm)
- 生成方法　4種類の手段、必要性、代替交通の確認。自家用車・目的外を除き、タクシーだけ追加確認
- 各区分の件数と先頭の入力　[条件を満たす 10](https://muratataturo.github.io/japan-law-as-code/#probe/medvisit/25)　[条件に届かない 40](https://muratataturo.github.io/japan-law-as-code/#probe/medvisit/13)　[個別確認 30](https://muratataturo.github.io/japan-law-as-code/#probe/medvisit/17)　[情報不足 23](https://muratataturo.github.io/japan-law-as-code/#probe/medvisit/1)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/medvisit/102)
- Lean 照合 48 回　[med_travel_iff](../proofs/JapanLaw.lean#L4626)　[med_car_excluded](../proofs/JapanLaw.lean#L4630)　[med_public_independent](../proofs/JapanLaw.lean#L4632)　[med_taxi_missing](../proofs/JapanLaw.lean#L4634)

### meditem

**医療費控除の対象となる薬・歯列矯正・入院費**　[実装](../src/rules/health-expenses.ts#L452)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.2)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

通常の医療費控除に含む支出の例を確認します。必要性の医学的判断、支払者や費用の額、セルフメディケーション税制は含みません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/meditem-cold)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/meditem-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/meditem-invalid)
- 出典付きの例　[風邪を治療するための薬](https://muratataturo.github.io/japan-law-as-code/#logs/public/meditem-cold)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1122.htm)
- 生成方法　薬、矯正、病室、食事、付添いの5種類。対象例、対象外例、未確認と空欄を分ける
- 各区分の件数と先頭の入力　[条件を満たす 5](https://muratataturo.github.io/japan-law-as-code/#probe/meditem/6)　[条件に届かない 5](https://muratataturo.github.io/japan-law-as-code/#probe/meditem/7)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/meditem/8)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/meditem/1)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/meditem/26)
- Lean 照合 15 回　[med_item_positive](../proofs/JapanLaw.lean#L4641)　[med_item_uncertain](../proofs/JapanLaw.lean#L4644)

### mednotice

**医療費通知と実際に支払った医療費**　[実装](../src/rules/health-expenses.ts#L502)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.73.1)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年中に居住者本人が、自分か生計を一にする配偶者・親族のために支払った分です。 令和8年分の明細書で実際の支払額を使って集計する場合です。通知を添付し、別途補てん金を引く前の額を求めます。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/mednotice-sample)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/mednotice-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/mednotice-invalid)
- 出典付きの例　[通知176,584円のうち年内支払153,300円、ほかに診療12,000円と交通費1,560円](https://muratataturo.github.io/japan-law-as-code/#logs/public/mednotice-sample)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2026/pdf/008.pdf)
- 生成方法　通知に載る額が実額より多い・同じ・少ない場合、通知外の支出と実額だけを集計する
- 各区分の件数と先頭の入力　[計算結果 2,197](https://muratataturo.github.io/japan-law-as-code/#probe/mednotice/2956)　[個別確認 2,744](https://muratataturo.github.io/japan-law-as-code/#probe/mednotice/5489)　[情報不足 3,295](https://muratataturo.github.io/japan-law-as-code/#probe/mednotice/1)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/mednotice/8234)
- Lean 照合 433 回　[med_paid_independent](../proofs/JapanLaw.lean#L4648)　[med_paid_diff](../proofs/JapanLaw.lean#L4650)　[med_paid_sample](../proofs/JapanLaw.lean#L4652)

### weekextra

**曜日別の実働と週の法定時間外労働**　[実装](../src/rules/week-overtime.ts#L73)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.32.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

一般の1日8時間・週40時間制、毎週1日の法定休日、1つの勤務先で、確定した同じ週の実働を集計します。休憩は除き、日をまたぐ勤務、複数の勤務先、変形制・特例は個別確認です。残業の可否や1か月の割増額は判定しません。

- 公開ログ 30件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/weekextra-swap)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/weekextra-incomplete)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/weekextra-seven)
- 出典付きの例　[週をまたぐ休日振替　先の週に土曜も8時間働く](https://muratataturo.github.io/japan-law-as-code/#logs/public/weekextra-swap)　[参照資料](https://jsite.mhlw.go.jp/okinawa-roudoukyoku/yokuaru_goshitsumon/jigyounushi/question_1_kyujitu.html)
- 生成方法　各日を8時間で切った合計と勤務総分の差、休日を除く40時間超の大きい方を独立に求め、全曜日の法定休日、日・週の前後1分と欠落・保留を照合
- 各区分の件数と先頭の入力　[計算結果 76,362](https://muratataturo.github.io/japan-law-as-code/#probe/weekextra/1)　[個別確認 768](https://muratataturo.github.io/japan-law-as-code/#probe/weekextra/92053)　[情報不足 775](https://muratataturo.github.io/japan-law-as-code/#probe/weekextra/91585)　[入力エラー 15,593](https://muratataturo.github.io/japan-law-as-code/#probe/weekextra/4)
- Lean 照合 5,400 回　[shift_each](../proofs/JapanLaw.lean#L4756)　[shift_split](../proofs/JapanLaw.lean#L4757)　[shift_net](../proofs/JapanLaw.lean#L4763)　[shift_daily_bound](../proofs/JapanLaw.lean#L4766)　[shift_weekly_exact](../proofs/JapanLaw.lean#L4769)　[shift_two_limits](../proofs/JapanLaw.lean#L4772)　[shift_no_overlap](../proofs/JapanLaw.lean#L4777)　[shift_holiday_partition](../proofs/JapanLaw.lean#L4782)　[shift_holiday_separate](../proofs/JapanLaw.lean#L4787)　[shift_regular_cap](../proofs/JapanLaw.lean#L4790)　[shift_bounded](../proofs/JapanLaw.lean#L4793)　[shift_zero](../proofs/JapanLaw.lean#L4797)　[shift_day_only](../proofs/JapanLaw.lean#L4801)　[shift_week_only](../proofs/JapanLaw.lean#L4805)　[shift_small_week](../proofs/JapanLaw.lean#L4809)　[shift_minute](../proofs/JapanLaw.lean#L4813)　[shift_sample](../proofs/JapanLaw.lean#L4824)　[shift_six_days](../proofs/JapanLaw.lean#L4825)　[shift_scheduled](../proofs/JapanLaw.lean#L4826)　[shift_two_minutes](../proofs/JapanLaw.lean#L4827)

### paymonth

**月給制の残業代・休日と深夜の割増賃金**　[実装](../src/rules/month-premium.ts#L48)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.37.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

一般の月給制で、同じ1か月の法定最低率による試算です。所定内深夜だけの場合は通常分を月給に含めます。法定内残業、固定残業代、複数の賃金形態、代替休暇、上乗せや支払済み額は含めません。

- 公開ログ 29件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/paymonth-gifu-expression)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/paymonth-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/paymonth-excess)
- 出典付きの例　[所定時間の中で深夜に10時間　通常分は月給に含む](https://muratataturo.github.io/japan-law-as-code/#logs/public/paymonth-gifu-night)　[参照資料](https://jsite.mhlw.go.jp/gifu-roudoukyoku/content/contents/001321035.pdf#page=34)
- 生成方法　20分の1単位で通常分込みの金額を先に求め、通常分を引き算。年・月、4区分、月60時間前後、深夜の重なり、入力欠落と保留を独立に照合
- 各区分の件数と先頭の入力　[計算結果 67,364](https://muratataturo.github.io/japan-law-as-code/#probe/paymonth/1)　[個別確認 720](https://muratataturo.github.io/japan-law-as-code/#probe/paymonth/105063)　[情報不足 576](https://muratataturo.github.io/japan-law-as-code/#probe/paymonth/105031)　[入力エラー 37,741](https://muratataturo.github.io/japan-law-as-code/#probe/paymonth/3)
- Lean 照合 2,250 回　[pay_split](../proofs/JapanLaw.lean#L4665)　[pay_boundary](../proofs/JapanLaw.lean#L4669)　[pay_by_bands](../proofs/JapanLaw.lean#L4673)　[pay_before_hour60](../proofs/JapanLaw.lean#L4679)　[pay_after_hour60](../proofs/JapanLaw.lean#L4684)　[pay_holiday_separate](../proofs/JapanLaw.lean#L4689)　[pay_night_increment](../proofs/JapanLaw.lean#L4694)　[pay_holiday_night](../proofs/JapanLaw.lean#L4699)　[pay_late_night](../proofs/JapanLaw.lean#L4704)　[pay_inside](../proofs/JapanLaw.lean#L4709)　[pay_bounds](../proofs/JapanLaw.lean#L4713)　[pay_annual_equivalent](../proofs/JapanLaw.lean#L4719)　[pay_no_intermediate_rounding](../proofs/JapanLaw.lean#L4724)　[pay_safe_integer](../proofs/JapanLaw.lean#L4729)　[pay_gifu_recompute](../proofs/JapanLaw.lean#L4738)　[pay_gifu_discrepancy](../proofs/JapanLaw.lean#L4740)　[pay_gifu_night](../proofs/JapanLaw.lean#L4742)　[pay_kawasaki](../proofs/JapanLaw.lean#L4744)

### ticketdays

**交通反則金の仮納付と本納付の日数**　[実装](../src/rules/ticket-calendar.ts#L92)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.128.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

運転者の交通反則金についての手続です。放置違反金や刑事罰の罰金は含みません。手元に有効な書面があり、まだ納付していない場合の暦日上の目安です。現在の規定で、2026年4月1日から2199年12月21日までの入力日を例示します。過去や将来の施行状況は推定しません。休日や窓口の扱いは調整していません。実際の期限は書面で確認し、食い違いがあればすぐに発行元に連絡してください。

- 公開ログ 22件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketdays-blue)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketdays-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketdays-impossible)
- 出典付きの例　[告知の翌日から7日目は年明け](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketdays-blue)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/nofu.html)
- 生成方法　2026年4月から8年間の全日付。郵送の前後7日と同日、特例、うるう日、条件の不足や逆転を独立した連続日数で比較
- 各区分の件数と先頭の入力　[条件に届かない 1](https://muratataturo.github.io/japan-law-as-code/#probe/ticketdays/93570)　[計算結果 93,479](https://muratataturo.github.io/japan-law-as-code/#probe/ticketdays/1)　[個別確認 31](https://muratataturo.github.io/japan-law-as-code/#probe/ticketdays/3)　[情報不足 39](https://muratataturo.github.io/japan-law-as-code/#probe/ticketdays/93479)　[入力エラー 51](https://muratataturo.github.io/japan-law-as-code/#probe/ticketdays/93477)
- Lean 照合 93,507 回　[pay_reaches_both](../proofs/JapanLaw.lean#L4353)　[pay_early](../proofs/JapanLaw.lean#L4355)　[pay_late](../proofs/JapanLaw.lean#L4356)　[pay_follows](../proofs/JapanLaw.lean#L4357)　[pay_interval](../proofs/JapanLaw.lean#L4360)　[pay_duration_gap](../proofs/JapanLaw.lean#L4363)　[pay_exception_date](../proofs/JapanLaw.lean#L4365)　[pay_reverse_blocked](../proofs/JapanLaw.lean#L4369)　[pay_blue_stop](../proofs/JapanLaw.lean#L4373)

### ticketslip

**交通反則金の納付書の再交付**　[実装](../src/rules/ticket-calendar.ts#L250)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.52.5)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

運転者の交通反則金についての手続です。放置違反金や刑事罰の罰金は含みません。施行令52条の交付・再交付と、仮納付の窓口案内を区別します。期限後の受理、郵送での対応は窓口に確認してください。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketslip-lost)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketslip-incomplete)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketslip-error)
- 出典付きの例　[期限内の本納付書をなくした](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketslip-lost)　[参照資料](https://www.police.pref.osaka.lg.jp/tetsuduki/kotsuihan/4976.html)
- 生成方法　仮納付・本納付・不明、理由5つと時期2通りの全組合せ。必要なときだけ期限を質問
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/ticketslip/12)　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/ticketslip/16)　[個別確認 25](https://muratataturo.github.io/japan-law-as-code/#probe/ticketslip/1)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/ticketslip/11)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/ticketslip/35)
- Lean 照合 30 回　[pay_reissue_iff](../proofs/JapanLaw.lean#L4382)　[pay_new_iff](../proofs/JapanLaw.lean#L4386)　[pay_preliminary_hold](../proofs/JapanLaw.lean#L4390)

### ticketpay

**交通反則金の分割納付**　[実装](../src/rules/ticket-calendar.ts#L318)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.52.4)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

運転者の交通反則金についての手続です。放置違反金や刑事罰の罰金は含みません。分割の可否だけを確認します。金融機関の取扱いや決済方法は発行元の案内を確認してください。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketpay-all)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketpay-cash)
- 出典付きの例　[仮納付と本納付の分割を比較](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketpay-all)　[参照資料](https://www.police.pref.fukuoka.jp/kotsu/koshi/001.html)
- 生成方法　仮納付、本納付、両方で分割不可。対象外の支払、不明な区分、空欄を区別
- 各区分の件数と先頭の入力　[条件を満たす 3](https://muratataturo.github.io/japan-law-as-code/#probe/ticketpay/3)　[条件に届かない 6](https://muratataturo.github.io/japan-law-as-code/#probe/ticketpay/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/ticketpay/13)　[情報不足 6](https://muratataturo.github.io/japan-law-as-code/#probe/ticketpay/4)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/ticketpay/14)
- Lean 照合 12 回　[pay_only_whole](../proofs/JapanLaw.lean#L4393)　[pay_two_stages](../proofs/JapanLaw.lean#L4396)　[pay_parts_excluded](../proofs/JapanLaw.lean#L4397)

### ticketcase

**交通反則金と公訴・家裁審判の制限**　[実装](../src/rules/ticket-calendar.ts#L387)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.130.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

運転者の交通反則金についての手続です。放置違反金や刑事罰の罰金は含みません。同じ反則行為に関する法128条2項と130条の制限だけを確認します。捜査、送致、免許の点数、別の犯罪や民事責任は判断しません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketcase-paid)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketcase-omit)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketcase-invalid)
- 出典付きの例　[仮納付と公示後に無免許が判明](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketcase-mistaken)　[参照資料](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-22973.pdf#page=2)
- 生成方法　前提2通り、手続の6段階、通告や告知ができなかった事情5通り。期間制限と納付後の効果を別々に照合
- 各区分の件数と先頭の入力　[条件を満たす 16](https://muratataturo.github.io/japan-law-as-code/#probe/ticketcase/1)　[条件に届かない 8](https://muratataturo.github.io/japan-law-as-code/#probe/ticketcase/12)　[個別確認 36](https://muratataturo.github.io/japan-law-as-code/#probe/ticketcase/15)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/ticketcase/61)　[入力エラー 8](https://muratataturo.github.io/japan-law-as-code/#probe/ticketcase/62)
- Lean 照合 60 回　[pay_final_iff](../proofs/JapanLaw.lean#L4408)　[pay_temporal_iff](../proofs/JapanLaw.lean#L4412)　[pay_exception_iff](../proofs/JapanLaw.lean#L4416)　[pay_bar_disputed](../proofs/JapanLaw.lean#L4420)　[pay_bar_unknown](../proofs/JapanLaw.lean#L4421)

### ticketperson

**青切符の対象から外れる条件**　[実装](../src/rules/ticket.ts#L127)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.125.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

基準日時点の道路交通法125条の「反則者」に当たるかを調べます。車両と行為の種別は確認された区分を使います。個々の違反の認定、実際の取締りや免許の点数はここでは判定しません。

- 公開ログ 28件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketperson-sixteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketperson-age-only)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketperson-negative)
- 出典付きの例　[違反時、免許の効力が停止中](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketperson-suspension)　[参照資料](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-22415.pdf#page=1)
- 生成方法　車両・資格10区分と運転時の状態5区分を組み合わせた表に、反則行為3区分、事故との関係4区分、0〜125歳の全整数を掛け合わせ、欠落時の除外も検査
- 各区分の件数と先頭の入力　[条件を満たす 1,320](https://muratataturo.github.io/japan-law-as-code/#probe/ticketperson/17)　[条件に届かない 65,059](https://muratataturo.github.io/japan-law-as-code/#probe/ticketperson/1)　[個別確認 9,240](https://muratataturo.github.io/japan-law-as-code/#probe/ticketperson/395)　[情報不足 118](https://muratataturo.github.io/japan-law-as-code/#probe/ticketperson/75617)　[入力エラー 16](https://muratataturo.github.io/japan-law-as-code/#probe/ticketperson/75732)
- Lean 照合 75,600 回　[ticket_person_full](../proofs/JapanLaw.lean#L4275)　[ticket_young_dominates](../proofs/JapanLaw.lean#L4281)　[ticket_at_sixteen](../proofs/JapanLaw.lean#L4283)　[ticket_no_permit](../proofs/JapanLaw.lean#L4284)　[ticket_international](../proofs/JapanLaw.lean#L4286)　[ticket_light_exception](../proofs/JapanLaw.lean#L4288)　[ticket_drunk_drugs](../proofs/JapanLaw.lean#L4291)　[ticket_cause](../proofs/JapanLaw.lean#L4294)　[ticket_pending](../proofs/JapanLaw.lean#L4297)

### ticketnotice

**青切符を書面で告知する際の例外**　[実装](../src/rules/ticket.ts#L230)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.126.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

氏名・住所・番号の入力は不要です。警察官が反則者があると認めた後の扱いです。交通巡視員による告知、書面の受領拒否やその後の手続は別に確認します。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketnotice-ordinary)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketnotice-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketnotice-bad)
- 出典付きの例　[警察官が反則者と認め、本人確認もできた](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketnotice-ordinary)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/tetsuzuki/tsukoku.html)
- 生成方法　居所と氏名の確認5区分、逃亡のおそれ3区分の全15通り。片方だけで除外が決まる例も検査
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/ticketnotice/1)　[条件に届かない 13](https://muratataturo.github.io/japan-law-as-code/#probe/ticketnotice/2)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/ticketnotice/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/ticketnotice/18)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/ticketnotice/19)
- Lean 照合 15 回　[ticket_notice_only](../proofs/JapanLaw.lean#L4307)　[ticket_notice_one](../proofs/JapanLaw.lean#L4309)　[ticket_notice_escape](../proofs/JapanLaw.lean#L4311)

### ticketsend

**反則金の通告書の送付費用**　[実装](../src/rules/ticket.ts#L304)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.127.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路交通法127条により、反則金と併せて通告する費用の要否を確認します。送付方法による金額や領収手数料は計算しません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketsend-post)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketsend-need)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketsend-bad)
- 出典付きの例　[元と同じ種別。出頭も仮納付もなし](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketsend-post)　[参照資料](https://www.npa.go.jp/bureau/traffic/shidou/hansokutuukokuseidogaiyou.pdf#page=1)
- 生成方法　警察本部長の判断4区分と出頭・仮納付4区分を交差。異なる種別への通告では同条1項の費用を加えない
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/ticketsend/3)　[条件に届かない 12](https://muratataturo.github.io/japan-law-as-code/#probe/ticketsend/1)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/ticketsend/4)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/ticketsend/5)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/ticketsend/22)
- Lean 照合 16 回　[ticket_post_only](../proofs/JapanLaw.lean#L4316)　[ticket_no_other_post](../proofs/JapanLaw.lean#L4320)　[ticket_post_exempt](../proofs/JapanLaw.lean#L4322)

### ticketcredit

**仮納付した反則金の充当と返還**　[実装](../src/rules/ticket.ts#L371)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.129.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

法129条1項の仮納付が済み、手続が有効な場合に、元の仮納付額の扱いだけを確認します。放置違反金の仮納付、実際の入金日、口座は扱いません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketcredit-same)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketcredit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketcredit-bad)
- 出典付きの例　[公示後に無免許が判明し告知を是正](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketcredit-correction)　[参照資料](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-22973.pdf#page=2)
- 生成方法　仮納付後の手続6区分を納付の効果・返還・別件の通告の3列と照合。未確定と効力の争いは保留
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/ticketcredit/1)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/ticketcredit/4)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/ticketcredit/7)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/ticketcredit/8)
- Lean 照合 6 回　[ticket_refund_unique](../proofs/JapanLaw.lean#L4328)　[ticket_after_pending](../proofs/JapanLaw.lean#L4332)　[ticket_after_changed](../proofs/JapanLaw.lean#L4336)

### careturn

**65歳の介護保険料の開始月**　[実装](../src/rules/households.ts#L66)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nursingInsurance.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/409AC0000000123/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

同じ市区町村に住み続け、年度末まで通常の第1号被保険者となる場合。さいたま市等の月割りの例で、最初の年度の算定月を数えます。納付回数や金額、年金天引きの開始は別です。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/careturn-may)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/careturn-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/careturn-invalid)
- 出典付きの例　[5月1日生まれは4月分から](https://muratataturo.github.io/japan-law-as-code/#logs/public/careturn-may)　[参照資料](https://www.city.saitama.lg.jp/002/003/003/001/001/p117539.html)
- 生成方法　1959〜2132年の全生年月日について、到達日の前月・前年度への移動を調べ、年度末までの月数を暦の表と照合
- 各区分の件数と先頭の入力　[計算結果 63,552](https://muratataturo.github.io/japan-law-as-code/#probe/careturn/2)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/careturn/1)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/careturn/63554)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/careturn/63558)
- Lean 照合 10,957 回　[care_on_first](../proofs/JapanLaw.lean#L3669)　[care_other_days](../proofs/JapanLaw.lean#L3673)　[care_year_bound](../proofs/JapanLaw.lean#L3677)　[care_april_cut](../proofs/JapanLaw.lean#L3683)

### nhistart

**資格喪失日からの国保加入**　[実装](../src/rules/households.ts#L123)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/333AC0000000192/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

職場の保険や被扶養者の資格を午前0時に失い、同日から市町村国保に入る場合。資格を失った日を含めて数えます。窓口の休み、国保組合や遡及の扱いは個別に確認します。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhistart-family)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhistart-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhistart-invalid)
- 出典付きの例　[4月1日に家族の健康保険の扶養を外れる](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhistart-family)　[参照資料](https://www.city.tokyo-nakano.lg.jp/kurashi/hoken/tetsuduki/kanyu.html)
- 生成方法　2024〜2197年の全資格喪失日を1日目として、月末・年末をまたぐ国保の14日目を比較
- 各区分の件数と先頭の入力　[計算結果 63,553](https://muratataturo.github.io/japan-law-as-code/#probe/nhistart/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/nhistart/63556)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/nhistart/63554)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/nhistart/63558)
- Lean 照合 2,922 回　[nhi_start_inclusive](../proofs/JapanLaw.lean#L3688)　[nhi_bridge_retirement](../proofs/JapanLaw.lean#L3693)　[voluntary_no_gap](../proofs/JapanLaw.lean#L3719)

### nhiexit

**就職時に国保で受診できる最終日**　[実装](../src/rules/households.ts#L175)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.56.1)　[e-Gov](https://laws.e-gov.go.jp/law/333AC0000000192/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

市町村国保から健康保険法の通常の被保険者・被扶養者となり、加入日から新しい保険の療養の給付を受けられる場合。転居、日雇特例、労災、給付の差額などは除きます。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiexit-work)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiexit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiexit-invalid)
- 出典付きの例　[就職先の保険が4月1日から使える](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiexit-work)　[参照資料](https://www.town.hasami.lg.jp/kiji0031242/index.html)
- 生成方法　2024〜2197年の全加入日について、国保での受診の末日と8条1項の翌日を独立に比較
- 各区分の件数と先頭の入力　[計算結果 63,553](https://muratataturo.github.io/japan-law-as-code/#probe/nhiexit/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/nhiexit/63556)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/nhiexit/63554)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/nhiexit/63558)
- Lean 照合 2,922 回　[nhi_two_dates](../proofs/JapanLaw.lean#L3701)　[no_double_service_day](../proofs/JapanLaw.lean#L3706)

### volend

**任意継続の最終日と資格喪失日**　[実装](../src/rules/households.ts#L232)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.38.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC0000000070/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

協会けんぽの任意継続で、選んだ理由だけで資格を失う場合。本人の申出は保険者の受理日、再就職は健康保険の資格取得日を使います。未納などの別の喪失事由は除きます。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/volend-wish)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/volend-unknown)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/volend-bad)
- 出典付きの例　[3月の申し出を保険者が月内に受理](https://muratataturo.github.io/japan-law-as-code/#logs/public/volend-wish)　[参照資料](https://www.kyoukaikenpo.or.jp/shibu/iwate/public_relations/013/)
- 生成方法　2024〜2110年の毎日に2年満了・本人申出・再就職の3事由を割り当て、最終日と資格喪失日を比較
- 各区分の件数と先頭の入力　[計算結果 95,328](https://muratataturo.github.io/japan-law-as-code/#probe/volend/1)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/volend/95331)　[情報不足 13](https://muratataturo.github.io/japan-law-as-code/#probe/volend/95329)　[入力エラー 39](https://muratataturo.github.io/japan-law-as-code/#probe/volend/95333)
- Lean 照合 8,766 回　[voluntary_end_reasons](../proofs/JapanLaw.lean#L3714)　[voluntary_no_gap](../proofs/JapanLaw.lean#L3719)　[voluntary_two_years](../proofs/JapanLaw.lean#L3725)

### childmore

**第2子以降の児童手当の増額月**　[実装](../src/rules/households.ts#L305)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/346AC0000000073/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

2024年10月以降、すでに受給している人が第2子以降の出生で増額の認定を請求する場合。通常の個人受給で資格が続き、自治体の15日特例の案内に沿い、休庁日等の調整を要しない例です。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childmore-fifteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childmore-noapplication)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childmore-before)
- 出典付きの例　[6月末の出産で7月15日に額改定請求](https://muratataturo.github.io/japan-law-as-code/#logs/public/childmore-fifteen)　[参照資料](https://www.city.dazaifu.lg.jp/site/navi/1700.html)
- 生成方法　2024〜2043年の全出生日に請求前と前日から18日後までの請求を設定し、月末と15日目の交差を確認
- 各区分の件数と先頭の入力　[計算結果 140,620](https://muratataturo.github.io/japan-law-as-code/#probe/childmore/5755)　[個別確認 5,482](https://muratataturo.github.io/japan-law-as-code/#probe/childmore/1)　[情報不足 9](https://muratataturo.github.io/japan-law-as-code/#probe/childmore/153406)　[入力エラー 7,332](https://muratataturo.github.io/japan-law-as-code/#probe/childmore/2)
- Lean 照合 28,119 回　[raise_same_month](../proofs/JapanLaw.lean#L3733)　[raise_month_boundary](../proofs/JapanLaw.lean#L3737)　[raise_delayed](../proofs/JapanLaw.lean#L3741)　[raise_bounds](../proofs/JapanLaw.lean#L3746)　[drop_after_change](../proofs/JapanLaw.lean#L3782)

### childrank

**児童手当で上の子を数える条件**　[実装](../src/rules/households.ts#L401)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.6.2)　[e-Gov](https://laws.e-gov.go.jp/law/346AC0000000073/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

2024年10月以降の国内の通常の個人受給。上の子1人について、18歳年度末までは認定済みの支給対象児童、それ以後は月を通じて生活状況が変わらない場合の順位を確認。手当額や増減の反映月、申請の受理は別です。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childrank-works)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childrank-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childrank-before)
- 出典付きの例　[就職済みでも日常の世話と生計費の負担あり](https://muratataturo.github.io/japan-law-as-code/#logs/public/childrank-works)　[参照資料](https://www.city.hagi.lg.jp/soshiki/35/h69692.html)
- 生成方法　2007〜2083年の全生年月日を4月2日から翌4月1日の集団に分け、18歳・22歳年度末前後の世話と生計費の条件を比較
- 各区分の件数と先頭の入力　[条件を満たす 112,497](https://muratataturo.github.io/japan-law-as-code/#probe/childrank/1)　[条件に届かない 140,624](https://muratataturo.github.io/japan-law-as-code/#probe/childrank/3)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/childrank/253119)　[情報不足 9](https://muratataturo.github.io/japan-law-as-code/#probe/childrank/253126)　[入力エラー 24](https://muratataturo.github.io/japan-law-as-code/#probe/childrank/253127)
- Lean 照合 29,216 回　[sibling_count_only](../proofs/JapanLaw.lean#L3755)　[sibling_child_limit](../proofs/JapanLaw.lean#L3761)　[sibling_at_cap](../proofs/JapanLaw.lean#L3766)　[sibling_before_april](../proofs/JapanLaw.lean#L3770)　[sibling_changes_total](../proofs/JapanLaw.lean#L3774)

### childdrop

**生計費の負担等が終わった後の児童手当の減額月**　[実装](../src/rules/households.ts#L517)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.9.3)　[e-Gov](https://laws.e-gov.go.jp/law/346AC0000000073/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

2024年10月以降、年長の子への監護相当の世話や生計費の負担が終わり、額の減少とその事由の発生日を確認済みで、下の子の児童手当が続く場合。誕生日や年度末による変更を除きます。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childdrop-march)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childdrop-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childdrop-invalid)
- 出典付きの例　[3月に上の子が完全に自立し4月分から減額](https://muratataturo.github.io/japan-law-as-code/#logs/public/childdrop-march)　[参照資料](https://www.city.shizuoka.lg.jp/s2873/s009123.html)
- 生成方法　2024〜2110年の全事由発生日から暦の翌月を求め、制度拡充の前後を照合
- 各区分の件数と先頭の入力　[計算結果 31,502](https://muratataturo.github.io/japan-law-as-code/#probe/childdrop/275)　[個別確認 275](https://muratataturo.github.io/japan-law-as-code/#probe/childdrop/1)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/childdrop/31777)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/childdrop/31781)
- Lean 照合 4,017 回　[sibling_changes_total](../proofs/JapanLaw.lean#L3774)　[drop_after_change](../proofs/JapanLaw.lean#L3782)　[drop_year_end](../proofs/JapanLaw.lean#L3786)

### resmatch

**住民税の年税額と内訳の照合**　[実装](../src/rules/collection.ts#L63)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_5.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

同じ人、年度、市区町村の最新の年額を一度ずつ足します。通知の計算上の一致を検査します。所得税や保険料、延滞金、実際に納付した額は含めません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmatch-mito)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmatch-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmatch-negative)
- 出典付きの例　[給与15万円、納付書7万円、年金3万円の年税額](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmatch-mito)　[参照資料](https://www.city.mito.lg.jp/page/2885.html)
- 生成方法　3経路の0円・1円単位の食い違い・入力上限を、内訳から年税額を引いた差と照合
- 各区分の件数と先頭の入力　[条件を満たす 63](https://muratataturo.github.io/japan-law-as-code/#probe/resmatch/1)　[条件に届かない 598](https://muratataturo.github.io/japan-law-as-code/#probe/resmatch/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/resmatch/950)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/resmatch/951)　[入力エラー 307](https://muratataturo.github.io/japan-law-as-code/#probe/resmatch/5)
- Lean 照合 600 回　[tax_notice_difference](../proofs/JapanLaw.lean#L3544)　[tax_notice_reconcile](../proofs/JapanLaw.lean#L3550)　[tax_notice_example](../proofs/JapanLaw.lean#L3556)

### resstart

**住民税の年金天引き初年度の5回分**　[実装](../src/rules/collection.ts#L155)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

公的年金に係る住民税等だけを、初年度と同じ方式で納める場合。普通徴収2期と年金天引き3回の標準例です。実際の納期は自治体の通知で確認します。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/resstart-mito)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/resstart-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/resstart-fraction)
- 出典付きの例　[初年度5万円を普通徴収と年金天引きに配分](https://muratataturo.github.io/japan-law-as-code/#logs/public/resstart-mito)　[参照資料](https://www.city.mito.lg.jp/page/2885.html)
- 生成方法　初年度の年額を100円刻みで650万円まで走査。100円単位の整数の組を作り、残余と5回の内訳を比較
- 各区分の件数と先頭の入力　[計算結果 64,964](https://muratataturo.github.io/japan-law-as-code/#probe/resstart/39)　[個別確認 39](https://muratataturo.github.io/japan-law-as-code/#probe/resstart/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/resstart/65005)　[入力エラー 8](https://muratataturo.github.io/japan-law-as-code/#probe/resstart/65003)
- Lean 照合 10,000 回　[pension_half_floor](../proofs/JapanLaw.lean#L3563)　[pension_half_minimum](../proofs/JapanLaw.lean#L3568)　[pension_half_remainder](../proofs/JapanLaw.lean#L3572)　[pension_three_payments](../proofs/JapanLaw.lean#L3577)　[pension_ordinary_first](../proofs/JapanLaw.lean#L3583)　[pension_five_conserved](../proofs/JapanLaw.lean#L3589)　[pension_provisional_odd](../proofs/JapanLaw.lean#L3598)　[pension_civic_example](../proofs/JapanLaw.lean#L3603)

### resprior

**年金から引く住民税の仮徴収額**　[実装](../src/rules/collection.ts#L203)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_8.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

前年度の最後の年金支払時に本徴収があり、今年4〜8月も3回天引きが続く例です。税額変更や中止は含みません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/resprior-kuma)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/resprior-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/resprior-negative)
- 出典付きの例　[継続年度の仮徴収。前年度90,400円から算出](https://muratataturo.github.io/japan-law-as-code/#logs/public/resprior-kuma)　[参照資料](https://www.city.kumagaya.lg.jp/kurashi/zeikin/1001912/1007570/1001940.html)
- 生成方法　前年度分を100円刻みで420万円まで走査し、600円周期の余りと4〜8月の合計を比較
- 各区分の件数と先頭の入力　[計算結果 41,995](https://muratataturo.github.io/japan-law-as-code/#probe/resprior/6)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/resprior/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/resprior/42003)　[入力エラー 8](https://muratataturo.github.io/japan-law-as-code/#probe/resprior/42001)
- Lean 照合 10,000 回　[pension_half_floor](../proofs/JapanLaw.lean#L3563)　[pension_half_minimum](../proofs/JapanLaw.lean#L3568)　[pension_three_payments](../proofs/JapanLaw.lean#L3577)　[pension_provisional_odd](../proofs/JapanLaw.lean#L3598)　[pension_spring_example](../proofs/JapanLaw.lean#L3607)

### resqual

**住民税を年金から引く主な条件**　[実装](../src/rules/collection.ts#L248)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

当年度4月1日時点の年齢、住所、年金の種類・年額、介護保険料の特別徴収対象かを確認します。主な条件に限り、市町村の徴収決定や実際の支給は通知で確認します。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/resqual-threshold)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/resqual-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/resqual-age-error)
- 出典付きの例　[年度初日に65歳、年額18万円の境界](https://muratataturo.github.io/japan-law-as-code/#logs/public/resqual-threshold)　[参照資料](https://www.city.mito.lg.jp/page/2885.html)
- 生成方法　4月1日の全年齢、年額18万円の1円差、支給・保険・課税と不明の全組合せで最初に満たさない条件を照合
- 各区分の件数と先頭の入力　[条件を満たす 198](https://muratataturo.github.io/japan-law-as-code/#probe/resqual/16429)　[条件に届かない 26,280](https://muratataturo.github.io/japan-law-as-code/#probe/resqual/1)　[個別確認 6,534](https://muratataturo.github.io/japan-law-as-code/#probe/resqual/16432)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/resqual/33013)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/resqual/33014)
- Lean 照合 23,580 回　[pension_qual_necessary](../proofs/JapanLaw.lean#L3616)　[pension_qual_boundary](../proofs/JapanLaw.lean#L3621)

### resmove

**転出後の住民税の年金天引き**　[実装](../src/rules/collection.ts#L366)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.321_7_9.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

1月1日に課税した市区町村から1度だけ転出し、その後戻らないときの扱い。既に通知された仮徴収があり、転出以外の変更がない例です。転出届の提出日と住所を移した日は区別します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmove-before)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmove-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmove-invalid)
- 出典付きの例　[4月1日には新住所。8月まで仮徴収](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmove-before)　[参照資料](https://www.city.iwaki.lg.jp/www/contents/1001000003522/index.html)
- 生成方法　4月1日に旧住所、転出済み、不明の3区分と例外を比較
- 各区分の件数と先頭の入力　[計算結果 2](https://muratataturo.github.io/japan-law-as-code/#probe/resmove/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/resmove/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/resmove/5)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/resmove/6)
- Lean 照合 3 回　[pension_move_april](../proofs/JapanLaw.lean#L3628)

### resadjust

**年金の住民税額変更後の本徴収**　[実装](../src/rules/collection.ts#L433)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTaxOrder.48_9_15.1)　[e-Gov](https://laws.e-gov.go.jp/law/325CO0000000245/20261211_508CO0000000083)　[一覧へ](#ルールから探す)

2026年度の10月・12月・翌2月に予定された本徴収の変更を1回だけ扱います。市区町村が年金保険者に当初通知済みで、変更時期を確認できた例です。年税額全体や仮徴収の変更と区別します。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/resadjust-oct10)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/resadjust-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/resadjust-period)
- 出典付きの例　[10月10日に変更。12月と翌2月の2回を調整](https://muratataturo.github.io/japan-law-as-code/#logs/public/resadjust-oct10)　[参照資料](https://www.city.futtsu.lg.jp/0000000170.html)
- 生成方法　2026年度の全日とその前後で増額・減額を変更。期首からの日数と変更前に確定した各回の額から残額を逆算
- 各区分の件数と先頭の入力　[計算結果 64,605](https://muratataturo.github.io/japan-law-as-code/#probe/resadjust/193)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/resadjust/70465)　[情報不足 6](https://muratataturo.github.io/japan-law-as-code/#probe/resadjust/70466)　[入力エラー 5,881](https://muratataturo.github.io/japan-law-as-code/#probe/resadjust/1)
- Lean 照合 29,565 回　[pension_change_windows](../proofs/JapanLaw.lean#L3639)　[pension_adjust_both](../proofs/JapanLaw.lean#L3646)　[pension_adjust_last](../proofs/JapanLaw.lean#L3653)　[pension_adjust_fixed](../proofs/JapanLaw.lean#L3656)

### fundcase

**倒産時の未払賃金立替払の対象**　[実装](../src/rules/insolvency.ts#L56)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageSecurity.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000034/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

退職した本人について、労働者性・事業・倒産事由を確認します。船員等の特例、退職時期、金額、証明・請求手続は別に確認します。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundcase-part)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundcase-gap)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundcase-bad)
- 出典付きの例　[パートを退職、勤め先に破産手続開始決定](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundcase-part)　[参照資料](https://www.johas.go.jp/financial/unpaid-wage-payment/unpaid-wage-faq/)
- 生成方法　退職・適用事業・倒産手続の全組合せで、対象条件と保留を比較
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/fundcase/1)　[条件に届かない 51](https://muratataturo.github.io/japan-law-as-code/#probe/fundcase/4)　[個別確認 27](https://muratataturo.github.io/japan-law-as-code/#probe/fundcase/3)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/fundcase/81)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/fundcase/82)
- Lean 照合 80 回　[fund_gate](../proofs/JapanLaw.lean#L3418)　[fund_pending](../proofs/JapanLaw.lean#L3423)

### fundsize

**事実上の倒産と中小企業の範囲**　[実装](../src/rules/insolvency.ts#L169)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageBankruptcy.2.2)　[e-Gov](https://laws.e-gov.go.jp/law/351CO0000000169/20100101_421CO0000000296)　[一覧へ](#ルールから探す)

事業活動に著しい支障が生じた時のおおむね6か月前を基準にします。事実上の倒産の認定に使う規模の要件です。法律上の倒産にはこの規模要件がありません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundsize-capital)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundsize-gap)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundsize-bad)
- 出典付きの例　[小売業51人、資本金ちょうど5000万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundsize-capital)　[参照資料](https://www.johas.go.jp/financial/unpaid-wage-payment/unpaid-wage-faq/)
- 生成方法　4業種・3事業主区分で人数0〜320人、資本金の各境界を1円刻みで照合
- 各区分の件数と先頭の入力　[条件を満たす 23,644](https://muratataturo.github.io/japan-law-as-code/#probe/fundsize/1)　[条件に届かない 13,820](https://muratataturo.github.io/japan-law-as-code/#probe/fundsize/1837)　[個別確認 8,761](https://muratataturo.github.io/japan-law-as-code/#probe/fundsize/1839)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/fundsize/46226)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/fundsize/46227)
- Lean 照合 1,200 回　[wage_corporate_either](../proofs/JapanLaw.lean#L3432)　[wage_owner_staff_only](../proofs/JapanLaw.lean#L3437)　[wage_size_both_over](../proofs/JapanLaw.lean#L3442)

### fundend

**立替払の対象になる退職時期**　[実装](../src/rules/insolvency.ts#L249)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageBankruptcy.3.1)　[e-Gov](https://laws.e-gov.go.jp/law/351CO0000000169/20100101_421CO0000000296)　[一覧へ](#ルールから探す)

同じ事実に基づく最初の申立日・認定申請日が分かり、退職が1回の場合。複数の退職、事実上の倒産後の法的手続などがある場合は基準日を確認してください。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundend-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundend-gap)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundend-bad)
- 出典付きの例　[申立ての6か月前に自己都合退職](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundend-first)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/faq_miharaichingin.html)
- 生成方法　6年分の日付から6か月前の応当日と2年後の前日を独立した日付表で検査
- 各区分の件数と先頭の入力　[条件を満たす 19,350](https://muratataturo.github.io/japan-law-as-code/#probe/fundend/2)　[条件に届かない 12,900](https://muratataturo.github.io/japan-law-as-code/#probe/fundend/1)　[個別確認 124](https://muratataturo.github.io/japan-law-as-code/#probe/fundend/1336)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/fundend/32375)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/fundend/32376)
- Lean 照合 4,324 回　[wage_retirement_ends](../proofs/JapanLaw.lean#L3453)

### fundwhen

**倒産の認定申請・立替払の請求期限**　[実装](../src/rules/insolvency.ts#L310)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageSecurityRules.17.5)　[e-Gov](https://laws.e-gov.go.jp/law/351M50002000026/20260120_508M60000100004)　[一覧へ](#ルールから探す)

書類の提出期限を暦で示します。閉庁日などの特例や郵送の扱い、本人の確認手続に必要な日数は含みません。期限前に提出先へ確認してください。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundwhen-six)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundwhen-gap)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundwhen-bad)
- 出典付きの例　[3月1日の退職後に監督署長へ認定申請](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundwhen-six)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/faq_miharaichingin.html)
- 生成方法　6年分の暦の各日で退職・開始決定・認定の翌日からの期間を比較
- 各区分の件数と先頭の入力　[計算結果 6,573](https://muratataturo.github.io/japan-law-as-code/#probe/fundwhen/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/fundwhen/6574)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/fundwhen/6575)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/fundwhen/6576)
- Lean 照合 3,288 回　[wage_filing_clock](../proofs/JapanLaw.lean#L3466)　[wage_filing_end](../proofs/JapanLaw.lean#L3469)

### funditem

**立替払に含める賃金と支払期日**　[実装](../src/rules/insolvency.ts#L376)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageBankruptcy.4.2)　[e-Gov](https://laws.e-gov.go.jp/law/351CO0000000169/20100101_421CO0000000296)　[一覧へ](#ルールから探す)

基準退職日以前の勤務、またはその退職による1項目について、種類と支払期日を確認します。退職時期や請求期限、未払合計額の条件は別です。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/funditem-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/funditem-gap)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/funditem-bad)
- 出典付きの例　[定期賃金の支払期日が対象の初日](https://muratataturo.github.io/japan-law-as-code/#logs/public/funditem-first)　[参照資料](https://www.johas.go.jp/financial/unpaid-wage-payment/unpaid-wage-overview/)
- 生成方法　支払期日を6か月前・請求日の境界で動かし、退職金の矛盾や除外項目も検査
- 各区分の件数と先頭の入力　[条件を満たす 8,600](https://muratataturo.github.io/japan-law-as-code/#probe/funditem/2)　[条件に届かない 4,304](https://muratataturo.github.io/japan-law-as-code/#probe/funditem/1)　[個別確認 42](https://muratataturo.github.io/japan-law-as-code/#probe/funditem/713)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/funditem/17247)　[入力エラー 4,312](https://muratataturo.github.io/japan-law-as-code/#probe/funditem/6)
- Lean 照合 4,324 回　[wage_due_before_claim](../proofs/JapanLaw.lean#L3457)　[wage_due_final](../proofs/JapanLaw.lean#L3461)

### fundsum

**未払賃金の立替払額と年齢別上限**　[実装](../src/rules/insolvency.ts#L448)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageBankruptcy.4.1)　[e-Gov](https://laws.e-gov.go.jp/law/351CO0000000169/20100101_421CO0000000296)　[一覧へ](#ルールから探す)

退職・倒産・期間などの要件を別途満たす前提で、支払前の立替払額を計算します。基準退職日の年齢と対象の未払額を使い、年収・手取り・未払全額と区別します。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundsum-split)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundsum-gap)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundsum-bad)
- 出典付きの例　[32歳・定期賃金50万円と退職手当120万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundsum-split)　[参照資料](https://www.johas.go.jp/financial/unpaid-wage-payment/unpaid-wage-overview/)
- 生成方法　0〜130歳で2万円と3つの上限を前後21円ずつ動かし、合計入力と4通りの内訳を整数で照合
- 各区分の件数と先頭の入力　[条件に届かない 15,720](https://muratataturo.github.io/japan-law-as-code/#probe/fundsum/1)　[計算結果 100,346](https://muratataturo.github.io/japan-law-as-code/#probe/fundsum/16)　[個別確認 132](https://muratataturo.github.io/japan-law-as-code/#probe/fundsum/887)　[情報不足 6](https://muratataturo.github.io/japan-law-as-code/#probe/fundsum/116461)　[入力エラー 283](https://muratataturo.github.io/japan-law-as-code/#probe/fundsum/888)
- Lean 照合 2,358 回　[wage_caps_monotone](../proofs/JapanLaw.lean#L3479)　[wage_advance_monotone](../proofs/JapanLaw.lean#L3483)　[wage_payable](../proofs/JapanLaw.lean#L3489)　[wage_advance_max](../proofs/JapanLaw.lean#L3496)　[wage_advance_floor](../proofs/JapanLaw.lean#L3504)　[wage_reference_totals](../proofs/JapanLaw.lean#L3510)　[wage_round_once](../proofs/JapanLaw.lean#L3514)

### paylate

**退職後の未払賃金の遅延利息**　[実装](../src/rules/insolvency.ts#L568)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/wageSecurity.6.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000034/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

退職後の通常の賃金に対する賃金確保法の利息です。退職手当や退職前の遅延損害金は別です。同じ平年内の一定の元本に限り、年365日の場合の円未満を含む参考額も示します。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/paylate-due)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/paylate-gap)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/paylate-bad)
- 出典付きの例　[退職後に支払期日が来た25万円の10日分](https://muratataturo.github.io/japan-law-as-code/#logs/public/paylate-due)　[参照資料](https://www.mhlw.go.jp/web/t_doc?dataId=73044000&dataType=0&pageNo=1)
- 生成方法　退職と期日の前後、同日、年越しとうるう年を含む暦で日数と平年内の参考額を検査
- 各区分の件数と先頭の入力　[条件に届かない 13,207](https://muratataturo.github.io/japan-law-as-code/#probe/paylate/1)　[計算結果 33,015](https://muratataturo.github.io/japan-law-as-code/#probe/paylate/3)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/paylate/46223)　[情報不足 6](https://muratataturo.github.io/japan-law-as-code/#probe/paylate/46225)　[入力エラー 18](https://muratataturo.github.io/japan-law-as-code/#probe/paylate/46226)
- Lean 照合 9,720 回　[late_wage_trigger](../proofs/JapanLaw.lean#L3519)　[late_wage_365](../proofs/JapanLaw.lean#L3524)

### fundtax

**立替払金・退職手当の所得区分と源泉徴収**　[実装](../src/rules/insolvency.ts#L667)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/special.29_5.1)　[e-Gov](https://laws.e-gov.go.jp/law/332AC0000000026/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年の日本の居住者に対する国内の支払いを扱います。定期賃金分の立替払、通常の退職手当、労基法20条の解雇予告手当です。所得税と復興特別所得税の源泉徴収のみで、住民税や最終税額は含みません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundtax-eight)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundtax-gap)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundtax-bad)
- 出典付きの例　[受給申告書なし・退職手当800万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundtax-eight)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2732.htm)
- 生成方法　3種類の支給と申告書の有無で、20.42％の全端数を3つの金額帯で照合
- 各区分の件数と先頭の入力　[計算結果 45,004](https://muratataturo.github.io/japan-law-as-code/#probe/fundtax/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/fundtax/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/fundtax/45012)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/fundtax/45013)
- Lean 照合 15,000 回　[retirement_withheld_floor](../proofs/JapanLaw.lean#L3529)　[retirement_withheld_monotone](../proofs/JapanLaw.lean#L3534)　[retirement_national_example](../proofs/JapanLaw.lean#L3539)

### avgspan

**平均賃金を計算する3か月間**　[実装](../src/rules/average.ts#L56)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.12.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

雇入れ前の日を含まず、除外期間のない通常の3か月を扱います。締め日は月末、毎月同じ1〜28日、または締め日なしに対応します。支給日とは別です。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/avgspan-june)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/avgspan-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/avgspan-bad)
- 出典付きの例　[6月29日の休業・20日締め](https://muratataturo.github.io/japan-law-as-code/#logs/public/avgspan-june)　[参照資料](https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/hourei_seido_tetsuzuki/saiteichingin_chinginseido/heikinchi.html)
- 生成方法　2023〜2025年の全日について過去の月末・1〜28日の締め日を列挙。締め日なしは該当日があるか確認し、開始日と日数を照らす。
- 各区分の件数と先頭の入力　[計算結果 32,866](https://muratataturo.github.io/japan-law-as-code/#probe/avgspan/1)　[個別確認 17](https://muratataturo.github.io/japan-law-as-code/#probe/avgspan/4470)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/avgspan/32887)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/avgspan/32884)
- Lean 照合 7,672 回　[pay_cut_before_or_equal](../proofs/JapanLaw.lean#L3321)　[pay_cut_after](../proofs/JapanLaw.lean#L3324)　[pay_cut_month_end](../proofs/JapanLaw.lean#L3327)

### wageitem

**平均賃金に含めるもの**　[実装](../src/rules/average.ts#L148)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.12.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

労基法上の賃金であること、対象期間への帰属、除外期間との重複を確認した1項目を扱います。名称だけで実費弁償や臨時の賃金に当たるかは決めません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wageitem-base)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wageitem-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wageitem-bad)
- 出典付きの例　[月給に加算される通勤手当](https://muratataturo.github.io/japan-law-as-code/#logs/public/wageitem-commute)　[参照資料](https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/hourei_seido_tetsuzuki/saiteichingin_chinginseido/heikinchi.html)
- 生成方法　法11・12条から算入、賃金のみ除外、期間ごと除外、評価保留の4区分を作り、全選択肢を照らす。
- 各区分の件数と先頭の入力　[計算結果 10](https://muratataturo.github.io/japan-law-as-code/#probe/wageitem/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/wageitem/11)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/wageitem/14)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/wageitem/13)
- Lean 照合 12 回　[wage_quarter_boundary](../proofs/JapanLaw.lean#L3334)　[wage_skip_both](../proofs/JapanLaw.lean#L3336)　[wage_review](../proofs/JapanLaw.lean#L3340)

### avgwage

**1日分の平均賃金**　[実装](../src/rules/average.ts#L365)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.12.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

通常の算定期間と除外項目を確認した、税・保険料を引く前の賃金で計算します。端数処理に特約がある場合、日雇い、特殊な賃金制度、算定期間の全てが除外される場合などは対象外です。 混合給の最低保障は固定部分と変動部分の合算後に銭未満を切り捨てます。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/avgwage-monthly)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/avgwage-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/avgwage-conflict)
- 出典付きの例　[月給と通勤手当から1日分](https://muratataturo.github.io/japan-law-as-code/#logs/public/avgwage-monthly)　[参照資料](https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/hourei_seido_tetsuzuki/saiteichingin_chinginseido/heikinchi.html)
- 生成方法　暦日数1〜92と全ての合法な実働日数に対し固定額・変動額と混合給を生成。BigIntの分数で比較してから銭に直す。
- 各区分の件数と先頭の入力　[計算結果 86,480](https://muratataturo.github.io/japan-law-as-code/#probe/avgwage/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/avgwage/86573)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/avgwage/86575)　[入力エラー 113](https://muratataturo.github.io/japan-law-as-code/#probe/avgwage/86481)
- Lean 照合 51,612 回　[daily_at_least_both](../proofs/JapanLaw.lean#L3348)　[daily_least_common_bound](../proofs/JapanLaw.lean#L3352)　[daily_fixed](../proofs/JapanLaw.lean#L3358)　[daily_truncation](../proofs/JapanLaw.lean#L3361)　[daily_public_examples](../proofs/JapanLaw.lean#L3366)

### offamount

**休業手当の支払額**　[実装](../src/rules/average.ts#L391)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.26.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

使用者の責めに帰すべき事由で所定労働日に終日休業し、同じ平均賃金で一括払いする場合です。通常の算定期間と除外項目を確認した、税・保険料を引く前の賃金で計算します。端数処理に特約がある場合、日雇い、特殊な賃金制度、算定期間の全てが除外される場合などは対象外です。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/offamount-monthly)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/offamount-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/offamount-negative)
- 出典付きの例　[月給制で終日休業1日](https://muratataturo.github.io/japan-law-as-code/#logs/public/offamount-monthly)　[参照資料](https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/hourei_seido_tetsuzuki/saiteichingin_chinginseido/heikinchi.html)
- 生成方法　日数1〜366の代表点と全銭を交差し、日ごとの丸めを避けた合計の商と剰余を照合。混合給などからの連続計算も含む。
- 各区分の件数と先頭の入力　[計算結果 18,415](https://muratataturo.github.io/japan-law-as-code/#probe/offamount/1)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/offamount/18417)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/offamount/18416)　[入力エラー 36](https://muratataturo.github.io/japan-law-as-code/#probe/offamount/18418)
- Lean 照合 4,000 回　[daily_at_least_both](../proofs/JapanLaw.lean#L3348)　[full_stop_rounding](../proofs/JapanLaw.lean#L3374)　[wage_public_payments](../proofs/JapanLaw.lean#L3388)　[once_per_payment](../proofs/JapanLaw.lean#L3393)

### fireamount

**解雇予告手当の支払額**　[実装](../src/rules/average.ts#L452)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.20.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

解雇予告の原則が適用され、同じ平均賃金で一括払いする場合です。通常の算定期間と除外項目を確認した、税・保険料を引く前の賃金で計算します。端数処理に特約がある場合、日雇い、特殊な賃金制度、算定期間の全てが除外される場合などは対象外です。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/fireamount-notice)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/fireamount-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/fireamount-negative)
- 出典付きの例　[11日前の予告・19日分](https://muratataturo.github.io/japan-law-as-code/#logs/public/fireamount-notice)　[参照資料](https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/hourei_seido_tetsuzuki/saiteichingin_chinginseido/heikinchi.html)
- 生成方法　即日、30日前後、11日前などと全銭を組み合わせ、総額の商と剰余で支払額を確認。原則の適用外は保留。
- 各区分の件数と先頭の入力　[計算結果 17,910](https://muratataturo.github.io/japan-law-as-code/#probe/fireamount/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/fireamount/17912)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/fireamount/17911)　[入力エラー 36](https://muratataturo.github.io/japan-law-as-code/#probe/fireamount/17913)
- Lean 照合 16,000 回　[daily_at_least_both](../proofs/JapanLaw.lean#L3348)　[short_rounding](../proofs/JapanLaw.lean#L3380)　[short_paid_by_time](../proofs/JapanLaw.lean#L3385)　[wage_public_payments](../proofs/JapanLaw.lean#L3388)

### advancepay

**非常時の賃金の前払い**　[実装](../src/rules/average.ts#L505)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.25.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

支払期日前に労働者が請求する場合の労基法25条の要件を確認します。支払い済みの額、死亡時の受取人や退職後の金品の返還、任意の貸付制度は別に確認してください。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/advancepay-sick)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/advancepay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/advancepay-bad)
- 出典付きの例　[本人の病気で給料日前に請求](https://muratataturo.github.io/japan-law-as-code/#logs/public/advancepay-sick)　[参照資料](https://jsite.mhlw.go.jp/hyogo-roudoukyoku/hourei_seido_tetsuzuki/roudoukijun_keiyaku/_79870/chingin.html)
- 生成方法　請求範囲、使途、当事者、帰郷日数を組み合わせ、労基法25条と施行規則9条の要件表を照合する。
- 各区分の件数と先頭の入力　[条件を満たす 60](https://muratataturo.github.io/japan-law-as-code/#probe/advancepay/1)　[条件に届かない 258](https://muratataturo.github.io/japan-law-as-code/#probe/advancepay/13)　[個別確認 258](https://muratataturo.github.io/japan-law-as-code/#probe/advancepay/19)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/advancepay/577)　[入力エラー 12](https://muratataturo.github.io/japan-law-as-code/#probe/advancepay/578)
- Lean 照合 384 回　[no_future_wage](../proofs/JapanLaw.lean#L3401)　[wage_return_week](../proofs/JapanLaw.lean#L3404)　[wage_early_needs_request_kind](../proofs/JapanLaw.lean#L3407)

### lessonready

**オンライン更新時講習の受講前の確認**　[実装](../src/rules/lecture.ts#L63)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.38.11)　[e-Gov](https://laws.e-gov.go.jp/law/335M50000002060/20260901_506M60000002067)　[一覧へ](#ルールから探す)

国内の通常の免許更新を扱います。失効後の再取得、仮免許、国外運転免許、特別な講習の取扱いは申請先に確認してください。通常の更新期間中に窓口手続より先に受ける場合の主な条件です。区分や本人確認の仕組みは法令、利用方法や対象の制限は警察の案内に基づきます。端末やシステムの稼働は別に確認してください。

- 公開ログ 19件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonready-gold)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonready-need)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonready-bad)
- 出典付きの例　[優良・連携済みで講習を受ける](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonready-gold)　[参照資料](https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83022.html)
- 生成方法　通知区分6通り、時期・免許の状態6通り、一体化と連携4通り、電子証明書4通りを全て組み合わせる。途中で確認が終わる例も検査。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/lessonready/1)　[条件に届かない 437](https://muratataturo.github.io/japan-law-as-code/#probe/lessonready/3)　[個別確認 138](https://muratataturo.github.io/japan-law-as-code/#probe/lessonready/4)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/lessonready/580)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/lessonready/581)
- Lean 照合 576 回　[course_eligible_iff](../proofs/JapanLaw.lean#L3244)　[course_signing_only](../proofs/JapanLaw.lean#L3249)　[course_ineligible_ends](../proofs/JapanLaw.lean#L3253)

### lessontime

**免許更新の講習時間**　[実装](../src/rules/lecture.ts#L187)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.38.11)　[e-Gov](https://laws.e-gov.go.jp/law/335M50000002060/20260901_506M60000002067)　[一覧へ](#ルールから探す)

国内の通常の免許更新を扱います。失効後の再取得、仮免許、国外運転免許、特別な講習の取扱いは申請先に確認してください。通知書にある通常の講習区分に対する規定時間です。窓口での待ち時間、適性検査・撮影、通信の中断や再受講にかかる時間は含みません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessontime-half)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessontime-need)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessontime-bad)
- 出典付きの例　[優良運転者の通常講習](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessontime-half)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/koshin/koshin02.html)
- 生成方法　通知区分に対する通常の法定講習時間を分単位の期待値表と比較。高齢者と不明は保留。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/lessontime/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/lessontime/5)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/lessontime/7)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/lessontime/8)
- Lean 照合 6 回　[course_regular_table](../proofs/JapanLaw.lean#L3258)　[course_ordinary_only](../proofs/JapanLaw.lean#L3261)

### lessonafter

**オンライン講習の完了と免許更新**　[実装](../src/rules/lecture.ts#L224)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/lectureLaw.5.3)　[e-Gov](https://laws.e-gov.go.jp/law/406M50400000004/20250324_506M60400000016)　[一覧へ](#ルールから探す)

有効な免許の通常の更新期間内で、窓口手続はこれからの場面です。本人による受講の確認と、更新申請とは別です。窓口での手続が済んだかは判定しません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonafter-moved)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonafter-need)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonafter-bad)
- 出典付きの例　[完了の確認後、別の都道府県へ](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonafter-moved)　[参照資料](https://www.npa.go.jp/bureau/traffic/FAQ20250301.pdf#page=12)
- 生成方法　本人確認を含む受講結果5通りと、受講後の引越し3通り。受講しただけで更新完了とは扱わない。
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/lessonafter/1)　[条件に届かない 7](https://muratataturo.github.io/japan-law-as-code/#probe/lessonafter/4)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/lessonafter/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/lessonafter/17)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/lessonafter/18)
- Lean 照合 15 回　[course_complete_iff](../proofs/JapanLaw.lean#L3265)　[course_move_keeps_result](../proofs/JapanLaw.lean#L3270)

### lessonskip

**通常の更新時講習の免除**　[実装](../src/rules/lecture.ts#L305)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.37_6.1)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

国内で通常の更新を申請し、該当し得る受講歴が一つ以下の方が対象です。事前の受講歴による通常の更新時講習の免除に限ります。高齢者講習、認知機能検査、技能検査の要否は別に確認してください。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonskip-senior)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonskip-need)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonskip-bad)
- 出典付きの例　[高齢者講習を満了日前6か月以内に受講](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonskip-senior)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/koshin/koshin02.html)
- 生成方法　該当する講習・教育の区分と、満了日・申請日それぞれを基準にした6か月の内外・不明を交差させる。
- 各区分の件数と先頭の入力　[条件を満たす 10](https://muratataturo.github.io/japan-law-as-code/#probe/lessonskip/1)　[条件に届かない 19](https://muratataturo.github.io/japan-law-as-code/#probe/lessonskip/4)　[個別確認 18](https://muratataturo.github.io/japan-law-as-code/#probe/lessonskip/7)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/lessonskip/48)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/lessonskip/49)
- Lean 照合 45 回　[course_waiver_iff](../proofs/JapanLaw.lean#L3274)　[course_senior_reference](../proofs/JapanLaw.lean#L3279)　[course_non_senior_reference](../proofs/JapanLaw.lean#L3282)

### lessonfee

**東京都の免許更新と講習の手数料**　[実装](../src/rules/lecture.ts#L389)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.43.1)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

警視庁の通常更新の公表額です。運転免許試験場などでの一般的な更新で、経由更新、再交付や保有形態だけの変更、講習免除、高齢者講習等は含みません。選択した受講方法が使えるかは別途確認してください。

- 公開ログ 17件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonfee-my)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonfee-need)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonfee-bad)
- 出典付きの例　[警視庁の例１　優良・オンライン・マイナのみ](https://muratataturo.github.io/japan-law-as-code/#logs/public/lessonfee-my)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/fee.html)
- 生成方法　更新窓口3通り、講習6区分、受け方4通り、更新後の保有形態等5通りの全組合せを警視庁の表から別に作った金額と比較。
- 各区分の件数と先頭の入力　[計算結果 40](https://muratataturo.github.io/japan-law-as-code/#probe/lessonfee/1)　[個別確認 322](https://muratataturo.github.io/japan-law-as-code/#probe/lessonfee/5)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/lessonfee/363)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/lessonfee/364)
- Lean 照合 360 回　[course_local_only](../proofs/JapanLaw.lean#L3286)　[course_comparison_condition](../proofs/JapanLaw.lean#L3289)　[course_fee_only](../proofs/JapanLaw.lean#L3294)　[course_equal_renewal](../proofs/JapanLaw.lean#L3297)　[course_tokyo_examples](../proofs/JapanLaw.lean#L3303)

### liccarry

**運転時の免許証の携帯**　[実装](../src/rules/licence.ts#L130)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.95.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。該当する車種の有効な免許がある前提で、道路で運転する際の携帯義務のみを確認します。免許の有効性や運転の可否の判定は含みません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/liccarry-card)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/liccarry-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/liccarry-invalid)
- 出典付きの例　[マイナ免許証の現物だけを携帯](https://muratataturo.github.io/japan-law-as-code/#logs/public/liccarry-card)　[参照資料](https://www.npa.go.jp/bureau/traffic/r4kaisei_main.html)
- 生成方法　車両区分4種と原本・画像・記録前のカードなど7種を掛け合わせ、携帯義務と実際の携帯を別々に検査。
- 各区分の件数と先頭の入力　[計算結果 21](https://muratataturo.github.io/japan-law-as-code/#probe/liccarry/1)　[個別確認 8](https://muratataturo.github.io/japan-law-as-code/#probe/liccarry/7)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/liccarry/30)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/liccarry/31)
- Lean 照合 28 回　[carry_needs_physical_card](../proofs/JapanLaw.lean#L3118)　[carry_no_document_trigger](../proofs/JapanLaw.lean#L3123)

### licshow

**警察官に対する免許証の提示**　[実装](../src/rules/licence.ts#L180)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.95.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。運転している場面での道路交通法67条に基づく求めだけを扱います。職務質問全般や個々の警察活動の適法性は判断しません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licshow-basis)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licshow-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licshow-invalid)
- 出典付きの例　[事故後に運転を続けられるか警察官が確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/licshow-crash)　[参照資料](https://www.pref.yamaguchi.lg.jp/site/police/10080.html)
- 生成方法　警察官の求めの根拠と運転継続の確認の要否を表にした上で、自転車などでは提示理由が不要なことも検査。
- 各区分の件数と先頭の入力　[条件を満たす 5](https://muratataturo.github.io/japan-law-as-code/#probe/licshow/1)　[条件に届かない 36](https://muratataturo.github.io/japan-law-as-code/#probe/licshow/7)　[個別確認 20](https://muratataturo.github.io/japan-law-as-code/#probe/licshow/5)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/licshow/62)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/licshow/63)
- Lean 照合 60 回　[present_lawful_request](../proofs/JapanLaw.lean#L3128)　[present_not_private](../proofs/JapanLaw.lean#L3133)

### licreissue

**運転免許証の再交付事由**　[実装](../src/rules/licence.ts#L253)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.94.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。有効な従来の免許証を持っていた場合の再交付事由です。マイナ免許証のみの場合は、別の交付・記録の手続を案内します。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licreissue-lost)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licreissue-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licreissue-invalid)
- 出典付きの例　[従来の免許証を紛失して再交付を希望](https://muratataturo.github.io/japan-law-as-code/#logs/public/licreissue-lost)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/saikofu01.html)
- 生成方法　保有5区分と再交付の事由8種。マイナ免許証だけを持つ人の交付と、従来免許証の再交付を区別。
- 各区分の件数と先頭の入力　[条件を満たす 14](https://muratataturo.github.io/japan-law-as-code/#probe/licreissue/1)　[個別確認 27](https://muratataturo.github.io/japan-law-as-code/#probe/licreissue/8)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/licreissue/42)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/licreissue/43)
- Lean 照合 40 回　[reissue_traditional](../proofs/JapanLaw.lean#L3138)

### licfound

**従来の運転免許証の返納義務**　[実装](../src/rules/licence.ts#L324)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.106_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。従来の免許証の原本の返納義務です。免許を自分から取り消してほしいと申請する自主返納とは別です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfound-after)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfound-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfound-invalid)
- 出典付きの例　[再交付翌日に古い免許証が見つかった](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfound-after)　[参照資料](https://www.pref.shiga.lg.jp/police/pa24/16047.html)
- 生成方法　再交付を受けてから発見した場合と、申請もしていない場合を分け、失効・取消しと満了を照合。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/licfound/1)　[条件に届かない 1](https://muratataturo.github.io/japan-law-as-code/#probe/licfound/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/licfound/6)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/licfound/7)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/licfound/8)
- Lean 照合 6 回　[found_before_application](../proofs/JapanLaw.lean#L3143)

### licaddress

**運転免許の住所・氏名・本籍の変更届**　[実装](../src/rules/licence.ts#L425)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.94.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。国内に居住する日本人の住所、氏名又は本籍の変更を一つずつ確認します。海外転出、在留資格の確認、電子証明書の失効や再発行の途中は個別に確認します。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licaddress-standard)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licaddress-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licaddress-invalid)
- 出典付きの例　[転居後に従来の免許証の住所を変更](https://muratataturo.github.io/japan-law-as-code/#logs/public/licaddress-standard)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/kisai00.html)
- 生成方法　変更の対象と保有方法ごとに必要な連携を独立の表で照合。本籍のオンライン申請を住所の連携と区別。
- 各区分の件数と先頭の入力　[条件を満たす 28](https://muratataturo.github.io/japan-law-as-code/#probe/licaddress/1)　[条件に届かない 3](https://muratataturo.github.io/japan-law-as-code/#probe/licaddress/9)　[個別確認 34](https://muratataturo.github.io/japan-law-as-code/#probe/licaddress/10)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/licaddress/66)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/licaddress/67)
- Lean 照合 64 回　[change_integrated_only](../proofs/JapanLaw.lean#L3148)　[change_two_cards](../proofs/JapanLaw.lean#L3153)

### licquit

**運転免許の自主返納の主な条件**　[実装](../src/rules/licence.ts#L508)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.104_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。本人がすべての免許の取消しを申請する場合です。代理申請や一部取消し、個別の処分基準・点数の判断は対象外です。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licquit-clear)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licquit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licquit-invalid)
- 出典付きの例　[すべての免許を自主返納する](https://muratataturo.github.io/japan-law-as-code/#logs/public/licquit-clear)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/jishuhennou.html)
- 生成方法　有効な免許、処分中、既に失った免許、不明の区分と除外基準を全組合せで照合。
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/licquit/1)　[条件に届かない 19](https://muratataturo.github.io/japan-law-as-code/#probe/licquit/2)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/licquit/5)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/licquit/27)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/licquit/28)
- Lean 照合 25 回　[return_current_only](../proofs/JapanLaw.lean#L3158)

### licpartial

**免許の一部取消しと代わりに受ける種類**　[実装](../src/rules/licence.ts#L590)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.104_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。申請による取消しと併せて、これから受けたい別の免許を申し出る場合に、施行令の表の組合せだけを確認します。すでに別の種類を持っている場合、免許条件の引継ぎや取消し自体の要件は別に確認します。

- 公開ログ 51件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licpartial-small)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licpartial-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licpartial-invalid)
- 出典付きの例　[普通免許から小型特殊免許に切り替えたい](https://muratataturo.github.io/japan-law-as-code/#logs/public/licpartial-small)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/partial_revocation.html)
- 生成方法　施行令39条の2の3の表を本文から読み、取消し14区分と申出13区分の全組合せを照合。
- 各区分の件数と先頭の入力　[条件を満たす 42](https://muratataturo.github.io/japan-law-as-code/#probe/licpartial/2)　[条件に届かない 116](https://muratataturo.github.io/japan-law-as-code/#probe/licpartial/1)　[個別確認 25](https://muratataturo.github.io/japan-law-as-code/#probe/licpartial/13)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/licpartial/184)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/licpartial/185)
- Lean 照合 182 回　[exchange_ordinary](../proofs/JapanLaw.lean#L3163)　[exchange_towing](../proofs/JapanLaw.lean#L3168)　[exchange_moped](../proofs/JapanLaw.lean#L3173)

### licproof

**運転経歴証明書等の新規申請**　[実装](../src/rules/licence.ts#L669)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.105_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。通常の自主返納や更新を受けず失効した場合の初回の運転経歴証明書・経歴情報記録です。再交付、支援制度、運転記録証明書の申請は別です。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licproof-retired)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licproof-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licproof-invalid)
- 出典付きの例　[3年前にすべての免許を自主返納した](https://muratataturo.github.io/japan-law-as-code/#logs/public/licproof-retired)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/jishuhennou.html)
- 生成方法　失効・自主返納などの理由別に申請日から5年の範囲と現在の免許の有無を掛け、失効の前日の処分基準を確認。
- 各区分の件数と先頭の入力　[条件を満たす 5](https://muratataturo.github.io/japan-law-as-code/#probe/licproof/1)　[条件に届かない 79](https://muratataturo.github.io/japan-law-as-code/#probe/licproof/4)　[個別確認 52](https://muratataturo.github.io/japan-law-as-code/#probe/licproof/7)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/licproof/137)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/licproof/138)
- Lean 照合 135 回　[proof_after_expiry](../proofs/JapanLaw.lean#L3178)　[proof_partial_refused](../proofs/JapanLaw.lean#L3183)

### licagain

**失効後に同じ運転免許を再取得する際の試験免除**　[実装](../src/rules/licence.ts#L797)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。更新を受けず失効した普通・準中型・中型・大型の第一種免許で、同じ区分の再取得に関する97条の2第1項3号を確認します。新たな取得が必要で、免許の自動復活や仮免許の試験は含みません。失効した免許では運転できません。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licagain-six)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licagain-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licagain-invalid)
- 出典付きの例　[失効から6か月以内に所定の講習などを完了](https://muratataturo.github.io/japan-law-as-code/#logs/public/licagain-six)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/shikko01.html)
- 生成方法　6か月、1年、3年の期間と理由解消後1か月の表を作り、試験の除外、講習や検査の状況をすべて検査。
- 各区分の件数と先頭の入力　[条件を満たす 8](https://muratataturo.github.io/japan-law-as-code/#probe/licagain/1)　[条件に届かない 91](https://muratataturo.github.io/japan-law-as-code/#probe/licagain/2)　[個別確認 127](https://muratataturo.github.io/japan-law-as-code/#probe/licagain/3)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/licagain/227)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/licagain/228)
- Lean 照合 225 回　[recover_condition](../proofs/JapanLaw.lean#L3188)　[recover_special_pending](../proofs/JapanLaw.lean#L3193)

### lictemp

**免許失効後の仮免許の試験免除**　[実装](../src/rules/licence.ts#L906)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の運転免許について、国外・外国免許、緊急時の例外を除きます。更新を受けず失効した場合の97条の2第1項4号に基づく仮免許試験の一部免除だけを確認します。仮免許での練習条件や本免許の再取得は別の確認が必要です。失効した免許では運転できません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lictemp-regular)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lictemp-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lictemp-invalid)
- 出典付きの例　[普通免許が失効した後に8か月が経過](https://muratataturo.github.io/japan-law-as-code/#logs/public/lictemp-regular)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/shikko03.html)
- 生成方法　普通・準中型・中型・大型と除外・不明を、6か月超1年以内の要件と照合。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/lictemp/19)　[条件に届かない 44](https://muratataturo.github.io/japan-law-as-code/#probe/lictemp/1)　[個別確認 25](https://muratataturo.github.io/japan-law-as-code/#probe/lictemp/21)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/lictemp/74)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/lictemp/75)
- Lean 照合 72 回　[temporary_window](../proofs/JapanLaw.lean#L3198)

### licerasure

**マイナ免許証の免許情報の抹消義務**　[実装](../src/rules/licence.ts#L365)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.106_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本国内の通常の運転免許を扱います。仮免許、国外・外国免許、緊急時の例外を除きます。免許情報を記録したカードの提示と記録の抹消を受ける義務を確認します。カードそのものの返納義務、保有方法の任意変更や一部取消しの手続は対象外です。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licerasure-revoke)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licerasure-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licerasure-invalid)
- 出典付きの例　[免許情報記録の期間だけが満了](https://muratataturo.github.io/japan-law-as-code/#logs/public/licerasure-end)　[参照資料](https://www.npa.go.jp/bureau/traffic/r4kaisei_main.html)
- 生成方法　取消・失効・所定の停止・記録満了と、法令に基づくカード返納の例外を照合。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/licerasure/1)　[条件に届かない 8](https://muratataturo.github.io/japan-law-as-code/#probe/licerasure/2)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/licerasure/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/licerasure/20)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/licerasure/21)
- Lean 照合 18 回　[erase_unless_returned](../proofs/JapanLaw.lean#L3203)

### nhiloss

**離職理由と国保料の軽減**　[実装](../src/rules/nhi-loss.ts#L40)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthOrder.29_7_2.2)　[e-Gov](https://laws.e-gov.go.jp/law/333CO0000000362/20260801_508CO0000000240)　[一覧へ](#ルールから探す)

市区町村の国保料の特例。国保税、国保組合、後期高齢者医療、独自の減免は別に確認します。 離職時の年齢と雇用保険の受給資格を確認します。雇用保険の受給資格そのものや支給の可否は判定しません。15歳未満はこの試算では個別確認です。

- 公開ログ 36件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiloss-code11)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiloss-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiloss-short)
- 出典付きの例　[通常の資格・離職理由11は特定受給資格者の対象コード](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiloss-code11)　[参照資料](https://www.city.koto.lg.jp/250100/hijihatu.html)
- 生成方法　4種類の書類・0～120歳・2桁90通り・加入先4通りを直積。区の対象表を番号ごとの辞書にし、不明・再加入・年齢による保留を照合
- 各区分の件数と先頭の入力　[条件を満たす 450](https://muratataturo.github.io/japan-law-as-code/#probe/nhiloss/5405)　[条件に届かない 108,930](https://muratataturo.github.io/japan-law-as-code/#probe/nhiloss/5406)　[個別確認 64,860](https://muratataturo.github.io/japan-law-as-code/#probe/nhiloss/1)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/nhiloss/174241)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/nhiloss/174242)
- Lean 照合 18,720 回　[loss_specific_iff](../proofs/JapanLaw.lean#L5804)　[loss_justified_iff](../proofs/JapanLaw.lean#L5810)　[loss_excluded_iff](../proofs/JapanLaw.lean#L5816)　[loss_waiting](../proofs/JapanLaw.lean#L5822)　[loss_paper_excluded](../proofs/JapanLaw.lean#L5825)　[loss_no_right](../proofs/JapanLaw.lean#L5828)　[loss_age_limit](../proofs/JapanLaw.lean#L5831)　[loss_young_review](../proofs/JapanLaw.lean#L5834)　[loss_met_iff](../proofs/JapanLaw.lean#L5837)　[loss_back_review](../proofs/JapanLaw.lean#L5844)　[loss_employer](../proofs/JapanLaw.lean#L5850)

### nhispan

**国保料の離職軽減の対象期間**　[実装](../src/rules/nhi-loss.ts#L194)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthOrder.29_7_2.2)　[e-Gov](https://laws.e-gov.go.jp/law/333CO0000000362/20260801_508CO0000000240)　[一覧へ](#ルールから探す)

市区町村の国保料の特例。国保税、国保組合、後期高齢者医療、独自の減免は別に確認します。 受給資格と離職理由が対象であると仮定し、国保の加入月と照合するための最長期間を示します。実際の適用決定や遡及可能な期間は含みません。

- 公開ログ 17件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhispan-winter)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhispan-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhispan-false)
- 出典付きの例　[江東区の例1・1月14日に離職](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhispan-winter)　[参照資料](https://www.city.koto.lg.jp/250100/hijihatu.html)
- 生成方法　2023〜2029年の各日と月の末日候補を列挙。2024、2028年のうるう日と年末、年度末を含め、翌月以降に3月を2回数える
- 各区分の件数と先頭の入力　[計算結果 1,827](https://muratataturo.github.io/japan-law-as-code/#probe/nhispan/373)　[個別確認 730](https://muratataturo.github.io/japan-law-as-code/#probe/nhispan/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/nhispan/2605)　[入力エラー 51](https://muratataturo.github.io/japan-law-as-code/#probe/nhispan/60)
- Lean 照合 1,827 回　[loss_last_day](../proofs/JapanLaw.lean#L5862)　[loss_before_last](../proofs/JapanLaw.lean#L5865)　[loss_length_bounds](../proofs/JapanLaw.lean#L5868)　[loss_full_only_april](../proofs/JapanLaw.lean#L5872)　[loss_short_only_march](../proofs/JapanLaw.lean#L5876)　[loss_cutoff_is_april](../proofs/JapanLaw.lean#L5880)　[loss_fiscal_anchor](../proofs/JapanLaw.lean#L5884)　[loss_march_edge](../proofs/JapanLaw.lean#L5889)　[loss_not_extended](../proofs/JapanLaw.lean#L5895)

### nhiincome

**離職軽減後の給与所得**　[実装](../src/rules/nhi-loss.ts#L245)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthOrder.29_7_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/333CO0000000362/20260801_508CO0000000240)　[一覧へ](#ルールから探す)

市区町村の国保料の特例。国保税、国保組合、後期高齢者医療、独自の減免は別に確認します。 軽減対象となった本人の給与所得の読み替えだけを試算します。基礎控除を引く前の額です。給与以外の所得、他の人の所得には掛けません。

- 公開ログ 21件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiincome-salary)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiincome-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiincome-negative)
- 出典付きの例　[前年の給与所得216万円を64万8千円とみなす](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhiincome-salary)　[参照資料](https://www.city.koto.lg.jp/250100/hijihatu.html)
- 生成方法　前年の給与所得は10通りの末尾と上限までの金額を検査。令和7年の給与収入は各区間と4千円刻みの前後で控除額から逆算し、100分の30を銭単位で照合
- 各区分の件数と先頭の入力　[計算結果 23,166](https://muratataturo.github.io/japan-law-as-code/#probe/nhiincome/1)　[個別確認 9,753](https://muratataturo.github.io/japan-law-as-code/#probe/nhiincome/6)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/nhiincome/32920)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/nhiincome/32921)
- Lean 照合 4,020 回　[loss_ratio](../proofs/JapanLaw.lean#L5904)　[loss_nonwage_unchanged](../proofs/JapanLaw.lean#L5908)　[loss_positive](../proofs/JapanLaw.lean#L5913)　[loss_no_increase](../proofs/JapanLaw.lean#L5917)　[loss_fractional](../proofs/JapanLaw.lean#L5921)　[loss_injective](../proofs/JapanLaw.lean#L5925)　[loss_gross_cut](../proofs/JapanLaw.lean#L5929)　[loss_example_wage](../proofs/JapanLaw.lean#L5936)

### taitofee

**台東区の国保料の年額と内訳**　[実装](../src/rules/taito.ts#L209)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthOrder.29_7.1)　[e-Gov](https://laws.e-gov.go.jp/law/333CO0000000362/20260801_508CO0000000240)　[一覧へ](#ルールから探す)

2026年4月から2027年3月まで台東区の国保に世帯全員が加入し、世帯主・加入者・年齢区分が変わらず、必要な所得申告が済んでいる場合です。大人1～2人と、前年所得0円・給与収入55万円以下の子どもが対象です。年金、譲渡所得、専従者、繰越控除、非自発的失業、産前産後、独自の減免、後期高齢者医療に移った人がいる世帯などは個別確認です。

- 公開ログ 75件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/taitofee-model)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/taitofee-missing-area)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/taitofee-below)
- 出典付きの例　[台東区の3人世帯　42歳・38歳・12歳の公表例](https://muratataturo.github.io/japan-law-as-code/#logs/public/taitofee-model)　[参照資料](https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20130605104825870.html)
- 生成方法　別の整数式で給与所得、基礎控除、軽減後の単価、未就学児の半額と4区分の上限を照合。親子と2人の給与の組み合わせを含む
- 各区分の件数と先頭の入力　[計算結果 37,572](https://muratataturo.github.io/japan-law-as-code/#probe/taitofee/1)　[個別確認 6,557](https://muratataturo.github.io/japan-law-as-code/#probe/taitofee/15416)　[情報不足 12](https://muratataturo.github.io/japan-law-as-code/#probe/taitofee/45912)　[入力エラー 1,819](https://muratataturo.github.io/japan-law-as-code/#probe/taitofee/41749)
- Lean 照合 35,760 回　[taito_zero_salary](../proofs/JapanLaw.lean#L5633)　[taito_bounded_salary](../proofs/JapanLaw.lean#L5638)　[taito_salary_groups](../proofs/JapanLaw.lean#L5643)　[taito_allowance_monotone](../proofs/JapanLaw.lean#L5649)　[taito_high_income](../proofs/JapanLaw.lean#L5655)　[taito_base_zero](../proofs/JapanLaw.lean#L5660)　[taito_base_monotone](../proofs/JapanLaw.lean#L5665)　[taito_individual_deductions](../proofs/JapanLaw.lean#L5670)　[taito_extra_pair](../proofs/JapanLaw.lean#L5677)　[taito_cut_seven](../proofs/JapanLaw.lean#L5682)　[taito_cut_five](../proofs/JapanLaw.lean#L5688)　[taito_cut_two](../proofs/JapanLaw.lean#L5694)　[taito_cut_none](../proofs/JapanLaw.lean#L5700)　[taito_cut_income](../proofs/JapanLaw.lean#L5706)　[taito_cut_size](../proofs/JapanLaw.lean#L5711)　[taito_cut_extra](../proofs/JapanLaw.lean#L5716)　[taito_child_rounding](../proofs/JapanLaw.lean#L5721)　[taito_preschool](../proofs/JapanLaw.lean#L5727)　[taito_total_bounded](../proofs/JapanLaw.lean#L5734)　[taito_no_care_cap](../proofs/JapanLaw.lean#L5738)　[taito_full_cap](../proofs/JapanLaw.lean#L5742)　[taito_conservation](../proofs/JapanLaw.lean#L5747)　[taito_first_at_least](../proofs/JapanLaw.lean#L5752)　[taito_rounding_bound](../proofs/JapanLaw.lean#L5756)　[taito_later_tens](../proofs/JapanLaw.lean#L5761)　[taito_equal_iff](../proofs/JapanLaw.lean#L5765)　[taito_first_reconstruct](../proofs/JapanLaw.lean#L5771)　[taito_later_not_aggregate](../proofs/JapanLaw.lean#L5776)

### taitopay

**台東区の国保料を10期で納付**　[実装](../src/rules/taito.ts#L445)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.76_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/333AC0000000192/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

台東区の令和8年度の国保料を普通徴収の10期で納める場合の試算。軽減や上限を適用した4区分それぞれの年額が必要です。納期限日、休日、口座振替日は扱いません。

- 公開ログ 21件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/taitopay-model)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/taitopay-miss-payscope)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/taitopay-bad-paymedical)
- 出典付きの例　[3人世帯の公表年額で通常10回を試算](https://muratataturo.github.io/japan-law-as-code/#logs/public/taitopay-model)　[参照資料](https://www1.g-reiki.net/taito/reiki_honbun/g107RG00000561.html)
- 生成方法　4区分それぞれの100円未満を初回分に寄せ、後の9回分と足して年額になるよう整数で再構成
- 各区分の件数と先頭の入力　[計算結果 60,000](https://muratataturo.github.io/japan-law-as-code/#probe/taitopay/1)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/taitopay/60001)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/taitopay/60004)　[入力エラー 19](https://muratataturo.github.io/japan-law-as-code/#probe/taitopay/60005)
- Lean 照合 40,000 回　[taito_conservation](../proofs/JapanLaw.lean#L5747)　[taito_first_at_least](../proofs/JapanLaw.lean#L5752)　[taito_rounding_bound](../proofs/JapanLaw.lean#L5756)　[taito_later_tens](../proofs/JapanLaw.lean#L5761)　[taito_equal_iff](../proofs/JapanLaw.lean#L5765)　[taito_first_reconstruct](../proofs/JapanLaw.lean#L5771)　[taito_later_not_aggregate](../proofs/JapanLaw.lean#L5776)

### nhimonths

**国保の保険料がかかる月数**　[実装](../src/rules/billing.ts#L59)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.81.1)　[e-Gov](https://laws.e-gov.go.jp/law/333AC0000000192/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

江東区・世田谷区・台東区・奈良市の国民健康保険料。4月から翌3月のうち、同じ自治体で1人が続けて加入した期間を扱います。保険料の額や納付回数は別に確認します。

- 公開ログ 26件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhimonths-koto-retire)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhimonths-missing-place)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhimonths-reverse)
- 出典付きの例　[江東区の例3　10月14日退職、12月25日届出で6か月](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhimonths-koto-retire)　[参照資料](https://www.city.koto.lg.jp/250102/fukushi/kokumin/hokenryo/81679.html)
- 生成方法　4月始まりの12か月を列挙。加入以後、切替前の各月をひとつずつ拾い、転居・不明や未確認の地域を区別
- 各区分の件数と先頭の入力　[計算結果 1,092](https://muratataturo.github.io/japan-law-as-code/#probe/nhimonths/1)　[個別確認 1,560](https://muratataturo.github.io/japan-law-as-code/#probe/nhimonths/469)　[情報不足 76](https://muratataturo.github.io/japan-law-as-code/#probe/nhimonths/13)　[入力エラー 405](https://muratataturo.github.io/japan-law-as-code/#probe/nhimonths/14)
- Lean 照合 2,880 回　[nhi_span_bound](../proofs/JapanLaw.lean#L5443)　[nhi_span_zero](../proofs/JapanLaw.lean#L5447)　[nhi_span_whole](../proofs/JapanLaw.lean#L5451)　[nhi_no_switch_month](../proofs/JapanLaw.lean#L5456)　[nhi_first_month](../proofs/JapanLaw.lean#L5460)　[nhi_previous_month](../proofs/JapanLaw.lean#L5464)　[nhi_only_eligible_months](../proofs/JapanLaw.lean#L5468)　[nhi_span_cut](../proofs/JapanLaw.lean#L5473)　[nhi_partition](../proofs/JapanLaw.lean#L5478)　[nhi_span_delay](../proofs/JapanLaw.lean#L5483)

### nhibill

**国保を抜けた後の請求と家族分**　[実装](../src/rules/billing.ts#L166)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.76.1)　[e-Gov](https://laws.e-gov.go.jp/law/333AC0000000192/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

市町村の国民健康保険料の通知が世帯主宛に来た例。請求の理由の候補を整理します。国保税や給与天引きの保険料は対象外です。個別の支払額や請求の正否は通知元に確認してください。

- 公開ログ 19件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhibill-nara)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhibill-need-notice)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhibill-unknown-id)
- 出典付きの例　[奈良市Q3　10月末納期分は精算前にいったん納付](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhibill-nara)　[参照資料](https://www.city.nara.lg.jp/site/kokuminkenkouhoken/174325.html)
- 生成方法　加入先、脱退届、残った世帯員を組み合わせ、不要な情報が入力されても他の判断に混ざらないことを検査
- 各区分の件数と先頭の入力　[計算結果 22](https://muratataturo.github.io/japan-law-as-code/#probe/nhibill/1)　[個別確認 29](https://muratataturo.github.io/japan-law-as-code/#probe/nhibill/3)　[情報不足 16](https://muratataturo.github.io/japan-law-as-code/#probe/nhibill/4)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/nhibill/66)
- Lean 照合 36 回　[nhi_unknown_issuer](../proofs/JapanLaw.lean#L5499)　[nhi_local_october](../proofs/JapanLaw.lean#L5502)　[nhi_job_pending](../proofs/JapanLaw.lean#L5508)　[nhi_senior_filing_irrelevant](../proofs/JapanLaw.lean#L5514)　[nhi_household](../proofs/JapanLaw.lean#L5518)　[nhi_reconcile](../proofs/JapanLaw.lean#L5524)　[nhi_unknown_household](../proofs/JapanLaw.lean#L5530)

### nhibalance

**国保料の精算と未納への充当**　[実装](../src/rules/billing.ts#L288)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.110.1)　[e-Gov](https://laws.e-gov.go.jp/law/333AC0000000192/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

江東区の国民健康保険料。世帯の一つの年度で再計算が終わり、精算前の納付済額を確認できる場合の比較です。他の滞納や充当済みの額、還付加算金、時効、還付の確定・振込時期は扱いません。

- 公開ログ 21件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhibalance-koto)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhibalance-missing-kind)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhibalance-negative)
- 出典付きの例　[江東区　2万円の過納から5千円を充当](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhibalance-koto)　[参照資料](https://www.city.koto.lg.jp/250100/kokuhokanpukin.html)
- 生成方法　変更前後・充当・残額を1円単位で照合。少額の直積、限度額、同額とその前後、他の通知や未入力を確認
- 各区分の件数と先頭の入力　[計算結果 158,949](https://muratataturo.github.io/japan-law-as-code/#probe/nhibalance/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/nhibalance/178753)　[情報不足 1,435](https://muratataturo.github.io/japan-law-as-code/#probe/nhibalance/114)　[入力エラー 18,387](https://muratataturo.github.io/japan-law-as-code/#probe/nhibalance/55)
- Lean 照合 79,507 回　[nhi_accounting](../proofs/JapanLaw.lean#L5544)　[nhi_not_both](../proofs/JapanLaw.lean#L5549)　[nhi_offset_bounds](../proofs/JapanLaw.lean#L5554)　[nhi_full_excess](../proofs/JapanLaw.lean#L5559)　[nhi_full_debt](../proofs/JapanLaw.lean#L5564)　[nhi_after_allocation](../proofs/JapanLaw.lean#L5569)　[nhi_return_condition](../proofs/JapanLaw.lean#L5574)　[nhi_short_payment](../proofs/JapanLaw.lean#L5579)　[nhi_no_other_debt](../proofs/JapanLaw.lean#L5584)　[nhi_change_due](../proofs/JapanLaw.lean#L5588)　[nhi_change_paid](../proofs/JapanLaw.lean#L5593)

### swapstay

**外免切替の免許と発給国での滞在期間**　[実装](../src/rules/exchange.ts#L24)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本の第一種免許への切替えによる運転免許試験の一部免除について、相当する外国免許と取得後の滞在を確認します。日数入力は神奈川県警の通算90日の案内に基づく目安です。

- 公開ログ 26件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapstay-ninety)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapstay-missing-class)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapstay-negative)
- 出典付きの例　[発給国の有効期間内の滞在が合計90日](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapstay-ninety)　[参照資料](https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83046.html)
- 生成方法　0日から40000日までの全日数と通算90日の境界、免許・車種と証明の組合せを独立に検査
- 各区分の件数と先頭の入力　[条件を満たす 119,736](https://muratataturo.github.io/japan-law-as-code/#probe/swapstay/1)　[条件に届かない 345](https://muratataturo.github.io/japan-law-as-code/#probe/swapstay/2)　[個別確認 31](https://muratataturo.github.io/japan-law-as-code/#probe/swapstay/3)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/swapstay/120119)　[入力エラー 17](https://muratataturo.github.io/japan-law-as-code/#probe/swapstay/4)
- Lean 照合 120,078 回　[swap_eligible](../proofs/JapanLaw.lean#L5311)　[swap_review](../proofs/JapanLaw.lean#L5317)　[swap_forbidden](../proofs/JapanLaw.lean#L5323)　[swap_wrong_class](../proofs/JapanLaw.lean#L5329)　[swap_stay_monotone](../proofs/JapanLaw.lean#L5335)　[swap_stay_total](../proofs/JapanLaw.lean#L5340)　[swap_stay_gap](../proofs/JapanLaw.lean#L5343)　[swap_stay_least](../proofs/JapanLaw.lean#L5347)　[swap_stay_edge](../proofs/JapanLaw.lean#L5352)

### swapcheck

**外免切替で必要な知識・技能の確認**　[実装](../src/rules/exchange.ts#L231)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

神奈川県警の公表一覧で、発給機関による知識・技能確認の特例を照合します。国・地域・州の指定や手続の例外は変更され得ます。申請先で最新の取扱いを確認してください。

- 公開ログ 21件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapcheck-taiwan)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapcheck-pending)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapcheck-wrong)
- 出典付きの例　[台湾発給の免許での取扱い](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapcheck-taiwan)　[参照資料](https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83046.html)
- 生成方法　両方の免除対象28か国・地域と米国7州、インディアナ州、一覧外、発給地不明を免許歴と直積
- 各区分の件数と先頭の入力　[計算結果 212](https://muratataturo.github.io/japan-law-as-code/#probe/swapcheck/1)　[個別確認 14](https://muratataturo.github.io/japan-law-as-code/#probe/swapcheck/213)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/swapcheck/211)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/swapcheck/230)
- Lean 照合 190 回　[swap_both_waived](../proofs/JapanLaw.lean#L5365)　[swap_skill_only](../proofs/JapanLaw.lean#L5369)　[swap_ordinary](../proofs/JapanLaw.lean#L5373)　[swap_unknown_origin](../proofs/JapanLaw.lean#L5377)　[swap_extra](../proofs/JapanLaw.lean#L5380)　[swap_order](../proofs/JapanLaw.lean#L5383)

### swapmarks

**外免切替の正解数と実技点の基準**　[実装](../src/rules/exchange.ts#L302)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.97_2.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

警察庁の取扱い要領にある令和7年10月以降の通常の知識確認と実技の基準です。入力した項目だけを比較します。免除、特例、合否通知や免許交付を判定しません。

- 公開ログ 20件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapmarks-both)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapmarks-pending)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapmarks-impossible)
- 出典付きの例　[知識45問・実技70点の両境界](https://muratataturo.github.io/japan-law-as-code/#logs/public/swapmarks-both)　[参照資料](https://www.npa.go.jp/laws/notification/koutuu/menkyo/menkyo20260108_059.pdf)
- 生成方法　両方・知識だけ・実技だけで全得点と範囲外、未入力の直積。知識未達時に技能の入力を求めない
- 各区分の件数と先頭の入力　[条件を満たす 2,410](https://muratataturo.github.io/japan-law-as-code/#probe/swapmarks/4961)　[条件に届かない 13,240](https://muratataturo.github.io/japan-law-as-code/#probe/swapmarks/209)　[情報不足 265](https://muratataturo.github.io/japan-law-as-code/#probe/swapmarks/1)　[入力エラー 947](https://muratataturo.github.io/japan-law-as-code/#probe/swapmarks/2)
- Lean 照合 5,303 回　[swap_knowledge](../proofs/JapanLaw.lean#L5390)　[swap_practical](../proofs/JapanLaw.lean#L5394)　[swap_full_iff](../proofs/JapanLaw.lean#L5398)　[swap_no_compensation](../proofs/JapanLaw.lean#L5405)　[swap_exact_edges](../proofs/JapanLaw.lean#L5412)　[swap_score_monotone](../proofs/JapanLaw.lean#L5415)　[swap_deficits](../proofs/JapanLaw.lean#L5420)　[swap_gaps_bound](../proofs/JapanLaw.lean#L5426)　[swap_remaining](../proofs/JapanLaw.lean#L5431)

### visitdocs

**外国の免許で日本を運転するための証書**　[実装](../src/rules/visitors.ts#L44)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本の免許を使わず、外国で得た免許で日本を運転するための書類の種類を確認します。発給元や原本の真正、具体的な運転可否、外免切替の審査は対象外です。

- 公開ログ 26件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitdocs-geneva)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitdocs-no-doc)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitdocs-bad-key)
- 出典付きの例　[締約国等と附属書10の様式を確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitdocs-geneva)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokusaimenkyo.html)
- 生成方法　発給元と様式、政令の6か国・地域と作成者の対応表を照合。非該当・不明・未入力を区別
- 各区分の件数と先頭の入力　[条件を満たす 384](https://muratataturo.github.io/japan-law-as-code/#probe/visitdocs/1795)　[条件に届かない 990](https://muratataturo.github.io/japan-law-as-code/#probe/visitdocs/595)　[個別確認 801](https://muratataturo.github.io/japan-law-as-code/#probe/visitdocs/1189)　[情報不足 799](https://muratataturo.github.io/japan-law-as-code/#probe/visitdocs/1)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/visitdocs/2972)
- Lean 照合 74 回　[visit_both](../proofs/JapanLaw.lean#L5150)　[visit_exact_states](../proofs/JapanLaw.lean#L5154)　[visit_excluded](../proofs/JapanLaw.lean#L5162)　[visit_tw](../proofs/JapanLaw.lean#L5165)　[visit_de](../proofs/JapanLaw.lean#L5168)　[visit_designated](../proofs/JapanLaw.lean#L5171)　[visit_translator](../proofs/JapanLaw.lean#L5175)

### visitperiod

**日本での国際免許等の上陸日と運転期間**　[実装](../src/rules/visitors.ts#L189)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本で使える種類の外国の証書について、今回の上陸以後の期間の上限を試算します。日本での日付を使います。原本の効力や実際の運転は別に確認します。外免切替の滞在日数計算には使えません。

- 公開ログ 31件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitperiod-arrival)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitperiod-form-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitperiod-future)
- 出典付きの例　[警察庁の図（3）短期の帰国でほかの起算日がない](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitperiod-none)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/pdf/HP3monthpicture.pdf)
- 生成方法　1996〜2032年の全上陸日で、うるう日と発給・再上陸・満了の前日、同日、翌日を独立した暦計算と照合
- 各区分の件数と先頭の入力　[条件に届かない 73,893](https://muratataturo.github.io/japan-law-as-code/#probe/visitperiod/4)　[計算結果 169,493](https://muratataturo.github.io/japan-law-as-code/#probe/visitperiod/1)　[個別確認 142](https://muratataturo.github.io/japan-law-as-code/#probe/visitperiod/243355)　[情報不足 150](https://muratataturo.github.io/japan-law-as-code/#probe/visitperiod/243271)　[入力エラー 21](https://muratataturo.github.io/japan-law-as-code/#probe/visitperiod/243672)
- Lean 照合 93,510 回　[visit_short](../proofs/JapanLaw.lean#L5184)　[visit_three](../proofs/JapanLaw.lean#L5187)　[visit_new](../proofs/JapanLaw.lean#L5191)　[visit_no_start](../proofs/JapanLaw.lean#L5194)　[visit_repeat](../proofs/JapanLaw.lean#L5201)　[visit_intersection](../proofs/JapanLaw.lean#L5207)　[visit_no_time](../proofs/JapanLaw.lean#L5212)　[visit_last_day](../proofs/JapanLaw.lean#L5217)　[visit_new_paper](../proofs/JapanLaw.lean#L5223)　[visit_cannot_extend](../proofs/JapanLaw.lean#L5228)　[visit_anniversary](../proofs/JapanLaw.lean#L5232)　[visit_feb29](../proofs/JapanLaw.lean#L5235)　[visit_nine](../proofs/JapanLaw.lean#L5271)　[visit_ten](../proofs/JapanLaw.lean#L5275)　[visit_overlap_iff](../proofs/JapanLaw.lean#L5281)　[visit_after_limit](../proofs/JapanLaw.lean#L5287)　[visit_on_limit](../proofs/JapanLaw.lean#L5293)

### visituse

**国際免許等で日本を運転する用途と携帯**　[実装](../src/rules/visitors.ts#L374)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

有効な外国発給の証書があり、運転期間内であることが前提です。用途・車種の指定・処分・証書の携帯を確認します。年齢や個別の許可、国際協定、処分の執行や罰則は別に確認します。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/visituse-rent)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/visituse-skip)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/visituse-bad)
- 出典付きの例　[台湾の免許をホテルに置き忘れ、日本語訳だけ携帯](https://muratataturo.github.io/japan-law-as-code/#logs/public/visituse-missing)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/have_DL_issed_another_country.html)
- 生成方法　目的・車種・欠格事由・携帯の全組合せを優先順位付きの決定表と照合
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/visituse/107)　[条件に届かない 267](https://muratataturo.github.io/japan-law-as-code/#probe/visituse/108)　[個別確認 106](https://muratataturo.github.io/japan-law-as-code/#probe/visituse/110)　[情報不足 110](https://muratataturo.github.io/japan-law-as-code/#probe/visituse/1)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/visituse/482)
- Lean 照合 180 回　[visit_use_iff](../proofs/JapanLaw.lean#L5246)　[visit_passenger](../proofs/JapanLaw.lean#L5259)　[visit_ban](../proofs/JapanLaw.lean#L5263)　[visit_presentation](../proofs/JapanLaw.lean#L5265)

### idpissue

**国外運転免許証の申請と指定区分**　[実装](../src/rules/international.ts#L40)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_7.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本の免許で本人が申請する場合の免許要件と、指定印の目安です。渡航書類や本人確認、実際の発給・外国での運転可否は別に確認します。

- 公開ログ 24件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpissue-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpissue-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpissue-wrong)
- 出典付きの例　[普通免許だけならB欄](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpissue-car)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/japan.html)
- 生成方法　警察庁の対比表と経過措置から行列を作り、停止・失効・追加免許・未回答を含む全組合せを検査
- 各区分の件数と先頭の入力　[条件を満たす 44](https://muratataturo.github.io/japan-law-as-code/#probe/idpissue/151)　[条件に届かない 156](https://muratataturo.github.io/japan-law-as-code/#probe/idpissue/19)　[個別確認 68](https://muratataturo.github.io/japan-law-as-code/#probe/idpissue/31)　[情報不足 59](https://muratataturo.github.io/japan-law-as-code/#probe/idpissue/1)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/idpissue/326)
- Lean 照合 112 回　[idp_unavailable](../proofs/JapanLaw.lean#L5046)　[idp_excluded](../proofs/JapanLaw.lean#L5048)　[idp_bike](../proofs/JapanLaw.lean#L5051)　[idp_eight](../proofs/JapanLaw.lean#L5052)　[idp_five](../proofs/JapanLaw.lean#L5055)　[idp_heavy](../proofs/JapanLaw.lean#L5058)　[idp_max](../proofs/JapanLaw.lean#L5061)　[idp_tow](../proofs/JapanLaw.lean#L5063)　[idp_no_tow](../proofs/JapanLaw.lean#L5066)　[idp_moto](../proofs/JapanLaw.lean#L5068)　[idp_cd](../proofs/JapanLaw.lean#L5071)

### idpreturn

**国外運転免許証の失効・停止と返納**　[実装](../src/rules/international.ts#L184)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.107_10.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本で発給された国外運転免許証の効力と返納・提出を確認します。複数の事情が重なる場合は、満了や失効の有無を優先して確認してください。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpreturn-home)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpreturn-pending)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpreturn-not-event)
- 出典付きの例　[発給から1年。国内で満了](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpreturn-home)　[参照資料](https://www.police.pref.gunma.jp/692944.html)
- 生成方法　事由、発生時の所在、停止期間内の帰国有無を未回答も含めて列挙。返納・提出・返還の請求と各起点の対応表で照合
- 各区分の件数と先頭の入力　[計算結果 37](https://muratataturo.github.io/japan-law-as-code/#probe/idpreturn/17)　[個別確認 30](https://muratataturo.github.io/japan-law-as-code/#probe/idpreturn/33)　[情報不足 32](https://muratataturo.github.io/japan-law-as-code/#probe/idpreturn/1)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/idpreturn/98)
- Lean 照合 16 回　[idp_expired_away](../proofs/JapanLaw.lean#L5086)　[idp_expired_home](../proofs/JapanLaw.lean#L5089)　[idp_stop_later](../proofs/JapanLaw.lean#L5092)　[idp_suspend_home](../proofs/JapanLaw.lean#L5094)　[idp_back](../proofs/JapanLaw.lean#L5095)　[idp_review](../proofs/JapanLaw.lean#L5097)　[idp_claim](../proofs/JapanLaw.lean#L5100)

### idpphoto

**国外運転免許証の申請写真**　[実装](../src/rules/international.ts#L281)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.37_9.2)　[e-Gov](https://laws.e-gov.go.jp/law/335M50000002060/20260901_506M60000002067)　[一覧へ](#ルールから探す)

本人申請の通常の写真1枚について、寸法・時期・撮影条件・裏面の記載を確認します。写真そのものや個人情報は送らず、適否が分からないときは窓口に確認してください。

- 公開ログ 17件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpphoto-ready)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpphoto-size)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpphoto-zero)
- 出典付きの例　[縦45mm、横35mmで裏面も記入](https://muratataturo.github.io/japan-law-as-code/#logs/public/idpphoto-ready)　[参照資料](https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83008.html)
- 生成方法　縦横各1〜500mmの全対を走査。境界・未回答・撮影時期・正面と背景・裏面の記入の組合せは不適合条件を優先して照合
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/idpphoto/22035)　[条件に届かない 250,915](https://muratataturo.github.io/japan-law-as-code/#probe/idpphoto/1)　[個別確認 76](https://muratataturo.github.io/japan-law-as-code/#probe/idpphoto/250049)　[情報不足 36](https://muratataturo.github.io/japan-law-as-code/#probe/idpphoto/250001)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/idpphoto/251025)
- Lean 照合 1,323 回　[idp_photo_iff](../proofs/JapanLaw.lean#L5107)　[idp_dimension](../proofs/JapanLaw.lean#L5111)　[idp_transpose](../proofs/JapanLaw.lean#L5115)　[idp_defect](../proofs/JapanLaw.lean#L5119)　[idp_unclear](../proofs/JapanLaw.lean#L5123)

### renewwindow

**運転免許の更新期間**　[実装](../src/rules/renewal.ts#L120)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

仮免許を除く日本の運転免許が対象です。通常の更新を扱い、期間前更新・期限切れ後の手続は対象外です。更新期間の始まりと終わりを暦日で確認します。経由申請は対象と確認済みの人に限ります。前後の月に同じ日があり、休日の照合に2022〜2027年の暦を使える場合に計算します。開庁日、受付時間、予約、必要書類は窓口ごとに異なります。期間内でも手続できるとは限りません。

- 公開ログ 16件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewwindow-winter)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewwindow-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewwindow-invalid)
- 出典付きの例　[11月29日の誕生日で末日が年末](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewwindow-winter)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/japan.html)
- 生成方法　2022〜2027年の全日と暦の境界を走査。内閣府の祝日表と土日・年末年始から別計算し、経由申請は書換えの申出で末日を区別。
- 各区分の件数と先頭の入力　[計算結果 6,375](https://muratataturo.github.io/japan-law-as-code/#probe/renewwindow/1)　[個別確認 2,640](https://muratataturo.github.io/japan-law-as-code/#probe/renewwindow/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/renewwindow/9020)　[入力エラー 10](https://muratataturo.github.io/japan-law-as-code/#probe/renewwindow/9016)
- Lean 照合 9,012 回　[firstOpen_minimal](../proofs/JapanLaw.lean#L451)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L472)　[renewal_closed_limit](../proofs/JapanLaw.lean#L2981)　[renewal_myna_period](../proofs/JapanLaw.lean#L2986)　[renewal_no_calendar](../proofs/JapanLaw.lean#L2991)

### renewterm

**更新後の運転免許の有効年数**　[実装](../src/rules/renewal.ts#L195)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.95_6.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

仮免許を除く日本の運転免許が対象です。通常の更新を扱い、期間前更新・期限切れ後の手続は対象外です。通常の更新時の区分と年齢で次回までの誕生日の回数を示します。免許証の色や違反歴の認定、期限の日付は計算しません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewterm-gold)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewterm-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewterm-invalid)
- 出典付きの例　[今回の誕生日で70歳の優良運転者](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewterm-gold)　[参照資料](https://www.police.pref.chiba.jp/menkyoka/licence_update-about.html)
- 生成方法　通常更新に関係する誕生日で達する年齢に直して有効年数の表を照合。運転者区分と手続の例外を組み合わせる。
- 各区分の件数と先頭の入力　[計算結果 11](https://muratataturo.github.io/japan-law-as-code/#probe/renewterm/1)　[個別確認 39](https://muratataturo.github.io/japan-law-as-code/#probe/renewterm/4)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/renewterm/51)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/renewterm/52)
- Lean 照合 48 回　[renewal_term_long](../proofs/JapanLaw.lean#L2996)　[renewal_term_four](../proofs/JapanLaw.lean#L3001)　[renewal_term_three](../proofs/JapanLaw.lean#L3006)

### renewsenior

**免許更新時の高齢者講習**　[実装](../src/rules/renewal.ts#L265)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

仮免許を除く日本の運転免許が対象です。通常の更新を扱い、期間前更新・期限切れ後の手続は対象外です。高齢者講習の対象かを確認します。講習の予約、費用、運転の可否は判定しません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewsenior-start)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewsenior-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewsenior-invalid)
- 出典付きの例　[満了日が70歳で代替の講習なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewsenior-start)　[参照資料](https://www.police.pref.osaka.lg.jp/tetsuduki/untenmenkyo/over70/3721.html)
- 生成方法　満了日の年齢4区分に、高齢者講習の例外3区分を掛け、例外を聞かない場合も検査。
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/renewsenior/4)　[条件に届かない 6](https://muratataturo.github.io/japan-law-as-code/#probe/renewsenior/1)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/renewsenior/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/renewsenior/14)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/renewsenior/15)
- Lean 照合 12 回　[renewal_course_trigger](../proofs/JapanLaw.lean#L3011)

### renewmind

**免許更新時の認知機能検査**　[実装](../src/rules/renewal.ts#L309)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_4.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

仮免許を除く日本の運転免許が対象です。通常の更新を扱い、期間前更新・期限切れ後の手続は対象外です。法定の検査対象に関する確認です。認知機能の評価、診断、検査結果の予想は行いません。診断名などは入力不要です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewmind-elder)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewmind-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewmind-invalid)
- 出典付きの例　[満了日が75歳で免除に該当しない](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewmind-elder)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/ninchi.html)
- 生成方法　75歳未満の2区分、75歳以上と不明を、認知機能検査等の免除3区分と組み合わせる。
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/renewmind/7)　[条件に届かない 8](https://muratataturo.github.io/japan-law-as-code/#probe/renewmind/1)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/renewmind/9)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/renewmind/14)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/renewmind/15)
- Lean 照合 12 回　[renewal_check_mind](../proofs/JapanLaw.lean#L3016)

### renewskill

**免許更新時の運転技能検査**　[実装](../src/rules/renewal.ts#L356)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_4.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

仮免許を除く日本の運転免許が対象です。通常の更新を扱い、期間前更新・期限切れ後の手続は対象外です。通常の免許更新に関する検査の対象を確認します。高齢者講習での実車指導や臨時検査とは別です。個々の違反の認定や合否は判定しません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewskill-notice)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewskill-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewskill-invalid)
- 出典付きの例　[満了日で75歳、普通免許、運転技能検査の通知あり](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewskill-notice)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/ginoukensa.html)
- 生成方法　年齢と免許種類、所定の違反歴で運転技能検査の対象者を確認。二輪のみなどのときは違反歴を省く。
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/renewskill/19)　[条件に届かない 24](https://muratataturo.github.io/japan-law-as-code/#probe/renewskill/1)　[個別確認 13](https://muratataturo.github.io/japan-law-as-code/#probe/renewskill/21)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/renewskill/39)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/renewskill/40)
- Lean 照合 36 回　[renewal_practical_trigger](../proofs/JapanLaw.lean#L3021)　[renewal_practical_unknown](../proofs/JapanLaw.lean#L3026)

### renewaway

**住所地以外での免許の経由更新**　[実装](../src/rules/renewal.ts#L425)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_2_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

仮免許を除く日本の運転免許が対象です。通常の更新を扱い、期間前更新・期限切れ後の手続は対象外です。住所を移さずに他の都道府県を経由して申請する場合です。更新時の住所変更、保有形態の変更、予約の要否は窓口の運用も確認します。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewaway-gold)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewaway-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewaway-invalid)
- 出典付きの例　[優良運転者の通知あり、更新のみを申請](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewaway-gold)　[参照資料](https://www.npa.go.jp/policies/application/license_renewal/japan.html)
- 生成方法　通知の区分、特別な制限と同時手続の直積。はがきが手元にない状態を、通知の対象外だと断定しない。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/renewaway/1)　[条件に届かない 66](https://muratataturo.github.io/japan-law-as-code/#probe/renewaway/2)　[個別確認 113](https://muratataturo.github.io/japan-law-as-code/#probe/renewaway/4)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/renewaway/184)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/renewaway/185)
- Lean 照合 180 回　[renewal_nonlocal](../proofs/JapanLaw.lean#L3031)　[renewal_absent_notice](../proofs/JapanLaw.lean#L3036)　[renewal_nonlocal_directions](../proofs/JapanLaw.lean#L3306)　[renewal_nonlocal_no_registration](../proofs/JapanLaw.lean#L3311)

### renewearly

**運転免許の期間前更新**　[実装](../src/rules/renewal.ts#L554)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

仮免許を除く日本の運転免許が対象です。期間前の特例申請で確認する理由と適性検査の困難さを扱います。証明書類や個別事情を認めるのは申請先です。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewearly-abroad)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewearly-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewearly-invalid)
- 出典付きの例　[海外赴任のため通常の期間中に受検できない](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewearly-abroad)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/koshin/koshin06.html)
- 生成方法　海外旅行と政令の4区分を別々に検査。予定があっても期間中に受検できる場合を分ける。
- 各区分の件数と先頭の入力　[条件を満たす 5](https://muratataturo.github.io/japan-law-as-code/#probe/renewearly/1)　[条件に届かない 9](https://muratataturo.github.io/japan-law-as-code/#probe/renewearly/2)　[個別確認 8](https://muratataturo.github.io/japan-law-as-code/#probe/renewearly/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/renewearly/23)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/renewearly/24)
- Lean 照合 21 回　[renewal_prior](../proofs/JapanLaw.lean#L3041)

### renewpair

**免許証の2枚持ちと同時更新**　[実装](../src/rules/renewal.ts#L613)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.101.7)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

日本の通常免許で、既に有効な従来の免許証とマイナ免許証の双方を持っている場合です。新たな一体化やマイナンバーカードそのものの更新は含みません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewpair-joint)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewpair-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewpair-invalid)
- 出典付きの例　[従来の免許証とマイナ免許証の更新を同時に申請](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewpair-joint)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/faq/koutuanzen/mynumber.html)
- 生成方法　2枚とも更新、片方だけ更新、未確認を分けて、申請日が同じか異なるか不明かを照合。
- 各区分の件数と先頭の入力　[条件を満たす 9](https://muratataturo.github.io/japan-law-as-code/#probe/renewpair/1)　[条件に届かない 1](https://muratataturo.github.io/japan-law-as-code/#probe/renewpair/2)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/renewpair/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/renewpair/15)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/renewpair/16)
- Lean 照合 12 回　[renewal_at_once](../proofs/JapanLaw.lean#L3046)

### renewexpire

**更新しなかった運転免許の失効**　[実装](../src/rules/renewal.ts#L664)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.105.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

有効期間がすでに満了した日本の通常免許について、更新を受けなかったことによる失効だけを確認します。停止や取消し、カードの有効期限、再取得の可否や運転の許可は判定しません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewexpire-paper)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewexpire-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewexpire-invalid)
- 出典付きの例　[従来の免許証だけを持ち、更新せず期限経過](https://muratataturo.github.io/japan-law-as-code/#logs/public/renewexpire-paper)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/)
- 生成方法　保有媒体と更新した媒体の全組を照合。保有状態を変更した可能性と、どの更新も受けない場合を区別。
- 各区分の件数と先頭の入力　[条件を満たす 3](https://muratataturo.github.io/japan-law-as-code/#probe/renewexpire/1)　[条件に届かない 5](https://muratataturo.github.io/japan-law-as-code/#probe/renewexpire/3)　[個別確認 13](https://muratataturo.github.io/japan-law-as-code/#probe/renewexpire/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/renewexpire/22)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/renewexpire/23)
- Lean 照合 20 回　[renewal_expired](../proofs/JapanLaw.lean#L3051)　[renewal_any_of_two](../proofs/JapanLaw.lean#L3056)

### crashcase

**接触のない事故と物の損壊**　[実装](../src/rules/incident.ts#L68)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.67.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

国内の道路上の事故を扱います。特定自動運行、故意の犯罪、責任割合、罰則、賠償や保険の判断は対象外です。車両等の交通による死傷・物の損壊の有無を確認します。危険運転の違法性は判定しません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashcase-bike)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashcase-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashcase-invalid)
- 出典付きの例　[接触を避けた自転車の転倒でけが、交通との因果関係あり](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashcase-turn)　[参照資料](https://www.police.pref.hyogo.lg.jp/traffic/pdf_files/kyugo_gimu.pdf#page=1)
- 生成方法　車両等、被害と因果関係を直積で比較。接触の有無を死傷・物損の要件に追加しない。
- 各区分の件数と先頭の入力　[条件を満たす 6](https://muratataturo.github.io/japan-law-as-code/#probe/crashcase/1)　[条件に届かない 16](https://muratataturo.github.io/japan-law-as-code/#probe/crashcase/10)　[個別確認 24](https://muratataturo.github.io/japan-law-as-code/#probe/crashcase/3)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/crashcase/47)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/crashcase/48)
- Lean 照合 45 回　[damage_requires_cause](../proofs/JapanLaw.lean#L2883)　[damage_uncertain_cause](../proofs/JapanLaw.lean#L2888)

### crashaid

**交通事故での停止と救護**　[実装](../src/rules/incident.ts#L132)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.72.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

国内の道路上の事故を扱います。特定自動運行、故意の犯罪、責任割合、罰則、賠償や保険の判断は対象外です。道路交通法上の交通事故が発生し、当該車両等に関係する人の72条1項前段の原則を確認します。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashaid-driver)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashaid-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashaid-invalid)
- 出典付きの例　[車の運転中に相手が軽いけがをした](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashaid-driver)　[参照資料](https://www.police.pref.osaka.lg.jp/kotsu/14604.html)
- 生成方法　5種類の立場に対し義務の対象と確認待ちを区別。けが人が不明でも停止等を求める。
- 各区分の件数と先頭の入力　[条件を満たす 6](https://muratataturo.github.io/japan-law-as-code/#probe/crashaid/1)　[条件に届かない 19](https://muratataturo.github.io/japan-law-as-code/#probe/crashaid/19)　[個別確認 22](https://muratataturo.github.io/japan-law-as-code/#probe/crashaid/4)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/crashaid/48)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/crashaid/49)
- Lean 照合 45 回　[road_help_by_crew](../proofs/JapanLaw.lean#L2893)

### crashreport

**交通事故の報告者と報告先**　[実装](../src/rules/incident.ts#L201)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.72.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

国内の道路上の事故を扱います。特定自動運行、故意の犯罪、責任割合、罰則、賠償や保険の判断は対象外です。交通事故が発生した場合の警察への報告です。保険会社や勤務先への連絡、消防への通報は別に必要になり得ます。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashreport-scene)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashreport-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashreport-invalid)
- 出典付きの例　[当事者だけで話し合い、まだ警察官がいない](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashreport-away)　[参照資料](https://www.police.pref.hyogo.lg.jp/traffic/pdf_files/kyugo_gimu.pdf#page=1)
- 生成方法　運転者の状態4種と警察官の所在3種について、報告する人と相手を独立に照合。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/crashreport/1)　[個別確認 8](https://muratataturo.github.io/japan-law-as-code/#probe/crashreport/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/crashreport/13)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/crashreport/14)
- Lean 照合 12 回　[road_report_by_driver](../proofs/JapanLaw.lean#L2898)　[road_report_by_crew](../proofs/JapanLaw.lean#L2903)

### crashwait

**事故現場の待機命令と警察官の指示**　[実装](../src/rules/incident.ts#L258)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.72.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

国内の道路上の事故を扱います。特定自動運行、故意の犯罪、責任割合、罰則、賠償や保険の判断は対象外です。警察官の権限についての確認です。必要な措置が終わったか、帰ってよいかは自動判定しません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashwait-arrive)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashwait-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashwait-invalid)
- 出典付きの例　[警察署で受理し、報告者に到着まで待つよう命ずる](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashwait-arrive)　[参照資料](https://www.police.pref.hyogo.lg.jp/traffic/pdf_files/kyugo_gimu.pdf#page=2)
- 生成方法　待機命令は報告者、現場指示は運転者等。警察官の判断が不明なら保留。
- 各区分の件数と先頭の入力　[条件を満たす 3](https://muratataturo.github.io/japan-law-as-code/#probe/crashwait/1)　[条件に届かない 3](https://muratataturo.github.io/japan-law-as-code/#probe/crashwait/2)　[個別確認 11](https://muratataturo.github.io/japan-law-as-code/#probe/crashwait/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/crashwait/18)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/crashwait/19)
- Lean 照合 16 回　[road_wait_for_order](../proofs/JapanLaw.lean#L2908)

### crashresume

**業務中の事故と他の乗務員への対応の引継ぎ**　[実装](../src/rules/incident.ts#L308)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.72.4)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

国内の道路上の事故を扱います。特定自動運行、故意の犯罪、責任割合、罰則、賠償や保険の判断は対象外です。72条4項の条件の確認に限定します。運転者が現に運転を再開してよいかは判定しません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashresume-rescue)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashresume-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashresume-invalid)
- 出典付きの例　[業務上の継続が必要な緊急自動車、他の乗務員に報告させた](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashresume-rescue)　[参照資料](https://www.police.pref.hyogo.lg.jp/traffic/pdf_files/kyugo_gimu.pdf#page=2)
- 生成方法　対象車両、業務上の必要性、実施者と担当を組み合わせる。一般乗客への依頼を除外。
- 各区分の件数と先頭の入力　[条件を満たす 8](https://muratataturo.github.io/japan-law-as-code/#probe/crashresume/1)　[条件に届かない 45](https://muratataturo.github.io/japan-law-as-code/#probe/crashresume/3)　[個別確認 39](https://muratataturo.github.io/japan-law-as-code/#probe/crashresume/5)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/crashresume/93)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/crashresume/94)
- Lean 照合 90 回　[road_continuation_needs_crew](../proofs/JapanLaw.lean#L2913)

### crashride

**事故の同乗者による妨害の禁止**　[実装](../src/rules/incident.ts#L376)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.73.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

国内の道路上の事故を扱います。特定自動運行、故意の犯罪、責任割合、罰則、賠償や保険の判断は対象外です。当該車両等の運転者等以外の乗車者について、73条の禁止の範囲を確認します。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashride-aid)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashride-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashride-invalid)
- 出典付きの例　[乗客が乗務員の救護を妨げる](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashride-aid)　[参照資料](https://www.police.pref.hyogo.lg.jp/traffic/pdf_files/kyugo_gimu.pdf#page=2)
- 生成方法　一般同乗者、乗務員、車外、関係不明のそれぞれで妨害対象を確認。
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/crashride/1)　[条件に届かない 7](https://muratataturo.github.io/japan-law-as-code/#probe/crashride/3)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/crashride/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/crashride/17)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/crashride/18)
- Lean 照合 16 回　[passenger_cannot_obstruct](../proofs/JapanLaw.lean#L2918)

### crashcert

**交通事故証明書を申請できる人**　[実装](../src/rules/incident.ts#L426)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenter.29.1)　[e-Gov](https://laws.e-gov.go.jp/law/350AC0000000057/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

自動車安全運転センターの交通事故証明書です。交付対象者、任意の代理申請の委任状、警察への届出だけを確認します。期間・本人確認・必要資料・過失割合や保険の給付決定は別です。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashcert-victim)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashcert-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashcert-invalid)
- 出典付きの例　[被害者本人、警察に届出済み](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashcert-victim)　[参照資料](https://www.jsdc.or.jp/certificate/tabid/113/Default.aspx)
- 生成方法　加害者・被害者・正当な利益が認められた人を区別し、委任状と届出を組み合わせる。
- 各区分の件数と先頭の入力　[条件を満たす 6](https://muratataturo.github.io/japan-law-as-code/#probe/crashcert/1)　[条件に届かない 28](https://muratataturo.github.io/japan-law-as-code/#probe/crashcert/2)　[個別確認 28](https://muratataturo.github.io/japan-law-as-code/#probe/crashcert/3)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/crashcert/63)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/crashcert/64)
- Lean 照合 60 回　[incident_requires_filing](../proofs/JapanLaw.lean#L2923)

### crashyears

**交通事故証明書を申請できる期間**　[実装](../src/rules/incident.ts#L501)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenter.29.1)　[e-Gov](https://laws.e-gov.go.jp/law/350AC0000000057/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

自動車安全運転センターが公表する原則の経過期間です。法律に年数の定めがあるという意味ではありません。保険請求や損害賠償請求の時効は扱いません。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashyears-injure)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashyears-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashyears-invalid)
- 出典付きの例　[人身事故の発生から4年](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashyears-injure)　[参照資料](https://www.jsdc.or.jp/certificate/tabid/113/Default.aspx)
- 生成方法　人身と物件の原則の期間を区間別の表で検査。区分変更や境目の日に確定しない。
- 各区分の件数と先頭の入力　[条件を満たす 3](https://muratataturo.github.io/japan-law-as-code/#probe/crashyears/1)　[条件に届かない 3](https://muratataturo.github.io/japan-law-as-code/#probe/crashyears/3)　[個別確認 9](https://muratataturo.github.io/japan-law-as-code/#probe/crashyears/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/crashyears/16)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/crashyears/17)
- Lean 照合 15 回　[incident_different_periods](../proofs/JapanLaw.lean#L2928)　[incident_reserve_at_boundary](../proofs/JapanLaw.lean#L2933)

### crashnet

**交通事故証明書のネット申請**　[実装](../src/rules/incident.ts#L558)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenter.29.1)　[e-Gov](https://laws.e-gov.go.jp/law/350AC0000000057/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

自動車安全運転センターのインターネット申請に必要な本人・届出・住所の3条件のみ。交付の可否や代理人の窓口申請は別です。住所や氏名は入力しません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashnet-same)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashnet-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashnet-invalid)
- 出典付きの例　[当事者本人が届出当時の住所に引き続き居住](https://muratataturo.github.io/japan-law-as-code/#logs/public/crashnet-same)　[参照資料](https://www.jsdc.or.jp/certificate/tabid/113/Default.aspx)
- 生成方法　ネット申請の当事者・届出・住所を全組み合わせで確認。代理人と転居を除く。
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/crashnet/1)　[条件に届かない 24](https://muratataturo.github.io/japan-law-as-code/#probe/crashnet/2)　[個別確認 13](https://muratataturo.github.io/japan-law-as-code/#probe/crashnet/3)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/crashnet/39)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/crashnet/40)
- Lean 照合 36 回　[online_incident_party](../proofs/JapanLaw.lean#L2938)

### svcqual

**継続サービスの期間と金額**　[実装](../src/rules/services.ts#L57)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.41.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

国内の消費者と民間の業者の間で、別表第四の役務を提供する契約を扱います。役務を受ける権利の販売、契約変更、期間の通算、記載のない期間、団体の構成員や従業員向けは個別に確認してください。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcqual-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcqual-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcqual-negative)
- 出典付きの例　[エステで6万円、契約期間がちょうど1か月](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcqual-one)　[参照資料](https://www.no-trouble.caa.go.jp/qa/continuousservices.html)
- 生成方法　施行令別表第四の各行で、1か月、2か月、5万円の両側と事業用・未確認を照合する。
- 各区分の件数と先頭の入力　[条件を満たす 1,836](https://muratataturo.github.io/japan-law-as-code/#probe/svcqual/1236)　[条件に届かない 15,384](https://muratataturo.github.io/japan-law-as-code/#probe/svcqual/1)　[個別確認 22,142](https://muratataturo.github.io/japan-law-as-code/#probe/svcqual/821)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/svcqual/39363)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/svcqual/39364)
- Lean 照合 19,680 回　[continuous_exact](../proofs/JapanLaw.lean#L2726)　[continuous_threshold](../proofs/JapanLaw.lean#L2731)　[unknown_term](../proofs/JapanLaw.lean#L2736)

### svcquit

**継続サービスの中途解約の可否**　[実装](../src/rules/services.ts#L151)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.49.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

特定継続的役務の対象と確認した契約。法定書面を受け取った日を含む8日を過ぎた後に、契約が続いている場合を扱います。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcquit-future)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcquit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcquit-mistake)
- 出典付きの例　[エステの法定書面受領から1か月、契約中](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcquit-future)　[参照資料](https://www.no-trouble.caa.go.jp/what/continuousservices/index.html)
- 生成方法　役務提供契約と権利販売の双方について通常期間中・経過後・終了後・特則を網羅する。
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/svcquit/1)　[条件に届かない 2](https://muratataturo.github.io/japan-law-as-code/#probe/svcquit/3)　[個別確認 21](https://muratataturo.github.io/japan-law-as-code/#probe/svcquit/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/svcquit/26)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/svcquit/27)
- Lean 照合 24 回　[ongoing_contract](../proofs/JapanLaw.lean#L2741)　[unclear_term_end](../proofs/JapanLaw.lean#L2746)

### svcfee

**継続サービスの解約料の上限**　[実装](../src/rules/services.ts#L221)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.49.2)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

特定継続的役務提供契約を49条1項で中途解約した場合の、法定利率による遅延損害金を含めない上限です。役務を受ける権利の販売、関連商品、返金額、現実の債務額は別です。

- 公開ログ 24件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcfee-preesthetic)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcfee-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcfee-inverted)
- 出典付きの例　[エステの提供開始前の解約](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcfee-preesthetic)　[参照資料](https://www.no-trouble.caa.go.jp/what/continuousservices/index.html)
- 生成方法　別表第四の開始前と開始後、月額か割合か、定額上限の切替前後と1円未満、総額超過と未確認を独立計算する。
- 各区分の件数と先頭の入力　[計算結果 49,448](https://muratataturo.github.io/japan-law-as-code/#probe/svcfee/1)　[個別確認 49,472](https://muratataturo.github.io/japan-law-as-code/#probe/svcfee/2)　[情報不足 8](https://muratataturo.github.io/japan-law-as-code/#probe/svcfee/98926)　[入力エラー 24](https://muratataturo.github.io/japan-law-as-code/#probe/svcfee/7066)
- Lean 照合 41,472 回　[early_exit_bounds](../proofs/JapanLaw.lean#L2751)　[late_exit_esthetic](../proofs/JapanLaw.lean#L2756)　[late_exit_tutor](../proofs/JapanLaw.lean#L2761)　[late_exit_school](../proofs/JapanLaw.lean#L2766)　[late_exit_match](../proofs/JapanLaw.lean#L2771)　[late_exit_fifth](../proofs/JapanLaw.lean#L2776)　[late_exit_bound](../proofs/JapanLaw.lean#L2781)　[inconsistent_fees](../proofs/JapanLaw.lean#L2786)

### svcgoods

**継続サービスの関連商品の解除**　[実装](../src/rules/services.ts#L350)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.48.2)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

本体の契約を既に適法に解除したとき、必要な関連商品の解除を申し出ることができるかを扱います。商品の指定や販売者との関係を確認してください。自動での契約消滅や全額返金は判定しません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcgoods-teach)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcgoods-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcgoods-invalid)
- 出典付きの例　[語学教室と業者が販売した指定教材を解除](https://muratataturo.github.io/japan-law-as-code/#logs/public/svcgoods-teach)　[参照資料](https://www.no-trouble.caa.go.jp/qa/continuousservices.html)
- 生成方法　本体の解除理由、必要な指定品・無関係の購入、使用者と使用状況の全組合せ。
- 各区分の件数と先頭の入力　[条件を満たす 9](https://muratataturo.github.io/japan-law-as-code/#probe/svcgoods/1)　[条件に届かない 26](https://muratataturo.github.io/japan-law-as-code/#probe/svcgoods/3)　[個別確認 26](https://muratataturo.github.io/japan-law-as-code/#probe/svcgoods/5)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/svcgoods/62)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/svcgoods/63)
- Lean 照合 60 回　[related_midterm](../proofs/JapanLaw.lean#L2791)　[provider_directed](../proofs/JapanLaw.lean#L2796)　[underlying_required](../proofs/JapanLaw.lean#L2801)

### visitkind

**訪問販売の取引場所**　[実装](../src/rules/services.ts#L443)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

販売業者から商品を買う場合の取引場所・特定顧客の確認です。注文を受けた場所と契約の場所が違うとき、通信販売・電話勧誘販売との区別は個別に確認してください。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitkind-home)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitkind-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitkind-invalid)
- 出典付きの例　[自宅を訪れた販売員とその場で契約](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitkind-home)　[参照資料](https://www.no-trouble.caa.go.jp/what/doortodoorsales/)
- 生成方法　販売場所ごとに申込み・成立・勧誘のみを変え、店頭のときに限り特定顧客を調べる。
- 各区分の件数と先頭の入力　[条件を満たす 14](https://muratataturo.github.io/japan-law-as-code/#probe/visitkind/1)　[条件に届かない 11](https://muratataturo.github.io/japan-law-as-code/#probe/visitkind/7)　[個別確認 23](https://muratataturo.github.io/japan-law-as-code/#probe/visitkind/10)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/visitkind/49)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/visitkind/50)
- Lean 照合 48 回　[agreed_venue](../proofs/JapanLaw.lean#L2806)　[negotiation_alone](../proofs/JapanLaw.lean#L2811)

### cashsale

**少額の現金取引の例外**　[実装](../src/rules/services.ts#L513)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.26.5)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

訪問販売は5条1項各号、電話勧誘販売は19条1項2号の状況に該当する場合の少額の例外だけを調べます。事前の申込みや決済の扱いに疑問がある場合は個別確認です。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cashsale-below)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cashsale-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cashsale-negative)
- 出典付きの例　[訪問販売で契約時に商品と現金2,999円を交換](https://muratataturo.github.io/japan-law-as-code/#logs/public/cashsale-below)　[参照資料](https://www.no-trouble.caa.go.jp/what/doortodoorsales/)
- 生成方法　1円から6,000円までの総額と同時履行の有無を訪問販売と電話勧誘販売で比較する。
- 各区分の件数と先頭の入力　[条件を満たす 5,998](https://muratataturo.github.io/japan-law-as-code/#probe/cashsale/1)　[条件に届かない 30,003](https://muratataturo.github.io/japan-law-as-code/#probe/cashsale/3000)　[個別確認 36,000](https://muratataturo.github.io/japan-law-as-code/#probe/cashsale/18001)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/cashsale/72002)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/cashsale/72003)
- Lean 照合 72,000 回　[small_exchange_iff](../proofs/JapanLaw.lean#L2816)　[at_least_three_thousand](../proofs/JapanLaw.lean#L2821)

### coolnotice

**クーリング・オフの通知方法**　[実装](../src/rules/services.ts#L574)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.9.2)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

対象契約が特定され、期間内に正しい相手へ撤回・解除の意思を通知する場合。書面や電磁的記録の内容・送信先・発信の証拠が争われるときは個別に確認してください。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/coolnotice-paper)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/coolnotice-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/coolnotice-invalid)
- 出典付きの例　[訪問販売で通知を郵送](https://muratataturo.github.io/japan-law-as-code/#logs/public/coolnotice-paper)　[参照資料](https://www.no-trouble.caa.go.jp/what/doortodoorsales/)
- 生成方法　取引別に書面・電磁的記録・口頭・未発信・不明を変え適用の未確認を分ける。
- 各区分の件数と先頭の入力　[条件を満たす 6](https://muratataturo.github.io/japan-law-as-code/#probe/coolnotice/1)　[条件に届かない 6](https://muratataturo.github.io/japan-law-as-code/#probe/coolnotice/5)　[個別確認 18](https://muratataturo.github.io/japan-law-as-code/#probe/coolnotice/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/coolnotice/31)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/coolnotice/32)
- Lean 照合 30 回　[dispatch_takes_effect](../proofs/JapanLaw.lean#L2826)

### coolcost

**クーリング・オフ後の費用**　[実装](../src/rules/services.ts#L620)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.9.4)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

訪問販売・電話勧誘販売・特定継続的役務提供で、対象部分のクーリング・オフが有効に行われた場合を扱います。自己都合の通信販売や中途解約の精算は別です。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/coolcost-goods)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/coolcost-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/coolcost-invalid)
- 出典付きの例　[訪問販売で受け取った商品の返送費用](https://muratataturo.github.io/japan-law-as-code/#logs/public/coolcost-goods)　[参照資料](https://www.no-trouble.caa.go.jp/what/doortodoorsales/)
- 生成方法　取引と解除対象の組合せから返還費用・対価・違約金の請求制限と個別確認を区別する。
- 各区分の件数と先頭の入力　[計算結果 9](https://muratataturo.github.io/japan-law-as-code/#probe/coolcost/1)　[個別確認 21](https://muratataturo.github.io/japan-law-as-code/#probe/coolcost/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/coolcost/31)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/coolcost/32)
- Lean 照合 30 回　[no_service_charge](../proofs/JapanLaw.lean#L2831)　[return_costs](../proofs/JapanLaw.lean#L2836)

### unordered

**一方的に届いた商品の返還請求**　[実装](../src/rules/services.ts#L683)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/sale.59.1)　[e-Gov](https://laws.e-gov.go.jp/law/351AC0000000057/20260812_508AC0000000064)　[一覧へ](#ルールから探す)

現在の特定商取引法59条・59条の2による販売業者の返還請求制限だけを確認します。誤配、二重発送、贈答、契約済みの商品や契約の存否が不明な場合に、処分の可否は判定しません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/unordered-refused)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/unordered-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/unordered-invalid)
- 出典付きの例　[電話で断った海産物が代引きで送られた](https://muratataturo.github.io/japan-law-as-code/#logs/public/unordered-refused)　[参照資料](https://www.kokusen.go.jp/news/data/n-20220714_1.html)
- 生成方法　申込者等への別商品、契約成立の偽装、営業目的、誤配や贈答を区別する。
- 各区分の件数と先頭の入力　[条件を満たす 6](https://muratataturo.github.io/japan-law-as-code/#probe/unordered/1)　[条件に届かない 2](https://muratataturo.github.io/japan-law-as-code/#probe/unordered/5)　[個別確認 53](https://muratataturo.github.io/japan-law-as-code/#probe/unordered/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/unordered/62)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/unordered/63)
- Lean 照合 60 回　[false_contract](../proofs/JapanLaw.lean#L2841)　[sale_offer_exclusion](../proofs/JapanLaw.lean#L2846)　[misdelivery_review](../proofs/JapanLaw.lean#L2851)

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
- Lean 照合 3,000 回　[quorum_exact](../proofs/JapanLaw.lean#L117)　[two_thirds_exact](../proofs/JapanLaw.lean#L121)　[repeat_two_bases](../proofs/JapanLaw.lean#L558)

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
- Lean 照合 252 回　[seat_duty_exact](../proofs/JapanLaw.lean#L578)

### sidewalk

**普通自転車の歩道通行**　[実装](../src/rules/road.ts#L90)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

けん引していない普通自転車が、歩道を通れる例外に当たるかを確認します。道路の危険性や障害の認定は行いません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-twelve)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-malformed)
- 出典付きの例　[12歳が標識のない歩道を通る](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-twelve)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/info.html)
- 生成方法　全年齢に標識・障害・安全・判断保留と指示の全パターンを組み合わせる
- 各区分の件数と先頭の入力　[条件を満たす 516](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/1)　[条件に届かない 687](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/6)　[個別確認 687](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/11)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/1891)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/sidewalk/1892)
- Lean 照合 1,008 回　[sidewalk_limits](../proofs/JapanLaw.lean#L585)　[sidewalk_override](../proofs/JapanLaw.lean#L589)

### helmet

**自転車のヘルメット**　[実装](../src/rules/road.ts#L182)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_11.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自転車の運転者本人、同乗者を乗せる運転者、運転する児童・幼児の保護責任者について、法律上の努力義務を区別します。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/helmet-self)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/helmet-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/helmet-malformed)
- 出典付きの例　[大人が自分で自転車を運転](https://muratataturo.github.io/japan-law-as-code/#logs/public/helmet-self)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/rule.html)
- 生成方法　運転者、同乗者に着用させる運転者、保護責任者の3区分
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/helmet/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/helmet/4)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/helmet/5)
- Lean 照合 3 回　[helmet_roles](../proofs/JapanLaw.lean#L597)

### blueticket

**自転車の青切符の対象年齢**　[実装](../src/rules/road.ts#L221)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.125.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

2026年4月1日以後の自転車の運転者について、年齢条件だけを確認します。取締りの結果、個々の違反の種類・金額は判定しません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/blueticket-sixteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/blueticket-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/blueticket-malformed)
- 出典付きの例　[16歳の自転車運転者](https://muratataturo.github.io/japan-law-as-code/#logs/public/blueticket-sixteen)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/system.html)
- 生成方法　0〜125歳で16歳未満の対象外を確認
- 各区分の件数と先頭の入力　[条件を満たす 110](https://muratataturo.github.io/japan-law-as-code/#probe/blueticket/17)　[条件に届かない 16](https://muratataturo.github.io/japan-law-as-code/#probe/blueticket/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/blueticket/127)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/blueticket/128)
- Lean 照合 126 回　[ticket_penal_ages](../proofs/JapanLaw.lean#L604)

### license

**普通免許の受験と取得年齢**　[実装](../src/rules/road.ts#L255)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.96.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

2026年4月1日以後の普通免許・準中型免許（第一種）の本免許試験と取得の年齢だけを確認します。仮免許、適性、欠格事由、試験合格の有無は別です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/license-exam)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/license-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/license-malformed)
- 出典付きの例　[17歳6か月で本免許試験を希望](https://muratataturo.github.io/japan-law-as-code/#logs/public/license-exam)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/exam_age.html)
- 生成方法　各歳の全12か月で受験と取得の年齢条件を独立に比較
- 各区分の件数と先頭の入力　[計算結果 1,512](https://muratataturo.github.io/japan-law-as-code/#probe/license/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/license/1513)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/license/1514)
- Lean 照合 1,512 回　[licence_exam_gap](../proofs/JapanLaw.lean#L615)　[licence_issue_implies_exam](../proofs/JapanLaw.lean#L619)

### stoptype

**駐車と停車の区別**　[実装](../src/rules/road.ts#L298)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

特定自動運行を除く車両の停止について、客待ち・荷待ち、乗降、積み下ろしの典型例を区別します。そこで停止してよいかは別の問題です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoptype-load)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoptype-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoptype-malformed)
- 出典付きの例　[5分だけ荷下ろし。すぐ運転できる](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoptype-load)　[参照資料](https://www.police.pref.osaka.lg.jp/kotsu/tyusya/21011.html)
- 生成方法　目的と運転者の状態で、独立に成立する2つの駐車条件と未確定を全件確認
- 各区分の件数と先頭の入力　[計算結果 11](https://muratataturo.github.io/japan-law-as-code/#probe/stoptype/1)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/stoptype/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/stoptype/16)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/stoptype/17)
- Lean 照合 30 回　[loading_time](../proofs/JapanLaw.lean#L627)　[away_counts](../proofs/JapanLaw.lean#L631)

### nostop

**駐停車禁止の距離**　[実装](../src/rules/road.ts#L386)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.44.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

一般車について選んだ端の外側の距離を判定します。バス停等はその系統の運行時間中に限ります。交差点内やトンネル内など距離によらず禁止される場所もあります。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nostop-crosswalk)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nostop-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nostop-malformed)
- 出典付きの例　[横断歩道の端から5m](https://muratataturo.github.io/japan-law-as-code/#logs/public/nostop-crosswalk)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=58)
- 生成方法　場所と禁止距離の対応をメートルで定め、0〜12mまで1cm刻みで境界を照合
- 各区分の件数と先頭の入力　[計算結果 8,407](https://muratataturo.github.io/japan-law-as-code/#probe/nostop/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/nostop/1202)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/nostop/8415)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/nostop/8416)
- Lean 照合 8,407 回　[distance_inclusive](../proofs/JapanLaw.lean#L637)

### nopark

**駐車禁止の距離**　[実装](../src/rules/road.ts#L441)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.45.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

駐車に当たる停止について、車庫、消防設備、工事区域などとの距離だけを判定します。駐停車禁止場所や道路の余地も別途確認してください。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nopark-garage)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nopark-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nopark-malformed)
- 出典付きの例　[車庫の出入口から3mに駐車](https://muratataturo.github.io/japan-law-as-code/#logs/public/nopark-garage)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=58)
- 生成方法　場所と禁止距離の対応をメートルで定め、0〜12mまで1cm刻みで境界を照合
- 各区分の件数と先頭の入力　[計算結果 6,005](https://muratataturo.github.io/japan-law-as-code/#probe/nopark/1)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/nopark/1202)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/nopark/6011)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/nopark/6012)
- Lean 照合 6,005 回　[distance_inclusive](../proofs/JapanLaw.lean#L637)

### clearance

**駐車時の右側の余地**　[実装](../src/rules/road.ts#L487)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.45.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路交通法47条2項・3項の方法で駐車するとき、標識で距離の指定がない場合の原則を判定します。道路全体の幅ではありません。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/clearance-enough)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/clearance-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/clearance-malformed)
- 出典付きの例　[車の右側にちょうど3.5m残る](https://muratataturo.github.io/japan-law-as-code/#logs/public/clearance-enough)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=58)
- 生成方法　0〜12mで右側余地の不足分と、指定・例外未確認の保留を比較
- 各区分の件数と先頭の入力　[条件を満たす 851](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/701)　[条件に届かない 350](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/1)　[個別確認 1,201](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/2403)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/clearance/2404)
- Lean 照合 1,201 回　[clearance_minimum](../proofs/JapanLaw.lean#L643)

### alcohol

**飲酒の年齢制限**　[実装](../src/rules/restrictions.ts#L13)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/drinking.1.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC1000000020/20220401_430AC0000000059)　[一覧へ](#ルールから探す)

酒類を飲用する本人への年齢制限だけを確認します。販売・提供・運転や、健康への影響は扱いません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/alcohol-adult)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/alcohol-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/alcohol-malformed)
- 出典付きの例　[成年になった18歳の飲酒](https://muratataturo.github.io/japan-law-as-code/#logs/public/alcohol-adult)　[参照資料](https://www.moj.go.jp/MINJI/minji07_00238.html)
- 生成方法　0〜125歳で成年年齢と20歳の境界を区別
- 各区分の件数と先頭の入力　[条件を満たす 106](https://muratataturo.github.io/japan-law-as-code/#probe/alcohol/21)　[条件に届かない 20](https://muratataturo.github.io/japan-law-as-code/#probe/alcohol/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/alcohol/127)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/alcohol/128)
- Lean 照合 126 回　[adult_twenty_gap](../proofs/JapanLaw.lean#L608)

### tobacco

**喫煙の年齢制限**　[実装](../src/rules/restrictions.ts#L38)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/smoking.1.1)　[e-Gov](https://laws.e-gov.go.jp/law/133AC1000000033/20220401_430AC0000000059)　[一覧へ](#ルールから探す)

たばこを吸う本人への年齢制限だけを確認します。製品の区分、販売、喫煙場所、受動喫煙の規制は扱いません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/tobacco-nineteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/tobacco-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/tobacco-malformed)
- 出典付きの例　[19歳の喫煙](https://muratataturo.github.io/japan-law-as-code/#logs/public/tobacco-nineteen)　[参照資料](https://www.moj.go.jp/MINJI/minji07_00238.html)
- 生成方法　0〜125歳で成年年齢と20歳の境界を区別
- 各区分の件数と先頭の入力　[条件を満たす 106](https://muratataturo.github.io/japan-law-as-code/#probe/tobacco/21)　[条件に届かない 20](https://muratataturo.github.io/japan-law-as-code/#probe/tobacco/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/tobacco/127)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/tobacco/128)
- Lean 照合 126 回　[adult_twenty_gap](../proofs/JapanLaw.lean#L608)

### criminalage

**刑事責任の年齢**　[実装](../src/rules/restrictions.ts#L64)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/penal.41.1)　[e-Gov](https://laws.e-gov.go.jp/law/140AC0000000045/20260521_507AC0000000039)　[一覧へ](#ルールから探す)

刑法41条の年齢だけを確認します。事件の成立・処分、少年法に基づく手続、児童福祉上の対応や民事責任は扱いません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/criminalage-thirteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/criminalage-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/criminalage-malformed)
- 出典付きの例　[行為時13歳の刑法41条](https://muratataturo.github.io/japan-law-as-code/#logs/public/criminalage-thirteen)　[参照資料](https://www.police.pref.osaka.lg.jp/material/files/group/2/shonenhiko_gaiyo_r07.pdf#page=4)
- 生成方法　0〜125歳で刑法41条の除外と非除外を比較
- 各区分の件数と先頭の入力　[計算結果 126](https://muratataturo.github.io/japan-law-as-code/#probe/criminalage/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/criminalage/127)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/criminalage/128)
- Lean 照合 126 回　[ticket_penal_ages](../proofs/JapanLaw.lean#L604)

### regulations

**就業規則の届出**　[実装](../src/rules/workplace.ts#L83)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.89.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

労基法が適用される一つの事業場で、常時使用する人数による義務を確認します。規則の内容や変更の有効性は別に確認します。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/regulations-ten)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/regulations-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/regulations-invalid)
- 出典付きの例　[1店舗で常時10人を雇う](https://muratataturo.github.io/japan-law-as-code/#logs/public/regulations-ten)　[参照資料](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/syuugyoukisoku/q1.html)
- 生成方法　常用1〜1,000人と事業場単位が不明な場合を確認
- 各区分の件数と先頭の入力　[計算結果 1,000](https://muratataturo.github.io/japan-law-as-code/#probe/regulations/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/regulations/1001)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/regulations/1002)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/regulations/1003)
- Lean 照合 365 回　[regulations_monotone](../proofs/JapanLaw.lean#L651)

### protection

**休業と解雇制限**　[実装](../src/rules/workplace.ts#L131)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.19.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

業務上の負傷・疾病の療養休業か労基法65条の産前産後休業に限定。私傷病・通勤災害・育休や、解雇予告と解雇の有効性は別に確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/protection-end)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/protection-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/protection-invalid)
- 出典付きの例　[労災の療養休業が終わって30日目](https://muratataturo.github.io/japan-law-as-code/#logs/public/protection-end)　[参照資料](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/kaiko/q2.html)
- 生成方法　業務災害・産休について休業中から終了後365日目までと例外を照合
- 各区分の件数と先頭の入力　[計算結果 732](https://muratataturo.github.io/japan-law-as-code/#probe/protection/1)　[個別確認 1,464](https://muratataturo.github.io/japan-law-as-code/#probe/protection/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/protection/2197)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/protection/2198)
- Lean 照合 732 回　[protection_end](../proofs/JapanLaw.lean#L658)

### hours

**法定労働時間**　[実装](../src/rules/workplace.ts#L192)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.32.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

通常の労働時間制で同じ1週間の実労働を原則の枠と比較します。法定休日労働を除き、延長の適法性や時間外の総分数は判断しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/hours-exact)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/hours-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/hours-impossible)
- 出典付きの例　[最長8時間、週40時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/hours-exact)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/roudouzikan/index.html)
- 生成方法　日と週の枠を別々に比較し、実現できない合計は入力エラーにする
- 各区分の件数と先頭の入力　[条件を満たす 2,935](https://muratataturo.github.io/japan-law-as-code/#probe/hours/1)　[条件に届かない 9,165](https://muratataturo.github.io/japan-law-as-code/#probe/hours/5148)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/hours/21602)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/hours/21603)　[入力エラー 9,512](https://muratataturo.github.io/japan-law-as-code/#probe/hours/2)
- Lean 照合 7,617 回　[normal_hours_both](../proofs/JapanLaw.lean#L664)

### dayoff

**法定休日の日数**　[実装](../src/rules/workplace.ts#L235)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.35.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

労基法35条が適用される場合の休日数です。法定休日労働、振替の有効性、適用除外は個別確認です。年休は休日に含めません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/dayoff-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/dayoff-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/dayoff-eight)
- 出典付きの例　[毎週1日休み](https://muratataturo.github.io/japan-law-as-code/#logs/public/dayoff-one)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/roudouzikan/index.html)
- 生成方法　休日0〜28日と毎週制・4週制・制度未確認を組み合わせる
- 各区分の件数と先頭の入力　[条件を満たす 32](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/2)　[条件に届かない 5](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/1)　[個別確認 29](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/59)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/88)　[入力エラー 28](https://muratataturo.github.io/japan-law-as-code/#probe/dayoff/9)
- Lean 照合 37 回　[rest_day_gap](../proofs/JapanLaw.lean#L672)

### overtime

**36協定の原則限度**　[実装](../src/rules/workplace.ts#L289)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.36.4)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

特別条項等のない一般の36協定で月または年の時間外労働だけを比較します。法定休日労働を除き、協定の成立・個別の協定時間は別に確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/overtime-month)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/overtime-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/overtime-invalid)
- 出典付きの例　[一般の協定で月45時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/overtime-month)　[参照資料](https://www.startup-roudou.mhlw.go.jp/36_pact.html)
- 生成方法　1年単位の変形制と一般について年・月の限度を1分刻みで比較
- 各区分の件数と先頭の入力　[条件を満たす 46,024](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/1)　[条件に届かない 3,600](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/2702)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/49625)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/49627)　[入力エラー 10](https://muratataturo.github.io/japan-law-as-code/#probe/overtime/49626)
- Lean 照合 46,264 回　[extension_limit](../proofs/JapanLaw.lean#L680)　[extension_stricter](../proofs/JapanLaw.lean#L685)

### workload

**休日労働込みの上限**　[実装](../src/rules/workplace.ts#L344)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.36.6)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

一般の上限規制について指定した一つの期間を確認します。単月と各2～6か月平均の全期間、年の時間外労働、協定等をすべて満たすかは別途確認してください。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/workload-hundred)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/workload-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/workload-invalid)
- 出典付きの例　[休日労働と合わせ単月100時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/workload-hundred)　[参照資料](https://www.startup-roudou.mhlw.go.jp/36_pact.html)
- 生成方法　単月と連続2〜6か月の各合計を1分刻みで、別計算の月平均から判定
- 各区分の件数と先頭の入力　[条件を満たす 102,005](https://muratataturo.github.io/japan-law-as-code/#probe/workload/1)　[条件に届かない 26,101](https://muratataturo.github.io/japan-law-as-code/#probe/workload/6001)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/workload/6103)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/workload/128119)　[入力エラー 17](https://muratataturo.github.io/japan-law-as-code/#probe/workload/6102)
- Lean 照合 102,366 回　[combined_strict](../proofs/JapanLaw.lean#L692)

### premium

**残業・休日・深夜の割増率**　[実装](../src/rules/workplace.ts#L405)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.37.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

一般の制度で、区分の確定した一つの時間帯の法定最低割増率です。月60時間をまたぐ場合は区間を分けます。契約での上乗せ、金額や端数処理は対象外です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/premium-night)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/premium-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/premium-invalid)
- 出典付きの例　[月60時間を超えた時間外かつ深夜](https://muratataturo.github.io/japan-law-as-code/#logs/public/premium-night)　[参照資料](https://www.check-roudou.mhlw.go.jp/pdf/shakaijinmukeshiryou_2_1.pdf#page=9)
- 生成方法　深夜と昼の割増率表全8区分と区分不明を比較
- 各区分の件数と先頭の入力　[計算結果 8](https://muratataturo.github.io/japan-law-as-code/#probe/premium/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/premium/9)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/premium/11)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/premium/12)
- Lean 照合 8 回　[night_increment](../proofs/JapanLaw.lean#L704)　[night_rate_bounds](../proofs/JapanLaw.lean#L708)

### suspension

**休業手当の下限**　[実装](../src/rules/workplace.ts#L458)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.26.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

使用者の責に帰すべき事由で丸1日休業し、確定した平均賃金が整数円のときの比率比較です。民事上の賃金全額請求や労災の休業補償は別です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/suspension-minimum)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/suspension-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/suspension-invalid)
- 出典付きの例　[平均賃金1万円で手当6千円](https://muratataturo.github.io/japan-law-as-code/#logs/public/suspension-minimum)　[参照資料](https://www.mhlw.go.jp/bunya/roudoukijun/faq_kijyunhou_26.html)
- 生成方法　平均賃金1円〜2万円について6割以上の最小整数円の直前・一致・直後を比較
- 各区分の件数と先頭の入力　[条件を満たす 40,000](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/2)　[条件に届かない 20,000](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/60001)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/60002)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/suspension/60003)
- Lean 照合 60,000 回　[pay_ratio](../proofs/JapanLaw.lean#L716)

### finalpay

**退職時の賃金と金品返還**　[実装](../src/rules/workplace.ts#L513)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.23.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

死亡・退職後に権利者が請求した通常の賃金・金品のうち争いのない部分。法定の起算と休日等を確認済みの日数を比較します。退職金は除きます。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/finalpay-seven)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/finalpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/finalpay-invalid)
- 出典付きの例　[退職後に請求し7日目に賃金を受領](https://muratataturo.github.io/japan-law-as-code/#logs/public/finalpay-seven)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/yokuaru_goshitsumon/jigyounushi/taisyoku.html)
- 生成方法　請求から0〜365日と争いがある金品を比較
- 各区分の件数と先頭の入力　[条件を満たす 8](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/1)　[条件に届かない 358](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/9)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/367)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/368)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/finalpay/369)
- Lean 照合 366 回　[requested_wages_gap](../proofs/JapanLaw.lean#L723)

### prenatal

**産前休業の期間**　[実装](../src/rules/workplace.ts#L554)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.65.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

出産前に本人が休業を請求する場合の法定の週数です。出産が予定日を過ぎた場合や実際の開始日・給付額の計算は含みません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/prenatal-single)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/prenatal-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/prenatal-invalid)
- 出典付きの例　[単胎妊娠で産前休業を希望](https://muratataturo.github.io/japan-law-as-code/#logs/public/prenatal-single)　[参照資料](https://www.bosei-navi.mhlw.go.jp/ninshin/sanzen_sango.html)
- 生成方法　単胎と多胎のそれぞれの週数と暦日数を確認
- 各区分の件数と先頭の入力　[計算結果 2](https://muratataturo.github.io/japan-law-as-code/#probe/prenatal/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/prenatal/3)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/prenatal/4)
- Lean 照合 2 回　[prenatal_difference](../proofs/JapanLaw.lean#L730)

### feeding

**育児時間の請求**　[実装](../src/rules/workplace.ts#L584)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.67.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

子を育てる女性が1日4時間を超えて働く場合の法定の育児時間です。短時間勤務制度、育児休業、時間中の賃金は除きます。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/feeding-eleven)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/feeding-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/feeding-invalid)
- 出典付きの例　[11か月の子を育てる女性](https://muratataturo.github.io/japan-law-as-code/#logs/public/feeding-eleven)　[参照資料](https://www.bosei-navi.mhlw.go.jp/glossary/returntowork01.html)
- 生成方法　0〜240か月と短時間等の要確認を照合
- 各区分の件数と先頭の入力　[計算結果 241](https://muratataturo.github.io/japan-law-as-code/#probe/feeding/1)　[個別確認 241](https://muratataturo.github.io/japan-law-as-code/#probe/feeding/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/feeding/483)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/feeding/484)
- Lean 照合 241 回　[infant_time_age](../proofs/JapanLaw.lean#L735)

### retirement

**定年年齢と雇用確保**　[実装](../src/rules/workplace.ts#L626)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/elder.8.1)　[e-Gov](https://laws.e-gov.go.jp/law/346AC0000000068/20221001_504AC0000000012)　[一覧へ](#ルールから探す)

一般の民間事業主が定年制を設ける場合。制度上の下限と65歳までの措置の要否についてです。再雇用時の処遇や個人の採否は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/retirement-sixty)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/retirement-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/retirement-invalid)
- 出典付きの例　[定年60歳の会社](https://muratataturo.github.io/japan-law-as-code/#logs/public/retirement-sixty)　[参照資料](https://www.kourei-koyou.mhlw.go.jp/businessowner.html)
- 生成方法　定年1〜125歳で下限60歳と確保措置65歳の2条件を照合
- 各区分の件数と先頭の入力　[計算結果 125](https://muratataturo.github.io/japan-law-as-code/#probe/retirement/1)　[個別確認 125](https://muratataturo.github.io/japan-law-as-code/#probe/retirement/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/retirement/251)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/retirement/252)
- Lean 照合 125 回　[retirement_interval](../proofs/JapanLaw.lean#L743)

### childcare

**子の看護等休暇**　[実装](../src/rules/workplace.ts#L692)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

小学校3年生修了までの対象の子を養育する労働者の法定日数。対象の事由・対象者であることを確認済みで、1日単位の利用に限ります。育児休業とは別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childcare-two)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childcare-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childcare-invalid)
- 出典付きの例　[対象の子2人で取得済み3日](https://muratataturo.github.io/japan-law-as-code/#logs/public/childcare-two)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/nursing/)
- 生成方法　1〜100人・0〜365日の全域で年度上限と残日数、上乗せ利用の保留を確認
- 各区分の件数と先頭の入力　[計算結果 1,095](https://muratataturo.github.io/japan-law-as-code/#probe/childcare/1)　[個別確認 35,506](https://muratataturo.github.io/japan-law-as-code/#probe/childcare/7)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/childcare/36602)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/childcare/36603)
- Lean 照合 1,095 回　[annual_leave_limit](../proofs/JapanLaw.lean#L750)　[annual_leave_balance](../proofs/JapanLaw.lean#L754)

### carebreak

**介護休暇**　[実装](../src/rules/workplace.ts#L741)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_5.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

要介護状態の対象家族がいる労働者の法定日数。対象者・取得事由を確認済みで、1日単位の利用に限ります。介護休業とは別の枠です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/carebreak-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/carebreak-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/carebreak-invalid)
- 出典付きの例　[要介護状態の親1人、利用2日](https://muratataturo.github.io/japan-law-as-code/#logs/public/carebreak-one)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/shorttime-leave/)
- 生成方法　1〜100人・0〜365日の全域で年度上限と残日数、上乗せ利用の保留を確認
- 各区分の件数と先頭の入力　[計算結果 1,095](https://muratataturo.github.io/japan-law-as-code/#probe/carebreak/1)　[個別確認 35,506](https://muratataturo.github.io/japan-law-as-code/#probe/carebreak/7)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/carebreak/36602)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/carebreak/36603)
- Lean 照合 1,095 回　[annual_leave_limit](../proofs/JapanLaw.lean#L750)　[annual_leave_balance](../proofs/JapanLaw.lean#L754)

### careleave

**介護休業**　[実装](../src/rules/workplace.ts#L803)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.11.2)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

同じ対象家族1人について過去と予定を含めた通算の暦日数・分割回数を確認。契約更新などの特例や申出手続は含みません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/careleave-max)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/careleave-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/careleave-mismatch)
- 出典付きの例　[父の介護で3回に分け計93日](https://muratataturo.github.io/japan-law-as-code/#logs/public/careleave-max)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/leave/index.html)
- 生成方法　1〜365日と1〜15回を組み合わせ、回数と日数を個別に確認
- 各区分の件数と先頭の入力　[条件を満たす 276](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/1)　[条件に届かない 5,094](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/49)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/5476)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/5477)　[入力エラー 116](https://muratataturo.github.io/japan-law-as-code/#probe/careleave/2)
- Lean 照合 705 回　[period_caps](../proofs/JapanLaw.lean#L764)　[split_last_day](../proofs/JapanLaw.lean#L768)

### papaleave

**産後パパ育休**　[実装](../src/rules/workplace.ts#L860)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.9_2.2)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

同じ子について産後パパ育休の対象期間内で、本人の対象要件、申出と分割の手続を確認済みの場合。通常の育児休業・給付は別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/papaleave-max)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/papaleave-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/papaleave-invalid)
- 出典付きの例　[産後パパ育休を2回に分け計28日](https://muratataturo.github.io/japan-law-as-code/#logs/public/papaleave-max)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/paternity/)
- 生成方法　1〜365日と1〜15回を組み合わせ、回数と日数を個別に確認
- 各区分の件数と先頭の入力　[条件を満たす 55](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/1)　[条件に届かない 5,315](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/33)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/5476)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/5477)　[入力エラー 116](https://muratataturo.github.io/japan-law-as-code/#probe/papaleave/2)
- Lean 照合 705 回　[period_caps](../proofs/JapanLaw.lean#L764)　[split_last_day](../proofs/JapanLaw.lean#L768)

### national

**国民年金の加入区分**　[実装](../src/rules/insurance.ts#L76)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

日本に住所があり、厚生年金に加入せず、法定の除外もない方の第1号・第3号への強制加入だけを確認します。扶養認定は別に必要です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/national-student)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/national-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/national-invalid)
- 出典付きの例　[20歳になった国内の学生。厚生年金なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/national-student)　[参照資料](https://www.nenkin.go.jp/service/kokunen/kanyu/20140710-04.html)
- 生成方法　年齢0〜130歳と扶養の有無を全て組み合わせる。対象外なら区分0。
- 各区分の件数と先頭の入力　[計算結果 262](https://muratataturo.github.io/japan-law-as-code/#probe/national/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/national/263)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/national/264)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/national/265)
- Lean 照合 262 回　[domestic_window](../proofs/JapanLaw.lean#L778)

### kosei

**厚生年金の加入年齢**　[実装](../src/rules/insurance.ts#L127)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000115/20261201_507AC0000000074)　[一覧へ](#ルールから探す)

厚生年金の適用事業所で常用される通常の従業員で、法定の適用除外がない場合の70歳未満の要件です。健康保険は別制度です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/kosei-young)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/kosei-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/kosei-invalid)
- 出典付きの例　[18歳の常用社員](https://muratataturo.github.io/japan-law-as-code/#logs/public/kosei-young)　[参照資料](https://www.nenkin.go.jp/service/kounen/tekiyo/jigyosho/20150518.html)
- 生成方法　通常の常用従業員を0〜130歳で比較。70歳から外す。
- 各区分の件数と先頭の入力　[計算結果 131](https://muratataturo.github.io/japan-law-as-code/#probe/kosei/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/kosei/132)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/kosei/133)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/kosei/134)
- Lean 照合 131 回　[staff_member_limit](../proofs/JapanLaw.lean#L784)

### pensionbase

**老齢基礎年金の受給要件**　[実装](../src/rules/insurance.ts#L211)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.26.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

国民年金法26条の対象となる納付済み又は免除期間があり、通常の受給資格期間を確認済みとした場合の原則です。年金額は計算しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionbase-ten)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionbase-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionbase-timeline)
- 出典付きの例　[65歳で受給資格期間10年](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionbase-ten)　[参照資料](https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20150401-02.html)
- 生成方法　受給資格1〜600か月と50〜100歳。厚生年金なし・1か月・1年を比較。
- 各区分の件数と先頭の入力　[条件を満たす 17,316](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/9120)　[条件に届かない 13,284](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/30602)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/30603)　[入力エラー 12](https://muratataturo.github.io/japan-law-as-code/#probe/pensionbase/30601)
- Lean 照合 19,680 回　[pension_shortfalls](../proofs/JapanLaw.lean#L791)

### pensionwork

**老齢厚生年金の受給要件**　[実装](../src/rules/insurance.ts#L237)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.42.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000115/20261201_507AC0000000074)　[一覧へ](#ルールから探す)

原則65歳からの老齢厚生年金について、年齢、確認済みの受給資格期間と厚生年金に加入した期間の有無を確かめます。特別支給、在職中の支給停止は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionwork-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionwork-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionwork-invalid)
- 出典付きの例　[受給資格10年のうち厚生年金1か月](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionwork-one)　[参照資料](https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20140421-01.html)
- 生成方法　受給資格1〜600か月と50〜100歳。厚生年金なし・1か月・1年を比較。
- 各区分の件数と先頭の入力　[条件を満たす 34,632](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/27359)　[条件に届かない 57,168](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/91802)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/91803)　[入力エラー 16](https://muratataturo.github.io/japan-law-as-code/#probe/pensionwork/91801)
- Lean 照合 59,040 回　[staff_period](../proofs/JapanLaw.lean#L796)

### pensionstart

**年金の最初の対象月**　[実装](../src/rules/insurance.ts#L264)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.18.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

65歳到達時に受給資格を満たし、その時点から受け取る場合です。将来は基準日の規定を当てはめた試算です。実際の初回入金は審査の時期で変わります。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionstart-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionstart-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionstart-invalid)
- 出典付きの例　[1961年4月1日生まれ](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionstart-first)　[参照資料](https://www.nenkin.go.jp/service/jukyu/tetsuduki/rourei/seikyu/gaiyou.html)
- 生成方法　1954〜2035年の全ての誕生日を走査。1日生まれ、うるう日、年またぎを暦で確認。
- 各区分の件数と先頭の入力　[計算結果 29,950](https://muratataturo.github.io/japan-law-as-code/#probe/pensionstart/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/pensionstart/29951)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pensionstart/29952)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/pensionstart/29953)
- Lean 照合 25,933 回　[first_benefit_date](../proofs/JapanLaw.lean#L805)

### pensionpay

**年金の定期振込日**　[実装](../src/rules/insurance.ts#L320)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.18.3)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

老齢基礎年金の通常の支払。対象月以後の最初の支払期の15日を土日・祝日で調整します。初回入金や金融機関独自の休業は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionpay-sunday)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionpay-invalid)
- 出典付きの例　[12月分が翌年の2月15日の日曜に当たる](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionpay-sunday)　[参照資料](https://www.nenkin.go.jp/section/faq/jukyu/uketori/uketori/shiharaiduki/20140421-01.html)
- 生成方法　2022〜2027年の全日付を対象に内閣府の休日表で前・後の金融機関営業日を別計算。
- 各区分の件数と先頭の入力　[計算結果 2,160](https://muratataturo.github.io/japan-law-as-code/#probe/pensionpay/1)　[個別確認 32](https://muratataturo.github.io/japan-law-as-code/#probe/pensionpay/2161)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pensionpay/2193)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/pensionpay/2194)
- Lean 照合 71 回　[payment_month_pair](../proofs/JapanLaw.lean#L812)

### pensiondue

**国民年金の納付期限**　[実装](../src/rules/insurance.ts#L360)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.91.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

第1号の通常の毎月納付。対象月の翌月末が土日・祝日、年末年始なら次の金融機関の営業日に調整します。特例や臨時休業は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensiondue-yearend)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensiondue-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensiondue-invalid)
- 出典付きの例　[11月分の翌月末が年末休業](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensiondue-yearend)　[参照資料](https://www.nenkin.go.jp/service/kokunen/hokenryo/hokenryo.html)
- 生成方法　2022〜2027年の全日付を対象に内閣府の休日表で前・後の金融機関営業日を別計算。
- 各区分の件数と先頭の入力　[計算結果 2,130](https://muratataturo.github.io/japan-law-as-code/#probe/pensiondue/1)　[個別確認 62](https://muratataturo.github.io/japan-law-as-code/#probe/pensiondue/2131)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pensiondue/2193)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/pensiondue/2194)
- Lean 照合 70 回　[contribution_end_last](../proofs/JapanLaw.lean#L819)

### pensionfee

**国民年金の保険料**　[実装](../src/rules/insurance.ts#L409)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.87.3)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

2026・2027年度に第1号が全額を毎月納める場合です。12か月分は同じ条件で1年納めた場合の合計です。前納割引は含めません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfee-eight)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfee-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfee-invalid)
- 出典付きの例　[令和8年度の毎月納付](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfee-eight)　[参照資料](https://www.nenkin.go.jp/service/kokunen/hokenryo/hokenryo.html)
- 生成方法　日本年金機構の公表月額と12か月の合計を付加保険料の有無で照合。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfee/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfee/5)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfee/6)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfee/7)
- Lean 照合 4 回　[premium_rounding](../proofs/JapanLaw.lean#L828)　[contribution_years](../proofs/JapanLaw.lean#L833)

### jobcover

**雇用保険の加入条件**　[実装](../src/rules/insurance.ts#L463)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.6.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

基準日現在、適用事業で働く通常の労働者の2条件を確認します。学生、日雇い、季節、過去の雇用実績による例外、複数事業所の特例は別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobcover-both)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobcover-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobcover-invalid)
- 出典付きの例　[週20時間で31日の雇用見込み](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobcover-both)　[参照資料](https://jsite.mhlw.go.jp/tokushima-roudoukyoku/newpage_02059.html)
- 生成方法　0〜週60時間まで1分刻みで継続見込み0〜62日と比較。
- 各区分の件数と先頭の入力　[条件を満たす 76,832](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/75632)　[条件に届かない 150,031](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/226864)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/226865)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/jobcover/226866)
- Lean 照合 25,207 回　[employment_entry_both](../proofs/JapanLaw.lean#L840)

### jobmonth

**被保険者期間の1か月**　[実装](../src/rules/insurance.ts#L504)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.14.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

離職日から遡って区切った完全な1か月で、賃金支払基礎日数・時間が確定している場合です。80時間の基準は11日基準で必要な月数に足りないときだけ使います。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobmonth-eleven)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobmonth-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobmonth-combination)
- 出典付きの例　[賃金の基礎日数がちょうど11日](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobmonth-eleven)　[参照資料](https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html)
- 生成方法　0〜31日と100時間までの全分を通常と再集計で比較。時間が日数の範囲を超える入力も含む。
- 各区分の件数と先頭の入力　[条件を満たす 260,209](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/57610)　[条件に届かない 92,655](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/384065)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/384066)　[入力エラー 31,211](https://muratataturo.github.io/japan-law-as-code/#probe/jobmonth/3)
- Lean 照合 27,338 回　[month_credit_extra](../proofs/JapanLaw.lean#L848)

### jobqual

**失業給付の受給資格期間**　[実装](../src/rules/insurance.ts#L556)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.13.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

65歳未満で失業の要件を満たし、算定対象期間の延長や除外を処理した場合の月数だけを確認します。離職理由の認定と実際の給付は別です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobqual-twelve)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobqual-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobqual-overlap)
- 出典付きの例　[離職前2年に12か月](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobqual-twelve)　[参照資料](https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html)
- 生成方法　2年と直近1年の月数であり得ない内訳を区別し、離職区分ごとに必要期間を照合。
- 各区分の件数と先頭の入力　[条件を満たす 203](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/170)　[条件に届かない 135](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/651)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/652)　[入力エラー 323](https://muratataturo.github.io/japan-law-as-code/#probe/jobqual/3)
- Lean 照合 338 回　[duration_exception](../proofs/JapanLaw.lean#L856)

### jobwait

**基本手当の待期**　[実装](../src/rules/insurance.ts#L612)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.21.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

離職後、最初にハローワークで求職を申し込んだ日から通算した失業日数を使い、各日の終了時に確認します。給付制限期間や振込日は別です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobwait-seven)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobwait-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobwait-invalid)
- 出典付きの例　[申込日から通算7日目の終了時](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobwait-seven)　[参照資料](https://www.hellowork.mhlw.go.jp/help/question05.html)
- 生成方法　通算0〜1461日。初日と7日満了の残り日数を確認。
- 各区分の件数と先頭の入力　[条件を満たす 1,455](https://muratataturo.github.io/japan-law-as-code/#probe/jobwait/8)　[条件に届かない 7](https://muratataturo.github.io/japan-law-as-code/#probe/jobwait/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobwait/1463)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/jobwait/1464)
- Lean 照合 1,462 回　[wait_exact](../proofs/JapanLaw.lean#L864)

### jobdays

**基本手当の所定給付日数**　[実装](../src/rules/insurance.ts#L649)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.22.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

65歳未満の受給資格者の離職時年齢と算定基礎期間の満年数を使います。離職理由・就職困難者の認定、延長給付、実際に受給できる期間は扱いません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdays-twenty)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdays-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdays-invalid)
- 出典付きの例　[一般の離職で20年](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdays-twenty)　[参照資料](https://www.hellowork.mhlw.go.jp/insurance/insurance_benefitdays.html)
- 生成方法　給付日数の公表表を年数ごとに転置。離職区分3種、年齢0〜130歳、年数0〜65年を走査。
- 各区分の件数と先頭の入力　[計算結果 3,975](https://muratataturo.github.io/japan-law-as-code/#probe/jobdays/2971)　[個別確認 15,529](https://muratataturo.github.io/japan-law-as-code/#probe/jobdays/1)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobdays/25940)　[入力エラー 6,446](https://muratataturo.github.io/japan-law-as-code/#probe/jobdays/4)
- Lean 照合 3,975 回　[ordinary_days_monotone](../proofs/JapanLaw.lean#L885)　[jobdays_limits](../proofs/JapanLaw.lean#L891)

### jobsenior

**高年齢求職者給付金**　[実装](../src/rules/insurance.ts#L725)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.37_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

高年齢被保険者で離職前1年に通算6か月以上などの受給資格を確認済みの方について、一時金の算定日数を確認します。日額の決定は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobsenior-year)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobsenior-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobsenior-invalid)
- 出典付きの例　[1年以上で受給期限まで余裕あり](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobsenior-year)　[参照資料](https://jsite.mhlw.go.jp/oita-roudoukyoku/content/contents/001051200.pdf#page=2)
- 生成方法　算定基礎期間6〜120か月で、受給期限までの全日数を上限と比較。
- 各区分の件数と先頭の入力　[計算結果 42,090](https://muratataturo.github.io/japan-law-as-code/#probe/jobsenior/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jobsenior/42091)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/jobsenior/42092)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/jobsenior/42093)
- Lean 照合 15,738 回　[senior_cap](../proofs/JapanLaw.lean#L908)

### penrelief

**国民年金の免除と所得の審査対象**　[実装](../src/rules/pension-relief.ts#L60)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.90.1)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

国民年金の第1号の保険料についての申請です。法定免除・産前産後の免除、厚生年金、国保料の軽減とは扱いが異なります。 2024年4月～2027年3月分の申請先の目安です。所得額、資格の期間や証明書類の審査、免除の決定は行いません。

- 公開ログ 30件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/penrelief-single)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/penrelief-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/penrelief-bad)
- 出典付きの例　[20代・配偶者なしで本人が世帯主、離職票あり](https://muratataturo.github.io/japan-law-as-code/#logs/public/penrelief-single)　[参照資料](https://www.nenkin.go.jp/service/kokunen/menjo/20150428.html)
- 生成方法　加入と支払の6区分、年齢4区分、世帯5区分、失業資料4区分を未入力も含めて直積。別の世帯主の所得は納付猶予で除外。変更前の不要な情報を含む組み合わせも検査。
- 各区分の件数と先頭の入力　[条件に届かない 3](https://muratataturo.github.io/japan-law-as-code/#probe/penrelief/450)　[計算結果 39](https://muratataturo.github.io/japan-law-as-code/#probe/penrelief/1)　[個別確認 18](https://muratataturo.github.io/japan-law-as-code/#probe/penrelief/4)　[情報不足 241](https://muratataturo.github.io/japan-law-as-code/#probe/penrelief/5)　[入力エラー 762](https://muratataturo.github.io/japan-law-as-code/#probe/penrelief/21)
- Lean 照合 88 回　[pen_both_iff](../proofs/JapanLaw.lean#L5951)　[pen_older_iff](../proofs/JapanLaw.lean#L5957)　[pen_student_iff](../proofs/JapanLaw.lean#L5963)　[pen_exclusions](../proofs/JapanLaw.lean#L5969)　[pen_unclear](../proofs/JapanLaw.lean#L5975)　[pen_student_alone](../proofs/JapanLaw.lean#L5980)　[pen_who_fixed](../proofs/JapanLaw.lean#L5983)　[pen_no_head](../proofs/JapanLaw.lean#L5986)　[pen_spouse](../proofs/JapanLaw.lean#L5991)　[pen_wait_iff](../proofs/JapanLaw.lean#L5994)

### penwindow

**失業による国民年金の特例期間**　[実装](../src/rules/pension-relief.ts#L307)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pensionRules.77_7.1)　[e-Gov](https://laws.e-gov.go.jp/law/335M50000100012/20261001_508M60000100121)　[一覧へ](#ルールから探す)

2023～2028年に離職した場合。失業の事実が確認され、保険料の納付が困難な場合の期間の上限です。加入・在学期間や納付の有無、過去分の申請期限、実際に承認される月は別に確認します。

- 公開ログ 26件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/penwindow-jan)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/penwindow-empty)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/penwindow-impossible)
- 出典付きの例　[1月中旬の離職・失業した月の前月は前年12月](https://muratataturo.github.io/japan-law-as-code/#logs/public/penwindow-jan)　[参照資料](https://www.nenkin.go.jp/service/pamphlet/kokuminnenkin.files/LN07.pdf#page=1)
- 生成方法　2022～2029年の各月の1～31日を全て試す。月末の場合だけ離職月を初月にし、失業年の翌々年まで1か月ずつ進めて申請年度の数と総月数を集計。
- 各区分の件数と先頭の入力　[計算結果 4,384](https://muratataturo.github.io/japan-law-as-code/#probe/penwindow/1117)　[個別確認 1,461](https://muratataturo.github.io/japan-law-as-code/#probe/penwindow/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/penwindow/8930)　[入力エラー 3,090](https://muratataturo.github.io/japan-law-as-code/#probe/penwindow/3)
- Lean 照合 4,384 回　[pen_last_day](../proofs/JapanLaw.lean#L6042)　[pen_before_last](../proofs/JapanLaw.lean#L6045)　[pen_end_year](../proofs/JapanLaw.lean#L6049)　[pen_end_request](../proofs/JapanLaw.lean#L6053)　[pen_span_regular](../proofs/JapanLaw.lean#L6057)　[pen_span_study](../proofs/JapanLaw.lean#L6062)　[pen_extra_quarter](../proofs/JapanLaw.lean#L6067)　[pen_cross_december](../proofs/JapanLaw.lean#L6072)　[pen_two_or_three](../proofs/JapanLaw.lean#L6077)　[pen_third_request](../proofs/JapanLaw.lean#L6081)

### penyear

**国民年金の免除等の年度と所得の年**　[実装](../src/rules/pension-relief.ts#L248)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pensionRules.77_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335M50000100012/20261001_508M60000100121)　[一覧へ](#ルールから探す)

国民年金の2024年3月～2027年6月分について、通常の申請書の年度と審査する所得の年を確認します。各月の申請期限や特例の可否は別に確認します。

- 公開ログ 21件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/penyear-begin)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/penyear-unknown)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/penyear-bad)
- 出典付きの例　[2024年3月分・一般の審査は2022年の所得](https://muratataturo.github.io/japan-law-as-code/#logs/public/penyear-begin)　[参照資料](https://www.nenkin.go.jp/service/kokunen/menjo/20150402-01.html)
- 生成方法　免除・猶予と学生納付特例で異なる年度表を2022～2029年の全月全日候補と照合。年度の初日と末日、参照する前年を検査。
- 各区分の件数と先頭の入力　[計算結果 2,434](https://muratataturo.github.io/japan-law-as-code/#probe/penyear/2419)　[個別確認 3,411](https://muratataturo.github.io/japan-law-as-code/#probe/penyear/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/penyear/8930)　[入力エラー 3,090](https://muratataturo.github.io/japan-law-as-code/#probe/penyear/3)
- Lean 照合 2,434 回　[pen_year_contains](../proofs/JapanLaw.lean#L6004)　[pen_income_preceding](../proofs/JapanLaw.lean#L6009)　[pen_same_request](../proofs/JapanLaw.lean#L6014)　[pen_income_next_year](../proofs/JapanLaw.lean#L6020)　[pen_spring_split](../proofs/JapanLaw.lean#L6025)　[pen_rest_aligned](../proofs/JapanLaw.lean#L6030)

### penlimit

**国民年金の免除等の申請期限**　[実装](../src/rules/pension-relief.ts#L380)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.102.4)　[e-Gov](https://laws.e-gov.go.jp/law/334AC0000000141/20261001_507AC0000000074)　[一覧へ](#ルールから探す)

令和8年度に期限が来る、2024年3月～2025年2月分の未納付の第1号保険料を扱います。免除、納付猶予、学生納付特例について窓口・郵送で受理される日を示します。電子申請の締切時刻、追納・口座振替、時効の更新や例外は別に確認してください。

- 公開ログ 20件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/penlimit-202403)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/penlimit-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/penlimit-bad)
- 出典付きの例　[2024年3月分・納付期限の2年後までに受理](https://muratataturo.github.io/japan-law-as-code/#logs/public/penlimit-202403)　[参照資料](https://www.nenkin.go.jp/service/kokunen/menjo/20150402-01.html)
- 生成方法　年金機構の表と別に、土日・振替休日・年末年始を除いて納付期限を翌営業日へ、窓口と郵送の受理期限を直前の営業日へ移す。対象月中の全日候補で同じ日になるか照合。
- 各区分の件数と先頭の入力　[計算結果 365](https://muratataturo.github.io/japan-law-as-code/#probe/penlimit/807)　[個別確認 2,557](https://muratataturo.github.io/japan-law-as-code/#probe/penlimit/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/penlimit/2977)　[入力エラー 58](https://muratataturo.github.io/japan-law-as-code/#probe/penlimit/60)
- Lean 照合 365 回　[pen_receipt_latest](../proofs/JapanLaw.lean#L6089)　[pen_closed_advance](../proofs/JapanLaw.lean#L6098)　[pen_open_same_day](../proofs/JapanLaw.lean#L6106)

### jobdaily

**雇用保険の基本手当日額**　[実装](../src/rules/basic-benefit.ts#L194)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.16.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

2026年8月改定の1日分の試算です。受給資格・給付日数・失業認定・就労収入による減額は別に確認します。65歳以上では高年齢求職者給付金の計算用の日額相当額です。離職票で確認した最後の完全な6賃金月が対象です。各月が満1か月で賃金支払基礎日数11日以上の通常例を扱います。臨時の賃金や3か月を超える期間ごとの賞与などを除きます。

- 公開ログ 54件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdaily-mhlw)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdaily-no-age)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdaily-zero)
- 出典付きの例　[厚生労働省の公表例　離職時29歳・賃金日額17,000円](https://muratataturo.github.io/japan-law-as-code/#logs/public/jobdaily-mhlw)　[参照資料](https://www.mhlw.go.jp/content/001726934.pdf#page=1)
- 生成方法　年齢区分の両端で賃金日額を1円ずつ走査。区間両端の給付率から内挿し、60〜64歳はもう一つの式とも比較する。月給・日給・月給と日給の混合、労働日数、端数と入力誤りをBigIntで検査
- 各区分の件数と先頭の入力　[計算結果 151,520](https://muratataturo.github.io/japan-law-as-code/#probe/jobdaily/1)　[個別確認 618](https://muratataturo.github.io/japan-law-as-code/#probe/jobdaily/151617)　[情報不足 29](https://muratataturo.github.io/japan-law-as-code/#probe/jobdaily/18412)　[入力エラー 114](https://muratataturo.github.io/japan-law-as-code/#probe/jobdaily/18402)
- Lean 照合 146,772 回　[eb_limit_age](../proofs/JapanLaw.lean#L4936)　[eb_no_below_min](../proofs/JapanLaw.lean#L4939)　[eb_no_above_max](../proofs/JapanLaw.lean#L4943)　[eb_wage_mono](../proofs/JapanLaw.lean#L4945)　[eb_stable](../proofs/JapanLaw.lean#L4948)　[eb_low](../proofs/JapanLaw.lean#L4952)　[eb_ceiling](../proofs/JapanLaw.lean#L4958)　[eb_normal_equation](../proofs/JapanLaw.lean#L4962)　[eb_first_equation](../proofs/JapanLaw.lean#L4966)　[eb_second_equation](../proofs/JapanLaw.lean#L4970)　[eb_round_later](../proofs/JapanLaw.lean#L4973)　[eb_crossover_identity](../proofs/JapanLaw.lean#L4977)　[eb_first_below](../proofs/JapanLaw.lean#L4983)　[eb_second_below](../proofs/JapanLaw.lean#L4989)　[eb_lower_start](../proofs/JapanLaw.lean#L4995)　[eb_upper_meet](../proofs/JapanLaw.lean#L5002)　[eb_normal_meet](../proofs/JapanLaw.lean#L5003)　[eb_one_off](../proofs/JapanLaw.lean#L5004)　[eb_six_floor](../proofs/JapanLaw.lean#L5009)　[eb_month_floor](../proofs/JapanLaw.lean#L5012)　[eb_guarantee](../proofs/JapanLaw.lean#L5015)　[eb_proportion](../proofs/JapanLaw.lean#L5019)　[eb_yen_interval](../proofs/JapanLaw.lean#L5023)　[eb_examples](../proofs/JapanLaw.lean#L5026)　[eb_hourly_example](../proofs/JapanLaw.lean#L5028)

### rejob

**再就職手当の金額と支給率**　[実装](../src/rules/reemployment.ts#L42)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.56_3.3)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

2026年8月改定後、離職時65歳未満の一般の基本手当の受給資格者が雇用される場合です。延長給付分や起業は含めません。待期後の就職、前職との関係、紹介の要否、内定時期、1年を超える雇用見込み、保険加入や過去3年の受給歴など、残日数以外の要件を満たす前提です。支給はハローワークが判断します。

- 公開ログ 44件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/rejob-nara-90)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/rejob-no-age)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/rejob-too-many)
- 出典付きの例　[公表例①　待期後に90日残して就職](https://muratataturo.github.io/japan-law-as-code/#logs/public/rejob-nara-90)　[参照資料](https://jsite.mhlw.go.jp/nara-roudoukyoku/content/contents/002882421.pdf#page=4)
- 生成方法　奈良労働局の所定給付日数10行と各行の残日数を1日ずつ検査。支給率の前後、4つの年齢区分、2つの上限と1円単位の端数を表と整数演算で照合
- 各区分の件数と先頭の入力　[条件に届かない 1,500](https://muratataturo.github.io/japan-law-as-code/#probe/rejob/1)　[計算結果 102,680](https://muratataturo.github.io/japan-law-as-code/#probe/rejob/61)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/rejob/128622)　[情報不足 3,025](https://muratataturo.github.io/japan-law-as-code/#probe/rejob/62)　[入力エラー 21,441](https://muratataturo.github.io/japan-law-as-code/#probe/rejob/68)
- Lean 照合 63,283 回　[re_below](../proofs/JapanLaw.lean#L4837)　[re_medium](../proofs/JapanLaw.lean#L4842)　[re_upper](../proofs/JapanLaw.lean#L4847)　[re_one_third](../proofs/JapanLaw.lean#L4852)　[re_two_thirds](../proofs/JapanLaw.lean#L4855)　[re_one_short](../proofs/JapanLaw.lean#L4858)　[re_high_short](../proofs/JapanLaw.lean#L4861)　[re_tier_mono](../proofs/JapanLaw.lean#L4864)　[re_under_cap](../proofs/JapanLaw.lean#L4867)　[re_age_bracket](../proofs/JapanLaw.lean#L4870)　[re_age_free](../proofs/JapanLaw.lean#L4873)　[re_age_matters](../proofs/JapanLaw.lean#L4876)　[re_under_same](../proofs/JapanLaw.lean#L4879)　[re_daily_mono](../proofs/JapanLaw.lean#L4883)　[re_floor](../proofs/JapanLaw.lean#L4886)　[re_mono](../proofs/JapanLaw.lean#L4892)　[re_yen_mono](../proofs/JapanLaw.lean#L4895)　[re_nara_first](../proofs/JapanLaw.lean#L4898)　[re_nara_second](../proofs/JapanLaw.lean#L4902)　[re_nara_third](../proofs/JapanLaw.lean#L4906)　[re_carry](../proofs/JapanLaw.lean#L4910)　[re_senior](../proofs/JapanLaw.lean#L4911)

### standardpay

**健康保険の標準報酬月額**　[実装](../src/rules/medical.ts#L155)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.40.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC0000000070/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

健康保険の算定対象の報酬月額を等級表に当てはめます。給与明細からの算定、定時決定・随時改定の可否や厚生年金は含めません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/standardpay-nenkin)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/standardpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/standardpay-invalid)
- 出典付きの例　[報酬月額20万円を健康保険の等級に当てはめる](https://muratataturo.github.io/japan-law-as-code/#logs/public/standardpay-nenkin)　[参照資料](https://www.nenkin.go.jp/service/learn/seidosetsumei.files/shinshakai2026.pdf#page=8)
- 生成方法　保存した健康保険法40条の表を読み、全50等級の両端とその内側、標準額を照合。
- 各区分の件数と先頭の入力　[計算結果 250](https://muratataturo.github.io/japan-law-as-code/#probe/standardpay/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/standardpay/251)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/standardpay/252)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/standardpay/253)
- Lean 照合 147 回　[health_grade_order](../proofs/JapanLaw.lean#L918)

### sick

**傷病手当金の待期と金額**　[実装](../src/rules/medical.ts#L227)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.99.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC0000000070/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

健康保険本人の初回の連続休業。業務外の傷病による労務不能、同じ保険者で12か月以上、支給対象日は無報酬。中断、退職後、年金・出産手当金等との併給や通算上限にかかる場合を除きます。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sick-daily)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sick-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sick-invalid)
- 出典付きの例　[標準報酬の平均17万円。初回に10日連続で休む](https://muratataturo.github.io/japan-law-as-code/#logs/public/sick-daily)　[参照資料](https://www.kyoukaikenpo.or.jp/benefit/injury_and_sickness_allowance/index.html)
- 生成方法　連続1〜365日と50等級の日額。10円丸めの全折返し点で直前・直後を含めて検査。
- 各区分の件数と先頭の入力　[条件に届かない 150](https://muratataturo.github.io/japan-law-as-code/#probe/sick/1)　[計算結果 31,420](https://muratataturo.github.io/japan-law-as-code/#probe/sick/4)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/sick/31571)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/sick/31572)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/sick/31573)
- Lean 照合 27,006 回　[allowance_half_up](../proofs/JapanLaw.lean#L931)　[paid_absence](../proofs/JapanLaw.lean#L939)

### maternity

**出産手当金の期間と金額**　[実装](../src/rules/medical.ts#L292)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.102.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC0000000070/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

健康保険本人で支給要件を満たす出産。支給開始月まで12か月以上継続加入し、法定の全期間を出産のために無給で休んだ例です。出産日は産前に含めます。休業が一部のみ、退職後や他給付との調整は別途確認します。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/maternity-due)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/maternity-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/maternity-mismatch)
- 出典付きの例　[予定日どおりの単胎で全期間休業](https://muratataturo.github.io/japan-law-as-code/#logs/public/maternity-due)　[参照資料](https://www.kyoukaikenpo.or.jp/benefit/childbirth/001/)
- 生成方法　予定日と出産日の差を前後で変え、単胎・多胎の期間を両端の日付から数え直す。
- 各区分の件数と先頭の入力　[計算結果 8,160](https://muratataturo.github.io/japan-law-as-code/#probe/maternity/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/maternity/8161)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/maternity/8162)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/maternity/8163)
- Lean 照合 802 回　[allowance_half_up](../proofs/JapanLaw.lean#L931)　[maternity_interval](../proofs/JapanLaw.lean#L950)

### baby

**出産育児一時金**　[実装](../src/rules/medical.ts#L360)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.101.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC0000000070/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

協会けんぽの本人・被扶養者で妊娠85日以降の出産。2023年4月以降の額で、全員が同じ支給区分の例です。多胎では胎児数分。実際の窓口負担、直接支払後の差額や他の保険者独自の給付は含めません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/baby-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/baby-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/baby-invalid)
- 出典付きの例　[制度加入施設・22週以降の出産](https://muratataturo.github.io/japan-law-as-code/#logs/public/baby-one)　[参照資料](https://www.kyoukaikenpo.or.jp/benefit/childbirth/002/index.html)
- 生成方法　1〜10児、加算あり・なし。一人当たりの公表額を積算。
- 各区分の件数と先頭の入力　[計算結果 20](https://muratataturo.github.io/japan-law-as-code/#probe/baby/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/baby/21)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/baby/22)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/baby/23)
- Lean 照合 20 回　[birth_supplement](../proofs/JapanLaw.lean#L959)

### benefitlimit

**健康保険給付の請求時効**　[実装](../src/rules/medical.ts#L410)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.193.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC0000000070/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

協会けんぽの通常の時効について2年の暦上の末日を示します。傷病手当金・出産手当金は日ごとに確認します。末日の休日・到達時刻、やむを得ない事情・時効の更新などの最終判断は保険者にご確認ください。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitlimit-rest)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitlimit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitlimit-invalid)
- 出典付きの例　[傷病手当金の労務不能日ごとに計算](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitlimit-rest)　[参照資料](https://www.kyoukaikenpo.or.jp/faq/benefit/001/index.html)
- 生成方法　2000〜2032年の各日で、翌日起算と診療月翌月起算の違い、2年後のうるう日付近を検査。
- 各区分の件数と先頭の入力　[計算結果 48,216](https://muratataturo.github.io/japan-law-as-code/#probe/benefitlimit/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/benefitlimit/48217)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/benefitlimit/48218)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/benefitlimit/48219)
- Lean 照合 3,654 回　[reimbursement_difference](../proofs/JapanLaw.lean#L967)

### voluntary

**健康保険の任意継続**　[実装](../src/rules/medical.ts#L471)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.37.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC0000000070/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

協会けんぽを退職日の翌日から任意継続する場合の加入歴と申出期限です。船員保険・後期高齢者医療等を除きます。休日は土日祝と確認済みの2026年末〜2027年始を考慮し、臨時休業は含めません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/voluntary-two)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/voluntary-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/voluntary-invalid)
- 出典付きの例　[継続加入2か月。9月末で退職](https://muratataturo.github.io/japan-law-as-code/#logs/public/voluntary-two)　[参照資料](https://www.kyoukaikenpo.or.jp/benefit/voluntary_continuation/index.html)
- 生成方法　2026年の全退職日。加入期間と、内閣府休日・土日・協会けんぽ公表の年末年始を除く最初の受付日を照合。
- 各区分の件数と先頭の入力　[条件に届かない 730](https://muratataturo.github.io/japan-law-as-code/#probe/voluntary/1)　[計算結果 1,460](https://muratataturo.github.io/japan-law-as-code/#probe/voluntary/3)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/voluntary/2191)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/voluntary/2192)　[入力エラー 10](https://muratataturo.github.io/japan-law-as-code/#probe/voluntary/2193)
- Lean 照合 365 回　[alternatives_after_exit](../proofs/JapanLaw.lean#L974)

### nhi

**退職後の国保加入の届出**　[実装](../src/rules/medical.ts#L561)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealthRules.3.1)　[e-Gov](https://laws.e-gov.go.jp/law/333M50000100053/20261112_508M60000100153)　[一覧へ](#ルールから探す)

退職翌日に勤務先の資格を失い、市町村国保に入る居住者。世帯主の届出の14日目を数えます。国保組合、転居、自治体独自の受付や閉庁日の扱いは別に確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhi-lost)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhi-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhi-invalid)
- 出典付きの例　[9月末で退職して市の国民健康保険へ](https://muratataturo.github.io/japan-law-as-code/#logs/public/nhi-lost)　[参照資料](https://www.city.yokohama.lg.jp/faq/kukyoku/kenko/hoken-nenkin/20211014092646834.html)
- 生成方法　2000〜2032年の退職翌日と当日を含む14日目を月末・年末をまたいで照合。
- 各区分の件数と先頭の入力　[計算結果 12,054](https://muratataturo.github.io/japan-law-as-code/#probe/nhi/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/nhi/12055)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/nhi/12056)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/nhi/12057)
- Lean 照合 365 回　[alternatives_after_exit](../proofs/JapanLaw.lean#L974)　[nhi_bridge_retirement](../proofs/JapanLaw.lean#L3693)

### copay

**75歳未満の医療費の負担割合**　[実装](../src/rules/medical.ts#L614)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nationalHealth.42.1)　[e-Gov](https://laws.e-gov.go.jp/law/333AC0000000192/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

市町村国保と健康保険の通常の保険診療の割合。75歳未満で後期高齢者医療の対象ではない場合です。所得区分は既に判定されたものを使い、子ども医療費助成・公費・高額療養費・端数処理を含めません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/copay-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/copay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/copay-contradiction)
- 出典付きの例　[1日生まれで70歳の誕生月から変更](https://muratataturo.github.io/japan-law-as-code/#logs/public/copay-first)　[参照資料](https://www.city.inzai.lg.jp/0000019939.html)
- 生成方法　1996〜2004年の全誕生日で、就学、70歳の区分変更、75歳の移行前後。一般と現役並みを区別。
- 各区分の件数と先頭の入力　[計算結果 23,016](https://muratataturo.github.io/japan-law-as-code/#probe/copay/1)　[個別確認 6,577](https://muratataturo.github.io/japan-law-as-code/#probe/copay/11)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/copay/39458)　[入力エラー 9,873](https://muratataturo.github.io/japan-law-as-code/#probe/copay/2)
- Lean 照合 7,308 回　[copay_income_group](../proofs/JapanLaw.lean#L984)　[april_first_special](../proofs/JapanLaw.lean#L1038)

### seniorcover

**後期高齢者医療の加入年齢**　[実装](../src/rules/medical.ts#L692)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/seniorHealth.50.1)　[e-Gov](https://laws.e-gov.go.jp/law/357AC0000000080/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

広域連合の区域内に住所があり適用除外がない例。65〜74歳の障害による加入は広域連合の認定が必要です。障害の程度は判定しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/seniorcover-birthday)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/seniorcover-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/seniorcover-conflict)
- 出典付きの例　[75歳になり後期高齢者医療に加入](https://muratataturo.github.io/japan-law-as-code/#logs/public/seniorcover-birthday)　[参照資料](https://www.city.setagaya.lg.jp/02060/334.html)
- 生成方法　0〜130歳、通常と広域連合による認定あり。65歳未満との矛盾を分離。
- 各区分の件数と先頭の入力　[条件を満たす 122](https://muratataturo.github.io/japan-law-as-code/#probe/seniorcover/132)　[条件に届かない 75](https://muratataturo.github.io/japan-law-as-code/#probe/seniorcover/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/seniorcover/263)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/seniorcover/264)　[入力エラー 72](https://muratataturo.github.io/japan-law-as-code/#probe/seniorcover/2)
- Lean 照合 197 回　[recognized_only](../proofs/JapanLaw.lean#L994)

### seniorrate

**後期高齢者医療の窓口負担**　[実装](../src/rules/medical.ts#L734)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/seniorHealth.67.1)　[e-Gov](https://laws.e-gov.go.jp/law/357AC0000000080/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

後期高齢者医療に加入済みで広域連合が判定した所得区分から、保険診療の原則割合だけを示します。所得区分の推定、入院時の食事代、上限や公費負担を含めません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/seniorrate-ordinary)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/seniorrate-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/seniorrate-invalid)
- 出典付きの例　[一般Ⅱの区分と判定済み](https://muratataturo.github.io/japan-law-as-code/#logs/public/seniorrate-middle)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/newpage_21060.html)
- 生成方法　所得区分の全選択肢と、未判定時の保留。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/seniorrate/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/seniorrate/4)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/seniorrate/5)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/seniorrate/6)
- Lean 照合 3 回　[elder_share_order](../proofs/JapanLaw.lean#L1000)

### carecover

**介護保険の加入区分**　[実装](../src/rules/medical.ts#L768)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/nursingInsurance.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/409AC0000000123/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

市区町村に住所がある人の通常の被保険者区分を扱います。保険料の徴収開始月、要介護認定やサービスの利用条件は別です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/carecover-forty)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/carecover-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/carecover-invalid)
- 出典付きの例　[医療保険に加入して40歳](https://muratataturo.github.io/japan-law-as-code/#logs/public/carecover-forty)　[参照資料](https://www.city.saitama.lg.jp/faq/001/002/003/p110223.html)
- 生成方法　0〜130歳の年齢と医療保険の有無を総当たり。
- 各区分の件数と先頭の入力　[計算結果 262](https://muratataturo.github.io/japan-law-as-code/#probe/carecover/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/carecover/263)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/carecover/264)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/carecover/265)
- Lean 照合 262 回　[care_band](../proofs/JapanLaw.lean#L1009)

### childamount

**児童手当の月額**　[実装](../src/rules/medical.ts#L813)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.6.1)　[e-Gov](https://laws.e-gov.go.jp/law/346AC0000000073/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

2024年10月分以降の通常の個人受給。出生順で数え、認定された年長のきょうだいも多子加算の順位に含めます。支給額が変わる月は認定済みの区分で入力してください。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childamount-two)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childamount-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childamount-invalid)
- 出典付きの例　[3歳未満と3歳以上が1人ずつ](https://muratataturo.github.io/japan-law-as-code/#logs/public/childamount-two)　[参照資料](https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai/)
- 生成方法　3つの人数を0〜30人まで総当たり。年長順に一人ずつ第何子かを数え、月額を合算。
- 各区分の件数と先頭の入力　[計算結果 29,791](https://muratataturo.github.io/japan-law-as-code/#probe/childamount/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/childamount/29792)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/childamount/29793)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/childamount/29794)
- Lean 照合 29,791 回　[counted_once](../proofs/JapanLaw.lean#L1025)　[child_amount_increment](../proofs/JapanLaw.lean#L1031)　[sibling_changes_total](../proofs/JapanLaw.lean#L3774)

### childage

**児童手当の年齢の区切り**　[実装](../src/rules/medical.ts#L876)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.3.1)　[e-Gov](https://laws.e-gov.go.jp/law/346AC0000000073/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

通常の個人受給について、現行法で生年月日から年齢の区切りだけを示します。将来の制度や受給資格を保証しません。第3子以降の額は3歳で変わりません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childage-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childage-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childage-invalid)
- 出典付きの例　[4月1日生まれの最終月](https://muratataturo.github.io/japan-law-as-code/#logs/public/childage-first)　[参照資料](https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai/)
- 生成方法　2000〜2032年の全誕生日。4月1日と2日、初日と月末、うるう日の区切りを含む。
- 各区分の件数と先頭の入力　[計算結果 12,054](https://muratataturo.github.io/japan-law-as-code/#probe/childage/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/childage/12055)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/childage/12056)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/childage/12057)
- Lean 照合 1,827 回　[april_first_special](../proofs/JapanLaw.lean#L1038)

### childrequest

**児童手当の申請と開始月**　[実装](../src/rules/medical.ts#L935)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.8.2)　[e-Gov](https://laws.e-gov.go.jp/law/346AC0000000073/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

出生や転入に伴う通常の新規認定請求。出生日または前住所地の転出予定日と受理日を使います。現行制度で、やむを得ない事情や窓口の休日調整がなく、継続して資格がある場合の開始月です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childrequest-fifteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childrequest-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childrequest-before)
- 出典付きの例　[3月末の出生。翌日から15日目に受理](https://muratataturo.github.io/japan-law-as-code/#logs/public/childrequest-fifteen)　[参照資料](https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai/)
- 生成方法　2025〜2028年の全事由日で、前日〜35日後に請求。出生と転出予定日の両方で月またぎの15日特例を検査。
- 各区分の件数と先頭の入力　[計算結果 105,192](https://muratataturo.github.io/japan-law-as-code/#probe/childrequest/3)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/childrequest/108115)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/childrequest/108116)　[入力エラー 2,931](https://muratataturo.github.io/japan-law-as-code/#probe/childrequest/1)
- Lean 照合 46,115 回　[filing_last_day](../proofs/JapanLaw.lean#L1046)

### childmonth

**児童手当の支払月**　[実装](../src/rules/medical.ts#L993)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childPay.8.4)　[e-Gov](https://laws.e-gov.go.jp/law/346AC0000000073/20250601_504AC0000000068)　[一覧へ](#ルールから探す)

2024年10月分以降の通常の定期払い。未払分、初回、資格消滅等の例外を除きます。各自治体の具体的な振込日は含めません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childmonth-even)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childmonth-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childmonth-invalid)
- 出典付きの例　[12月分は翌年2月払い](https://muratataturo.github.io/japan-law-as-code/#logs/public/childmonth-even)　[参照資料](https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai/)
- 生成方法　2024年10月から2200年12月までの全月。偶数月の支払いから逆算した2か月の範囲で照合。
- 各区分の件数と先頭の入力　[計算結果 2,115](https://muratataturo.github.io/japan-law-as-code/#probe/childmonth/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/childmonth/2116)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/childmonth/2117)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/childmonth/2118)
- Lean 照合 303 回　[child_payment_adjacent](../proofs/JapanLaw.lean#L1051)

### renounce

**相続放棄の熟慮期間**　[実装](../src/rules/succession.ts#L88)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.915.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

成年の相続人の通常の3か月。放棄が受理されるかや単純承認の成否は判断しません。現行制度の通常の期間を計算します。制度改正前、起算時刻が午前0時、特別な延長などは別に確認してください。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/renounce-jan)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/renounce-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/renounce-invalid)
- 出典付きの例　[年明けに自分が相続人だと知る](https://muratataturo.github.io/japan-law-as-code/#logs/public/renounce-jan)　[参照資料](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_13/index.html)
- 生成方法　2019年7月〜2029年末の全ての日に知った場合の3か月。日付をうるう年規則から列挙し、月末から月末、他は翌月以降の同日と月末の早い方を使って検算。
- 各区分の件数と先頭の入力　[計算結果 3,837](https://muratataturo.github.io/japan-law-as-code/#probe/renounce/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/renounce/3838)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/renounce/3839)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/renounce/3840)
- Lean 照合 2,191 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[successive_windows](../proofs/JapanLaw.lean#L1061)

### legitime

**遺留分侵害額請求の期間**　[実装](../src/rules/succession.ts#L141)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.1048.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

2019年7月1日以後に開始した相続の期間の比較。請求権や時効消滅の成否、侵害額は判定しません。現行制度の通常の期間を計算します。制度改正前、起算時刻が午前0時、特別な延長などは別に確認してください。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/legitime-short)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/legitime-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/legitime-order)
- 出典付きの例　[相続の翌年に侵害を知る](https://muratataturo.github.io/japan-law-as-code/#logs/public/legitime-short)　[参照資料](https://www.courts.go.jp/saiban/syurui/syurui_kazi/lkazi_07_26/index.html)
- 生成方法　2019年7月〜2029年末の開始日ごとに、前日から10年後までの認識日を抽出。1年と10年の先後と一致を照合。日付をうるう年規則から列挙し、月末から月末、他は翌月以降の同日と月末の早い方を使って検算。
- 各区分の件数と先頭の入力　[計算結果 34,533](https://muratataturo.github.io/japan-law-as-code/#probe/legitime/2)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/legitime/38371)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/legitime/38373)　[入力エラー 3,846](https://muratataturo.github.io/japan-law-as-code/#probe/legitime/1)
- Lean 照合 10,955 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[both_claim_limits](../proofs/JapanLaw.lean#L1069)　[fixed_claim_ceiling](../proofs/JapanLaw.lean#L1074)

### lastreturn

**準確定申告期限**　[実装](../src/rules/succession.ts#L227)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.125.1)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

居住者の死亡年分と、前年分の申告期限までに未申告で死亡した場合の前年分。国内の通常の申告・納付期限。申告が必要かは別途確認してください。特別な延長、出国・住所移転に伴う期限、還付申告は扱いません。休日表は2022〜2027年。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lastreturn-jan)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lastreturn-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lastreturn-invalid)
- 出典付きの例　[年の中途に亡くなった居住者](https://muratataturo.github.io/japan-law-as-code/#logs/public/lastreturn-apr)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2022.htm)
- 生成方法　2019年7月〜2029年末の各日で申告と納付の期限を検査。日付をうるう年規則から列挙し、月末から月末、他は翌月以降の同日と月末の早い方を使って検算。2022〜2027年の内閣府の休日データ、曜日と年末年始から繰延べを照合。
- 各区分の件数と先頭の入力　[計算結果 2,188](https://muratataturo.github.io/japan-law-as-code/#probe/lastreturn/794)　[個別確認 1,650](https://muratataturo.github.io/japan-law-as-code/#probe/lastreturn/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/lastreturn/3839)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/lastreturn/3840)
- Lean 照合 2,556 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[firstOpen_minimal](../proofs/JapanLaw.lean#L451)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L472)　[successive_windows](../proofs/JapanLaw.lean#L1061)

### estatefile

**相続税の申告期限**　[実装](../src/rules/succession.ts#L227)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.27.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

相続人本人が相続で取得した場合。国内の通常の申告・納付期限。申告が必要かは別途確認してください。特別な延長、出国・住所移転に伴う期限、還付申告は扱いません。休日表は2022〜2027年。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/estatefile-nta)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/estatefile-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/estatefile-invalid)
- 出典付きの例　[国税庁の例に沿って1月6日に知った場合](https://muratataturo.github.io/japan-law-as-code/#logs/public/estatefile-nta)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4205.htm)
- 生成方法　2019年7月〜2029年末の各日で申告と納付の期限を検査。日付をうるう年規則から列挙し、月末から月末、他は翌月以降の同日と月末の早い方を使って検算。2022〜2027年の内閣府の休日データ、曜日と年末年始から繰延べを照合。
- 各区分の件数と先頭の入力　[計算結果 2,190](https://muratataturo.github.io/japan-law-as-code/#probe/estatefile/610)　[個別確認 1,648](https://muratataturo.github.io/japan-law-as-code/#probe/estatefile/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/estatefile/3839)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/estatefile/3840)
- Lean 照合 2,556 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[firstOpen_minimal](../proofs/JapanLaw.lean#L451)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L472)　[successive_windows](../proofs/JapanLaw.lean#L1061)

### giftfile

**贈与税の申告期間**　[実装](../src/rules/succession.ts#L279)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.28.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

2021〜2026年に贈与を受けた人。国内の通常の申告・納付期限。申告が必要かは別途確認してください。特別な延長、出国・住所移転に伴う期限、還付申告は扱いません。休日表は2022〜2027年。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftfile-current)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftfile-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftfile-invalid)
- 出典付きの例　[2026年中の贈与の申告期間](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftfile-current)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4429.htm)
- 生成方法　2021〜2026年の全対象年。翌年2月1日の始期、3月15日の期限と週末の繰延べを照合。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/giftfile/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/giftfile/7)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/giftfile/8)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/giftfile/9)
- Lean 照合 6 回　[firstOpen_minimal](../proofs/JapanLaw.lean#L451)　[firstOpen_exhausted](../proofs/JapanLaw.lean#L472)　[gift_window](../proofs/JapanLaw.lean#L1082)

### landheir

**相続登記の申請期限**　[実装](../src/rules/succession.ts#L354)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/property.76_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/416AC0000000123/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

相続により所有権を取得した相続人の基本の申請義務。義務化前の取得にも対応します。午前0時の取得・特例や過料の判断を除きます。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/landheir-later)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/landheir-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/landheir-invalid)
- 出典付きの例　[義務化前から知っていた未登記の家](https://muratataturo.github.io/japan-law-as-code/#logs/public/landheir-prior)　[参照資料](https://www.city.osaka.lg.jp/zaisei/page/0000621703.html)
- 生成方法　義務化・経過措置と2つの認識日の先後を照合。2019年7月〜2029年末の各日とその前後から抽出。日付をうるう年規則から列挙し、月末から月末、他は翌月以降の同日と月末の早い方を使って検算。
- 各区分の件数と先頭の入力　[計算結果 26,859](https://muratataturo.github.io/japan-law-as-code/#probe/landheir/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/landheir/26860)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/landheir/26861)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/landheir/26862)
- Lean 照合 13,146 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[registration_transition](../proofs/JapanLaw.lean#L1093)　[registration_monotone](../proofs/JapanLaw.lean#L1098)　[both_dates_required](../proofs/JapanLaw.lean#L1103)　[registration_knowledge_order](../proofs/JapanLaw.lean#L1108)

### landdivide

**遺産分割後の追加登記**　[実装](../src/rules/succession.ts#L401)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/property.76_2.2)　[e-Gov](https://laws.e-gov.go.jp/law/416AC0000000123/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

法定相続分で登記した後にその持分を超えて取得、または相続人申告登記の申出の後に取得した場合の追加義務。通常の日中に成立した分割に限ります。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/landdivide-more)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/landdivide-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/landdivide-order)
- 出典付きの例　[法定相続分を超える所有権を取得](https://muratataturo.github.io/japan-law-as-code/#logs/public/landdivide-more)　[参照資料](https://www.city.osaka.lg.jp/zaisei/page/0000621703.html)
- 生成方法　法定相続分による登記と相続人申告登記の各場合について、2019年7月〜2029年末の分割日と施行日を照合。日付をうるう年規則から列挙し、月末から月末、他は翌月以降の同日と月末の早い方を使って検算。
- 各区分の件数と先頭の入力　[計算結果 5,938](https://muratataturo.github.io/japan-law-as-code/#probe/landdivide/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/landdivide/7675)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/landdivide/7676)　[入力エラー 1,742](https://muratataturo.github.io/japan-law-as-code/#probe/landdivide/2)
- Lean 照合 3,561 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[registration_transition](../proofs/JapanLaw.lean#L1093)　[registration_monotone](../proofs/JapanLaw.lean#L1098)

### landname

**住所・氏名の変更登記**　[実装](../src/rules/succession.ts#L451)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/property.76_5.1)　[e-Gov](https://laws.e-gov.go.jp/law/416AC0000000123/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

所有権の登記名義人の住所・氏名等の変更登記。義務化前の変更も含みます。午前0時の変更・特例や過料の判断を除きます。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/landname-prior)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/landname-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/landname-invalid)
- 出典付きの例　[住所等変更登記が義務化される前の変更](https://muratataturo.github.io/japan-law-as-code/#logs/public/landname-prior)　[参照資料](https://www.city.muroran.lg.jp/life/?content=9541)
- 生成方法　2019年7月〜2029年末の変更日について施行日前の経過措置と2年の期間を照合。日付をうるう年規則から列挙し、月末から月末、他は翌月以降の同日と月末の早い方を使って検算。
- 各区分の件数と先頭の入力　[計算結果 3,837](https://muratataturo.github.io/japan-law-as-code/#probe/landname/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/landname/3838)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/landname/3839)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/landname/3840)
- Lean 照合 2,191 回　[monthEnd_exists](../proofs/JapanLaw.lean#L400)　[monthEnd_missing](../proofs/JapanLaw.lean#L406)　[registration_transition](../proofs/JapanLaw.lean#L1093)　[registration_monotone](../proofs/JapanLaw.lean#L1098)

### movein

**転入届の期限**　[実装](../src/rules/succession.ts#L501)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.22.1)　[e-Gov](https://laws.e-gov.go.jp/law/342AC0000000081/20261024_508AC0000000066)　[一覧へ](#ルールから探す)

国内の別の市区町村から転入・通常の届出の場合。現在の制度で日中に生じた変更に限ります。閉庁日・転入の特例・過料は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/movein-apr)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/movein-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/movein-invalid)
- 出典付きの例　[別の自治体からの転入の翌日から14日](https://muratataturo.github.io/japan-law-as-code/#logs/public/movein-apr)　[参照資料](https://www.city.hiroshima.lg.jp/faq/koseki/1001558/1001860.html)
- 生成方法　2019年7月〜2029年末の全日について、異動日の翌日と14日目を暦の日付一覧で照合。
- 各区分の件数と先頭の入力　[計算結果 3,837](https://muratataturo.github.io/japan-law-as-code/#probe/movein/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/movein/3838)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/movein/3839)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/movein/3840)
- Lean 照合 2,191 回　[residence_days](../proofs/JapanLaw.lean#L1115)

### movewithin

**転居届の期限**　[実装](../src/rules/succession.ts#L501)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.23.1)　[e-Gov](https://laws.e-gov.go.jp/law/342AC0000000081/20261024_508AC0000000066)　[一覧へ](#ルールから探す)

同じ市区町村内で転居・通常の届出の場合。現在の制度で日中に生じた変更に限ります。閉庁日・転入の特例・過料は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/movewithin-apr)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/movewithin-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/movewithin-invalid)
- 出典付きの例　[同じ市内での転居の翌日から14日](https://muratataturo.github.io/japan-law-as-code/#logs/public/movewithin-apr)　[参照資料](https://www.city.hiroshima.lg.jp/faq/koseki/1001558/1001860.html)
- 生成方法　2019年7月〜2029年末の全日について、異動日の翌日と14日目を暦の日付一覧で照合。
- 各区分の件数と先頭の入力　[計算結果 3,837](https://muratataturo.github.io/japan-law-as-code/#probe/movewithin/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/movewithin/3838)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/movewithin/3839)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/movewithin/3840)
- Lean 照合 2,191 回　[residence_days](../proofs/JapanLaw.lean#L1115)

### moveout

**転出届の事前届出**　[実装](../src/rules/succession.ts#L545)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.24.1)　[e-Gov](https://laws.e-gov.go.jp/law/342AC0000000081/20261024_508AC0000000066)　[一覧へ](#ルールから探す)

国内の市区町村間での転出日と届出日の前後関係。窓口の受付開始日や実際の受理の可否は含みません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/moveout-early)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/moveout-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/moveout-invalid)
- 出典付きの例　[引っ越しの前に届け出る](https://muratataturo.github.io/japan-law-as-code/#logs/public/moveout-early)　[参照資料](https://www.city.hiroshima.lg.jp/faq/koseki/1001558/1001857.html)
- 生成方法　2020〜2029年の全転出日で前後15日の届出と比較。当日なら時刻を確認するまで保留。
- 各区分の件数と先頭の入力　[条件を満たす 54,795](https://muratataturo.github.io/japan-law-as-code/#probe/moveout/1)　[条件に届かない 54,795](https://muratataturo.github.io/japan-law-as-code/#probe/moveout/17)　[個別確認 3,654](https://muratataturo.github.io/japan-law-as-code/#probe/moveout/16)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/moveout/113245)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/moveout/113246)
- Lean 照合 6,573 回　[same_day_is_open](../proofs/JapanLaw.lean#L1123)

### household

**世帯変更届の期限**　[実装](../src/rules/succession.ts#L501)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.25.1)　[e-Gov](https://laws.e-gov.go.jp/law/342AC0000000081/20261024_508AC0000000066)　[一覧へ](#ルールから探す)

住所は同じ・届出が必要な世帯や世帯主の変更の場合。現在の制度で日中に生じた変更に限ります。閉庁日・転入の特例・過料は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/household-apr)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/household-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/household-invalid)
- 出典付きの例　[世帯の分離の翌日から14日](https://muratataturo.github.io/japan-law-as-code/#logs/public/household-apr)　[参照資料](https://www.city.hiroshima.lg.jp/faq/koseki/1001558/1001860.html)
- 生成方法　2019年7月〜2029年末の全日について、異動日の翌日と14日目を暦の日付一覧で照合。
- 各区分の件数と先頭の入力　[計算結果 3,837](https://muratataturo.github.io/japan-law-as-code/#probe/household/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/household/3838)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/household/3839)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/household/3840)
- Lean 照合 2,191 回　[residence_days](../proofs/JapanLaw.lean#L1115)

### estateprice

**基礎控除後の課税遺産総額**　[実装](../src/rules/inheritanceTax.ts#L74)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.15.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

各人の課税価格を合計した後の計算です。遺産の評価、申告が必要かどうか、個人の納税額は扱いません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/estateprice-twohundred)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/estateprice-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/estateprice-raw)
- 出典付きの例　[課税価格合計1億円で法定相続人3人](https://muratataturo.github.io/japan-law-as-code/#logs/public/estateprice-family)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4152.htm)
- 生成方法　人数別の控除額を600万円ずつ積み上げ、千円の前後と控除額を下回る場合および端数を確認。
- 各区分の件数と先頭の入力　[計算結果 515](https://muratataturo.github.io/japan-law-as-code/#probe/estateprice/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/estateprice/722)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/estateprice/723)　[入力エラー 217](https://muratataturo.github.io/japan-law-as-code/#probe/estateprice/3)
- Lean 照合 515 回　[estate_conservation](../proofs/JapanLaw.lean#L1134)

### lifeallowance

**死亡保険金の非課税枠**　[実装](../src/rules/inheritanceTax.ts#L118)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.12.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

被相続人の保険料負担分として相続税の対象となる額です。保険料を負担した人や受取人により税目が変わります。 相続人全員の合計か、放棄した人など相続人以外の分を分けて計算します。各人への按分前です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lifeallowance-over)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lifeallowance-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lifeallowance-none)
- 出典付きの例　[死亡保険金2,000万円、法定相続人3人](https://muratataturo.github.io/japan-law-as-code/#logs/public/lifeallowance-over)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4114.htm)
- 生成方法　法定相続人0〜102人、受取人区分別。非課税枠の前後1円、半額・上限額と人数不一致を確認。
- 各区分の件数と先頭の入力　[計算結果 1,432](https://muratataturo.github.io/japan-law-as-code/#probe/lifeallowance/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/lifeallowance/1643)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/lifeallowance/1644)　[入力エラー 223](https://muratataturo.github.io/japan-law-as-code/#probe/lifeallowance/3)
- Lean 照合 1,028 回　[death_partition](../proofs/JapanLaw.lean#L1143)　[non_heir_no_exemption](../proofs/JapanLaw.lean#L1149)　[cannot_pool_benefits](../proofs/JapanLaw.lean#L1153)

### deathpay

**死亡退職金の非課税枠**　[実装](../src/rules/inheritanceTax.ts#L118)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.12.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

死亡後3年以内に支給が確定し、相続税の対象となる退職手当金等です。弔慰金との区分を先に確認します。 相続人全員の合計か、放棄した人など相続人以外の分を分けて計算します。各人への按分前です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/deathpay-ab)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/deathpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/deathpay-none)
- 出典付きの例　[国税庁の設例で相続放棄した長女C](https://muratataturo.github.io/japan-law-as-code/#logs/public/deathpay-c)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4117.htm)
- 生成方法　法定相続人0〜102人、受取人区分別。非課税枠の前後1円、半額・上限額と人数不一致を確認。
- 各区分の件数と先頭の入力　[計算結果 1,432](https://muratataturo.github.io/japan-law-as-code/#probe/deathpay/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/deathpay/1643)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/deathpay/1644)　[入力エラー 223](https://muratataturo.github.io/japan-law-as-code/#probe/deathpay/3)
- Lean 照合 1,028 回　[death_partition](../proofs/JapanLaw.lean#L1143)　[non_heir_no_exemption](../proofs/JapanLaw.lean#L1149)　[cannot_pool_benefits](../proofs/JapanLaw.lean#L1153)

### minorcredit

**相続税の未成年者控除**　[実装](../src/rules/inheritanceTax.ts#L242)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

2022年4月以後の相続。国内に住所がある一時居住者以外で、放棄がなかったとした場合の法定相続人が財産を取得した場合です。過去の利用や扶養義務者からの控除は個別確認です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/minorcredit-fifteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/minorcredit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/minorcredit-invalid)
- 出典付きの例　[15歳9か月の相続人](https://muratataturo.github.io/japan-law-as-code/#logs/public/minorcredit-fifteen)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4164.htm)
- 生成方法　0〜125歳の全年齢について月単位で誕生月までを数える。年の途中の取得と一般・特別の年額を比較。
- 各区分の件数と先頭の入力　[計算結果 126](https://muratataturo.github.io/japan-law-as-code/#probe/minorcredit/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/minorcredit/127)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/minorcredit/128)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/minorcredit/129)
- Lean 照合 126 回　[underage_months](../proofs/JapanLaw.lean#L1163)

### disabilitycredit

**相続税の障害者控除**　[実装](../src/rules/inheritanceTax.ts#L257)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19_4.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

国内に住所がある一時居住者以外で、放棄がなかったとした場合の法定相続人が財産を取得した場合です。過去の利用や扶養義務者からの控除は個別確認です。 障害者に該当するかの認定はしません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/disabilitycredit-standard)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/disabilitycredit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/disabilitycredit-invalid)
- 出典付きの例　[取得時65歳の一般障害者](https://muratataturo.github.io/japan-law-as-code/#logs/public/disabilitycredit-standard)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4167.htm)
- 生成方法　0〜125歳の全年齢について月単位で誕生月までを数える。年の途中の取得と一般・特別の年額を比較。
- 各区分の件数と先頭の入力　[計算結果 252](https://muratataturo.github.io/japan-law-as-code/#probe/disabilitycredit/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/disabilitycredit/253)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/disabilitycredit/254)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/disabilitycredit/255)
- Lean 照合 252 回　[disability_months](../proofs/JapanLaw.lean#L1168)

### spousecap

**配偶者の税額軽減の範囲**　[実装](../src/rules/inheritanceTax.ts#L283)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

申告期限までに分割を終えた通常の場合です。軽減の基礎となる課税価格の範囲を千円単位で比較します。差し引く税額や手続きの成否は判定しません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/spousecap-floor)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/spousecap-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/spousecap-excess)
- 出典付きの例　[配偶者と子、取得が1億6千万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/spousecap-floor)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4158.htm)
- 生成方法　法定相続分4区分。千円単位の整数で配偶者の割合を乗算し、定額との逆転点と上限の直前・直後を確認。
- 各区分の件数と先頭の入力　[計算結果 35,595](https://muratataturo.github.io/japan-law-as-code/#probe/spousecap/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/spousecap/52225)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/spousecap/52226)　[入力エラー 16,642](https://muratataturo.github.io/japan-law-as-code/#probe/spousecap/2)
- Lean 照合 25,981 回　[spouse_exact_bounds](../proofs/JapanLaw.lean#L1178)

### surcharge

**相続税額の2割加算**　[実装](../src/rules/inheritanceTax.ts#L358)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.18.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

被相続人と取得者の関係が確定した通常の場合です。孫等が代襲しているかで扱いが変わります。算出税額への加算率を確認します。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/surcharge-adopted)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/surcharge-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/surcharge-invalid)
- 出典付きの例　[養子にした孫、代襲していない](https://muratataturo.github.io/japan-law-as-code/#logs/public/surcharge-adopted)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4157.htm)
- 生成方法　配偶者、直系、代襲あり、孫養子、孫、兄弟姉妹、その他の判定表を全件照合。
- 各区分の件数と先頭の入力　[計算結果 7](https://muratataturo.github.io/japan-law-as-code/#probe/surcharge/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/surcharge/8)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/surcharge/9)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/surcharge/10)
- Lean 照合 7 回　[representation_matters](../proofs/JapanLaw.lean#L1190)

### funeral

**相続税で引ける葬式費用**　[実装](../src/rules/inheritanceTax.ts#L409)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.13.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

通常の葬式に必要な支出を、種類ごとに確認します。個別の金額の妥当性や債務控除の全般は扱いません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/funeral-wake)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/funeral-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/funeral-invalid)
- 出典付きの例　[通常の通夜の支出](https://muratataturo.github.io/japan-law-as-code/#logs/public/funeral-wake)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4129.htm)
- 生成方法　国税庁No.4129の費目区分。控除4区分と除外3区分を照合。
- 各区分の件数と先頭の入力　[計算結果 7](https://muratataturo.github.io/japan-law-as-code/#probe/funeral/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/funeral/8)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/funeral/9)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/funeral/10)
- Lean 照合 7 回　[funeral_exclusions](../proofs/JapanLaw.lean#L1196)

### ritualasset

**墓地・仏壇などの相続税**　[実装](../src/rules/inheritanceTax.ts#L455)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.12.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

墓地・墓石、仏壇・仏具、神を祭る道具などの用途がはっきりしている場合です。相続後の購入費は別に確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/ritualasset-worship)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/ritualasset-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/ritualasset-invalid)
- 出典付きの例　[日常礼拝に使っていた仏壇](https://muratataturo.github.io/japan-law-as-code/#logs/public/ritualasset-worship)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4108.htm)
- 生成方法　日常の礼拝、投資、販売の用途別と用途不明を確認。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/ritualasset/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/ritualasset/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/ritualasset/5)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/ritualasset/6)
- Lean 照合 3 回　[ritual_purpose](../proofs/JapanLaw.lean#L1201)

### giftperiod

**生前贈与の加算対象期間**　[実装](../src/rules/inheritanceTax.ts#L539)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

2024〜2035年の相続開始分。2026年12月18日時点の法令で将来日も試算します。遡る日が存在しない2月29日開始は個別確認です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftperiod-three)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftperiod-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftperiod-invalid)
- 出典付きの例　[2026年末の相続開始](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftperiod-three)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4161.htm)
- 生成方法　2024〜2035年の全日。UTC暦で3年前、7年前、改正時の固定日を比較。対応日がない日は保留。
- 各区分の件数と先頭の入力　[計算結果 4,380](https://muratataturo.github.io/japan-law-as-code/#probe/giftperiod/1)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/giftperiod/60)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/giftperiod/4385)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/giftperiod/4386)
- Lean 照合 4,380 回　[gift_transition](../proofs/JapanLaw.lean#L1211)　[gift_bounds](../proofs/JapanLaw.lean#L1216)

### giftadd

**暦年贈与の相続税への加算額**　[実装](../src/rules/inheritanceTax.ts#L561)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/estate.19.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000073/20260401_506AC0000000008)　[一覧へ](#ルールから探す)

2024〜2035年の相続開始分。2026年12月18日時点の法令で将来日も試算します。遡る日が存在しない2月29日開始は個別確認です。 取得者1人、被相続人1人ごとに贈与時の価額を期間別に集計します。贈与税額の控除は別です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftadd-extended)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftadd-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftadd-contradiction)
- 出典付きの例　[3年以内は50万円、その前は合計160万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/giftadd-extended)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4161.htm)
- 生成方法　延長前後の相続開始日と100万円の前後各100円を確認。相続開始前3年以内の額からは控除しない。
- 各区分の件数と先頭の入力　[計算結果 4,914](https://muratataturo.github.io/japan-law-as-code/#probe/giftadd/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/giftadd/8569)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/giftadd/8570)　[入力エラー 3,668](https://muratataturo.github.io/japan-law-as-code/#probe/giftadd/2)
- Lean 照合 35 回　[only_earlier_discounted](../proofs/JapanLaw.lean#L1224)　[once_for_all_years](../proofs/JapanLaw.lean#L1231)

### schoolstart

**小中学校の入学年度と義務教育の終期**　[実装](../src/rules/parenting.ts#L72)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/school.17.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000026/20260617_508AC0000000037)　[一覧へ](#ルールから探す)

日本の学年暦で小学校を標準の6年で修了する場合の就学義務。入学式の日時、就学猶予・免除や海外での就学等は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/schoolstart-early)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/schoolstart-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/schoolstart-invalid)
- 出典付きの例　[4月1日生まれの就学](https://muratataturo.github.io/japan-law-as-code/#logs/public/schoolstart-early)　[参照資料](https://www.mext.go.jp/a_menu/shotou/shugaku/detail/1422233.htm)
- 生成方法　西暦1800〜2199年の400年間の全誕生日を4月2日基準の学年群と照合。
- 各区分の件数と先頭の入力　[計算結果 146,097](https://muratataturo.github.io/japan-law-as-code/#probe/schoolstart/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/schoolstart/146099)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/schoolstart/146098)
- Lean 照合 1,461 回　[school_terms_span](../proofs/JapanLaw.lean#L1239)　[school_nurse_cutoff](../proofs/JapanLaw.lean#L1246)

### nurseage

**子の看護等休暇の年齢上限**　[実装](../src/rules/parenting.ts#L118)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

2025年4月からの年齢条件のみ。対象事由・年度の残日数・労使協定による除外は別に確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nurseage-early)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nurseage-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nurseage-invalid)
- 出典付きの例　[4月1日生まれは3月末に9歳到達](https://muratataturo.github.io/japan-law-as-code/#logs/public/nurseage-early)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/nursing/)
- 生成方法　2014〜2040年の全誕生日。満9歳到達日、学年群の終期と2025年施行境界。
- 各区分の件数と先頭の入力　[計算結果 9,040](https://muratataturo.github.io/japan-law-as-code/#probe/nurseage/823)　[個別確認 822](https://muratataturo.github.io/japan-law-as-code/#probe/nurseage/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/nurseage/9864)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/nurseage/9863)
- Lean 照合 1,461 回　[school_nurse_cutoff](../proofs/JapanLaw.lean#L1246)

### nursecause

**子の看護等休暇を取る理由**　[実装](../src/rules/parenting.ts#L156)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

2025年4月以降の取得事由だけを確認します。年齢・残日数・労使協定は別に確認し、会社独自の休暇は含めません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/nursecause-closed)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/nursecause-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/nursecause-invalid)
- 出典付きの例　[本人は元気だが感染症による学級閉鎖](https://muratataturo.github.io/japan-law-as-code/#logs/public/nursecause-closed)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/nursing/)
- 生成方法　予防、健診、行事、本人無症状の感染予防、荒天等の選択肢を全照合。
- 各区分の件数と先頭の入力　[条件を満たす 6](https://muratataturo.github.io/japan-law-as-code/#probe/nursecause/1)　[条件に届かない 2](https://muratataturo.github.io/japan-law-as-code/#probe/nursecause/7)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/nursecause/9)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/nursecause/11)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/nursecause/10)
- Lean 照合 9 回　[nursing_events](../proofs/JapanLaw.lean#L1254)

### parententry

**有期契約と育休の対象**　[実装](../src/rules/parenting.ts#L209)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.5.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

1歳未満の子を育てる日々雇用以外の労働者。契約期間と有効な労使協定による除外だけを確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parententry-part)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parententry-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parententry-invalid)
- 出典付きの例　[有期契約で更新の余地あり](https://muratataturo.github.io/japan-law-as-code/#logs/public/parententry-part)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/childcare/)
- 生成方法　契約終了の見通し3区分と労使協定2区分の直積。
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/parententry/2)　[条件に届かない 4](https://muratataturo.github.io/japan-law-as-code/#probe/parententry/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/parententry/7)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/parententry/9)　[入力エラー 8](https://muratataturo.github.io/japan-law-as-code/#probe/parententry/8)
- Lean 照合 6 回　[parent_contract_terms](../proofs/JapanLaw.lean#L1262)

### parentparts

**通常の育休の分割回数**　[実装](../src/rules/parenting.ts#L278)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.5.2)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

子1人について本人の1歳までの通常育休を数えます。産後パパ育休の回数は別枠です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentparts-two)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentparts-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentparts-invalid)
- 出典付きの例　[通常の育休を2回に分ける](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentparts-two)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/childcare/)
- 生成方法　通常取得の分割回数1〜100回。撤回、前後の不正値を確認。
- 各区分の件数と先頭の入力　[条件を満たす 2](https://muratataturo.github.io/japan-law-as-code/#probe/parentparts/2)　[条件に届かない 98](https://muratataturo.github.io/japan-law-as-code/#probe/parentparts/4)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/parentparts/103)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/parentparts/104)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/parentparts/1)
- Lean 照合 100 回　[split_balance](../proofs/JapanLaw.lean#L1267)

### parentend

**育児休業の年齢別の最終日**　[実装](../src/rules/parenting.ts#L327)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.9.2)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

各段階の要件を満たす場合の年齢による上限です。早期終了・両親の特例・給付期間や、延長の可否は含めません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentend-normal)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentend-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentend-invalid)
- 出典付きの例　[通常の育休は1歳到達日まで](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentend-normal)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/childcare/)
- 生成方法　400年間の全誕生日で、1歳・1歳半・2歳の暦上限を月オーバーフロー方式で確認。
- 各区分の件数と先頭の入力　[計算結果 438,291](https://muratataturo.github.io/japan-law-as-code/#probe/parentend/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/parentend/438292)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/parentend/438294)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/parentend/438293)
- Lean 照合 4,383 回　[parental_age_stages](../proofs/JapanLaw.lean#L1272)

### parentplus

**パパ・ママ育休プラスの最終日**　[実装](../src/rules/parenting.ts#L378)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.9_6.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

配偶者の取得初日と本人の開始日を照合し、本人の既取得日数と年齢の両方で上限を計算します。分割可否、他の延長、支給額は別です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentplus-both)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentplus-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentplus-impossible)
- 出典付きの例　[本人の開始が1歳の誕生日](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentplus-both)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/plus/)
- 生成方法　平年・うるう年・月末の全誕生日。配偶者と本人の初日、残日数と年齢上限の交差を確認。
- 各区分の件数と先頭の入力　[条件を満たす 89,523](https://muratataturo.github.io/japan-law-as-code/#probe/parentplus/1)　[条件に届かない 107,793](https://muratataturo.github.io/japan-law-as-code/#probe/parentplus/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/parentplus/204625)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/parentplus/204626)　[入力エラー 7,324](https://muratataturo.github.io/japan-law-as-code/#probe/parentplus/103)
- Lean 照合 7,305 回　[plus_start_boundary](../proofs/JapanLaw.lean#L1281)　[plus_exact_limits](../proofs/JapanLaw.lean#L1289)　[plus_used_shortens](../proofs/JapanLaw.lean#L1296)

### parentnotice

**育休の申出日と開始予定日**　[実装](../src/rules/parenting.ts#L480)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.6.3)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

通常の新規申出、各年齢到達日までに行う延長申出または法定の繰上げ事由がある新規申出を対象とします。申出の失効や給付期限の判定は含みません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentnotice-timely)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentnotice-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentnotice-reverse)
- 出典付きの例　[通常の1か月前ちょうどの申出](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentnotice-timely)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/childcare/)
- 生成方法　20年間の全申出日。1か月・2週間・1週間の経過日の前日、当日、翌日を照合。
- 各区分の件数と先頭の入力　[条件を満たす 43,830](https://muratataturo.github.io/japan-law-as-code/#probe/parentnotice/2)　[条件に届かない 21,915](https://muratataturo.github.io/japan-law-as-code/#probe/parentnotice/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/parentnotice/65746)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/parentnotice/65748)　[入力エラー 12](https://muratataturo.github.io/japan-law-as-code/#probe/parentnotice/65747)
- Lean 照合 13,149 回　[application_ranges](../proofs/JapanLaw.lean#L1303)

### shortshift

**育児短時間勤務と所定労働時間**　[実装](../src/rules/parenting.ts#L551)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.23.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

3歳未満の子を養育する労働者の1日の所定労働時間だけを比較します。賃金・給付金や会社独自の制度を除きます。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/shortshift-eight)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/shortshift-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/shortshift-invalid)
- 出典付きの例　[所定8時間からの時短](https://muratataturo.github.io/japan-law-as-code/#logs/public/shortshift-eight)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/shortworking/)
- 生成方法　1日の所定時間を1分刻みで全て比較し、ちょうど6時間を除く。
- 各区分の件数と先頭の入力　[条件を満たす 1,080](https://muratataturo.github.io/japan-law-as-code/#probe/shortshift/362)　[条件に届かない 360](https://muratataturo.github.io/japan-law-as-code/#probe/shortshift/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/shortshift/1443)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/shortshift/1444)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/shortshift/1)
- Lean 照合 1,440 回　[short_hours](../proofs/JapanLaw.lean#L1310)

### flexwork

**育児と両立できる働き方の選択肢**　[実装](../src/rules/parenting.ts#L602)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.23_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

2025年10月以降。会社の整備する措置の種類数を確認します。個別の対象判定、意見聴取や周知の履行は含みません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexwork-two)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexwork-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexwork-invalid)
- 出典付きの例　[時差出勤と短時間勤務を用意](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexwork-two)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/flexiblework/)
- 生成方法　法定の全5分類を0〜5種類で検査。不正値、条件未確認も含む。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/flexwork/4)　[条件に届かない 2](https://muratataturo.github.io/japan-law-as-code/#probe/flexwork/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/flexwork/9)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/flexwork/10)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/flexwork/1)
- Lean 照合 6 回　[two_choices](../proofs/JapanLaw.lean#L1317)

### flexremote

**育児のテレワーク措置の日数**　[実装](../src/rules/parenting.ts#L668)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childcareRule.75_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/403M50002000025/20261001_508M60000100018)　[一覧へ](#ルールから探す)

3歳から就学前の子がいる労働者向けの5種類のうち、会社が在宅勤務等を選んだ場合。週5日勤務の月日数だけを確認します。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexremote-ten)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexremote-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexremote-invalid)
- 出典付きの例　[週5日勤務で月10日在宅勤務が可能](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexremote-ten)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/flexiblework/)
- 生成方法　制度が提供する労働日数の0日から全候補。前後の不正値と条件未確定を区別。
- 各区分の件数と先頭の入力　[条件を満たす 22](https://muratataturo.github.io/japan-law-as-code/#probe/flexremote/12)　[条件に届かない 10](https://muratataturo.github.io/japan-law-as-code/#probe/flexremote/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/flexremote/35)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/flexremote/36)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/flexremote/1)
- Lean 照合 32 回　[flex_days_minimum](../proofs/JapanLaw.lean#L1323)

### flexdays

**養育両立支援休暇の年日数**　[実装](../src/rules/parenting.ts#L691)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childcareRule.75_3.4)　[e-Gov](https://laws.e-gov.go.jp/law/403M50002000025/20261001_508M60000100018)　[一覧へ](#ルールから探す)

3歳から就学前向けの柔軟な働き方にこの措置を選んだ場合の年日数。年休・看護休暇・介護休暇との合算はできません。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexdays-ten)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexdays-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexdays-invalid)
- 出典付きの例　[年10日使える両立支援休暇](https://muratataturo.github.io/japan-law-as-code/#logs/public/flexdays-ten)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/flexiblework/)
- 生成方法　制度が提供する労働日数の0日から全候補。前後の不正値と条件未確定を区別。
- 各区分の件数と先頭の入力　[条件を満たす 357](https://muratataturo.github.io/japan-law-as-code/#probe/flexdays/12)　[条件に届かない 10](https://muratataturo.github.io/japan-law-as-code/#probe/flexdays/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/flexdays/370)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/flexdays/371)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/flexdays/1)
- Lean 照合 367 回　[flex_days_minimum](../proofs/JapanLaw.lean#L1323)

### familyexempt

**育児・介護の残業免除の期間**　[実装](../src/rules/parenting.ts#L727)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.16_8.2)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

所定外労働の制限を請求する期間を月単位で比較します。法定時間外の上限とは別で、同じ期間に重ねて請求できません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/familyexempt-year)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/familyexempt-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/familyexempt-invalid)
- 出典付きの例　[育児で12か月の残業免除を請求](https://muratataturo.github.io/japan-law-as-code/#logs/public/familyexempt-year)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/unscheduled/)
- 生成方法　育児・介護別に0〜121か月。1か月から1回の上限までを含め、範囲外を検査。
- 各区分の件数と先頭の入力　[条件を満たす 24](https://muratataturo.github.io/japan-law-as-code/#probe/familyexempt/2)　[条件に届かない 216](https://muratataturo.github.io/japan-law-as-code/#probe/familyexempt/14)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/familyexempt/245)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/familyexempt/246)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/familyexempt/1)
- Lean 照合 240 回　[night_stricter](../proofs/JapanLaw.lean#L1330)

### familyhours

**育児・介護中の時間外労働の制限**　[実装](../src/rules/parenting.ts#L773)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.17.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

適法な請求に基づく制限期間中の法定時間外労働だけを比較します。期間をまたぐ按分、所定外の免除や36協定の適否は含みません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/familyhours-month)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/familyhours-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/familyhours-impossible)
- 出典付きの例　[育児の時間外労働が月24時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/familyhours-month)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/overtimework/)
- 生成方法　育児・介護の月24時間と年150時間。各上限の2倍まで1分刻み、日数上限の直後も比較。
- 各区分の件数と先頭の入力　[条件を満たす 20,884](https://muratataturo.github.io/japan-law-as-code/#probe/familyhours/1)　[条件に届かない 20,880](https://muratataturo.github.io/japan-law-as-code/#probe/familyhours/1442)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/familyhours/41769)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/familyhours/41770)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/familyhours/2882)
- Lean 照合 36,008 回　[care_over_exact](../proofs/JapanLaw.lean#L1338)　[monthly_not_annual](../proofs/JapanLaw.lean#L1342)

### familynight

**育児・介護の深夜業制限**　[実装](../src/rules/parenting.ts#L833)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.19.2)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

22時から翌5時までの深夜業を制限する請求期間を月単位で確認します。深夜割増賃金の算定や勤務全体の免除は扱いません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/familynight-six)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/familynight-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/familynight-invalid)
- 出典付きの例　[育児で6か月の深夜業免除](https://muratataturo.github.io/japan-law-as-code/#logs/public/familynight-six)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/midnightwork/)
- 生成方法　育児・介護別に0〜121か月。1か月から1回の上限までを含め、範囲外を検査。
- 各区分の件数と先頭の入力　[条件を満たす 12](https://muratataturo.github.io/japan-law-as-code/#probe/familynight/2)　[条件に届かない 228](https://muratataturo.github.io/japan-law-as-code/#probe/familynight/8)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/familynight/245)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/familynight/246)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/familynight/1)
- Lean 照合 240 回　[night_stricter](../proofs/JapanLaw.lean#L1330)

### parentpublish

**育児休業の取得状況を公表する義務**　[実装](../src/rules/parenting.ts#L875)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.22_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

2025年4月以降に開始する事業年度で、常時雇用する人数を事業主単位で確認します。実際の取得率の計算や他法の義務は含みません。

- 公開ログ 4件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentpublish-large)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentpublish-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentpublish-invalid)
- 出典付きの例　[常時雇用301人](https://muratataturo.github.io/japan-law-as-code/#logs/public/parentpublish-large)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/law-amendment/)
- 生成方法　0〜1万人と人数上限を確認。300人は対象外、301人は年1回以上。
- 各区分の件数と先頭の入力　[計算結果 10,001](https://muratataturo.github.io/japan-law-as-code/#probe/parentpublish/1)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/parentpublish/10004)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/parentpublish/10002)
- Lean 照合 1,001 回　[disclosure_cutoff](../proofs/JapanLaw.lean#L1346)

### careoptions

**介護のための短時間勤務等の期間と回数**　[実装](../src/rules/parenting.ts#L916)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/familycare.23.3)　[e-Gov](https://laws.e-gov.go.jp/law/403AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

要介護状態の対象家族1人ごとに、利用開始から連続して使える期間と利用回数を確認します。介護休業や費用助成等は別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/careoptions-three)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/careoptions-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/careoptions-invalid)
- 出典付きの例　[介護の時短が3年間に2回利用可能](https://muratataturo.github.io/japan-law-as-code/#logs/public/careoptions-three)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/shortworking/)
- 生成方法　連続期間0〜1200か月に回数0〜10、上限値を組合せ。費用助成等は保留。
- 各区分の件数と先頭の入力　[条件を満たす 11,650](https://muratataturo.github.io/japan-law-as-code/#probe/careoptions/435)　[条件に届かない 2,762](https://muratataturo.github.io/japan-law-as-code/#probe/careoptions/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/careoptions/14413)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/careoptions/14415)　[入力エラー 12](https://muratataturo.github.io/japan-law-as-code/#probe/careoptions/14414)
- Lean 照合 605 回　[care_access_requirements](../proofs/JapanLaw.lean#L1352)

### careinfo

**40歳の介護制度の情報提供期間**　[実装](../src/rules/parenting.ts#L953)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/childcareRule.69_13.1)　[e-Gov](https://laws.e-gov.go.jp/law/403M50002000025/20261001_508M60000100018)　[一覧へ](#ルールから探す)

2025年4月以降、継続雇用中の労働者の情報提供期間です。月初からの1年の事業年度を扱います。介護に直面した申出後の個別周知は別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/careinfo-april)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/careinfo-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/careinfo-invalid)
- 出典付きの例　[4月1日生まれの40歳到達日](https://muratataturo.github.io/japan-law-as-code/#logs/public/careinfo-april)　[参照資料](https://www.mhlw.go.jp/content/11900000/001407488.pdf#page=16)
- 生成方法　20年分の誕生日を12通りの年度起算月で検査。40歳到達日・翌日と施行日の境界。
- 各区分の件数と先頭の入力　[計算結果 80,163](https://muratataturo.github.io/japan-law-as-code/#probe/careinfo/5488)　[個別確認 7,497](https://muratataturo.github.io/japan-law-as-code/#probe/careinfo/1)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/careinfo/87662)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/careinfo/87661)
- Lean 照合 17,532 回　[employer_period_contains](../proofs/JapanLaw.lean#L1360)

### benefitqual

**育児・介護休業給付の加入月数**　[実装](../src/rules/parentBenefits.ts#L120)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_7.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

初回の育児休業・出生時育児休業・介護休業で、みなし被保険者期間だけを確認。勤務した月数や在籍月数をそのまま使えません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitqual-full)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitqual-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitqual-invalid)
- 出典付きの例　[育休前に通算12か月](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitqual-full)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000158500.html)
- 生成方法　3種類の給付に対し0〜24か月を全て比較し、12か月の両側と期間外を検査。
- 各区分の件数と先頭の入力　[条件を満たす 39](https://muratataturo.github.io/japan-law-as-code/#probe/benefitqual/14)　[条件に届かない 36](https://muratataturo.github.io/japan-law-as-code/#probe/benefitqual/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/benefitqual/82)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/benefitqual/83)　[入力エラー 15](https://muratataturo.github.io/japan-law-as-code/#probe/benefitqual/1)
- Lean 照合 25 回　[insured_gap_exact](../proofs/JapanLaw.lean#L1370)

### benefitend

**育児休業給付の年齢による最終日**　[実装](../src/rules/parentBenefits.ts#L187)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_7.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

通常の育児休業給付の年齢上限です。受給資格や延長の可否、支払日とは別に確認します。本人がそれより早く復職する場合等は対象外です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitend-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitend-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitend-invalid)
- 出典付きの例　[4月1日生まれの原則](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitend-first)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=14)
- 生成方法　2000〜2031年に生まれる全日と3段階の年齢を、応当日の繰り上がりを用いて再計算。
- 各区分の件数と先頭の入力　[計算結果 35,064](https://muratataturo.github.io/japan-law-as-code/#probe/benefitend/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/benefitend/35065)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/benefitend/35066)　[入力エラー 8](https://muratataturo.github.io/japan-law-as-code/#probe/benefitend/35067)
- Lean 照合 4,383 回　[last_payment_day](../proofs/JapanLaw.lean#L1376)

### benefitdays

**育児・介護休業給付の支給日数**　[実装](../src/rules/parentBenefits.ts#L244)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_7.6)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

支給単位期間の開始日と終了日が確定した場合。雇用保険で扱う給付日数です。出生時育児休業給付や通算の休業可能日数とは異なります。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitdays-feb)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitdays-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitdays-tiny)
- 出典付きの例　[継続中の2月は30日分](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitdays-feb)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=16)
- 生成方法　2024年の全開始日で0〜32日間、最終期間と継続中の期間を比較。
- 各区分の件数と先頭の入力　[計算結果 12,810](https://muratataturo.github.io/japan-law-as-code/#probe/benefitdays/29)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/benefitdays/24157)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/benefitdays/24158)　[入力エラー 11,357](https://muratataturo.github.io/japan-law-as-code/#probe/benefitdays/1)
- Lean 照合 35 回　[final_units](../proofs/JapanLaw.lean#L1382)

### childwork

**育休給付と休業中の就業時間**　[実装](../src/rules/parentBenefits.ts#L323)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_22.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50002000003/20261022_508M60000100149)　[一覧へ](#ルールから探す)

通常の育休が次の支給単位にも続く1期間での就業量だけを比較。突発的な就業を対象とし、恒常的な勤務・離職・終了を含む期間や賃金の審査を除きます。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/childwork-days)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/childwork-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/childwork-none)
- 出典付きの例　[10日で合計81時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/childwork-days)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=13)
- 生成方法　就業日数0〜31日。時間境界の前後と分単位の端数、1日24時間を超す入力、出生時の全28通り。
- 各区分の件数と先頭の入力　[条件を満たす 157](https://muratataturo.github.io/japan-law-as-code/#probe/childwork/1)　[条件に届かない 105](https://muratataturo.github.io/japan-law-as-code/#probe/childwork/143)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/childwork/411)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/childwork/412)　[入力エラー 159](https://muratataturo.github.io/japan-law-as-code/#probe/childwork/2)
- Lean 照合 144 回　[work_fails_both](../proofs/JapanLaw.lean#L1388)

### birthwork

**出生時育児休業給付の就業上限**　[実装](../src/rules/parentBenefits.ts#L375)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_31.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50002000003/20261022_508M60000100149)　[一覧へ](#ルールから探す)

分割のない1回の出生時育児休業で給付の条件を確認。分割時は期間ごとに端数処理が必要です。就業を可能にする労使協定や個別合意の適法性、賃金の減額は別です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/birthwork-days)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/birthwork-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/birthwork-excess)
- 出典付きの例　[14日間のうち就業5日](https://muratataturo.github.io/japan-law-as-code/#logs/public/birthwork-days)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=5)
- 生成方法　就業日数0〜31日。時間境界の前後と分単位の端数、1日24時間を超す入力、出生時の全28通り。
- 各区分の件数と先頭の入力　[条件を満たす 2,727](https://muratataturo.github.io/japan-law-as-code/#probe/birthwork/1)　[条件に届かない 744](https://muratataturo.github.io/japan-law-as-code/#probe/birthwork/436)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/birthwork/11477)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/birthwork/11478)　[入力エラー 8,020](https://muratataturo.github.io/japan-law-as-code/#probe/birthwork/2)
- Lean 照合 1,918 回　[birth_limit_ceil](../proofs/JapanLaw.lean#L1395)　[birth_minute_cutoff](../proofs/JapanLaw.lean#L1399)

### carework

**介護休業給付の就業日数**　[実装](../src/rules/parentBenefits.ts#L434)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_16.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50002000003/20261022_508M60000100149)　[一覧へ](#ルールから探す)

1つの支給単位期間の日数を比較。最後の短い期間には全日休業日が1日以上必要です。資格・賃金等は別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/carework-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/carework-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/carework-invalid)
- 出典付きの例　[最後に全日休業が1日](https://muratataturo.github.io/japan-law-as-code/#logs/public/carework-one)　[参照資料](https://www.hellowork.mhlw.go.jp/doc/kaigokyuugyou.pdf#page=3)
- 生成方法　0〜32日を就業日数と暦日数の双方で組み合わせ、全日勤務と10日上限を検査。
- 各区分の件数と先頭の入力　[条件を満たす 286](https://muratataturo.github.io/japan-law-as-code/#probe/carework/2)　[条件に届かない 241](https://muratataturo.github.io/japan-law-as-code/#probe/carework/35)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/carework/1090)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/carework/1091)　[入力エラー 573](https://muratataturo.github.io/japan-law-as-code/#probe/carework/1)
- Lean 照合 527 回　[care_needs_rest](../proofs/JapanLaw.lean#L1405)

### leavepay

**育児休業給付金の金額**　[実装](../src/rules/parentBenefits.ts#L567)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_7.6)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

2026年8月から2027年7月の同一の基準で計算できる期間。通常の育休の1支給単位。180日をまたぐ場合は各率を適用する実日数と支給日数が一致する場合に限ります。出生後の上乗せは含みません。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavepay-cap)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavepay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavepay-invalid)
- 出典付きの例　[支給率50％の上限](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavepay-cap)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=17)
- 生成方法　上下限の前後、各支給日数と180日の境、休業中賃金の減額点前後。各日別の率を加算して検算。
- 各区分の件数と先頭の入力　[計算結果 24,288](https://muratataturo.github.io/japan-law-as-code/#probe/leavepay/3938)　[個別確認 265](https://muratataturo.github.io/japan-law-as-code/#probe/leavepay/30866)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/leavepay/42770)　[入力エラー 18,235](https://muratataturo.github.io/japan-law-as-code/#probe/leavepay/1)
- Lean 照合 9,720 回　[rate_day_partition](../proofs/JapanLaw.lean#L1411)　[payment_ceiling](../proofs/JapanLaw.lean#L1423)　[adjusted_nonincreasing](../proofs/JapanLaw.lean#L1429)　[care_wage_cap](../proofs/JapanLaw.lean#L1433)

### birthpay

**出生時育児休業給付金の金額**　[実装](../src/rules/parentBenefits.ts#L611)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_8.4)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

2026年8月から2027年7月の同一の基準で計算できる期間。同じ子についての出生時育児休業給付。対象の休業を合算し最大28日。出生後休業支援給付金は別に計算します。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/birthpay-cap)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/birthpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/birthpay-invalid)
- 出典付きの例　[14日間の休業で賃金なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/birthpay-cap)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=8)
- 生成方法　上下限の前後、各支給日数と180日の境、休業中賃金の減額点前後。各日別の率を加算して検算。
- 各区分の件数と先頭の入力　[計算結果 2,016](https://muratataturo.github.io/japan-law-as-code/#probe/birthpay/300)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/birthpay/3235)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/birthpay/3236)　[入力エラー 1,233](https://muratataturo.github.io/japan-law-as-code/#probe/birthpay/1)
- Lean 照合 1,008 回　[payment_ceiling](../proofs/JapanLaw.lean#L1423)　[adjusted_nonincreasing](../proofs/JapanLaw.lean#L1429)　[care_wage_cap](../proofs/JapanLaw.lean#L1433)

### supportpay

**出生後休業支援給付金の上乗せ**　[実装](../src/rules/parentBenefits.ts#L642)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_10.6)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

2026年8月から2027年7月の同一の基準で計算できる期間。同じ子の対象期間中の支給対象日を合算します。配偶者の要件は確認済みの区分を選びます。手取りの保障ではありません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/supportpay-cap)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/supportpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/supportpay-invalid)
- 出典付きの例　[支援給付は最大28日](https://muratataturo.github.io/japan-law-as-code/#logs/public/supportpay-cap)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=32)
- 生成方法　配偶者の3区分に本人0〜180日と賃金の上下限の前後を組み合わせる。
- 各区分の件数と先頭の入力　[計算結果 4,344](https://muratataturo.github.io/japan-law-as-code/#probe/supportpay/9)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/supportpay/4393)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/supportpay/4394)　[入力エラー 61](https://muratataturo.github.io/japan-law-as-code/#probe/supportpay/1)
- Lean 照合 1,098 回　[care_wage_cap](../proofs/JapanLaw.lean#L1433)　[support_day_range](../proofs/JapanLaw.lean#L1442)

### carepay

**介護休業給付金の金額**　[実装](../src/rules/parentBenefits.ts#L708)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_4.4)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

2026年8月から2027年7月の同一の基準で計算できる期間。対象家族の介護で休業した1支給単位の概算。介護休暇の賃金や介護サービス費は含めません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepay-normal)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepay-invalid)
- 出典付きの例　[介護休業30日分・賃金なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepay-normal)　[参照資料](https://www.hellowork.mhlw.go.jp/doc/kaigokyuugyou.pdf#page=3)
- 生成方法　上下限の前後、各支給日数と180日の境、休業中賃金の減額点前後。各日別の率を加算して検算。
- 各区分の件数と先頭の入力　[計算結果 2,208](https://muratataturo.github.io/japan-law-as-code/#probe/carepay/330)　[個別確認 25](https://muratataturo.github.io/japan-law-as-code/#probe/carepay/2574)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/carepay/3566)　[入力エラー 1,347](https://muratataturo.github.io/japan-law-as-code/#probe/carepay/1)
- Lean 照合 1,080 回　[payment_ceiling](../proofs/JapanLaw.lean#L1423)　[adjusted_nonincreasing](../proofs/JapanLaw.lean#L1429)　[care_wage_cap](../proofs/JapanLaw.lean#L1433)

### shortpay

**育児時短就業給付金の金額**　[実装](../src/rules/parentBenefits.ts#L743)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_12.6)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

2026年8月から2027年7月の同一の基準で計算できる期間。2歳未満の子を養育するための時短就業。受給資格の確認後、支給対象月ごとに計算します。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/shortpay-ten)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/shortpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/shortpay-invalid)
- 出典付きの例　[30万円から20万円に低下](https://muratataturo.github.io/japan-law-as-code/#logs/public/shortpay-ten)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=42)
- 生成方法　賃金率と支給率を剰余を使って独立に丸める。90％、100％、最低限度・上限の付近では1円刻みでも照合。
- 各区分の件数と先頭の入力　[計算結果 39,129](https://muratataturo.github.io/japan-law-as-code/#probe/shortpay/4389)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/shortpay/48176)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/shortpay/48177)　[入力エラー 9,057](https://muratataturo.github.io/japan-law-as-code/#probe/shortpay/1)
- Lean 照合 13,764 回　[short_amount_bounds](../proofs/JapanLaw.lean#L1458)　[short_worked_examples](../proofs/JapanLaw.lean#L1464)

### benefitfree

**育児・介護休業給付の非課税**　[実装](../src/rules/parentBenefits.ts#L833)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.12.1)　[e-Gov](https://laws.e-gov.go.jp/law/349AC0000000116/20260513_507AC0000000032)　[一覧へ](#ルールから探す)

雇用保険からの対象給付だけを確認します。給与・他の所得や、健康保険の扶養、住民税の納付は別に確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitfree-single)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitfree-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitfree-invalid)
- 出典付きの例　[育児休業給付だけの場合](https://muratataturo.github.io/japan-law-as-code/#logs/public/benefitfree-single)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1191_qa.htm)
- 生成方法　5種類で0円から検査上限までの給付と範囲外、対象外手当の混在を検査。
- 各区分の件数と先頭の入力　[計算結果 30](https://muratataturo.github.io/japan-law-as-code/#probe/benefitfree/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/benefitfree/41)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/benefitfree/42)　[入力エラー 19](https://muratataturo.github.io/japan-law-as-code/#probe/benefitfree/1)
- Lean 照合 7 回　[benefit_income_excluded](../proofs/JapanLaw.lean#L1471)

### leavefile

**初回の育児休業給付の申請期限**　[実装](../src/rules/parentBenefits.ts#L929)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_30.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50002000003/20261022_508M60000100149)　[一覧へ](#ルールから探す)

通常の育児休業給付金の初回支給申請。事業主への休業の申出、2回目以降の指定期間や出生時の給付を除きます。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavefile-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavefile-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavefile-invalid)
- 出典付きの例　[4月1日開始の通常期限](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavefile-first)　[参照資料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyou/koyouhoken/data/dl/toriatsukai_youryou_q.pdf#page=11)
- 生成方法　2022〜2027年の開始または終了日を毎日走査。内閣府の休日データと年末年始、土日を使って別経路で検算。
- 各区分の件数と先頭の入力　[計算結果 2,039](https://muratataturo.github.io/japan-law-as-code/#probe/leavefile/1)　[個別確認 153](https://muratataturo.github.io/japan-law-as-code/#probe/leavefile/2040)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/leavefile/2193)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/leavefile/2194)
- Lean 照合 2,191 回　[filing_first_day](../proofs/JapanLaw.lean#L1479)

### carefile

**介護休業給付の申請期限**　[実装](../src/rules/parentBenefits.ts#L948)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_19.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50002000003/20261022_508M60000100149)　[一覧へ](#ルールから探す)

介護休業給付金の1回の休業ごとの支給申請。勤務先への介護休業の申出は別です。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/carefile-winter)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/carefile-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/carefile-invalid)
- 出典付きの例　[10月末終了の給付申請](https://muratataturo.github.io/japan-law-as-code/#logs/public/carefile-winter)　[参照資料](https://www.hellowork.mhlw.go.jp/doc/kaigokyuugyou.pdf#page=6)
- 生成方法　2022〜2027年の開始または終了日を毎日走査。内閣府の休日データと年末年始、土日を使って別経路で検算。
- 各区分の件数と先頭の入力　[計算結果 2,099](https://muratataturo.github.io/japan-law-as-code/#probe/carefile/1)　[個別確認 93](https://muratataturo.github.io/japan-law-as-code/#probe/carefile/2100)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/carefile/2193)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/carefile/2194)
- Lean 照合 2,191 回　[filing_first_day](../proofs/JapanLaw.lean#L1479)

### leavepremium

**育休中の月額保険料の免除**　[実装](../src/rules/parentBenefits.ts#L1039)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.159.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC0000000070/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

2022年10月以降開始の育児休業等で、健康保険と厚生年金の被保険者。事業主が申出をする場合。国保や雇用保険は含みません。標準報酬月額の保険料だけを確認します。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavepremium-fourteen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavepremium-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavepremium-bad)
- 出典付きの例　[月末を含まない14日](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavepremium-fourteen)　[参照資料](https://www.nenkin.go.jp/service/kounen/hokenryo/menjo/ikuji-menjo/20140327-05.html)
- 生成方法　うるう年の全開始日に対し終了日を前日から66日後まで動かし、期間中の月末を直接数えて比較。
- 各区分の件数と先頭の入力　[計算結果 24,522](https://muratataturo.github.io/japan-law-as-code/#probe/leavepremium/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/leavepremium/24889)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/leavepremium/24890)　[入力エラー 375](https://muratataturo.github.io/japan-law-as-code/#probe/leavepremium/1)
- Lean 照合 14,610 回　[premium_exception](../proofs/JapanLaw.lean#L1486)

### leavebonus

**育休中の賞与保険料の免除**　[実装](../src/rules/parentBenefits.ts#L1054)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.81_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000115/20261201_507AC0000000074)　[一覧へ](#ルールから探す)

2022年10月以降開始の育児休業等で、健康保険と厚生年金の被保険者。事業主が申出をする場合。国保や雇用保険は含みません。賞与を支払う月ごとに確認します。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavebonus-month)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavebonus-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavebonus-invalid)
- 出典付きの例　[月末を含むがちょうど1か月](https://muratataturo.github.io/japan-law-as-code/#logs/public/leavebonus-month)　[参照資料](https://www.nenkin.go.jp/service/kounen/hokenryo/menjo/ikuji-menjo/20140327-05.html)
- 生成方法　うるう年の全開始日に対し終了日を前日から66日後まで動かし、期間中の月末を直接数えて比較。
- 各区分の件数と先頭の入力　[条件を満たす 26,705](https://muratataturo.github.io/japan-law-as-code/#probe/leavebonus/128)　[条件に届かない 71,017](https://muratataturo.github.io/japan-law-as-code/#probe/leavebonus/4)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/leavebonus/98821)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/leavebonus/98822)　[入力エラー 1,110](https://muratataturo.github.io/japan-law-as-code/#probe/leavebonus/1)
- Lean 照合 29,220 回　[bonus_exact_month](../proofs/JapanLaw.lean#L1494)

### motherpremium

**産休中の保険料の免除**　[実装](../src/rules/parentBenefits.ts#L1099)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.159_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/211AC0000000070/20261001_507AC0000000087)　[一覧へ](#ルールから探す)

会社員の産前産後休業。保険の対象期間として届出する初日と最終日で計算します。国民年金の産前産後免除は別制度です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/motherpremium-full)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/motherpremium-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/motherpremium-invalid)
- 出典付きの例　[産休が3回の月末を含む](https://muratataturo.github.io/japan-law-as-code/#logs/public/motherpremium-full)　[参照資料](https://www.nenkin.go.jp/shinsei/kounen/tekiyo/menjo/20140326-01.html)
- 生成方法　うるう年の全開始日に対し終了日を前日から66日後まで動かし、期間中の月末を直接数えて比較。
- 各区分の件数と先頭の入力　[計算結果 24,522](https://muratataturo.github.io/japan-law-as-code/#probe/motherpremium/2)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/motherpremium/24889)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/motherpremium/24890)　[入力エラー 375](https://muratataturo.github.io/japan-law-as-code/#probe/motherpremium/1)
- Lean 照合 14,610 回　[premium_exception](../proofs/JapanLaw.lean#L1486)

### carepension

**養育期間の年金特例を遡れる月**　[実装](../src/rules/parentBenefits.ts#L1128)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.26.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000115/20261201_507AC0000000074)　[一覧へ](#ルールから探す)

出生月から継続して養育。申出月より前の対象になり得る月だけを確認します。標準報酬月額が従前を下回る月の年金額計算に使う特例です。保険料の還付はありません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepension-two)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepension-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepension-reverse)
- 出典付きの例　[申出月の前の2年分](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepension-two)　[参照資料](https://www.nenkin.go.jp/shinsei/kounen/tekiyo/menjo/20141203.files/0000023995b0kMAEQt00.pdf#page=1)
- 生成方法　うるう年の全誕生日、申出月まで0〜61か月。直近24か月の各月を条件に当てて数える。
- 各区分の件数と先頭の入力　[計算結果 22,692](https://muratataturo.github.io/japan-law-as-code/#probe/carepension/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/carepension/22693)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/carepension/22694)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/carepension/22695)
- Lean 照合 13,149 回　[pension_month_cap](../proofs/JapanLaw.lean#L1500)

### walkedge

**歩行者が歩く側と場所**　[実装](../src/rules/roadDuties.ts#L41)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.10.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路に沿って歩く一般の歩行者を対象とします。横断中や行列、個別の通行指示は含みません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/walkedge-path)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/walkedge-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/walkedge-malformed)
- 出典付きの例　[十分な幅の路側帯がある](https://muratataturo.github.io/japan-law-as-code/#logs/public/walkedge-path)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=12)
- 生成方法　歩道等の有無、指定部分、工事と右端の危険を独立の行にした判定表
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/walkedge/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/walkedge/6)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/walkedge/7)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/walkedge/8)
- Lean 照合 5 回　[walk_side_exclusive](../proofs/JapanLaw.lean#L1512)

### footcross

**歩行者の横断場所と斜め横断**　[実装](../src/rules/roadDuties.ts#L98)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.12.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

一般の歩行者の横断場所・向きと車両等の直前直後を確認します。信号や警察官の指示も別に守る必要があります。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/footcross-near)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/footcross-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/footcross-malformed)
- 出典付きの例　[近くの横断歩道を使わず渡る](https://muratataturo.github.io/japan-law-as-code/#logs/public/footcross-near)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=13)
- 生成方法　横断場所5通り、斜め横断の指定4通り、車両の直前直後と信号4通りの直積
- 各区分の件数と先頭の入力　[計算結果 36](https://muratataturo.github.io/japan-law-as-code/#probe/footcross/1)　[個別確認 44](https://muratataturo.github.io/japan-law-as-code/#probe/footcross/4)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/footcross/81)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/footcross/82)
- Lean 照合 36 回　[foot_exceptions](../proofs/JapanLaw.lean#L1521)

### bikestrip

**自転車で通れる路側帯**　[実装](../src/rules/roadDuties.ts#L180)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

通常の自転車に乗って道路に沿って進む場合の路側帯を確認します。歩道、車道外側線だけの路肩、自転車道は対象外です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikestrip-right)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikestrip-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikestrip-malformed)
- 出典付きの例　[右側の路側帯で歩行者がいない](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikestrip-right)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/rule.html)
- 生成方法　路側帯の位置・禁止標示4通りと歩行者への影響3通りを総当たり
- 各区分の件数と先頭の入力　[計算結果 8](https://muratataturo.github.io/japan-law-as-code/#probe/bikestrip/1)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/bikestrip/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/bikestrip/13)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/bikestrip/14)
- Lean 照合 6 回　[strip_requires_all](../proofs/JapanLaw.lean#L1527)

### bikefoot

**歩道を走る普通自転車の位置・徐行・停止**　[実装](../src/rules/roadDuties.ts#L234)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_4.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通自転車で歩道を通れる条件を満たし、警察官等による通行禁止の指示がない場合に限ります。歩道に入れるかは別の判定です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikefoot-blocked)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikefoot-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikefoot-malformed)
- 出典付きの例　[進むと歩道の歩行者を妨げる](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikefoot-blocked)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/rule.html)
- 生成方法　通行指定部分、歩行者の通行と妨害について成立する組合せと保留
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/bikefoot/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/bikefoot/6)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/bikefoot/7)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/bikefoot/8)
- Lean 照合 5 回　[cycle_sidewalk_empty](../proofs/JapanLaw.lean#L1533)

### bikepass

**車が自転車の右側を通るとき**　[実装](../src/rules/roadDuties.ts#L297)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.18.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通車が、同じ方向に車道を走る自転車の右側を通るときの速度と通行方法です。歩道・自転車道、対向時、追越し自体の可否は含みません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikepass-short)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikepass-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikepass-malformed)
- 出典付きの例　[同方向の車道の自転車と間隔が不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/bikepass-short)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/202603.pdf#page=1)
- 生成方法　進路を変えて追い越す場面と間隔の異なる側方通過で両者の義務を比較
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/bikepass/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/bikepass/4)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/bikepass/5)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/bikepass/6)
- Lean 照合 3 回　[cycle_pass_disjoint](../proofs/JapanLaw.lean#L1540)

### crossyield

**横断歩道への接近と歩行者優先**　[実装](../src/rules/roadDuties.ts#L371)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

車両で信号・手信号のない横断歩道に接近し、進路の前方を横断する歩行者が対象の場合です。乗車中の自転車の横断は扱いません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crossyield-intent)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crossyield-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crossyield-malformed)
- 出典付きの例　[信号のない横断歩道を渡ろうとする人がいる](https://muratataturo.github.io/japan-law-as-code/#logs/public/crossyield-intent)　[参照資料](https://www.npa.go.jp/bureau/traffic/oudanhodou/info.html)
- 生成方法　横断中、横断意思あり、不明瞭、明らかに不在を比較し、対象違いを保留
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/crossyield/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/crossyield/5)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/crossyield/6)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/crossyield/7)
- Lean 照合 4 回　[crossing_stages](../proofs/JapanLaw.lean#L1548)

### crossblind

**横断歩道付近の停止車の脇を通るとき**　[実装](../src/rules/roadDuties.ts#L428)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

横断歩道・自転車横断帯の上またはその手前の直前に停止中の別の車両等があり、その側方を通って前に出る場面です。走行車の追抜きは別の判定です。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crossblind-open)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crossblind-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crossblind-malformed)
- 出典付きの例　[横断歩道の直前で停止中の車の前に出る](https://muratataturo.github.io/japan-law-as-code/#logs/public/crossblind-open)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=47)
- 生成方法　停止車の前に出る際の歩行者等への信号の違いを比較
- 各区分の件数と先頭の入力　[計算結果 2](https://muratataturo.github.io/japan-law-as-code/#probe/crossblind/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/crossblind/3)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/crossblind/4)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/crossblind/5)
- Lean 照合 2 回　[stopped_signal](../proofs/JapanLaw.lean#L1556)

### crosspass

**横断歩道手前の追越し・追抜き**　[実装](../src/rules/roadDuties.ts#L473)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

走行中の自動車・一般原付の側方を通って前に出る場面です。横断歩道・自転車横断帯とその手前だけを確認します。停止車、特定小型原付や自転車などの軽車両を抜く場合、通過後は対象外です。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/crosspass-near-ten)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/crosspass-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/crosspass-malformed)
- 出典付きの例　[手前ちょうど30mで普通車を追い抜く](https://muratataturo.github.io/japan-law-as-code/#logs/public/crosspass-exact)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=47)
- 生成方法　横断歩道上から手前1kmまで1cm刻みで、追越し・追抜き・横断禁止信号中の追抜き・保留を全比較
- 各区分の件数と先頭の入力　[計算結果 300,003](https://muratataturo.github.io/japan-law-as-code/#probe/crosspass/1)　[個別確認 100,001](https://muratataturo.github.io/japan-law-as-code/#probe/crosspass/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/crosspass/400005)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/crosspass/400006)
- Lean 照合 400,004 回　[moving_limit](../proofs/JapanLaw.lean#L1564)　[moving_signal_exception](../proofs/JapanLaw.lean#L1568)

### unmarked

**横断歩道のない交差点と歩行者**　[実装](../src/rules/roadDuties.ts#L547)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

横断歩道のない場所で、車両等が歩行者の横断に出会う場合の第38条の2の要件です。信号や警察官等の指示、安全運転義務は別に守ります。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/unmarked-crossing)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/unmarked-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/unmarked-malformed)
- 出典付きの例　[横断歩道のない交差点で横断中](https://muratataturo.github.io/japan-law-as-code/#logs/public/unmarked-crossing)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=47)
- 生成方法　横断歩道のない交差点の内外と横断開始前後を比較
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/unmarked/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/unmarked/4)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/unmarked/5)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/unmarked/6)
- Lean 照合 3 回　[unmarked_needs_crossing](../proofs/JapanLaw.lean#L1575)

### stopline

**「止まれ」と一時停止の位置**　[実装](../src/rules/roadDuties.ts#L592)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.43.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

環状交差点を除き、車両等が交差点またはその手前の直近で「止まれ」の指定を受ける場合の停止位置と進行妨害です。信号・警察官等による交通整理、踏切や横断歩道での停止は別に確認します。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/stopline-none)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/stopline-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/stopline-malformed)
- 出典付きの例　[止まれの標識があり、停止線なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/stopline-none)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=57)
- 生成方法　停止線の有無と一時停止の指定なし・交通整理中を区別
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/stopline/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/stopline/5)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/stopline/6)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/stopline/7)
- Lean 照合 4 回　[stop_location](../proofs/JapanLaw.lean#L1581)

### slowzone

**徐行の標識・交差点・曲がり角と坂**　[実装](../src/rules/roadDuties.ts#L641)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.42.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

車両等が道路交通法第42条で徐行すべき場所を確認します。複数に該当する場合は指定、曲がり角・坂、交差点の順に選びます。他の徐行義務は別です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/slowzone-blind)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/slowzone-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/slowzone-malformed)
- 出典付きの例　[交通整理のない見通しの悪い交差点](https://muratataturo.github.io/japan-law-as-code/#logs/public/slowzone-blind)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=51)
- 生成方法　指定と道路形状、交差点の交通整理・優先道路の例外を比較
- 各区分の件数と先頭の入力　[計算結果 8](https://muratataturo.github.io/japan-law-as-code/#probe/slowzone/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/slowzone/9)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/slowzone/10)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/slowzone/11)
- Lean 照合 8 回　[slow_priority_limited](../proofs/JapanLaw.lean#L1589)

### railstop

**踏切前の停止と進入禁止**　[実装](../src/rules/roadDuties.ts#L706)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.33.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

車両等が踏切に入る前の確認です。進行を許す信号に従える場合と、警報・遮断・前方の詰まりを区別します。踏切内の故障時は扱いません。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/railstop-clear)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/railstop-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/railstop-malformed)
- 出典付きの例　[信号のない踏切で前方が空いている](https://muratataturo.github.io/japan-law-as-code/#logs/public/railstop-clear)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=65)
- 生成方法　警報・遮断、前方の詰まりと信号の全16組で進入禁止と停止を別に確認
- 各区分の件数と先頭の入力　[計算結果 12](https://muratataturo.github.io/japan-law-as-code/#probe/railstop/1)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/railstop/12)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/railstop/17)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/railstop/18)
- Lean 照合 9 回　[rail_override](../proofs/JapanLaw.lean#L1596)

### emergency

**緊急自動車に進路を譲る方法**　[実装](../src/rules/roadDuties.ts#L793)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.40.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通車等を運転中、緊急用務で法定の方法により走行中の緊急自動車が接近した場合です。路面電車、緊急自動車自身や、緊急走行でない回送は含みません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/emergency-stop)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/emergency-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/emergency-malformed)
- 出典付きの例　[交差点のそばで救急車が接近](https://muratataturo.github.io/japan-law-as-code/#logs/public/emergency-stop)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=45)
- 生成方法　交差点付近かそれ以外かと一方通行の例外を含む12組で寄せる側と停止を比較
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/emergency/1)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/emergency/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/emergency/13)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/emergency/14)
- Lean 照合 6 回　[emergency_stop_independent](../proofs/JapanLaw.lean#L1604)

### horn

**クラクション・自転車のベルの使用**　[実装](../src/rules/roadDuties.ts#L848)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.54.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

車や自転車の運転者が警音器を使う場合です。指定場所、指定区間内の見通しのきかない場所、その他の法令上の義務を先に確認します。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/horn-point)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/horn-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/horn-malformed)
- 出典付きの例　[見通しのきかない曲がり角に警笛鳴らせの標識](https://muratataturo.github.io/japan-law-as-code/#logs/public/horn-point)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=53)
- 生成方法　指定地点・区間、別の義務、危険回避、単なる催促を区別
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/horn/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/horn/6)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/horn/7)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/horn/8)
- Lean 照合 5 回　[horn_disjoint](../proofs/JapanLaw.lean#L1611)

### jamblock

**渋滞時の交差点・横断歩道等への進入**　[実装](../src/rules/roadDuties.ts#L913)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.50.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

進路前方の車両等の状況により停止する場合の進入禁止です。交差点の中に法定の停止線があるときは、その線を越えた部分で判定します。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jamblock-jam)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jamblock-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jamblock-malformed)
- 出典付きの例　[青信号でも交差点をふさぐおそれ](https://muratataturo.github.io/japan-law-as-code/#logs/public/jamblock-jam)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=57)
- 生成方法　交差交通を妨げるおそれと、横断歩道等で停止するおそれの違いを確認
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/jamblock/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/jamblock/7)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/jamblock/8)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/jamblock/9)
- Lean 照合 6 回　[blocked_locations](../proofs/JapanLaw.lean#L1619)

### schoolbus

**通学通園バスのそばを通るとき**　[実装](../src/rules/roadDuties.ts#L973)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

運転中、児童や幼児等の送迎車両の側方を通る場面です。法定表示・乗降目的・非常点滅表示灯を確認します。追越し自体の可否やバスの発進は別です。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/schoolbus-boarding)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/schoolbus-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/schoolbus-malformed)
- 出典付きの例　[非常点滅表示灯をつけ乗降中の通園バス](https://muratataturo.github.io/japan-law-as-code/#logs/public/schoolbus-boarding)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=48)
- 生成方法　法定表示・乗降停車と点灯がそろう場合、他の停車・車種、確認不能を比較
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/schoolbus/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/schoolbus/4)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/schoolbus/6)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/schoolbus/7)
- Lean 照合 3 回　[bus_requires_pickup](../proofs/JapanLaw.lean#L1625)

### junction

**信号のない交差点の優先関係**　[実装](../src/rules/roadDuties.ts#L1029)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.36.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

信号や警察官等の交通整理・一時停止の指定がない通常の交差点で、直進する普通車同士の関係です。環状交差点・路面電車・右左折や対向車は除きます。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/junction-left)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/junction-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/junction-malformed)
- 出典付きの例　[優先道路ではなく同じ道幅で左から車](https://muratataturo.github.io/japan-law-as-code/#logs/public/junction-left)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=57)
- 生成方法　優先道路・道幅と交差車両の方向の18組で進行妨害禁止と徐行を比較
- 各区分の件数と先頭の入力　[計算結果 8](https://muratataturo.github.io/japan-law-as-code/#probe/junction/1)　[個別確認 10](https://muratataturo.github.io/japan-law-as-code/#probe/junction/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/junction/19)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/junction/20)
- Lean 照合 8 回　[junction_left](../proofs/JapanLaw.lean#L1632)

### lightphase

**信号の色・点滅と進行の条件**　[実装](../src/rules/travel.ts#L39)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

従う信号が分かっていて、停止位置を越える前の直進または横断を始める場面。警察官の指示、右左折、横断途中、踏切や交通の詰まりは別に確認します。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lightphase-cycle)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lightphase-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lightphase-malformed)
- 出典付きの例　[自転車で車道を直進、赤の点滅](https://muratataturo.github.io/japan-law-as-code/#logs/public/lightphase-cycle)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=94)
- 生成方法　施行令第2条の表。直進・横断開始の別と灯火・点滅・矢印、適用外の組合せ
- 各区分の件数と先頭の入力　[計算結果 25](https://muratataturo.github.io/japan-law-as-code/#probe/lightphase/1)　[個別確認 30](https://muratataturo.github.io/japan-law-as-code/#probe/lightphase/8)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/lightphase/56)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/lightphase/57)
- Lean 照合 55 回　[blink_red_vehicle](../proofs/JapanLaw.lean#L1761)　[flash_distinctions](../proofs/JapanLaw.lean#L1764)　[amber_exception](../proofs/JapanLaw.lean#L1768)

### speedlimit

**普通乗用車の最高速度**　[実装](../src/rules/travel.ts#L145)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.22.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

2026年9月1日以降の四輪の普通乗用車。けん引・緊急走行・他の車種は対象外です。指定のない道路は構造等から判定し、違反の認定や安全な実走速度の推定はしません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedlimit-local)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedlimit-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedlimit-malformed)
- 出典付きの例　[速度指定がなく、中央線や車両通行帯、往復分離もない一般道](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedlimit-local)　[参照資料](https://www.npa.go.jp/bureau/traffic/seikatsudouro/seikatsudoro.html)
- 生成方法　普通乗用車に適用する11通りの指定速度、指定なしの道路別上限、指定不明・適用外の全組合せ
- 各区分の件数と先頭の入力　[計算結果 83](https://muratataturo.github.io/japan-law-as-code/#probe/speedlimit/1)　[個別確認 21](https://muratataturo.github.io/japan-law-as-code/#probe/speedlimit/12)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/speedlimit/105)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/speedlimit/106)
- Lean 照合 104 回　[speed_sign_first](../proofs/JapanLaw.lean#L1782)　[speed_default_roads](../proofs/JapanLaw.lean#L1786)

### seatbelt

**シートベルトの着用義務と例外**　[実装](../src/rules/travel.ts#L251)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

座席ベルトの備付義務がある普通乗用車。幼児のチャイルドシート、タクシーなどの業務上の例外、点数・罰則は別に確認します。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/seatbelt-rear)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/seatbelt-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/seatbelt-malformed)
- 出典付きの例　[一般道で後部座席の乗員に例外なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/seatbelt-rear)　[参照資料](https://www.npa.go.jp/bureau/traffic/anzen/seatbelt.html)
- 生成方法　運転者・前後の同乗者の義務と、後退・疾病・健康上の理由・妊娠のみの相違
- 各区分の件数と先頭の入力　[計算結果 15](https://muratataturo.github.io/japan-law-as-code/#probe/seatbelt/1)　[個別確認 9](https://muratataturo.github.io/japan-law-as-code/#probe/seatbelt/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/seatbelt/25)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/seatbelt/26)
- Lean 照合 24 回　[belt_backing](../proofs/JapanLaw.lean#L1796)　[belt_passenger](../proofs/JapanLaw.lean#L1800)

### drivephone

**運転中の通話と画面の注視**　[実装](../src/rules/travel.ts#L326)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自動車・原付・自転車の運転者について道路交通法第71条第5号の5を確認します。手で保持する必要のある無線通話装置や通常のスマホ等が対象です。法定の安全装置、地域の規則や罰則は別です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/drivephone-call)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/drivephone-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/drivephone-malformed)
- 出典付きの例　[車を走らせながら手持ちの携帯電話で通常の通話](https://muratataturo.github.io/japan-law-as-code/#logs/public/drivephone-call)　[参照資料](https://www.npa.go.jp/bureau/traffic/keitai/info.html)
- 生成方法　自動車・原付・自転車と停止時、通常通話・画面注視・緊急通話・保持のみ
- 各区分の件数と先頭の入力　[計算結果 16](https://muratataturo.github.io/japan-law-as-code/#probe/drivephone/1)　[個別確認 9](https://muratataturo.github.io/japan-law-as-code/#probe/drivephone/5)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/drivephone/26)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/drivephone/27)
- Lean 照合 25 回　[phone_scope](../proofs/JapanLaw.lean#L1807)　[phone_rescue](../proofs/JapanLaw.lean#L1810)

### drivealcohol

**飲酒運転と車・酒の提供、同乗**　[実装](../src/rules/travel.ts#L401)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.65.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路での車両等の運転と、その周りの行為の禁止を確認します。酒気が残るか、何時間で運転できるか、刑罰や行政処分は判定しません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/drivealcohol-driver)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/drivealcohol-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/drivealcohol-malformed)
- 出典付きの例　[酒気を帯びて車を運転](https://muratataturo.github.io/japan-law-as-code/#logs/public/drivealcohol-driver)　[参照資料](https://www.npa.go.jp/bureau/traffic/insyu/info.html)
- 生成方法　第65条各項の主体と行為の照合、残酒不明時の保留
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/drivealcohol/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/drivealcohol/6)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/drivealcohol/8)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/drivealcohol/9)
- Lean 照合 7 回　[alcohol_roles](../proofs/JapanLaw.lean#L1816)

### hardbrake

**急ブレーキの禁止と危険回避**　[実装](../src/rules/travel.ts#L462)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.24.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

車両等の急な停止・急激な減速について、第24条の禁止だけを確認します。実際の危険や回避方法の適否、過失割合は判定しません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/hardbrake-avoidable)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/hardbrake-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/hardbrake-malformed)
- 出典付きの例　[回避の必要がない急停止](https://muratataturo.github.io/japan-law-as-code/#logs/public/hardbrake-avoidable)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=51)
- 生成方法　急停止・急減速・通常の減速と危険防止の必要性の全組合せ
- 各区分の件数と先頭の入力　[計算結果 7](https://muratataturo.github.io/japan-law-as-code/#probe/hardbrake/1)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/hardbrake/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/hardbrake/13)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/hardbrake/14)
- Lean 照合 12 回　[brake_necessity](../proofs/JapanLaw.lean#L1826)

### sidebyside

**自転車で横に並んで走る条件**　[実装](../src/rules/travel.ts#L515)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.19.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路で自転車同士が横に並んで走る場合の並進禁止と例外です。追越しの一瞬や押し歩き、走行場所の可否は別に確認します。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidebyside-forbidden)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidebyside-unspecified)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidebyside-malformed)
- 出典付きの例　[指定のない道で普通自転車2台の並進](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidebyside-forbidden)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=25)
- 生成方法　第19条の原則と第63条の5の台数・自転車の種類・指定の例外。情報不足を一部含む
- 各区分の件数と先頭の入力　[計算結果 9](https://muratataturo.github.io/japan-law-as-code/#probe/sidebyside/1)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/sidebyside/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/sidebyside/16)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/sidebyside/17)
- Lean 照合 15 回　[parallel_only_pair](../proofs/JapanLaw.lean#L1836)　[parallel_exclusion](../proofs/JapanLaw.lean#L1839)

### sigrate

**信号無視の反則金と基礎点数**　[実装](../src/rules/offences.ts#L45)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

赤色等と点滅は金額が異なります。黄色の灯火でも、安全に停止できない場合などの違反の成否はここでは判断しません。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 35件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigrate-red-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigrate-baduse)
- 出典付きの例　[普通車の赤色・黄色の灯火など](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigrate-red-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 18](https://muratataturo.github.io/japan-law-as-code/#probe/sigrate/1)　[個別確認 10](https://muratataturo.github.io/japan-law-as-code/#probe/sigrate/7)　[情報不足 54](https://muratataturo.github.io/japan-law-as-code/#probe/sigrate/8)　[入力エラー 417](https://muratataturo.github.io/japan-law-as-code/#probe/sigrate/9)
- Lean 照合 27 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_lights](../proofs/JapanLaw.lean#L7221)　[offence_row_red](../proofs/JapanLaw.lean#L7230)　[offence_row_flash](../proofs/JapanLaw.lean#L7233)

### stoprate

**一時不停止と踏切の反則金と基礎点数**　[実装](../src/rules/offences.ts#L67)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.43.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

「止まれ」の指定場所、踏切での停止・確認、遮断・警報時の立入りを区別します。赤の点滅信号に従わなかった場合は信号無視の区分を確認してください。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 41件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoprate-sign-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoprate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoprate-baduse)
- 出典付きの例　[普通車の「止まれ」の指定場所](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoprate-sign-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 24](https://muratataturo.github.io/japan-law-as-code/#probe/stoprate/1)　[個別確認 11](https://muratataturo.github.io/japan-law-as-code/#probe/stoprate/7)　[情報不足 63](https://muratataturo.github.io/japan-law-as-code/#probe/stoprate/8)　[入力エラー 482](https://muratataturo.github.io/japan-law-as-code/#probe/stoprate/9)
- Lean 照合 34 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_gate](../proofs/JapanLaw.lean#L7223)　[offence_row_sign](../proofs/JapanLaw.lean#L7236)　[offence_row_rail](../proofs/JapanLaw.lean#L7239)　[offence_row_gate](../proofs/JapanLaw.lean#L7242)

### gaprate

**車間距離不保持の反則金と基礎点数**　[実装](../src/rules/offences.ts#L95)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

前車の直後で必要な車間を保たなかった違反について、一般道路と高速自動車国道等を分けます。自動車専用道路も高速道路に含みます。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 35件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/gaprate-street-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/gaprate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/gaprate-baduse)
- 出典付きの例　[普通車の一般道路](https://muratataturo.github.io/japan-law-as-code/#logs/public/gaprate-street-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 14](https://muratataturo.github.io/japan-law-as-code/#probe/gaprate/1)　[個別確認 14](https://muratataturo.github.io/japan-law-as-code/#probe/gaprate/7)　[情報不足 54](https://muratataturo.github.io/japan-law-as-code/#probe/gaprate/8)　[入力エラー 417](https://muratataturo.github.io/japan-law-as-code/#probe/gaprate/9)
- Lean 照合 27 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_express](../proofs/JapanLaw.lean#L7218)　[offence_gap](../proofs/JapanLaw.lean#L7225)　[offence_row_street](../proofs/JapanLaw.lean#L7245)　[offence_row_express](../proofs/JapanLaw.lean#L7248)

### winkrate

**合図不履行・合図制限違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L117)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

必要な合図をしなかった場合と、動作をしないのに合図した場合などを区別します。合図の時期は別に確認します。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 35件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/winkrate-omitted-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/winkrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/winkrate-baduse)
- 出典付きの例　[普通車の必要な合図をしない](https://muratataturo.github.io/japan-law-as-code/#logs/public/winkrate-omitted-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 18](https://muratataturo.github.io/japan-law-as-code/#probe/winkrate/1)　[個別確認 10](https://muratataturo.github.io/japan-law-as-code/#probe/winkrate/7)　[情報不足 54](https://muratataturo.github.io/japan-law-as-code/#probe/winkrate/8)　[入力エラー 417](https://muratataturo.github.io/japan-law-as-code/#probe/winkrate/9)
- Lean 照合 27 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_signal](../proofs/JapanLaw.lean#L7227)　[offence_row_omitted](../proofs/JapanLaw.lean#L7251)　[offence_row_misused](../proofs/JapanLaw.lean#L7254)

### walkrate

**横断歩行者等妨害等の反則金と基礎点数**　[実装](../src/rules/offences.ts#L139)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

横断歩道等での歩行者等の優先や、横断歩道のない交差点等で横断中の歩行者に関する違反を扱います。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/walkrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/walkrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/walkrate-baduse)
- 出典付きの例　[普通車の横断歩行者等妨害等](https://muratataturo.github.io/japan-law-as-code/#logs/public/walkrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/walkrate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/walkrate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/walkrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/walkrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_ped](../proofs/JapanLaw.lean#L7257)

### passrate

**追越し違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L155)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.28.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

追越しの方法、二重追越しや追越し禁止場所の違反が対象です。追い抜きや中央線の規制は個別に確認します。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/passrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/passrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/passrate-baduse)
- 出典付きの例　[普通車の追越し違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/passrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/passrate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/passrate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/passrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/passrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_pass](../proofs/JapanLaw.lean#L7260)

### cutrate

**割込み等の反則金と基礎点数**　[実装](../src/rules/offences.ts#L178)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.32.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

法令や警察官の命令に従って停止・徐行している列などへの割込みが対象です。単なる合流を一律に扱いません。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cutrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cutrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cutrate-baduse)
- 出典付きの例　[普通車の割込み等](https://muratataturo.github.io/japan-law-as-code/#logs/public/cutrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/cutrate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/cutrate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/cutrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/cutrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_cut](../proofs/JapanLaw.lean#L7263)

### busrate

**乗合自動車発進妨害の反則金と基礎点数**　[実装](../src/rules/offences.ts#L194)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

停留所で発進の合図をした乗合自動車の発進を妨げた違反について確認します。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/busrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/busrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/busrate-baduse)
- 出典付きの例　[普通車の乗合自動車発進妨害](https://muratataturo.github.io/japan-law-as-code/#logs/public/busrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/busrate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/busrate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/busrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/busrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_bus](../proofs/JapanLaw.lean#L7266)

### tramrate

**路面電車後方不停止の反則金と基礎点数**　[実装](../src/rules/offences.ts#L209)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

乗降のため停車中の路面電車に追い付いた際の通行方法に関する違反が対象です。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/tramrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/tramrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/tramrate-baduse)
- 出典付きの例　[普通車の路面電車後方不停止](https://muratataturo.github.io/japan-law-as-code/#logs/public/tramrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/tramrate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/tramrate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/tramrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/tramrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_tram](../proofs/JapanLaw.lean#L7269)

### giverate

**追い付かれた車両の義務違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L224)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.27.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

追い付かれた側の加速禁止や進路を譲る義務に関する違反です。追い越す側の違反とは区別します。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/giverate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/giverate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/giverate-baduse)
- 出典付きの例　[普通車の追い付かれた車両の義務違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/giverate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/giverate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/giverate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/giverate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/giverate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_give](../proofs/JapanLaw.lean#L7272)

### lanerate

**進路変更禁止違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L239)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26_2.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

後続車の急な速度・方向変更を招くおそれがある進路変更や、進路変更禁止の標示に関する違反が対象です。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lanerate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lanerate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lanerate-baduse)
- 出典付きの例　[普通車の進路変更禁止違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/lanerate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/lanerate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/lanerate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/lanerate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/lanerate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_change](../proofs/JapanLaw.lean#L7275)

### saferate

**安全運転義務違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L255)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.70.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

操作や安全な速度・方法に関する安全運転義務違反の表です。他の違反と足し合わせません。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/saferate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/saferate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/saferate-baduse)
- 出典付きの例　[普通車の安全運転義務違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/saferate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/saferate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/saferate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/saferate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/saferate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_safety](../proofs/JapanLaw.lean#L7278)

### sectionrate

**通行区分違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L270)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路交通法17条1項から4項、6項の通行区分に関する違反を扱います。指定通行区分違反や通行帯違反とは違う種別です。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sectionrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sectionrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sectionrate-baduse)
- 出典付きの例　[普通車の通行区分違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/sectionrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/sectionrate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/sectionrate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/sectionrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/sectionrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_section](../proofs/JapanLaw.lean#L7281)

### bandrate

**通行帯違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L286)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

車両通行帯の通行方法を定める道路交通法20条に関する違反です。指定通行区分違反などは別に扱います。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/bandrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/bandrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/bandrate-baduse)
- 出典付きの例　[普通車の通行帯違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/bandrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/bandrate/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/bandrate/7)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/bandrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/bandrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_lane](../proofs/JapanLaw.lean#L7284)

### arrowrate

**指定通行区分違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L302)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.35.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

交差点の進行方向別の通行区分です。一般原付の二段階右折の対象交差点での左右折などは別に確認します。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/arrowrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/arrowrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/arrowrate-baduse)
- 出典付きの例　[普通車の指定通行区分違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/arrowrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/arrowrate/1)　[個別確認 8](https://muratataturo.github.io/japan-law-as-code/#probe/arrowrate/6)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/arrowrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/arrowrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_arrow](../proofs/JapanLaw.lean#L7288)

### priorityrate

**路線バス等優先通行帯違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L319)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

路線バス等の優先通行帯に関する違反です。バス専用通行帯や停留所からの発進妨害とは区別します。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/priorityrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/priorityrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/priorityrate-baduse)
- 出典付きの例　[普通車の路線バス等優先通行帯違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/priorityrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/priorityrate/1)　[個別確認 9](https://muratataturo.github.io/japan-law-as-code/#probe/priorityrate/5)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/priorityrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/priorityrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_priority](../proofs/JapanLaw.lean#L7291)

### towrate

**牽引自動車本線車道通行帯違反の反則金と基礎点数**　[実装](../src/rules/offences.ts#L336)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_8_2.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

重被牽引車をけん引する自動車の本線車道での特則です。通常の通行帯違反やけん引免許の問題は別です。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。違反名を確認済みとして参照します。特定小型原付は扱いません。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/towrate-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/towrate-use)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/towrate-baduse)
- 出典付きの例　[普通車の牽引自動車本線車道通行帯違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/towrate-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。
- 各区分の件数と先頭の入力　[計算結果 2](https://muratataturo.github.io/japan-law-as-code/#probe/towrate/1)　[個別確認 11](https://muratataturo.github.io/japan-law-as-code/#probe/towrate/3)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/towrate/8)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/towrate/9)
- Lean 照合 13 回　[offence_scope](../proofs/JapanLaw.lean#L7189)　[offence_held](../proofs/JapanLaw.lean#L7193)　[offence_cash_bounds](../proofs/JapanLaw.lean#L7196)　[offence_iff](../proofs/JapanLaw.lean#L7200)　[offence_thousand](../proofs/JapanLaw.lean#L7205)　[offence_score_scope](../proofs/JapanLaw.lean#L7208)　[offence_score_bound](../proofs/JapanLaw.lean#L7213)　[offence_bike](../proofs/JapanLaw.lean#L7216)　[offence_row_tow](../proofs/JapanLaw.lean#L7294)

### pointcarry

**違反点数の累積と加算しない条件**　[実装](../src/rules/credits.ts#L91)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.33_2.3)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

今回まで免許が有効な一般の運転者について、前回の違反の扱いを確認します。試算は別の日の2件だけです。実際の記録、免停、更新区分は判定しません。

- 公開ログ 29件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointcarry-guide)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointcarry-need-scope)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointcarry-negative)
- 出典付きの例　[何年で計算から外れる？](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointcarry-guide)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/gyosei17.html)
- 生成方法　前回の1〜5点と今回の1〜5点の全組に、前後の各期間を当てる。警視庁の2つの条件の該当と非該当、期間不明、古い入力の残存を検査。
- 各区分の件数と先頭の入力　[条件を満たす 6](https://muratataturo.github.io/japan-law-as-code/#probe/pointcarry/8)　[条件に届かない 4](https://muratataturo.github.io/japan-law-as-code/#probe/pointcarry/10)　[計算結果 91](https://muratataturo.github.io/japan-law-as-code/#probe/pointcarry/1)　[個別確認 12](https://muratataturo.github.io/japan-law-as-code/#probe/pointcarry/2)　[情報不足 26](https://muratataturo.github.io/japan-law-as-code/#probe/pointcarry/6)　[入力エラー 109](https://muratataturo.github.io/japan-law-as-code/#probe/pointcarry/3)
- Lean 照合 41,070 回　[credit_year](../proofs/JapanLaw.lean#L7085)　[credit_quarter](../proofs/JapanLaw.lean#L7090)　[credit_early](../proofs/JapanLaw.lean#L7096)　[credit_heavy](../proofs/JapanLaw.lean#L7101)　[credit_one](../proofs/JapanLaw.lean#L7107)　[credit_bound](../proofs/JapanLaw.lean#L7113)　[credit_no_return](../proofs/JapanLaw.lean#L7118)　[credit_older](../proofs/JapanLaw.lean#L7124)　[credit_new](../proofs/JapanLaw.lean#L7130)

### pointdoc

**現在の点数と運転記録の調べ方**　[実装](../src/rules/credits.ts#L208)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenterRules.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50000002053/20190701_501M60000002012)　[一覧へ](#ルールから探す)

自動車安全運転センターで取り寄せる証明書の案内です。この画面で本人の点数、記録の反映日や交付の可否は照会できません。氏名、住所、免許番号は不要です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointdoc-current)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointdoc-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointdoc-invalid)
- 出典付きの例　[今の累積点数を調べたい](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointdoc-current)　[参照資料](https://www.jsdc.or.jp/certificate/tabid/109/Default.aspx)
- 生成方法　証明書の3用途、両方、返納後、未確認の全選択肢と入力の欠落・範囲外。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/pointdoc/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/pointdoc/5)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pointdoc/7)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/pointdoc/8)
- Lean 照合 6 回　[point_doc_held](../proofs/JapanLaw.lean#L7160)　[point_doc_separate](../proofs/JapanLaw.lean#L7163)

### pointnotice

**累積点数通知書の対象と対応**　[実装](../src/rules/credits.ts#L293)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyCenterRules.8.1)　[e-Gov](https://laws.e-gov.go.jp/law/350M50000002053/20190701_501M60000002012)　[一覧へ](#ルールから探す)

自動車安全運転センターの累積点数通知書について、通知の対象になるかを確認します。到着の保証、免停、出頭、違反者講習や反則金の通知は対象外です。

- 公開ログ 23件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointnotice-letter)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointnotice-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointnotice-invalid)
- 出典付きの例　[累積点数通知書が届いたらどうする？](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointnotice-letter)　[参照資料](https://www.jsdc.or.jp/library/research/tabid/126/Default.aspx)
- 生成方法　施行規則第8条の表にある2区分と累積1〜99点を全件照合。前歴2回以上、名称不明、対象と対象外の境界、不要欄も確認。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/pointnotice/4)　[条件に届かない 195](https://muratataturo.github.io/japan-law-as-code/#probe/pointnotice/1)　[計算結果 2](https://muratataturo.github.io/japan-law-as-code/#probe/pointnotice/211)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/pointnotice/210)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/pointnotice/100)　[入力エラー 19](https://muratataturo.github.io/japan-law-as-code/#probe/pointnotice/101)
- Lean 照合 200 回　[point_letter_none](../proofs/JapanLaw.lean#L7139)　[point_letter_once](../proofs/JapanLaw.lean#L7142)　[point_letter_more](../proofs/JapanLaw.lean#L7145)　[point_letter_shift](../proofs/JapanLaw.lean#L7148)　[point_letter_disjoint](../proofs/JapanLaw.lean#L7152)

### phonefine

**ながらスマホの反則金・点数と罰則**　[実装](../src/rules/phone-fine.ts#L69)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

携帯電話使用等の違反名を確認した場合と、区分を比較する場合が対象です。通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。完全な停止中や緊急通話の例外、特定小型原付は別に確認します。

- 公開ログ 35件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/phonefine-holding-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/phonefine-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/phonefine-stale)
- 出典付きの例　[普通車で携帯電話使用等（保持）](https://muratataturo.github.io/japan-law-as-code/#logs/public/phonefine-holding-car)　[参照資料](https://www.npa.go.jp/bureau/traffic/keitai/info.html)
- 生成方法　6車種と対象外、保持・交通の危険・比較・固定画面・不明、通常の1件と6つの除外をすべて交差。非表示になった回答も検査。
- 各区分の件数と先頭の入力　[計算結果 18](https://muratataturo.github.io/japan-law-as-code/#probe/phonefine/1)　[個別確認 11](https://muratataturo.github.io/japan-law-as-code/#probe/phonefine/7)　[情報不足 14](https://muratataturo.github.io/japan-law-as-code/#probe/phonefine/8)　[入力エラー 303](https://muratataturo.github.io/japan-law-as-code/#probe/phonefine/25)
- Lean 照合 336 回　[mobile_scope](../proofs/JapanLaw.lean#L6545)　[mobile_hidden](../proofs/JapanLaw.lean#L6551)　[mobile_fixed](../proofs/JapanLaw.lean#L6557)　[mobile_without](../proofs/JapanLaw.lean#L6562)　[mobile_danger_only](../proofs/JapanLaw.lean#L6566)　[mobile_positive](../proofs/JapanLaw.lean#L6569)　[mobile_car_fee](../proofs/JapanLaw.lean#L6578)　[mobile_vehicles](../proofs/JapanLaw.lean#L6580)　[mobile_bike](../proofs/JapanLaw.lean#L6592)　[mobile_bike_fee](../proofs/JapanLaw.lean#L6595)　[mobile_two_scores](../proofs/JapanLaw.lean#L6597)　[mobile_compare](../proofs/JapanLaw.lean#L6603)　[mobile_penalty](../proofs/JapanLaw.lean#L6609)　[mobile_not_added](../proofs/JapanLaw.lean#L6613)

### licfine

**免許証不携帯・免許条件違反・無免許運転の違い**　[実装](../src/rules/lic-fine.ts#L97)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.95.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

国内の自動車・一般原付について、運転者の通常の単独の違反を扱います。外国免許、事故・飲酒・併発、16歳未満、同乗・車両提供などを除きます。違反の成立、故意・過失、運転できる車種、累積点数、欠格期間、実際の処分は判定しません。

- 公開ログ 36件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfine-forgot-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfine-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfine-stale)
- 出典付きの例　[普通車の免許は有効で、免許証を不携帯](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfine-forgot-car)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　免許の3区分、比較・不明・未回答、5車種と対象外・未回答、通常の1件と6つの除外を全交差。不要になった値も残して検査。
- 各区分の件数と先頭の入力　[計算結果 20](https://muratataturo.github.io/japan-law-as-code/#probe/licfine/1)　[個別確認 11](https://muratataturo.github.io/japan-law-as-code/#probe/licfine/6)　[情報不足 14](https://muratataturo.github.io/japan-law-as-code/#probe/licfine/7)　[入力エラー 259](https://muratataturo.github.io/japan-law-as-code/#probe/licfine/29)
- Lean 照合 294 回　[licence_scope](../proofs/JapanLaw.lean#L6657)　[licence_hidden](../proofs/JapanLaw.lean#L6663)　[licence_unknown](../proofs/JapanLaw.lean#L6669)　[licence_omitted](../proofs/JapanLaw.lean#L6672)　[licence_withhold](../proofs/JapanLaw.lean#L6677)　[licence_no_points](../proofs/JapanLaw.lean#L6682)　[licence_no_fee](../proofs/JapanLaw.lean#L6686)　[licence_forgot](../proofs/JapanLaw.lean#L6689)　[licence_absent](../proofs/JapanLaw.lean#L6693)　[licence_condition](../proofs/JapanLaw.lean#L6698)　[licence_limits](../proofs/JapanLaw.lean#L6703)　[licence_vehicles](../proofs/JapanLaw.lean#L6708)　[licence_car_fee](../proofs/JapanLaw.lean#L6713)　[licence_fees_differ](../proofs/JapanLaw.lean#L6715)　[licence_compare](../proofs/JapanLaw.lean#L6721)　[licence_three](../proofs/JapanLaw.lean#L6727)

### termnotice

**雇止めの予告と30日前の期限**　[実装](../src/rules/term.ts#L217)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.14.2)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

2024年4月以降の民間の有期労働契約が対象です。公務員、船員、同居の親族だけの事業、家事使用人、業務委託や派遣先との派遣契約などは別に確認します。厚生労働省告示第357号第2条の予告の対象と暦日の目安です。予告の対象か、予告日が間に合ったかだけで、雇止めの有効性や更新の有無は決まりません。

- 公開ログ 26件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/termnotice-start)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/termnotice-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/termnotice-impossible)
- 出典付きの例　[この試算で扱う最初の満了日に30日前の予告](https://muratataturo.github.io/japan-law-as-code/#logs/public/termnotice-start)　[参照資料](https://www.mhlw.go.jp/web/t_doc?dataId=73aa5469&dataType=0&pageNo=1)
- 生成方法　更新回数×1年の境界×明示の有無。明示済み等の不要欄を省き、暦日と日数の両方で30日の前後、年越し、うるう日、旧日付と矛盾を確認。
- 各区分の件数と先頭の入力　[条件を満たす 61](https://muratataturo.github.io/japan-law-as-code/#probe/termnotice/1)　[条件に届かない 54](https://muratataturo.github.io/japan-law-as-code/#probe/termnotice/3)　[計算結果 20](https://muratataturo.github.io/japan-law-as-code/#probe/termnotice/12)　[個別確認 23](https://muratataturo.github.io/japan-law-as-code/#probe/termnotice/30)　[情報不足 10](https://muratataturo.github.io/japan-law-as-code/#probe/termnotice/177)　[入力エラー 41](https://muratataturo.github.io/japan-law-as-code/#probe/termnotice/2)
- Lean 照合 3,901 回　[term_scope](../proofs/JapanLaw.lean#L6765)　[term_excluded](../proofs/JapanLaw.lean#L6771)　[term_boundary](../proofs/JapanLaw.lean#L6777)　[term_unsure](../proofs/JapanLaw.lean#L6781)　[term_thirty](../proofs/JapanLaw.lean#L6787)　[term_difference](../proofs/JapanLaw.lean#L6793)　[term_balance](../proofs/JapanLaw.lean#L6798)　[term_gap_mono](../proofs/JapanLaw.lean#L6803)

### termletter

**雇止めの理由証明書**　[実装](../src/rules/term.ts#L315)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.14.2)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

2024年4月以降の民間の有期労働契約が対象です。公務員、船員、同居の親族だけの事業、家事使用人、業務委託や派遣先との派遣契約などは別に確認します。厚生労働省告示第357号第3条について、予告後・不更新後の理由証明を扱います。離職票、退職証明書、解雇理由証明書は別です。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/termletter-told)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/termletter-which)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/termletter-bad)
- 出典付きの例　[予告後、満了する前に理由証明書を請求](https://muratataturo.github.io/japan-law-as-code/#logs/public/termletter-told)　[参照資料](https://www.mhlw.go.jp/web/t_doc?dataId=73aa5469&dataType=0&pageNo=1)
- 生成方法　第3条の各項ごとに更新回数・1年の境界・当初の明示・請求の有無と不明を交差し、予告前・中途を分ける。
- 各区分の件数と先頭の入力　[条件を満たす 20](https://muratataturo.github.io/japan-law-as-code/#probe/termletter/3)　[条件に届かない 26](https://muratataturo.github.io/japan-law-as-code/#probe/termletter/5)　[個別確認 47](https://muratataturo.github.io/japan-law-as-code/#probe/termletter/2)　[情報不足 15](https://muratataturo.github.io/japan-law-as-code/#probe/termletter/1)　[入力エラー 14](https://muratataturo.github.io/japan-law-as-code/#probe/termletter/102)
- Lean 照合 240 回　[term_scope](../proofs/JapanLaw.lean#L6765)　[term_excluded](../proofs/JapanLaw.lean#L6771)　[term_boundary](../proofs/JapanLaw.lean#L6777)　[term_unsure](../proofs/JapanLaw.lean#L6781)　[term_part_scope](../proofs/JapanLaw.lean#L6808)　[term_before](../proofs/JapanLaw.lean#L6812)

### termcap

**更新上限を新設・短縮する理由の説明**　[実装](../src/rules/term.ts#L398)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.14.2)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

2024年4月以降の民間の有期労働契約が対象です。公務員、船員、同居の親族だけの事業、家事使用人、業務委託や派遣先との派遣契約などは別に確認します。告示第357号第1条について、更新の上限を新設・引下げする理由の事前説明を確認します。変更の効力や不利益変更の可否は判断しません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/termcap-set)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/termcap-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/termcap-bad)
- 出典付きの例　[契約後に更新回数の上限を新設](https://muratataturo.github.io/japan-law-as-code/#logs/public/termcap-set)　[参照資料](https://www.mhlw.go.jp/web/t_doc?dataId=73aa5469&dataType=0&pageNo=1)
- 生成方法　上限の種類と時期・変更方向を全交差。初回や延長を別扱いし、未回答・不明・余分な入力を含める。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/termcap/4)　[条件に届かない 4](https://muratataturo.github.io/japan-law-as-code/#probe/termcap/2)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/termcap/6)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/termcap/1)　[入力エラー 19](https://muratataturo.github.io/japan-law-as-code/#probe/termcap/7)
- Lean 照合 10 回　[term_cap_reason](../proofs/JapanLaw.lean#L6816)　[term_cap_same](../proofs/JapanLaw.lean#L6822)　[term_cap_unknown](../proofs/JapanLaw.lean#L6828)

### termlong

**更新する契約期間を長くする配慮**　[実装](../src/rules/term.ts#L463)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.14.2)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

2024年4月以降の民間の有期労働契約が対象です。公務員、船員、同居の親族だけの事業、家事使用人、業務委託や派遣先との派遣契約などは別に確認します。厚生労働省告示第357号第4条の努力義務の対象だけを確認します。希望する期間で契約できる保証はありません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/termlong-once)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/termlong-more)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/termlong-bad)
- 出典付きの例　[1回更新し、勤続1年を超えて次も更新](https://muratataturo.github.io/japan-law-as-code/#logs/public/termlong-once)　[参照資料](https://www.mhlw.go.jp/web/t_doc?dataId=73aa5469&dataType=0&pageNo=1)
- 生成方法　更新予定と更新回数・勤続年数を全交差。更新は1回から、1年ちょうどは対象外とし古い選択を排除。
- 各区分の件数と先頭の入力　[条件を満たす 3](https://muratataturo.github.io/japan-law-as-code/#probe/termlong/12)　[条件に届かない 10](https://muratataturo.github.io/japan-law-as-code/#probe/termlong/6)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/termlong/15)　[情報不足 12](https://muratataturo.github.io/japan-law-as-code/#probe/termlong/1)　[入力エラー 69](https://muratataturo.github.io/japan-law-as-code/#probe/termlong/7)
- Lean 照合 60 回　[term_long_scope](../proofs/JapanLaw.lean#L6833)　[term_long_initial](../proofs/JapanLaw.lean#L6839)　[term_long_year](../proofs/JapanLaw.lean#L6842)　[term_long_other](../proofs/JapanLaw.lean#L6845)

### termrenew

**雇止めと更新申込みの扱い**　[実装](../src/rules/term.ts#L568)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/contract.19.1)　[e-Gov](https://laws.e-gov.go.jp/law/419AC0000000128/20200401_430AC0000000071)　[一覧へ](#ルールから探す)

2024年4月以降の民間の有期労働契約が対象です。公務員、船員、同居の親族だけの事業、家事使用人、業務委託や派遣先との派遣契約などは別に確認します。労働契約法19条の要件を整理します。法的評価が確定したと仮定した条件付きの結果で、個別の雇止めの有効性や無期転換を決めません。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/termrenew-hakuhodo)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/termrenew-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/termrenew-bad)
- 出典付きの例　[博報堂事件で認められた更新への期待](https://muratataturo.github.io/japan-law-as-code/#logs/public/termrenew-hakuhodo)　[参照資料](https://www.check-roudou.mhlw.go.jp/hanrei/taisyoku/yatoidome.html)
- 生成方法　申込みの時期と第1・2号、拒絶の法的評価を全交差。未回答、事実だけでは確定できない条件、不要な回答を区別。
- 各区分の件数と先頭の入力　[条件を満たす 6](https://muratataturo.github.io/japan-law-as-code/#probe/termrenew/10)　[条件に届かない 8](https://muratataturo.github.io/japan-law-as-code/#probe/termrenew/9)　[計算結果 1](https://muratataturo.github.io/japan-law-as-code/#probe/termrenew/1)　[個別確認 12](https://muratataturo.github.io/japan-law-as-code/#probe/termrenew/2)　[情報不足 18](https://muratataturo.github.io/japan-law-as-code/#probe/termrenew/4)　[入力エラー 67](https://muratataturo.github.io/japan-law-as-code/#probe/termrenew/21)
- Lean 照合 60 回　[term_deemed_scope](../proofs/JapanLaw.lean#L6850)　[term_offer](../proofs/JapanLaw.lean#L6856)　[term_two_routes](../proofs/JapanLaw.lean#L6859)　[term_expectation](../proofs/JapanLaw.lean#L6862)　[term_refusal](../proofs/JapanLaw.lean#L6866)　[term_neither](../proofs/JapanLaw.lean#L6871)　[term_unsolved](../proofs/JapanLaw.lean#L6874)

### buslane

**バス優先レーンと専用レーンの通行**　[実装](../src/rules/lanes.ts#L89)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

路線バス等の優先・専用通行帯の扱いです。停留所からの発進、通行禁止区間、バス専用道路、個別の指定や取締りの当否は別に確認します。

- 公開ログ 23件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/buslane-clear)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/buslane-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/buslane-stale)
- 出典付きの例　[普通車で空いているバス優先通行帯を通る](https://muratataturo.github.io/japan-law-as-code/#logs/public/buslane-clear)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=45)
- 生成方法　時間外・専用・優先、対象5区分、例外と混雑・接近を組み合わせて確認。後から不要になった入力を拒否する。
- 各区分の件数と先頭の入力　[計算結果 19](https://muratataturo.github.io/japan-law-as-code/#probe/buslane/1)　[個別確認 8](https://muratataturo.github.io/japan-law-as-code/#probe/buslane/5)　[情報不足 11](https://muratataturo.github.io/japan-law-as-code/#probe/buslane/9)　[入力エラー 69](https://muratataturo.github.io/japan-law-as-code/#probe/buslane/2)
- Lean 照合 320 回　[bus_lane_hours](../proofs/JapanLaw.lean#L6993)　[bus_lane_unknown](../proofs/JapanLaw.lean#L6995)　[bus_lane_only](../proofs/JapanLaw.lean#L6997)　[bus_lane_priority](../proofs/JapanLaw.lean#L6999)　[bus_lane_small](../proofs/JapanLaw.lean#L7001)　[bus_lane_exceptions](../proofs/JapanLaw.lean#L7004)　[bus_lane_scope](../proofs/JapanLaw.lean#L7008)

### arrowlane

**交差点の進行方向別通行区分**　[実装](../src/rules/lanes.ts#L244)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.35.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

車両通行帯があり、交差点で進行する方向ごとに通行区分の指定がある道路を扱います。現場の表示の効力や他の規制、違反の成否は別に確認します。

- 公開ログ 20件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/arrowlane-align)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/arrowlane-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/arrowlane-stale)
- 出典付きの例　[普通車で指定の方向と一致](https://muratataturo.github.io/japan-law-as-code/#logs/public/arrowlane-align)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=57)
- 生成方法　方向別の指定、一般原付の直進と左右折、二段階の場所、緊急車両・工事と指定方向を交差。未回答・古い入力も検査。
- 各区分の件数と先頭の入力　[条件を満たす 3](https://muratataturo.github.io/japan-law-as-code/#probe/arrowlane/26)　[条件に届かない 3](https://muratataturo.github.io/japan-law-as-code/#probe/arrowlane/25)　[計算結果 12](https://muratataturo.github.io/japan-law-as-code/#probe/arrowlane/1)　[個別確認 9](https://muratataturo.github.io/japan-law-as-code/#probe/arrowlane/2)　[情報不足 13](https://muratataturo.github.io/japan-law-as-code/#probe/arrowlane/11)　[入力エラー 71](https://muratataturo.github.io/japan-law-as-code/#probe/arrowlane/3)
- Lean 照合 720 回　[arrow_lane_unmarked](../proofs/JapanLaw.lean#L7023)　[arrow_lane_light](../proofs/JapanLaw.lean#L7025)　[arrow_lane_two](../proofs/JapanLaw.lean#L7027)　[arrow_lane_direct](../proofs/JapanLaw.lean#L7029)　[arrow_lane_obstacle](../proofs/JapanLaw.lean#L7033)　[arrow_lane_match](../proofs/JapanLaw.lean#L7035)　[arrow_lane_failure](../proofs/JapanLaw.lean#L7037)

### towlane

**トレーラーをけん引する車の本線車道の通行帯**　[実装](../src/rules/lanes.ts#L376)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_8_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

車両通行帯がある本線車道の通行区分だけを調べます。進入・追越しの可否、けん引免許や車両の保安基準は別の確認です。総重量は1～200,000kg（整数）の範囲で比較します。

- 公開ログ 23件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/towlane-light)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/towlane-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/towlane-stale)
- 出典付きの例　[車両総重量749kg](https://muratataturo.github.io/japan-law-as-code/#logs/public/towlane-light)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=74)
- 生成方法　けん引の構造、総重量1～3,000kgの全整数と上限、道路区分と例外全種。重い被けん引車の判定と追越し位置を別々に照合。
- 各区分の件数と先頭の入力　[計算結果 36,782](https://muratataturo.github.io/japan-law-as-code/#probe/towlane/16)　[個別確認 9,010](https://muratataturo.github.io/japan-law-as-code/#probe/towlane/1)　[情報不足 9,013](https://muratataturo.github.io/japan-law-as-code/#probe/towlane/9)　[入力エラー 6,027](https://muratataturo.github.io/japan-law-as-code/#probe/towlane/2)
- Lean 照合 54,540 回　[trailer_lane_weight](../proofs/JapanLaw.lean#L7051)　[trailer_lane_edge](../proofs/JapanLaw.lean#L7054)　[trailer_lane_not_equipped](../proofs/JapanLaw.lean#L7056)　[trailer_lane_outside](../proofs/JapanLaw.lean#L7058)　[trailer_lane_only_right](../proofs/JapanLaw.lean#L7060)　[trailer_lane_marked](../proofs/JapanLaw.lean#L7064)　[trailer_lane_first](../proofs/JapanLaw.lean#L7068)　[trailer_lane_exception](../proofs/JapanLaw.lean#L7072)

### carlamp

**走行中の点灯義務とトンネルの照明**　[実装](../src/rules/lighting.ts#L148)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.52.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路を走行する自動車と原付の点灯義務です。自転車、室内照明が必要な乗合自動車、灯火の故障・保安基準や常時点灯の装備、取締りは別途確認します。

- 公開ログ 24件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/carlamp-night)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/carlamp-pending)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/carlamp-stale)
- 出典付きの例　[日没後は街灯があっても点灯](https://muratataturo.github.io/japan-law-as-code/#logs/public/carlamp-night)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=68)
- 生成方法　昼の視界と夜のトンネル照明を0〜1,000mの全整数と上限で比較。道路区分・けん引の向き・原付、不要になった入力も照合。
- 各区分の件数と先頭の入力　[計算結果 5,523](https://muratataturo.github.io/japan-law-as-code/#probe/carlamp/7)　[個別確認 507](https://muratataturo.github.io/japan-law-as-code/#probe/carlamp/1)　[情報不足 514](https://muratataturo.github.io/japan-law-as-code/#probe/carlamp/6)　[入力エラー 3,545](https://muratataturo.github.io/japan-law-as-code/#probe/carlamp/2)
- Lean 照合 20,280 回　[lights_dark](../proofs/JapanLaw.lean#L6886)　[lights_tunnel](../proofs/JapanLaw.lean#L6890)　[lights_same_distance](../proofs/JapanLaw.lean#L6894)　[lights_fast_range](../proofs/JapanLaw.lean#L6899)　[lights_night_vehicle](../proofs/JapanLaw.lean#L6902)　[lights_day_clear](../proofs/JapanLaw.lean#L6904)　[lights_road_unknown](../proofs/JapanLaw.lean#L6906)　[lights_bad_time](../proofs/JapanLaw.lean#L6908)

### parklamp

**夜間・濃霧での駐停車とハザード**　[実装](../src/rules/lighting.ts#L283)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.18.2)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

自動車が道路に駐車・停車する場合の灯火です。渋滞・信号待ち中の合図や、取り付けた灯火の保安基準への適合は扱いません。駐停車できる場所か、故障時の表示や安全確保が別に必要かは、この判定に含みません。

- 公開ログ 24件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/parklamp-boundary)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/parklamp-width)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/parklamp-wrong)
- 出典付きの例　[車道幅5.5mの夜間駐車で消灯](https://muratataturo.github.io/japan-law-as-code/#logs/public/parklamp-boundary)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=68)
- 生成方法　幅員1〜1,000cmの全整数と上限、昼の視界と夜、点灯中の灯火・照明・停止表示器材。高速で一般道の例外を入力した場合を別に検査。
- 各区分の件数と先頭の入力　[計算結果 27,374](https://muratataturo.github.io/japan-law-as-code/#probe/parklamp/1)　[個別確認 8,609](https://muratataturo.github.io/japan-law-as-code/#probe/parklamp/2)　[情報不足 9,068](https://muratataturo.github.io/japan-law-as-code/#probe/parklamp/3)　[入力エラー 25,035](https://muratataturo.github.io/japan-law-as-code/#probe/parklamp/6)
- Lean 照合 48,048 回　[stopped_width](../proofs/JapanLaw.lean#L6919)　[stopped_narrow](../proofs/JapanLaw.lean#L6922)　[stopped_motorway](../proofs/JapanLaw.lean#L6924)　[stopped_rear](../proofs/JapanLaw.lean#L6926)　[stopped_lamp_signal](../proofs/JapanLaw.lean#L6930)　[stopped_unknown](../proofs/JapanLaw.lean#L6933)　[stopped_only_need](../proofs/JapanLaw.lean#L6936)

### lowbeam

**対向車・前車とハイビームの切替え**　[実装](../src/rules/lighting.ts#L419)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.52.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自動車・原付・トロリーバスの灯火の操作です。法定の操作条件を扱います。装備の適合、常に上向きにする義務の有無や、事故の過失割合を決めません。

- 公開ログ 22件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lowbeam-switch)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lowbeam-pending)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lowbeam-power)
- 出典付きの例　[対向車の妨げ、1万1カンデラの上向き](https://muratataturo.github.io/japan-law-as-code/#logs/public/lowbeam-switch)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=68)
- 生成方法　行き違い・直後と妨げ、装備ごとの光度1〜12,000cdと上限。トロリーバスは光度を使わない。暗い場所の2種類の視界条件も照合。
- 各区分の件数と先頭の入力　[計算結果 72,048](https://muratataturo.github.io/japan-law-as-code/#probe/lowbeam/1)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/lowbeam/2)　[情報不足 25](https://muratataturo.github.io/japan-law-as-code/#probe/lowbeam/4)　[入力エラー 54](https://muratataturo.github.io/japan-law-as-code/#probe/lowbeam/17)
- Lean 照合 72,044 回　[beam_switch](../proofs/JapanLaw.lean#L6947)　[beam_dip](../proofs/JapanLaw.lean#L6950)　[beam_equal](../proofs/JapanLaw.lean#L6954)　[beam_trolley](../proofs/JapanLaw.lean#L6957)　[beam_behind](../proofs/JapanLaw.lean#L6960)　[beam_safe](../proofs/JapanLaw.lean#L6962)　[beam_need_info](../proofs/JapanLaw.lean#L6964)

### mudsplash

**水たまり・ぬかるみでの泥はね防止**　[実装](../src/rules/lighting.ts#L513)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.71.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路を通行する運転者の飛散防止に関する義務です。故意・過失や個別の違反、損害賠償、クリーニング代は判断しません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/mudsplash-puddle)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/mudsplash-incomplete)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/mudsplash-stale)
- 出典付きの例　[水たまりで歩行者に水をかけない対策](https://muratataturo.github.io/japan-law-as-code/#logs/public/mudsplash-puddle)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=47)
- 生成方法　路面4通りと対策・事後の相談。対策の例を違反の認定に変えず、不要な組み合わせは拒否。
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/mudsplash/2)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/mudsplash/3)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/mudsplash/1)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/mudsplash/8)
- Lean 照合 16 回　[splash_required](../proofs/JapanLaw.lean#L6972)　[splash_other](../proofs/JapanLaw.lean#L6975)　[splash_after](../proofs/JapanLaw.lean#L6977)　[splash_prevention](../proofs/JapanLaw.lean#L6980)

### speedfine

**速度超過の反則金と基礎点数**　[実装](../src/rules/velocity.ts#L175)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.125.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。この車に適用される最高速度が確定済みで、速度は整数km/hを想定します。測定、取り締まりの余裕、道路や車両の通行資格は扱いません。

- 公開ログ 86件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedfine-road1)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedfine-empty)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedfine-fraction)
- 出典付きの例　[普通車・一般道路で時速1km超過](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedfine-road1)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)
- 生成方法　超過幅1〜500km/hの全整数と6車種・道路3通り、最高速度1〜300と走行速度0〜500の全組合せ、金額・点数表の境界、保留、途中で不要になった値を照合する。
- 各区分の件数と先頭の入力　[条件に届かない 45,451](https://muratataturo.github.io/japan-law-as-code/#probe/speedfine/9613)　[計算結果 112,074](https://muratataturo.github.io/japan-law-as-code/#probe/speedfine/1)　[個別確認 2,073](https://muratataturo.github.io/japan-law-as-code/#probe/speedfine/6943)　[情報不足 10](https://muratataturo.github.io/japan-law-as-code/#probe/speedfine/159974)　[入力エラー 396](https://muratataturo.github.io/japan-law-as-code/#probe/speedfine/2)
- Lean 照合 156,300 回　[velocity_zero](../proofs/JapanLaw.lean#L7330)　[velocity_recover](../proofs/JapanLaw.lean#L7333)　[velocity_shift](../proofs/JapanLaw.lean#L7336)　[velocity_reverse](../proofs/JapanLaw.lean#L7339)　[velocity_scope](../proofs/JapanLaw.lean#L7342)　[velocity_restricted](../proofs/JapanLaw.lean#L7345)　[velocity_cycle](../proofs/JapanLaw.lean#L7348)　[velocity_band_range](../proofs/JapanLaw.lean#L7350)　[velocity_band_iff](../proofs/JapanLaw.lean#L7353)　[velocity_thousands](../proofs/JapanLaw.lean#L7356)　[velocity_cash_bounds](../proofs/JapanLaw.lean#L7359)　[velocity_cash_iff](../proofs/JapanLaw.lean#L7363)　[velocity_regular_limit](../proofs/JapanLaw.lean#L7378)　[velocity_high_limit](../proofs/JapanLaw.lean#L7382)　[velocity_points_monotone](../proofs/JapanLaw.lean#L7386)　[velocity_top](../proofs/JapanLaw.lean#L7390)　[velocity_six](../proofs/JapanLaw.lean#L7393)　[velocity_three](../proofs/JapanLaw.lean#L7396)　[velocity_two](../proofs/JapanLaw.lean#L7399)　[velocity_one](../proofs/JapanLaw.lean#L7402)　[velocity_different](../proofs/JapanLaw.lean#L7405)　[velocity_fourteen](../proofs/JapanLaw.lean#L7408)　[velocity_thirty](../proofs/JapanLaw.lean#L7410)　[velocity_thirtyfive](../proofs/JapanLaw.lean#L7412)　[velocity_pair](../proofs/JapanLaw.lean#L7414)

### followgap

**前車との車間距離を保つ義務**　[実装](../src/rules/spacing.ts#L42)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自分が普通乗用車を運転する場合です。前車との位置関係から法26条の義務を確認します。速度や実測値だけで違反や事故責任は決めません。

- 公開ログ 5件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/followgap-direct)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/followgap-path)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/followgap-number)
- 出典付きの例　[前の車と同じ進路ですぐ後ろを走っている](https://muratataturo.github.io/japan-law-as-code/#logs/public/followgap-direct)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=50)
- 生成方法　直後、別の進路、不明。メートルや時間で義務の有無を決めない。
- 各区分の件数と先頭の入力　[計算結果 2](https://muratataturo.github.io/japan-law-as-code/#probe/followgap/4)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/followgap/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/followgap/1)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/followgap/2)
- Lean 照合 3 回　[gap_relation_direct](../proofs/JapanLaw.lean#L7457)　[gap_relation_other](../proofs/JapanLaw.lean#L7460)

### highgap

**高速道路の車間距離の目安**　[実装](../src/rules/spacing.ts#L79)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自分が普通乗用車を運転する場合です。高速道路で同じ進路を進む前車の直後を想定します。警察庁の教則73ページに挙がる2速度での学習用の概算です。最低距離や安全性、速度の適法性は判定しません。

- 公開ログ 35件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/highgap-dry80)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/highgap-surface-80)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/highgap-zero)
- 出典付きの例　[高速道路で80km/h、乾いた路面で新しいタイヤ](https://muratataturo.github.io/japan-law-as-code/#logs/public/highgap-dry80)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=73)
- 生成方法　速度1～300km/hの全整数と路面・タイヤの組合せ。教則掲載の2速度4条件以外は数値を出さない。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/highgap/1118)　[個別確認 308](https://muratataturo.github.io/japan-law-as-code/#probe/highgap/9)　[情報不足 10](https://muratataturo.github.io/japan-law-as-code/#probe/highgap/1)　[入力エラー 3,896](https://muratataturo.github.io/japan-law-as-code/#probe/highgap/2)
- Lean 照合 312 回　[gap_no_interpolation](../proofs/JapanLaw.lean#L7462)　[gap_conditions](../proofs/JapanLaw.lean#L7464)　[gap_mixed](../proofs/JapanLaw.lean#L7468)　[gap_dry_examples](../proofs/JapanLaw.lean#L7471)　[gap_rain_examples](../proofs/JapanLaw.lean#L7472)　[gap_rain_double](../proofs/JapanLaw.lean#L7473)　[gap_undecided](../proofs/JapanLaw.lean#L7475)

### tramstop

**停車中の路面電車の後ろでの停止と徐行**　[実装](../src/rules/spacing.ts#L164)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自分が普通乗用車を運転する場合です。乗客の乗り降りのために停車中の路面電車に追い付いた場面で、左側を通るときの法31条を確認します。進行中の追越しや軌道敷への進入は別です。

- 公開ログ 30件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/tramstop-zone)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/tramstop-reason)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/tramstop-negative)
- 出典付きの例　[乗客のための安全地帯がある](https://muratataturo.github.io/japan-law-as-code/#logs/public/tramstop-zone)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=46)
- 生成方法　左側の間隔0〜100mを1cm刻み。乗降中・安全地帯あり・理由不明などの不要になった入力を拒否。
- 各区分の件数と先頭の入力　[計算結果 10,003](https://muratataturo.github.io/japan-law-as-code/#probe/tramstop/7)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/tramstop/2)　[情報不足 8](https://muratataturo.github.io/japan-law-as-code/#probe/tramstop/1)　[入力エラー 20,026](https://muratataturo.github.io/japan-law-as-code/#probe/tramstop/3)
- Lean 照合 10,007 回　[tram_purpose](../proofs/JapanLaw.lean#L7478)　[tram_zone](../proofs/JapanLaw.lean#L7479)　[tram_people](../proofs/JapanLaw.lean#L7480)　[tram_equal](../proofs/JapanLaw.lean#L7481)　[tram_slow_iff](../proofs/JapanLaw.lean#L7482)　[tram_stop_iff](../proofs/JapanLaw.lean#L7486)　[tram_unknown_zone](../proofs/JapanLaw.lean#L7490)　[tram_unknown_people](../proofs/JapanLaw.lean#L7493)　[tram_monotone](../proofs/JapanLaw.lean#L7494)

### busstart

**停留所から発進する路線バスなどの保護**　[実装](../src/rules/spacing.ts#L271)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自分が普通乗用車を運転する場合です。停留所で乗降のため停車していた乗合自動車の後方で、発進の進路変更を妨げてはいけない場合を確認します。バス専用・優先通行帯の規制は含めません。

- 公開ログ 21件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/busstart-hand-yield)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/busstart-hand-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/busstart-bad-position)
- 出典付きの例　[手の合図で急操作なく譲れる](https://muratataturo.github.io/japan-law-as-code/#logs/public/busstart-hand-yield)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=45)
- 生成方法　手・方向指示器と急な速度変更・方向変更をそれぞれ独立に確認。
- 各区分の件数と先頭の入力　[計算結果 7](https://muratataturo.github.io/japan-law-as-code/#probe/busstart/7)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/busstart/2)　[情報不足 7](https://muratataturo.github.io/japan-law-as-code/#probe/busstart/1)　[入力エラー 17](https://muratataturo.github.io/japan-law-as-code/#probe/busstart/3)
- Lean 照合 12 回　[bus_position](../proofs/JapanLaw.lean#L7497)　[bus_signal_equal](../proofs/JapanLaw.lean#L7499)　[bus_no_signal](../proofs/JapanLaw.lean#L7500)　[bus_protect_iff](../proofs/JapanLaw.lean#L7501)　[bus_abrupt_iff](../proofs/JapanLaw.lean#L7504)　[bus_abrupt_equal](../proofs/JapanLaw.lean#L7507)　[bus_abrupt_hold](../proofs/JapanLaw.lean#L7508)

### passcut

**停止する車列への割込みと横切り**　[実装](../src/rules/spacing.ts#L359)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.32.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自分が普通乗用車を運転する場合です。自車が追い付いた車両等の側方を通過する場合の法32条です。すべての渋滞や合流、前方に出ないすり抜けの可否は判定しません。

- 公開ログ 29件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/passcut-law-front-ahead)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/passcut-reason)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/passcut-bad-reason)
- 出典付きの例　[法令で停止、先頭の車の前に割り込む](https://muratataturo.github.io/japan-law-as-code/#logs/public/passcut-law-front-ahead)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=55)
- 生成方法　停止の理由3種と後続の列、割込みと前の横切りの区別。不明な理由や動作は保留。
- 各区分の件数と先頭の入力　[条件に届かない 12](https://muratataturo.github.io/japan-law-as-code/#probe/passcut/8)　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/passcut/7)　[個別確認 10](https://muratataturo.github.io/japan-law-as-code/#probe/passcut/2)　[情報不足 13](https://muratataturo.github.io/japan-law-as-code/#probe/passcut/1)　[入力エラー 14](https://muratataturo.github.io/japan-law-as-code/#probe/passcut/39)
- Lean 照合 28 回　[queue_prohibit](../proofs/JapanLaw.lean#L7511)　[queue_line](../proofs/JapanLaw.lean#L7515)　[queue_causes](../proofs/JapanLaw.lean#L7516)　[queue_unknown](../proofs/JapanLaw.lean#L7517)　[queue_side](../proofs/JapanLaw.lean#L7518)　[queue_hold](../proofs/JapanLaw.lean#L7519)

### passgain

**追い付かれた側の加速の禁止**　[実装](../src/rules/spacing.ts#L456)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.27.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自分が普通乗用車を運転する場合です。他の車に追い付かれたときの法27条1項の加速の禁止です。乗合自動車やトロリーバスを運転している場合は含みません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/passgain-higher)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/passgain-speed)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/passgain-bad-speed)
- 出典付きの例　[法定最高速度が高い車に追い付かれた](https://muratataturo.github.io/japan-law-as-code/#logs/public/passgain-higher)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=55)
- 生成方法　法定最高速度と引き続き進む実際の速度を別に検査。法定最高速度が不明でも遅く進み続ける場合を含む。
- 各区分の件数と先頭の入力　[条件に届かない 3](https://muratataturo.github.io/japan-law-as-code/#probe/passgain/1)　[計算結果 1](https://muratataturo.github.io/japan-law-as-code/#probe/passgain/3)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/passgain/4)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/passgain/8)　[入力エラー 8](https://muratataturo.github.io/japan-law-as-code/#probe/passgain/11)
- Lean 照合 7 回　[caught_higher](../proofs/JapanLaw.lean#L7522)　[caught_slower](../proofs/JapanLaw.lean#L7523)　[caught_due](../proofs/JapanLaw.lean#L7524)　[caught_out](../proofs/JapanLaw.lean#L7527)　[caught_hold](../proofs/JapanLaw.lean#L7530)

### yieldpass

**追い付かれた側が左に寄って譲る条件**　[実装](../src/rules/spacing.ts#L499)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.27.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自分が普通乗用車を運転する場合です。他の車に追い付かれたときの法27条2項を確認します。緊急自動車やバスの特別な規定は別です。

- 公開ログ 22件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/yieldpass-bands)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/yieldpass-band)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/yieldpass-bad-band)
- 出典付きの例　[車両通行帯も余地もなく法定最高速度の高い車が来た](https://muratataturo.github.io/japan-law-as-code/#logs/public/yieldpass-higher)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=55)
- 生成方法　車両通行帯、道路中央等までの余地、追い付いた車との比較の順に確認。加速禁止とは異なる条件。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/yieldpass/3)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/yieldpass/2)　[情報不足 9](https://muratataturo.github.io/japan-law-as-code/#probe/yieldpass/1)　[入力エラー 43](https://muratataturo.github.io/japan-law-as-code/#probe/yieldpass/10)
- Lean 照合 11 回　[caught_bands](../proofs/JapanLaw.lean#L7534)　[caught_room](../proofs/JapanLaw.lean#L7535)　[caught_left_iff](../proofs/JapanLaw.lean#L7536)　[caught_both](../proofs/JapanLaw.lean#L7540)　[caught_separate](../proofs/JapanLaw.lean#L7542)　[caught_left_speed](../proofs/JapanLaw.lean#L7543)　[caught_road_unknown](../proofs/JapanLaw.lean#L7547)　[caught_left_unknown_max](../proofs/JapanLaw.lean#L7551)

### passkind

**追越しと追抜きの区別**　[実装](../src/rules/passing.ts#L45)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合です。事故の責任や点数は対象外です。前を走る車両等に追い付いた後の動きで、法2条1項21号の「追越し」に当たるかを確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/passkind-move)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/passkind-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/passkind-invalid)
- 出典付きの例　[前車に追い付き、進路を変えてその横から前に出る](https://muratataturo.github.io/japan-law-as-code/#logs/public/passkind-move)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=54)
- 生成方法　法2条の追越しの定義。進路の変更と前方に出る動作を区別。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/passkind/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/passkind/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/passkind/5)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/passkind/6)
- Lean 照合 4 回　[passing_action_exact](../proofs/JapanLaw.lean#L7595)　[passing_action_distinct](../proofs/JapanLaw.lean#L7598)　[passing_action_hold](../proofs/JapanLaw.lean#L7599)

### passzone

**追越し禁止の場所と手前30m**　[実装](../src/rules/passing.ts#L116)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.30.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合です。事故の責任や点数は対象外です。前を走る車両を追い越すための進路変更・側方通過について、選んだ場所での法30条の規制を確認します。複数の場所や規制が重なるときは一つずつ確認してください。

- 公開ログ 72件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/passzone-sign)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/passzone-tunnel-info)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/passzone-old-target)
- 出典付きの例　[標識等で追越し禁止の区間で乗用車を追い越す](https://muratataturo.github.io/japan-law-as-code/#logs/public/passzone-sign)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=54)
- 生成方法　交差点・踏切・横断歩道等の0〜1,000mを全て1cm刻みで照合。優先道路の根拠、車種の除外、トンネルの車両通行帯、古い条件を別に検査。
- 各区分の件数と先頭の入力　[条件に届かない 9,008](https://muratataturo.github.io/japan-law-as-code/#probe/passzone/8)　[計算結果 297,011](https://muratataturo.github.io/japan-law-as-code/#probe/passzone/2)　[個別確認 3,011](https://muratataturo.github.io/japan-law-as-code/#probe/passzone/3)　[情報不足 3,019](https://muratataturo.github.io/japan-law-as-code/#probe/passzone/1)　[入力エラー 65](https://muratataturo.github.io/japan-law-as-code/#probe/passzone/4)
- Lean 照合 309,030 回　[passing_place_unknown](../proofs/JapanLaw.lean#L7603)　[passing_place_small](../proofs/JapanLaw.lean#L7605)　[passing_small_exact](../proofs/JapanLaw.lean#L7607)　[passing_far_exact](../proofs/JapanLaw.lean#L7611)　[passing_junction_exact](../proofs/JapanLaw.lean#L7615)　[passing_priority_exact](../proofs/JapanLaw.lean#L7618)　[passing_junction_hold](../proofs/JapanLaw.lean#L7622)　[passing_rail_exact](../proofs/JapanLaw.lean#L7626)　[passing_cross_exact](../proofs/JapanLaw.lean#L7628)　[passing_sites_separate](../proofs/JapanLaw.lean#L7630)　[passing_nearer](../proofs/JapanLaw.lean#L7633)　[passing_tunnel_exact](../proofs/JapanLaw.lean#L7642)　[passing_tunnel_bands](../proofs/JapanLaw.lean#L7646)　[passing_fixed_sites](../proofs/JapanLaw.lean#L7648)　[passing_place_range](../proofs/JapanLaw.lean#L7652)

### passcentre

**追越しで中央線を越える条件**　[実装](../src/rules/passing.ts#L302)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17.5)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合です。事故の責任や点数は対象外です。対面通行の道路で、追越しのために中央から右側部分へはみ出す場合の法17条5項4号だけを調べます。一方通行、工事、駐車車両の回避、同方向の境界線は別です。

- 公開ログ 31件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/passcentre-yellow)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/passcentre-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/passcentre-old-width)
- 出典付きの例　[追越しのためのはみ出し禁止が自分側にある](https://muratataturo.github.io/japan-law-as-code/#logs/public/passcentre-yellow)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=54)
- 生成方法　左側部分1〜10,000cmで法17条5項4号を照合。自分側の規制、6m未満、見通し、反対方向の交通、無関係な追加入力の扱い。
- 各区分の件数と先頭の入力　[条件に届かない 10,600](https://muratataturo.github.io/japan-law-as-code/#probe/passcentre/3)　[計算結果 599](https://muratataturo.github.io/japan-law-as-code/#probe/passcentre/15)　[個別確認 1,199](https://muratataturo.github.io/japan-law-as-code/#probe/passcentre/2)　[情報不足 1,204](https://muratataturo.github.io/japan-law-as-code/#probe/passcentre/1)　[入力エラー 20,015](https://muratataturo.github.io/japan-law-as-code/#probe/passcentre/5)
- Lean 照合 12,398 回　[passing_centre_mark](../proofs/JapanLaw.lean#L7656)　[passing_centre_unknown](../proofs/JapanLaw.lean#L7657)　[passing_centre_width](../proofs/JapanLaw.lean#L7661)　[passing_centre_hidden](../proofs/JapanLaw.lean#L7665)　[passing_centre_risk](../proofs/JapanLaw.lean#L7667)　[passing_centre_exact](../proofs/JapanLaw.lean#L7669)　[passing_centre_review](../proofs/JapanLaw.lean#L7673)　[passing_centre_edge](../proofs/JapanLaw.lean#L7676)

### passside

**追越しで通る側と前車の位置**　[実装](../src/rules/passing.ts#L406)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.28.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合です。事故の責任や点数は対象外です。追越し自体が禁止されていない場合の通行側を確認します。停車中の車、乗客が乗降するため停車中の路面電車は別に確認します。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/passside-normal)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/passside-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/passside-bad-position)
- 出典付きの例　[進行中の通常の前車の右を通る](https://muratataturo.github.io/japan-law-as-code/#logs/public/passside-normal)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=55)
- 生成方法　前車が右折のため寄った後と移動前を区別。路面電車の左端の軌道の例外だけから逆側を許可しない。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/passside/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/passside/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/passside/7)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/passside/8)
- Lean 照合 6 回　[passing_right_exact](../proofs/JapanLaw.lean#L7678)　[passing_left_exact](../proofs/JapanLaw.lean#L7681)　[passing_side_unknown](../proofs/JapanLaw.lean#L7684)　[passing_tram_edge](../proofs/JapanLaw.lean#L7687)

### passdouble

**二重追越しを始めてはいけない場合**　[実装](../src/rules/passing.ts#L487)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.29.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合です。事故の責任や点数は対象外です。前車をさらに追い越す場面で、法29条の開始禁止を確認します。追越しに当たるか、場所・標示・安全は別に確認します。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/passdouble-car)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/passdouble-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/passdouble-tram)
- 出典付きの例　[自動車を追い越そうとする前車をさらに追い越す](https://muratataturo.github.io/japan-law-as-code/#logs/public/passdouble-car)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=54)
- 生成方法　前車が追い越す相手で二重追越しの開始禁止を照合。前車の相手が原付・軽車両のときと不明を区別。
- 各区分の件数と先頭の入力　[条件に届かない 2](https://muratataturo.github.io/japan-law-as-code/#probe/passdouble/1)　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/passdouble/3)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/passdouble/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/passdouble/8)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/passdouble/7)
- Lean 照合 6 回　[passing_double_exact](../proofs/JapanLaw.lean#L7691)　[passing_double_type](../proofs/JapanLaw.lean#L7694)　[passing_double_other](../proofs/JapanLaw.lean#L7697)

### passkeep

**追越し車線に出るときと戻る車線**　[実装](../src/rules/passing.ts#L540)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合です。事故の責任や点数は対象外です。車両通行帯がある道路の法20条の原則を確認します。専用通行帯、進行方向別の指定、右左折の準備、緊急時などの事情がない場合です。

- 公開ログ 24件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/passkeep-two-start)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/passkeep-two-action)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/passkeep-old-start)
- 出典付きの例　[2通行帯で追越しを終えた後](https://muratataturo.github.io/japan-law-as-code/#logs/public/passkeep-two-finish)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=55)
- 生成方法　通行帯数・指定、追越しの前後、遅い速度による妨害と未確定の組合せ。通行帯の条件を変えた際に無効となる欄も検査。
- 各区分の件数と先頭の入力　[計算結果 8](https://muratataturo.github.io/japan-law-as-code/#probe/passkeep/3)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/passkeep/4)　[情報不足 8](https://muratataturo.github.io/japan-law-as-code/#probe/passkeep/1)　[入力エラー 29](https://muratataturo.github.io/japan-law-as-code/#probe/passkeep/5)
- Lean 照合 14 回　[passing_band_next](../proofs/JapanLaw.lean#L7699)　[passing_band_left](../proofs/JapanLaw.lean#L7703)　[passing_band_slow](../proofs/JapanLaw.lean#L7706)　[passing_band_except](../proofs/JapanLaw.lean#L7710)　[passing_band_hold](../proofs/JapanLaw.lean#L7714)　[passing_band_return](../proofs/JapanLaw.lean#L7718)

### sigturn

**右左折や転回の合図と距離**　[実装](../src/rules/manoeuvres.ts#L42)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合の原則です。別の標識や警察官の指示、緊急時、事故の責任や点数は別に確認してください。 環状交差点の出口、同じ方向に進みながらの進路変更には別の基準があります。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigturn-left)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigturn-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigturn-back)
- 出典付きの例　[通常の交差点で左折](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigturn-left)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=52)
- 生成方法　動作ごとの合図の方向と起点、30mの組を令21条1項の表から列挙。
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/sigturn/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/sigturn/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/sigturn/7)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/sigturn/8)
- Lean 照合 6 回　[turn_signal_left](../proofs/JapanLaw.lean#L6169)　[turn_signal_right](../proofs/JapanLaw.lean#L6175)　[turn_signal_edge](../proofs/JapanLaw.lean#L6181)　[turn_signal_place](../proofs/JapanLaw.lean#L6187)　[turn_signal_u](../proofs/JapanLaw.lean#L6193)　[turn_signal_distance](../proofs/JapanLaw.lean#L6199)　[turn_signal_irregular](../proofs/JapanLaw.lean#L6205)

### siglane

**車線変更などの合図と秒数**　[実装](../src/rules/manoeuvres.ts#L101)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合の原則です。別の標識や警察官の指示、緊急時、事故の責任や点数は別に確認してください。 同じ方向に進行したまま進路を変える場合です。右折・左折・転回そのものは別に確認します。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/siglane-left)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/siglane-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/siglane-turn)
- 出典付きの例　[左に寄る進路変更](https://muratataturo.github.io/japan-law-as-code/#logs/public/siglane-left)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=52)
- 生成方法　進路変更する向きによらず3秒前。未確定と表外も確認。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/siglane/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/siglane/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/siglane/5)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/siglane/6)
- Lean 照合 4 回　[shift_time_fixed](../proofs/JapanLaw.lean#L6211)　[shift_direction_fixed](../proofs/JapanLaw.lean#L6217)　[shift_direction_map](../proofs/JapanLaw.lean#L6223)

### siground

**環状交差点の出口と左の合図**　[実装](../src/rules/manoeuvres.ts#L141)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合の原則です。別の標識や警察官の指示、緊急時、事故の責任や点数は別に確認してください。 標識で環状交差点と指定された場所が対象です。単に円形の駅前ロータリーかどうかでは決められません。

- 公開ログ 6件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/siground-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/siground-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/siground-nonexit)
- 出典付きの例　[進入直後の出口](https://muratataturo.github.io/japan-law-as-code/#logs/public/siground-first)　[参照資料](https://www.pref.nagano.lg.jp/police/anshin/koutsu/roundabout.html)
- 生成方法　環状交差点の出口を第1、第2以降、比較の3通りと未確定・異常に分ける。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/siground/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/siground/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/siground/5)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/siground/6)
- Lean 照合 4 回　[ring_first_signal](../proofs/JapanLaw.lean#L6229)　[ring_next_signal](../proofs/JapanLaw.lean#L6235)　[ring_left_signal](../proofs/JapanLaw.lean#L6241)

### siglamp

**方向指示器・ブレーキ灯・後退灯と手の合図**　[実装](../src/rules/manoeuvres.ts#L587)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.21.1)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合の原則です。別の標識や警察官の指示、緊急時、事故の責任や点数は別に確認してください。 灯火は法定の装備がある場合です。手の合図が定められていても、灯火が故障した車での走行や危険な動作を認めるものではありません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/siglamp-left)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/siglamp-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/siglamp-invalid)
- 出典付きの例　[左折・左への進路変更の手と灯火](https://muratataturo.github.io/japan-law-as-code/#logs/public/siglamp-left)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=52)
- 生成方法　令21条の2表の合図の方法を、通常時・環状交差点の出口・徐行・停止・後退で照合。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/siglamp/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/siglamp/7)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/siglamp/8)　[入力エラー 4](https://muratataturo.github.io/japan-law-as-code/#probe/siglamp/9)
- Lean 照合 7 回　[lamp_left_iff](../proofs/JapanLaw.lean#L6247)　[lamp_right_iff](../proofs/JapanLaw.lean#L6253)　[lamp_brake_iff](../proofs/JapanLaw.lean#L6259)　[lamp_back_iff](../proofs/JapanLaw.lean#L6265)　[lamp_action_iff](../proofs/JapanLaw.lean#L6271)

### sigscale

**3秒の距離と30mの所要時間**　[実装](../src/rules/manoeuvres.ts#L199)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.21.1)　[e-Gov](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)　[一覧へ](#ルールから探す)

1～120km/hの整数で一定の速度を仮定した単位換算です。制限速度、車間距離、制動距離、合図の適法性の判断には使えません。

- 公開ログ 45件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigscale-v1)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigscale-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigscale-zero)
- 出典付きの例　[時速40kmと仮定した3秒と30mの比較](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigscale-v40)　[参照資料](https://www.police.pref.saga.jp/koutsu/jikoboshi/_6705.html)
- 生成方法　速度を−5から125まで0.5刻み。距離と時間を実数の別式で四捨五入し、3秒間の距離の大小も確認。
- 各区分の件数と先頭の入力　[計算結果 120](https://muratataturo.github.io/japan-law-as-code/#probe/sigscale/13)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/sigscale/262)　[入力エラー 146](https://muratataturo.github.io/japan-law-as-code/#probe/sigscale/1)
- Lean 照合 120 回　[signal_distance_round](../proofs/JapanLaw.lean#L6277)　[signal_distance_short](../proofs/JapanLaw.lean#L6282)　[signal_distance_equal](../proofs/JapanLaw.lean#L6290)　[signal_distance_long](../proofs/JapanLaw.lean#L6298)　[signal_distance_grows](../proofs/JapanLaw.lean#L6306)　[signal_distance_bounds](../proofs/JapanLaw.lean#L6311)　[signal_time_round](../proofs/JapanLaw.lean#L6460)　[signal_time_over](../proofs/JapanLaw.lean#L6468)　[signal_time_under](../proofs/JapanLaw.lean#L6473)　[signal_time_exact](../proofs/JapanLaw.lean#L6478)　[signal_time_bounds](../proofs/JapanLaw.lean#L6483)　[signal_time_distance_agree](../proofs/JapanLaw.lean#L6489)　[signal_time_nonincreasing](../proofs/JapanLaw.lean#L6495)

### lanechange

**進路変更の禁止と黄色の境界線**　[実装](../src/rules/manoeuvres.ts#L236)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26_2.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

同じ方向に走る普通乗用車の進路変更です。対向車線へのはみ出し、追越しの可否、交差点の指定通行区分、事故の責任・違反点数は別に確認します。

- 公開ログ 28件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/lanechange-idle)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/lanechange-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/lanechange-old-purpose)
- 出典付きの例　[後ろの車に急ハンドルをさせるおそれ](https://muratataturo.github.io/japan-law-as-code/#logs/public/lanechange-unsafe)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=53)
- 生成方法　変更の必要性・急操作のおそれ・線の位置・理由の全組と空欄。禁止標示の例外で先に成立する禁止を消さない。不要になった情報が残る場合も検査。
- 各区分の件数と先頭の入力　[条件に届かない 4](https://muratataturo.github.io/japan-law-as-code/#probe/lanechange/1)　[計算結果 7](https://muratataturo.github.io/japan-law-as-code/#probe/lanechange/2)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/lanechange/5)　[情報不足 222](https://muratataturo.github.io/japan-law-as-code/#probe/lanechange/6)　[入力エラー 445](https://muratataturo.github.io/japan-law-as-code/#probe/lanechange/13)
- Lean 照合 18 回　[lane_idle_iff](../proofs/JapanLaw.lean#L6316)　[lane_danger_iff](../proofs/JapanLaw.lean#L6322)　[lane_marked_barrier](../proofs/JapanLaw.lean#L6328)　[lane_unspecified_iff](../proofs/JapanLaw.lean#L6334)　[lane_mark_exception](../proofs/JapanLaw.lean#L6340)　[lane_works](../proofs/JapanLaw.lean#L6346)　[lane_emergency](../proofs/JapanLaw.lean#L6352)　[lane_restore](../proofs/JapanLaw.lean#L6358)　[lane_notice_hold](../proofs/JapanLaw.lean#L6364)　[lane_both_yellow](../proofs/JapanLaw.lean#L6370)

### turnpath

**右左折の前に寄る位置と徐行**　[実装](../src/rules/manoeuvres.ts#L360)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.34.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車を運転する場合の原則です。別の標識や警察官の指示、緊急時、事故の責任や点数は別に確認してください。 あらかじめ寄る位置を確認します。専用通行帯、標識の例外、転回の可否、進行を許す信号や通行の優先関係は別に確認します。

- 公開ログ 22件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/turnpath-left)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/turnpath-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/turnpath-old-street)
- 出典付きの例　[交差点の左折はできる限り左端に沿う](https://muratataturo.github.io/japan-law-as-code/#logs/public/turnpath-left)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=56)
- 生成方法　場所と方向、指定通行区分、一方通行を未入力も含め直積。交差点の右折と敷地へ出る右折を区別。
- 各区分の件数と先頭の入力　[計算結果 9](https://muratataturo.github.io/japan-law-as-code/#probe/turnpath/4)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/turnpath/12)　[情報不足 32](https://muratataturo.github.io/japan-law-as-code/#probe/turnpath/13)　[入力エラー 76](https://muratataturo.github.io/japan-law-as-code/#probe/turnpath/1)
- Lean 照合 14 回　[turn_directed](../proofs/JapanLaw.lean#L6376)　[turn_left_approach](../proofs/JapanLaw.lean#L6382)　[turn_right_center](../proofs/JapanLaw.lean#L6388)　[turn_right_one_way](../proofs/JapanLaw.lean#L6394)　[turn_course_round](../proofs/JapanLaw.lean#L6400)　[turn_course_near](../proofs/JapanLaw.lean#L6406)　[turn_course_inside](../proofs/JapanLaw.lean#L6412)　[turn_course_outside](../proofs/JapanLaw.lean#L6418)

### laneassist

**合図した前車と後続車の進路変更の妨害禁止**　[実装](../src/rules/manoeuvres.ts#L499)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.34.6)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通乗用車どうしで、前車が右左折の位置に寄る場合と指定通行区分に従う場合を扱います。路線バスの発進、合流の優先、緊急自動車や事故の過失割合は別に確認します。

- 公開ログ 23件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/laneassist-cross-seen)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/laneassist-blank)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/laneassist-old-sign)
- 出典付きの例　[敷地へ入る前車が合図をした](https://muratataturo.github.io/japan-law-as-code/#logs/public/laneassist-exit-seen)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=54)
- 生成方法　後続車の妨害禁止を前車の動作5通りと合図・急操作の有無、判断保留、空欄の組で検証。
- 各区分の件数と先頭の入力　[計算結果 10](https://muratataturo.github.io/japan-law-as-code/#probe/laneassist/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/laneassist/3)　[情報不足 34](https://muratataturo.github.io/japan-law-as-code/#probe/laneassist/4)　[入力エラー 55](https://muratataturo.github.io/japan-law-as-code/#probe/laneassist/5)
- Lean 照合 17 回　[follow_protect_iff](../proofs/JapanLaw.lean#L6424)　[follow_exception_iff](../proofs/JapanLaw.lean#L6430)　[follow_no_sign](../proofs/JapanLaw.lean#L6436)　[follow_ordinary_iff](../proofs/JapanLaw.lean#L6442)　[follow_check_sign](../proofs/JapanLaw.lean#L6448)　[follow_check_urgency](../proofs/JapanLaw.lean#L6454)

### cyclefit

**普通自転車の大きさ・構造・けん引**　[実装](../src/rules/cycle.ts#L30)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路交通法上の自転車に該当しているものが前提です。モペットや電動アシストの出力特性は判定できません。実寸を整数cmで入力できる場合に限り、端数は丸めないでください。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclefit-limits)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclefit-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclefit-broken)
- 出典付きの例　[全長190cm・幅60cmで構造も適合](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclefit-limits)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/pdf/guide_traffic-rules.pdf#page=14)
- 生成方法　寸法を長さ190cm・幅60cmの内側と外側に分け、構造・けん引と組み合わせる。端数は無効。
- 各区分の件数と先頭の入力　[計算結果 45,684](https://muratataturo.github.io/japan-law-as-code/#probe/cyclefit/1)　[個別確認 11,400](https://muratataturo.github.io/japan-law-as-code/#probe/cyclefit/4)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/cyclefit/57085)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/cyclefit/57086)
- Lean 照合 56,000 回　[cycle_size_exact](../proofs/JapanLaw.lean#L1850)　[cycle_size_outside](../proofs/JapanLaw.lean#L1859)　[cycle_size_boundary](../proofs/JapanLaw.lean#L1863)

### cyclebrake

**自転車のブレーキの基準**　[実装](../src/rules/cycle.ts#L97)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_9.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路で使用する自転車の制動装置の基準を確認します。交通の危険を生じさせるおそれの有無や、処罰の成否は判定できません。故障が疑われる場合は乗らずに整備を依頼してください。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclebrake-fault)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclebrake-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclebrake-broken)
- 出典付きの例　[ブレーキが前後とも故障](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclebrake-fault)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/pdf/guide_traffic-rules.pdf#page=48)
- 生成方法　前後輪と規定の停止性能を別に確認。どちらか不適合で基準から外れる。
- 各区分の件数と先頭の入力　[計算結果 17](https://muratataturo.github.io/japan-law-as-code/#probe/cyclebrake/1)　[個別確認 3](https://muratataturo.github.io/japan-law-as-code/#probe/cyclebrake/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/cyclebrake/21)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/cyclebrake/22)
- Lean 照合 20 回　[cycle_stop_both](../proofs/JapanLaw.lean#L1871)　[cycle_stop_failure](../proofs/JapanLaw.lean#L1874)

### cyclelamp

**自転車の夜間と昼間の点灯義務**　[実装](../src/rules/cycle.ts#L172)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.52.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

一般の道路で自転車に乗って通行する場合です。高速自動車国道・自動車専用道路、停車・駐車、灯火の種類・性能や地域の上乗せ規定は対象外です。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclelamp-street)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclelamp-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclelamp-broken)
- 出典付きの例　[夜、街灯のある商店街](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclelamp-street)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/pdf/guide_traffic-rules.pdf#page=50)
- 生成方法　夜間のトンネル照明の例外と、昼間の視界50m以下の暗い場所。
- 各区分の件数と先頭の入力　[計算結果 10](https://muratataturo.github.io/japan-law-as-code/#probe/cyclelamp/1)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/cyclelamp/5)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/cyclelamp/16)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/cyclelamp/17)
- Lean 照合 15 回　[cycle_light_dark](../proofs/JapanLaw.lean#L1882)　[cycle_light_night](../proofs/JapanLaw.lean#L1885)

### cyclerear

**自転車の後方反射器材と尾灯**　[実装](../src/rules/cycle.ts#L239)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_9.2)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

道路交通法63条の9第2項の反射器材についての確認です。前照灯や、地域の公安委員会規則で必要となる尾灯等の義務は別です。点滅灯や反射テープの適合性は推定しません。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclerear-dark)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclerear-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclerear-broken)
- 出典付きの例　[夜間に尾灯も反射器材もない](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclerear-dark)　[参照資料](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=21)
- 生成方法　夜間等で尾灯を点灯しない場合だけ反射光の色と性能を確認。
- 各区分の件数と先頭の入力　[計算結果 17](https://muratataturo.github.io/japan-law-as-code/#probe/cyclerear/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/cyclerear/12)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/cyclerear/25)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/cyclerear/26)
- Lean 照合 24 回　[cycle_rear_exception](../proofs/JapanLaw.lean#L1893)　[cycle_rear_ban](../proofs/JapanLaw.lean#L1896)

### cyclepath

**普通自転車と自転車道の通行義務**　[実装](../src/rules/cycle.ts#L332)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

普通自転車が走る場所の原則を確認します。普通自転車専用通行帯、自転車歩行者道、矢羽根型の路面表示は自転車道と分けて確認します。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclepath-usual)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclepath-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclepath-broken)
- 出典付きの例　[普通自転車で自転車道に沿って進む](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclepath-usual)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/pdf/guide_traffic-rules.pdf#page=38)
- 生成方法　自転車道と普通自転車専用通行帯を分離。横断・やむを得ない場合を除く。
- 各区分の件数と先頭の入力　[計算結果 11](https://muratataturo.github.io/japan-law-as-code/#probe/cyclepath/1)　[個別確認 5](https://muratataturo.github.io/japan-law-as-code/#probe/cyclepath/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/cyclepath/17)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/cyclepath/18)
- Lean 照合 16 回　[cycle_way_only](../proofs/JapanLaw.lean#L1903)　[cycle_way_lane](../proofs/JapanLaw.lean#L1906)

### cyclecross

**自転車横断帯と乗ったままの横断**　[実装](../src/rules/cycle.ts#L408)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.63_6.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自転車に乗って道路を横断する場合の経路と、他の交通を妨げるおそれを確認します。信号、通行禁止、交差点への進入禁止標示や現場の指示は別に確認してください。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclecross-crowded)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclecross-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclecross-broken)
- 出典付きの例　[横断歩道の歩行者を妨げるおそれ](https://muratataturo.github.io/japan-law-as-code/#logs/public/cyclecross-crowded)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/pdf/guide_traffic-rules.pdf#page=45)
- 生成方法　横断帯の経路と歩行者・車両等の通行を妨げるおそれを独立に判定。
- 各区分の件数と先頭の入力　[計算結果 9](https://muratataturo.github.io/japan-law-as-code/#probe/cyclecross/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/cyclecross/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/cyclecross/17)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/cyclecross/18)
- Lean 照合 16 回　[cycle_cross_block](../proofs/JapanLaw.lean#L1914)　[cycle_cross_route](../proofs/JapanLaw.lean#L1917)

### cycleturn

**自転車の左折・二段階右折**　[実装](../src/rules/cycle.ts#L488)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.34.3)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

自転車で車道を通行し、通常の交差点で左折・右折する方法の確認です。環状交差点、斜め横断、進入禁止標示や警察官等による個別の指示、歩道からの横断は対象外です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/cycleturn-red)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/cycleturn-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/cycleturn-broken)
- 出典付きの例　[右折の途中で新たに向いた信号を確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/cycleturn-red)　[参照資料](https://www.npa.go.jp/bureau/traffic/bicycle/portal/pdf/guide_traffic-rules.pdf#page=44)
- 生成方法　横断帯の義務を優先。なければ左折と二段階右折を区別し、信号を確認。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/cycleturn/1)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/cycleturn/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/cycleturn/13)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/cycleturn/14)
- Lean 照合 12 回　[cycle_corner_route](../proofs/JapanLaw.lean#L1926)　[cycle_corner_signal](../proofs/JapanLaw.lean#L1929)

### assistlimit

**電動アシストの速度別上限**　[実装](../src/rules/mobility.ts#L100)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.1_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/335M50000002060/20260901_506M60000002067)　[一覧へ](#ルールから探す)

人の力に対して電動機が加える力の比率を、指定した整数の時速1地点で確認します。総駆動力に対する割合ではありません。車両全体の適合性・公道走行の可否や型式認定は判定しません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/assistlimit-ordinary)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/assistlimit-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/assistlimit-fraction)
- 出典付きの例　[低速の二輪は2倍まで](https://muratataturo.github.io/japan-law-as-code/#logs/public/assistlimit-ordinary)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/kotsu/jikoboshi/electric_mobility/pedal.html)
- 生成方法　全整数速度1～200km/hと通常・リヤカー特例・種類未確認を組み合わせ、時速10～23kmは別表の既約分数を照合。時速24km以上では特例を問わずゼロ。
- 各区分の件数と先頭の入力　[計算結果 577](https://muratataturo.github.io/japan-law-as-code/#probe/assistlimit/1)　[個別確認 23](https://muratataturo.github.io/japan-law-as-code/#probe/assistlimit/401)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/assistlimit/601)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/assistlimit/602)
- Lean 照合 600 回　[assist_cutoff](../proofs/JapanLaw.lean#L1946)　[assist_ordinary_full](../proofs/JapanLaw.lean#L1949)　[assist_trailer_full](../proofs/JapanLaw.lean#L1956)　[assist_decreases](../proofs/JapanLaw.lean#L1963)

### assistcheck

**電動アシストの実測比率**　[実装](../src/rules/mobility.ts#L121)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.1_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/335M50000002060/20260901_506M60000002067)　[一覧へ](#ルールから探す)

人の力に対して電動機が加える力の比率を、指定した整数の時速1地点で確認します。総駆動力に対する割合ではありません。車両全体の適合性・公道走行の可否や型式認定は判定しません。 比率は整数パーセントで入力できる場合に限ります。端数や測定誤差は切り捨てません。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/assistcheck-double)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/assistcheck-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/assistcheck-negative)
- 出典付きの例　[時速9kmで人力の2倍](https://muratataturo.github.io/japan-law-as-code/#logs/public/assistcheck-double)　[参照資料](https://www.keishicho.metro.tokyo.lg.jp/kotsu/jikoboshi/electric_mobility/pedal.html)
- 生成方法　全整数速度1～200km/hと通常・リヤカー特例・種類未確認を組み合わせ、時速10～23kmは別表の既約分数を照合。0～301%の各整数と上端10000%で、手計算した許容最大%と比較。
- 各区分の件数と先頭の入力　[計算結果 174,831](https://muratataturo.github.io/japan-law-as-code/#probe/assistcheck/1)　[個別確認 6,969](https://muratataturo.github.io/japan-law-as-code/#probe/assistcheck/121201)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/assistcheck/181801)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/assistcheck/181802)
- Lean 照合 22,650 回　[assist_cutoff](../proofs/JapanLaw.lean#L1946)　[assist_ordinary_full](../proofs/JapanLaw.lean#L1949)　[assist_trailer_full](../proofs/JapanLaw.lean#L1956)　[assist_decreases](../proofs/JapanLaw.lean#L1963)　[assist_measure_whole](../proofs/JapanLaw.lean#L1969)　[assist_exact_ordinary](../proofs/JapanLaw.lean#L1973)　[assist_exact_trailer](../proofs/JapanLaw.lean#L1978)　[assist_no_rounding](../proofs/JapanLaw.lean#L1983)　[assist_hold_kind](../proofs/JapanLaw.lean#L1986)

### smallmotor

**特定小型原付の車体基準**　[実装](../src/rules/mobility.ts#L158)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficRules.1_2_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335M50000002060/20260901_506M60000002067)　[一覧へ](#ルールから探す)

道路交通法上の原動機付自転車の候補となる電動車について、特定小型の寸法と構造を確認します。軽車両・移動用小型車・歩行補助車等や、経過措置の対象は除きます。数値の端数は丸めず、型式や仕様が分からない数値には推定値を入れません。

- 公開ログ 14件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallmotor-limits)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallmotor-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallmotor-fraction)
- 出典付きの例　[寸法・出力・最高速度がすべて上限](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallmotor-limits)　[参照資料](https://www.npa.go.jp/bureau/traffic/anzen/tokuteikogata.html)
- 生成方法　4つの数値それぞれの下限・境界前後・上端を組み合わせる。機構不明時も一つでも数値が超過すれば基準外。
- 各区分の件数と先頭の入力　[計算結果 6,224](https://muratataturo.github.io/japan-law-as-code/#probe/smallmotor/1)　[個別確認 256](https://muratataturo.github.io/japan-law-as-code/#probe/smallmotor/5)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/smallmotor/6481)　[入力エラー 19](https://muratataturo.github.io/japan-law-as-code/#probe/smallmotor/6482)
- Lean 照合 6,480 回　[small_structure_iff](../proofs/JapanLaw.lean#L1996)　[small_structure_hold](../proofs/JapanLaw.lean#L2006)　[small_structure_excess](../proofs/JapanLaw.lean#L2016)

### smallage

**特定小型原付の運転年齢**　[実装](../src/rules/mobility.ts#L236)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.64_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

特定小型原付の運転者本人について、運転時の満年齢を確認します。個別の車体認定、利用サービスの約款や運転者の健康状態などは対象外です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallage-under)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallage-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallage-negative)
- 出典付きの例　[15歳の中学生](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallage-under)　[参照資料](https://www.npa.go.jp/bureau/traffic/anzen/tokuteikogata.html)
- 生成方法　満0～130歳を1歳ずつ走査。年齢を満たしても区分が異なるか不明なら結論を保留。
- 各区分の件数と先頭の入力　[計算結果 131](https://muratataturo.github.io/japan-law-as-code/#probe/smallage/1)　[個別確認 262](https://muratataturo.github.io/japan-law-as-code/#probe/smallage/132)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/smallage/394)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/smallage/395)
- Lean 照合 393 回　[small_rider_age](../proofs/JapanLaw.lean#L2023)　[small_rider_class](../proofs/JapanLaw.lean#L2030)

### smallwalk

**特定小型原付の歩道通行**　[実装](../src/rules/mobility.ts#L288)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

特定小型原付と確認した車両に乗り、道路に沿って歩道を通る場合です。横断、押し歩き、路側帯や年齢の要件は別に確認します。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallwalk-permitted)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallwalk-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallwalk-bad)
- 出典付きの例　[表示灯点滅・構造上6km制限・通行可の標識](https://muratataturo.github.io/japan-law-as-code/#logs/public/smallwalk-permitted)　[参照資料](https://www.npa.go.jp/bureau/traffic/anzen/tokuteikogata.html)
- 生成方法　表示と速度4通り・車体5通り・指定と指示4通り。個別の不適合と未確認を独立な表で検査。
- 各区分の件数と先頭の入力　[計算結果 73](https://muratataturo.github.io/japan-law-as-code/#probe/smallwalk/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/smallwalk/4)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/smallwalk/81)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/smallwalk/82)
- Lean 照合 80 回　[small_walk_only](../proofs/JapanLaw.lean#L2043)　[small_walk_ban](../proofs/JapanLaw.lean#L2050)　[small_walk_unknown](../proofs/JapanLaw.lean#L2058)

### pedaluse

**モペットのペダル走行と運転免許**　[実装](../src/rules/mobility.ts#L405)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.2.1)　[e-Gov](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)　[一覧へ](#ルールから探す)

モーターとペダル等を備えた自動車または原付について、道路交通法上の運転と日本の運転免許の要否を確認します。基準に適合する電動アシスト自転車や道路外、免許の特例、事故の刑事責任は対象外です。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pedaluse-off)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pedaluse-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pedaluse-bad)
- 出典付きの例　[電源を切りペダルだけで走った](https://muratataturo.github.io/japan-law-as-code/#logs/public/pedaluse-off)　[参照資料](https://www.npa.go.jp/laws/notification/241031newmobility.announcement.pdf#page=1)
- 生成方法　車両区分3通りと、ペダル・動力・惰性・押し歩き・不明の5通りを照合。
- 各区分の件数と先頭の入力　[計算結果 6](https://muratataturo.github.io/japan-law-as-code/#probe/pedaluse/1)　[個別確認 9](https://muratataturo.github.io/japan-law-as-code/#probe/pedaluse/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pedaluse/16)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/pedaluse/17)
- Lean 照合 15 回　[pedal_human](../proofs/JapanLaw.lean#L2068)　[pedal_license](../proofs/JapanLaw.lean#L2072)　[pedal_special](../proofs/JapanLaw.lean#L2077)　[pedal_hold](../proofs/JapanLaw.lean#L2082)

### wagecut

**懲戒による減給の上限**　[実装](../src/rules/workProtection.ts#L63)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.91.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

就業規則に基づく減給の制裁で、同じ賃金支払期の各事案と合計を把握している場合の金額だけを比較します。平均賃金は労基法12条により別途確定した整数円に限定します。

- 公開ログ 20件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/wagecut-standard)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/wagecut-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/wagecut-inverted)
- 出典付きの例　[1件で両方の上限内](https://muratataturo.github.io/japan-law-as-code/#logs/public/wagecut-standard)　[参照資料](https://jsite.mhlw.go.jp/osaka-roudoukyoku/yokuaru_goshitsumon/shurouchu/tingin.html)
- 生成方法　整数除算の別計算。平均賃金1～30,000円の各1円と賃金総額の末尾0～9で両方の限度の前後各1円を交差。ゼロの組合せ・上端・範囲外も検査。
- 各区分の件数と先頭の入力　[条件を満たす 120,514](https://muratataturo.github.io/japan-law-as-code/#probe/wagecut/10)　[条件に届かない 152,659](https://muratataturo.github.io/japan-law-as-code/#probe/wagecut/4)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/wagecut/276368)　[情報不足 5](https://muratataturo.github.io/japan-law-as-code/#probe/wagecut/276372)　[入力エラー 3,213](https://muratataturo.github.io/japan-law-as-code/#probe/wagecut/1)
- Lean 照合 28,080 回　[sanction_whole_yen](../proofs/JapanLaw.lean#L2095)　[sanction_valid_iff](../proofs/JapanLaw.lean#L2098)　[sanction_over_iff](../proofs/JapanLaw.lean#L2104)　[sanction_impossible_iff](../proofs/JapanLaw.lean#L2109)　[sanction_next_yen](../proofs/JapanLaw.lean#L2114)

### workpenalty

**労働契約の違約金と賠償予定**　[実装](../src/rules/workProtection.ts#L166)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.16.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

労働契約の不履行を理由とする違約金や損害賠償額の予定の禁止だけを確認します。実際の賠償責任や請求額、研修費用の返還、懲戒の有効性は対象外です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/workpenalty-fixed)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/workpenalty-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/workpenalty-bad)
- 出典付きの例　[不良品1個ごとに定額を負担する約束](https://muratataturo.github.io/japan-law-as-code/#logs/public/workpenalty-fixed)　[参照資料](https://www.check-roudou.mhlw.go.jp/qa/roudousya/koyou/q6.html)
- 生成方法　労働契約に対する違約金・定額賠償・発生後の実損を区別。別契約・未確認を保留。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/workpenalty/1)　[個別確認 9](https://muratataturo.github.io/japan-law-as-code/#probe/workpenalty/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/workpenalty/13)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/workpenalty/14)
- Lean 照合 12 回　[penalty_ban](../proofs/JapanLaw.lean#L2120)　[penalty_actual](../proofs/JapanLaw.lean#L2125)

### paydeduct

**賃金の全額払いと控除**　[実装](../src/rules/workProtection.ts#L218)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.24.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

通常の賃金の一部を控除する制度上の根拠だけを確認します。債権の存在、金額、実際の協定の効力、個別合意での相殺や差押えは判定しません。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/paydeduct-tax)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/paydeduct-absent)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/paydeduct-bad)
- 出典付きの例　[過半数組合との協定に共済掛金を明記](https://muratataturo.github.io/japan-law-as-code/#logs/public/paydeduct-dues)　[参照資料](https://www.pref.saitama.lg.jp/a0816/rodo/912-2009-1207-160.html)
- 生成方法　賃金の一部控除と他の処理につき、法令・組合・代表者・協定の対象外・慣行・未確認の6通りを照合。
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/paydeduct/1)　[個別確認 13](https://muratataturo.github.io/japan-law-as-code/#probe/paydeduct/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/paydeduct/19)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/paydeduct/20)
- Lean 照合 18 回　[deduction_basis](../proofs/JapanLaw.lean#L2133)　[deduction_outside](../proofs/JapanLaw.lean#L2138)

### paycycle

**賃金の毎月払いと一定期日**　[実装](../src/rules/workProtection.ts#L275)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.24.2)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

毎月払いと一定期日払いの二つの原則を扱います。実際の遅れ、休日による支払日の繰上げ・繰下げ、退職時の清算と個別の契約違反は対象外です。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/paycycle-fixed)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/paycycle-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/paycycle-value)
- 出典付きの例　[2か月分まとめて翌月の末日に支給](https://muratataturo.github.io/japan-law-as-code/#logs/public/paycycle-skip)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudouseisaku/chushoukigyou/joken_kankyou_rule.html)
- 生成方法　毎月・一定期日の2要件を独立に確認し、臨時・賞与等の例外と未確認を含む全24通りを検査。
- 各区分の件数と先頭の入力　[条件を満たす 1](https://muratataturo.github.io/japan-law-as-code/#probe/paycycle/1)　[条件に届かない 4](https://muratataturo.github.io/japan-law-as-code/#probe/paycycle/2)　[計算結果 12](https://muratataturo.github.io/japan-law-as-code/#probe/paycycle/7)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/paycycle/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/paycycle/25)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/paycycle/26)
- Lean 照合 24 回　[pay_dates_both](../proofs/JapanLaw.lean#L2152)　[pay_dates_exempt](../proofs/JapanLaw.lean#L2156)　[pay_dates_monthly](../proofs/JapanLaw.lean#L2160)　[pay_dates_fixed](../proofs/JapanLaw.lean#L2165)

### exitproof

**退職証明書に記載する事項**　[実装](../src/rules/workProtection.ts#L364)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.22.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

労働者本人の請求による労基法22条1項の退職証明書について、1項目ずつ記載の義務・禁止を確認します。期限内であることを前提とし、離職票や源泉徴収票、在職証明書は扱いません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/exitproof-period)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/exitproof-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/exitproof-bad)
- 出典付きの例　[自己都合退職で勤務期間を証明](https://muratataturo.github.io/japan-law-as-code/#logs/public/exitproof-period)　[参照資料](https://www.check-roudou.mhlw.go.jp/qa/roudousya/kaiko/q9.html)
- 生成方法　退職時の法定5事項・その他・不明について請求の有無を全列挙。その他でも請求外の事項は記載不可。
- 各区分の件数と先頭の入力　[計算結果 11](https://muratataturo.github.io/japan-law-as-code/#probe/exitproof/1)　[個別確認 10](https://muratataturo.github.io/japan-law-as-code/#probe/exitproof/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/exitproof/22)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/exitproof/23)
- Lean 照合 21 回　[exit_must_certify](../proofs/JapanLaw.lean#L2173)　[exit_no_extra](../proofs/JapanLaw.lean#L2178)

### dismissproof

**解雇予告後の理由の証明**　[実装](../src/rules/workProtection.ts#L422)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.22.2)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

労基法20条1項の解雇予告を受け、その予告日から退職日までの間に理由の証明を請求する場合です。解雇の効力、請求の時効、退職後の新規請求は別に確認します。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/dismissproof-before)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/dismissproof-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/dismissproof-contradiction)
- 出典付きの例　[解雇予告を受けて在職中に理由を請求](https://muratataturo.github.io/japan-law-as-code/#logs/public/dismissproof-before)　[参照資料](https://www.check-roudou.mhlw.go.jp/qa/roudousya/kaiko/q5.html)
- 生成方法　予告期間内の請求と退職事由を交差。退職後に初請求かつ在職中の組合せは矛盾として扱う。
- 各区分の件数と先頭の入力　[計算結果 3](https://muratataturo.github.io/japan-law-as-code/#probe/dismissproof/1)　[個別確認 12](https://muratataturo.github.io/japan-law-as-code/#probe/dismissproof/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/dismissproof/17)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/dismissproof/5)
- Lean 照合 16 回　[reason_due](../proofs/JapanLaw.lean#L2188)　[reason_other_departure](../proofs/JapanLaw.lean#L2193)　[reason_timing_conflict](../proofs/JapanLaw.lean#L2198)

### visitweeks

**妊婦健診のための通院時間**　[実装](../src/rules/equality.ts#L95)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/equality.17.1)　[e-Gov](https://laws.e-gov.go.jp/law/347AC0000000113/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

一般の事業所で雇用される女性が母子保健法上の健診・保健指導に行くために必要な時間です。時間数や賃金の扱い、医療上の受診の要否は判定しません。出産後1年以内は医師・助産師の指示を確認します。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitweeks-early)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitweeks-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitweeks-out)
- 出典付きの例　[妊娠初期の健診](https://muratataturo.github.io/japan-law-as-code/#logs/public/visitweeks-early)　[参照資料](https://www.bosei-navi.mhlw.go.jp/glossary/base03.html)
- 生成方法　第2条の5の表から作った3区分（0～23週、24～35週、36～45週）。全週と別指示・産後・不明を比較。
- 各区分の件数と先頭の入力　[計算結果 46](https://muratataturo.github.io/japan-law-as-code/#probe/visitweeks/1)　[個別確認 141](https://muratataturo.github.io/japan-law-as-code/#probe/visitweeks/47)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/visitweeks/188)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/visitweeks/189)
- Lean 照合 184 回　[appointment_four](../proofs/JapanLaw.lean#L2241)　[appointment_two](../proofs/JapanLaw.lean#L2246)　[appointment_one](../proofs/JapanLaw.lean#L2251)　[appointment_hold](../proofs/JapanLaw.lean#L2256)

### pregend

**妊娠中・出産後の解雇の特則**　[実装](../src/rules/equality.ts#L163)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/equality.9.4)　[e-Gov](https://laws.e-gov.go.jp/law/347AC0000000113/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

民間で雇用されている女性労働者への解雇を対象に、男女雇用機会均等法9条4項だけを確認します。雇止めや退職勧奨、解雇の最終的な効力、証拠の評価は対象外です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pregend-pregnant)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pregend-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pregend-bad)
- 出典付きの例　[妊娠中の解雇で事業主の証明なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/pregend-pregnant)　[参照資料](https://www.bosei-navi.mhlw.go.jp/faq/faq06.html)
- 生成方法　9条4項の期間と事業主の証明の有無。証明が不明な場合を含む16組。
- 各区分の件数と先頭の入力　[計算結果 9](https://muratataturo.github.io/japan-law-as-code/#probe/pregend/1)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/pregend/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/pregend/17)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/pregend/18)
- Lean 照合 16 回　[maternity_void](../proofs/JapanLaw.lean#L2261)　[maternity_other](../proofs/JapanLaw.lean#L2266)

### sexbias

**募集・配置などの性別による差別**　[実装](../src/rules/equality.ts#L230)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/equality.5.1)　[e-Gov](https://laws.e-gov.go.jp/law/347AC0000000113/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

一般の民間事業主の募集・採用と、均等法6条が挙げる主な雇用上の扱いです。職務の性質上の例外、積極的改善措置、間接差別、賃金そのものや個別の違法性は別に確認します。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sexbias-hiring)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sexbias-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sexbias-bad)
- 出典付きの例　[通常の募集で一方の性だけを採用候補にする](https://muratataturo.github.io/japan-law-as-code/#logs/public/sexbias-hiring)　[参照資料](https://jsite.mhlw.go.jp/tottori-roudoukyoku/hourei_seido_tetsuzuki/roudoukijun_keiyaku/_85811/rodojyoken_ruru/seibetu_sabetu_kinshi.html)
- 生成方法　募集・採用、配置、職種変更、退職や更新と、直接差別か他の検討が必要かを照合。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/sexbias/1)　[個別確認 20](https://muratataturo.github.io/japan-law-as-code/#probe/sexbias/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/sexbias/25)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/sexbias/26)
- Lean 照合 24 回　[sex_hiring](../proofs/JapanLaw.lean#L2271)　[sex_treatment](../proofs/JapanLaw.lean#L2276)

### powercheck

**職場のパワハラに当たる3要素**　[実装](../src/rules/equality.ts#L319)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentMeasures.31.1)　[e-Gov](https://laws.e-gov.go.jp/law/341AC0000000132/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

基準日時点の民間の職場で、事業主に雇用される労働者について、入力した3要素のそろい方を確認します。個々の発言の評価、法的責任や慰謝料の有無は個別に確認してください。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/powercheck-three)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/powercheck-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/powercheck-bad)
- 出典付きの例　[上司の言動について3要素を確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/powercheck-three)　[参照資料](https://www.no-harassment.mhlw.go.jp/foundation/harassment_list/power-hara/)
- 生成方法　3要素それぞれについて確認・否定・未確認を組み合わせた27通り。確認数と全項目がそろう場合の両方を照合。
- 各区分の件数と先頭の入力　[計算結果 8](https://muratataturo.github.io/japan-law-as-code/#probe/powercheck/1)　[個別確認 19](https://muratataturo.github.io/japan-law-as-code/#probe/powercheck/3)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/powercheck/28)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/powercheck/29)
- Lean 照合 27 回　[environment_complete](../proofs/JapanLaw.lean#L2281)　[environment_hold](../proofs/JapanLaw.lean#L2286)

### customercheck

**職場のカスハラに当たる3要素**　[実装](../src/rules/equality.ts#L349)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentMeasures.33.1)　[e-Gov](https://laws.e-gov.go.jp/law/341AC0000000132/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

基準日時点の民間の職場で、事業主に雇用される労働者について、入力した3要素のそろい方を確認します。個々の発言の評価、法的責任や慰謝料の有無は個別に確認してください。2026年10月1日施行の制度です。正当な申入れや合理的配慮の求めを一律に扱いません。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/customercheck-client)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/customercheck-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/customercheck-bad)
- 出典付きの例　[取引先からの言動で3要素がそろう](https://muratataturo.github.io/japan-law-as-code/#logs/public/customercheck-client)　[参照資料](https://www.no-harassment.mhlw.go.jp/foundation/harassment_list/customer-hara/)
- 生成方法　3要素それぞれについて確認・否定・未確認を組み合わせた27通り。確認数と全項目がそろう場合の両方を照合。
- 各区分の件数と先頭の入力　[計算結果 8](https://muratataturo.github.io/japan-law-as-code/#probe/customercheck/1)　[個別確認 19](https://muratataturo.github.io/japan-law-as-code/#probe/customercheck/3)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/customercheck/28)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/customercheck/29)
- Lean 照合 27 回　[environment_complete](../proofs/JapanLaw.lean#L2281)　[environment_hold](../proofs/JapanLaw.lean#L2286)

### reportharm

**ハラスメント相談・事実の説明と不利益取扱い**　[実装](../src/rules/equality.ts#L386)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentMeasures.31.2)　[e-Gov](https://laws.e-gov.go.jp/law/341AC0000000132/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

2026年10月1日以降の各制度による雇用中の労働者の保護を扱います。求職者本人の採否、社外機関への通報、事実認定や解雇の最終的な効力は別に確認します。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/reportharm-power)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/reportharm-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/reportharm-bad)
- 出典付きの例　[職場のパワハラ相談を理由に不利益](https://muratataturo.github.io/japan-law-as-code/#logs/public/reportharm-power)　[参照資料](https://www.no-harassment.mhlw.go.jp/foreign_workers/foreign_workers_jp/1power/)
- 生成方法　相談類型6通り、相談や事実説明の立場4通り、不利益との因果関係3通り。求職者等からの相談は協力した労働者だけを抽出。
- 各区分の件数と先頭の入力　[計算結果 9](https://muratataturo.github.io/japan-law-as-code/#probe/reportharm/1)　[個別確認 63](https://muratataturo.github.io/japan-law-as-code/#probe/reportharm/3)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/reportharm/73)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/reportharm/74)
- Lean 照合 72 回　[report_ban](../proofs/JapanLaw.lean#L2291)　[report_job](../proofs/JapanLaw.lean#L2296)

### equalpart

**パート・有期の均等待遇**　[実装](../src/rules/equality.ts#L484)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/partTime.9.1)　[e-Gov](https://laws.e-gov.go.jp/law/405AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

パートタイム・有期雇用労働法上の短時間・有期雇用労働者について確認します。公務員や船員、派遣先の比較、具体的な金額や契約の効力の判断は対象外です。対比する通常の労働者が特定できている前提です。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/equalpart-short)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/equalpart-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/equalpart-bad)
- 出典付きの例　[短時間で職務も変更の範囲も同じ](https://muratataturo.github.io/japan-law-as-code/#logs/public/equalpart-short)　[参照資料](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/pato/q2.html)
- 生成方法　雇用区分5通りと、職務内容・変更範囲の同一性各3通り。通常の労働者と同視できるかを9条の表で照合。
- 各区分の件数と先頭の入力　[計算結果 12](https://muratataturo.github.io/japan-law-as-code/#probe/equalpart/1)　[個別確認 33](https://muratataturo.github.io/japan-law-as-code/#probe/equalpart/3)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/equalpart/46)　[入力エラー 7](https://muratataturo.github.io/japan-law-as-code/#probe/equalpart/47)
- Lean 照合 45 回　[part_equivalent](../proofs/JapanLaw.lean#L2301)　[part_check](../proofs/JapanLaw.lean#L2306)

### explainpart

**パート・有期の待遇差の説明**　[実装](../src/rules/equality.ts#L560)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/partTime.14.2)　[e-Gov](https://laws.e-gov.go.jp/law/405AC0000000076/20261001_507AC0000000063)　[一覧へ](#ルールから探す)

パートタイム・有期雇用労働法上の短時間・有期雇用労働者について確認します。公務員や船員、派遣先の比較、具体的な金額や契約の効力の判断は対象外です。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/explainpart-hire)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/explainpart-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/explainpart-bad)
- 出典付きの例　[短時間労働者を雇い入れた時点](https://muratataturo.github.io/japan-law-as-code/#logs/public/explainpart-hire)　[参照資料](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/pato/q5.html)
- 生成方法　短時間、有期、両方、対象外、未確認に対して14条の説明と不利益取扱い禁止を区別。
- 各区分の件数と先頭の入力　[計算結果 9](https://muratataturo.github.io/japan-law-as-code/#probe/explainpart/1)　[個別確認 11](https://muratataturo.github.io/japan-law-as-code/#probe/explainpart/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/explainpart/21)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/explainpart/22)
- Lean 照合 20 回　[part_explain](../proofs/JapanLaw.lean#L2311)　[part_no_penalty](../proofs/JapanLaw.lean#L2316)

### unionharm

**組合加入などを理由とする不利益取扱い**　[実装](../src/rules/equality.ts#L624)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/union.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/324AC0000000174/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

一般の民間企業と労働組合法上の労働組合を前提に、不当労働行為のうち指定した類型を確認します。争いのある事実、使用者性・組合資格や救済の可否は労働委員会などで確認してください。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/unionharm-travel)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/unionharm-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/unionharm-bad)
- 出典付きの例　[加入と組合活動を理由に出張を外され手当減](https://muratataturo.github.io/japan-law-as-code/#logs/public/unionharm-travel)　[参照資料](https://www.mhlw.go.jp/churoi/meirei_db/mei/m12277.html)
- 生成方法　加入、結成の試み、正当な行為、救済申立てと不利益の理由との組合せを1号・4号・保留に分類。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/unionharm/1)　[個別確認 16](https://muratataturo.github.io/japan-law-as-code/#probe/unionharm/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/unionharm/21)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/unionharm/22)
- Lean 照合 20 回　[union_membership](../proofs/JapanLaw.lean#L2321)　[union_petition](../proofs/JapanLaw.lean#L2326)

### bargain

**労働組合との団体交渉の拒否**　[実装](../src/rules/equality.ts#L678)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/union.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/324AC0000000174/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

一般の民間企業と労働組合法上の労働組合を前提に、不当労働行為のうち指定した類型を確認します。争いのある事実、使用者性・組合資格や救済の可否は労働委員会などで確認してください。交渉の対象事項、拒否理由の正当性や不誠実な対応の事実認定はしません。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/bargain-osaka)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/bargain-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/bargain-bad)
- 出典付きの例　[会社が労組からの団体交渉の申入れを拒否](https://muratataturo.github.io/japan-law-as-code/#logs/public/bargain-osaka)　[参照資料](https://www.mhlw.go.jp/churoi/meirei_db/mei/m12727.html)
- 生成方法　労働者の代表者との団体交渉について、拒否理由の確認状態と組み合わせる。
- 各区分の件数と先頭の入力　[計算結果 2](https://muratataturo.github.io/japan-law-as-code/#probe/bargain/1)　[個別確認 10](https://muratataturo.github.io/japan-law-as-code/#probe/bargain/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/bargain/13)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/bargain/14)
- Lean 照合 12 回　[bargain_ban](../proofs/JapanLaw.lean#L2331)　[bargain_hold](../proofs/JapanLaw.lean#L2336)

### strikevote

**ストライキの直接無記名投票と過半数**　[実装](../src/rules/equality.ts#L728)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/union.5.2)　[e-Gov](https://laws.e-gov.go.jp/law/324AC0000000174/20260624_508AC0000000046)　[一覧へ](#ルールから探す)

労働組合法5条2項8号で規約に定める最低限の多数条件です。全員が投票し全票有効、規約が過半数と定めた場合に限ります。争議行為の適法性や手続全体の有効性は扱いません。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/strikevote-half)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/strikevote-partial)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/strikevote-contradiction)
- 出典付きの例　[組合員100人で賛成50人](https://muratataturo.github.io/japan-law-as-code/#logs/public/strikevote-half)　[参照資料](https://www.mhlw.go.jp/stf/sougikouinituite.html)
- 生成方法　組合員・代議員の各1～500人で賛成0人から総数の1人上まで全検査。反対者との大小を直接比較し、上限1000万人と棄権・別要件も確認。
- 各区分の件数と先頭の入力　[条件を満たす 125,512](https://muratataturo.github.io/japan-law-as-code/#probe/strikevote/2)　[条件に届かない 126,010](https://muratataturo.github.io/japan-law-as-code/#probe/strikevote/1)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/strikevote/252525)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/strikevote/252531)　[入力エラー 1,013](https://muratataturo.github.io/japan-law-as-code/#probe/strikevote/3)
- Lean 照合 26,310 回　[strike_majority_iff](../proofs/JapanLaw.lean#L2341)　[strike_conflict](../proofs/JapanLaw.lean#L2346)　[strike_even](../proofs/JapanLaw.lean#L2351)　[strike_odd](../proofs/JapanLaw.lean#L2356)　[strike_deficit](../proofs/JapanLaw.lean#L2361)

### payfile

**給与所得者の確定申告不要制度**　[実装](../src/rules/filing.ts#L94)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.121.1)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年分の日本の居住者について、所得税法121条1項の特例を確認します。勤務先の数と給与の源泉徴収を確認し、同族会社の役員等の例外、退職所得の精算、損失、申告分離課税等は別に扱います。実際の所得税額や申告義務の最終判断は対象外です。

- 公開ログ 23件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/payfile-secondover)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/payfile-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/payfile-contradiction)
- 出典付きの例　[従たる給与との合計が20万円を1円超える](https://muratataturo.github.io/japan-law-as-code/#logs/public/payfile-secondover)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/shinkoku/tokushu/shinkoku-nagare/shinkoku-nagare.htm)
- 生成方法　年間2,000万円、他の所得20万円、控除後150万円の境界を別々に走査。2か所は他の所得を差し引いた残枠で照合し、控除を尋ねない分岐も検査。
- 各区分の件数と先頭の入力　[計算結果 56,772](https://muratataturo.github.io/japan-law-as-code/#probe/payfile/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/payfile/65810)　[情報不足 9,042](https://muratataturo.github.io/japan-law-as-code/#probe/payfile/37299)　[入力エラー 26](https://muratataturo.github.io/japan-law-as-code/#probe/payfile/65812)
- Lean 照合 18,432 回　[pay_one_limit](../proofs/JapanLaw.lean#L2397)　[pay_several_limits](../proofs/JapanLaw.lean#L2402)　[pay_over_limit](../proofs/JapanLaw.lean#L2407)　[pay_no_extra](../proofs/JapanLaw.lean#L2412)　[pay_conflict](../proofs/JapanLaw.lean#L2417)　[pay_small](../proofs/JapanLaw.lean#L2422)

### pensionfile

**公的年金等の確定申告不要制度**　[実装](../src/rules/filing.ts#L255)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.121.3)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年分の日本の居住者で公的年金等に係る雑所得がある場合の所得税法121条3項を扱います。遺族・障害年金などの非課税の給付、個人年金、損失などは別途確認してください。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfile-only)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfile-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfile-negative)
- 出典付きの例　[公的年金の収入が年210万円、ほかの所得なし](https://muratataturo.github.io/japan-law-as-code/#logs/public/pensionfile-only)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1600.htm)
- 生成方法　400万円と20万円それぞれの両側を1円ずつ走査。国内の対象、対象外の外国分、分類不明も区別。
- 各区分の件数と先頭の入力　[計算結果 40,502](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfile/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfile/40604)　[情報不足 104](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfile/202)　[入力エラー 18](https://muratataturo.github.io/japan-law-as-code/#probe/pensionfile/40606)
- Lean 照合 324 回　[public_limits](../proofs/JapanLaw.lean#L2427)　[public_without_source](../proofs/JapanLaw.lean#L2432)

### townfile

**給与や副業がある人の住民税申告**　[実装](../src/rules/filing.ts#L333)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.317_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

2026年中の所得について、2027年1月1日の住所地で課税される一般の個人を想定します。申告済み内容に追加の控除等はなく、条例で申告が免除される人、政令の例外、分離課税や損失などは別に確認します。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/townfile-side)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/townfile-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/townfile-bad)
- 出典付きの例　[副業所得が少額で税務署には申告しない](https://muratataturo.github.io/japan-law-as-code/#logs/public/townfile-side)　[参照資料](https://www.city.saitama.lg.jp/001/153/004/002/001/002/p094059.html)
- 生成方法　所得税の提出状況4区分と所得・報告6区分を独立表で照合。支払報告未確認と申告済みを区別。
- 各区分の件数と先頭の入力　[計算結果 10](https://muratataturo.github.io/japan-law-as-code/#probe/townfile/1)　[個別確認 14](https://muratataturo.github.io/japan-law-as-code/#probe/townfile/11)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/townfile/25)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/townfile/26)
- Lean 照合 24 回　[local_deemed](../proofs/JapanLaw.lean#L2437)　[local_other](../proofs/JapanLaw.lean#L2442)　[local_unknown](../proofs/JapanLaw.lean#L2447)

### yearadjust

**12月の年末調整の対象**　[実装](../src/rules/filing.ts#L428)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.190.1)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年の12月に、居住者の主たる給与について行う通常の年末調整です。年の中途の調整、転職時の確認書類、国外への転勤、災害減免などは個別に確認します。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/yearadjust-year)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/yearadjust-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/yearadjust-invalid)
- 出典付きの例　[12月まで勤務し申告書を提出済み](https://muratataturo.github.io/japan-law-as-code/#logs/public/yearadjust-year)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2665.htm)
- 生成方法　12月調整の対象者と申告書の組合せ、給与上限の前後1,000円を各1円刻みで比較。
- 各区分の件数と先頭の入力　[計算結果 25,008](https://muratataturo.github.io/japan-law-as-code/#probe/yearadjust/1)　[個別確認 11,011](https://muratataturo.github.io/japan-law-as-code/#probe/yearadjust/3)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/yearadjust/36020)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/yearadjust/36021)
- Lean 照合 126 回　[december_limits](../proofs/JapanLaw.lean#L2452)　[december_secondary](../proofs/JapanLaw.lean#L2457)

### onestop

**ふるさと納税のワンストップ特例**　[実装](../src/rules/filing.ts#L531)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/localTax.root_7.8)　[e-Gov](https://laws.e-gov.go.jp/law/325AC0000000226/20261124_508AC0000000002)　[一覧へ](#ルールから探す)

2026年中の特例控除対象のふるさと納税について、申告の有無、寄附先の自治体の数、各団体への申請と翌年1月1日の住所を確認します。上限額、自己負担額、個別の申請の到着、寄附先の指定は確認しません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/onestop-one)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/onestop-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/onestop-none)
- 出典付きの例　[同じ自治体に複数回寄附して全て申請](https://muratataturo.github.io/japan-law-as-code/#logs/public/onestop-one)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/shinkoku/tokushu/keisubetsu/furusato.htm)
- 生成方法　寄附先を1〜2,500団体で全走査。申告と申請の状況を組み合わせ、5団体以内でも判断できない場合を含める。
- 各区分の件数と先頭の入力　[計算結果 39,986](https://muratataturo.github.io/japan-law-as-code/#probe/onestop/1)　[個別確認 10,015](https://muratataturo.github.io/japan-law-as-code/#probe/onestop/2)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/onestop/50001)　[入力エラー 13](https://muratataturo.github.io/japan-law-as-code/#probe/onestop/50003)
- Lean 照合 140 回　[donation_five](../proofs/JapanLaw.lean#L2462)　[donation_after_return](../proofs/JapanLaw.lean#L2467)　[donation_unsure](../proofs/JapanLaw.lean#L2472)

### sideprofit

**副業の雑所得と必要経費**　[実装](../src/rules/filing.ts#L629)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.35.2)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

2026年の総合課税の雑所得のうち、公的年金等以外を一括します。すでに判定した総収入金額と算入できる必要経費を使用します。所得区分、個別の経費性、家事按分、特別な計算や税額は別に確認します。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/sideprofit-twenty)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/sideprofit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/sideprofit-negative)
- 出典付きの例　[雑所得の総収入30万円で必要経費10万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/sideprofit-twenty)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1500.htm)
- 生成方法　経費と結果から収入を逆算。赤字、ゼロ、20万円の直前と直後、他の所得区分を含める。
- 各区分の件数と先頭の入力　[計算結果 17,019](https://muratataturo.github.io/japan-law-as-code/#probe/sideprofit/1)　[個別確認 4](https://muratataturo.github.io/japan-law-as-code/#probe/sideprofit/17020)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/sideprofit/17024)　[入力エラー 14](https://muratataturo.github.io/japan-law-as-code/#probe/sideprofit/17025)
- Lean 照合 320 回　[misc_negative](../proofs/JapanLaw.lean#L2477)　[misc_boundary](../proofs/JapanLaw.lean#L2482)　[misc_recover](../proofs/JapanLaw.lean#L2487)

### fileday

**所得税の確定申告期間と納期限**　[実装](../src/rules/filing.ts#L698)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/income.120.1)　[e-Gov](https://laws.e-gov.go.jp/law/340AC0000000033/20261201_508AC0000000012)　[一覧へ](#ルールから探す)

居住者の通常の所得税の確定申告期間と申告による納付期限を2022〜2026年分について計算します。還付のみの申告、振替納税の引落日、延長、準確定申告、出国などは対象外です。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/fileday-2022)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/fileday-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/fileday-early)
- 出典付きの例　[3月15日が土曜で2日繰り延べ](https://muratataturo.github.io/japan-law-as-code/#logs/public/fileday-2024)　[参照資料](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1000.htm)
- 生成方法　2022〜2026年分の原則の期間と繰延べ後の期限を暦表から照合。還付申告や延長は通常の期限を出さない。
- 各区分の件数と先頭の入力　[計算結果 5](https://muratataturo.github.io/japan-law-as-code/#probe/fileday/1)　[個別確認 15](https://muratataturo.github.io/japan-law-as-code/#probe/fileday/2)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/fileday/21)　[入力エラー 10](https://muratataturo.github.io/japan-law-as-code/#probe/fileday/22)
- Lean 照合 20 回　[march_adjust](../proofs/JapanLaw.lean#L2492)　[march_weekends](../proofs/JapanLaw.lean#L2497)

### acccover

**仕事中のけがと労災の適用**　[実装](../src/rules/accident.ts#L804)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.7.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000050/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

労災保険が適用される民間の事業で働く労働者の負傷について、業務との関係を確認します。疾病、複数業務要因、特別加入、公務災害、任意適用事業や損害賠償は個別に確認します。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/acccover-delivery)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/acccover-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/acccover-invalid)
- 出典付きの例　[アルバイトの自転車での配達中に転倒](https://muratataturo.github.io/japan-law-as-code/#logs/public/acccover-delivery)　[参照資料](https://www.check-roudou.mhlw.go.jp/qa/roudousya/sonota/q7.html)
- 生成方法　就労区分と負傷原因を全組み合わせで照合。業務と設備、私的行為と不明を区別する。
- 各区分の件数と先頭の入力　[条件を満たす 4](https://muratataturo.github.io/japan-law-as-code/#probe/acccover/1)　[条件に届かない 2](https://muratataturo.github.io/japan-law-as-code/#probe/acccover/3)　[個別確認 7](https://muratataturo.github.io/japan-law-as-code/#probe/acccover/4)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/acccover/14)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/acccover/15)
- Lean 照合 12 回　[job_sites](../proofs/JapanLaw.lean#L2540)　[job_private](../proofs/JapanLaw.lean#L2545)

### commuteway

**通勤災害の経路と寄り道**　[実装](../src/rules/accident.ts#L104)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.7.2)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000050/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

就業に伴う移動で、事故の時点が労災保険法の通勤に含まれるかを整理します。住居・就業場所の特定、労働者性、通勤との因果関係、実際の給付認定は別に確認します。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/commuteway-station)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/commuteway-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/commuteway-invalid)
- 出典付きの例　[アルバイト先へ向かう途中で転倒](https://muratataturo.github.io/japan-law-as-code/#logs/public/commuteway-station)　[参照資料](https://www.check-roudou.mhlw.go.jp/qa/roudousya/sonota/q10.html)
- 生成方法　通勤との関係と事故時の状況の判定表。前提が決まれば寄り道の追加入力が要らない条件も確認。
- 各区分の件数と先頭の入力　[条件を満たす 3](https://muratataturo.github.io/japan-law-as-code/#probe/commuteway/1)　[条件に届かない 15](https://muratataturo.github.io/japan-law-as-code/#probe/commuteway/4)　[個別確認 8](https://muratataturo.github.io/japan-law-as-code/#probe/commuteway/6)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/commuteway/27)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/commuteway/28)
- Lean 照合 24 回　[journey_kept](../proofs/JapanLaw.lean#L2550)　[journey_return](../proofs/JapanLaw.lean#L2555)

### accmed

**労災の治療費と病院への手続**　[実装](../src/rules/accident.ts#L191)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.13.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000050/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

業務・通勤災害によるけがで病院や診療所に初めてかかる場合です。転医、薬局、施術所、訪問看護、交通費、第三者との精算は別に確認します。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/accmed-work)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/accmed-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/accmed-invalid)
- 出典付きの例　[仕事中のけがで指定病院へ](https://muratataturo.github.io/japan-law-as-code/#logs/public/accmed-work)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/rousaihoken.html)
- 生成方法　労災指定の有無と業務・通勤の4様式を照合。健康保険から切替えの場合は数値や様式を確定しない。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/accmed/1)　[個別確認 8](https://muratataturo.github.io/japan-law-as-code/#probe/accmed/3)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/accmed/13)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/accmed/14)
- Lean 照合 12 回　[paper_outside](../proofs/JapanLaw.lean#L2560)　[paper_distinct](../proofs/JapanLaw.lean#L2565)

### accdays

**労災の待期と休業日数**　[実装](../src/rules/accident.ts#L289)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.14.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000050/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

一つの災害で最初の休業日から数えます。療養のため丸一日働けず、賃金を受けない日が対象です。複数就業、部分就労、有給、年金との調整、支給制限等がある場合は個別に確認します。給付額は全日同じ日額の試算です。

- 公開ログ 18件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/accdays-five)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/accdays-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/accdays-invalid)
- 出典付きの例　[業務災害で初日から全休5日、基礎日額1万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/accdays-five)　[参照資料](https://www.mhlw.go.jp/content/11200000/001743836.pdf)
- 生成方法　全365日数、業務・通勤と前提不足、日数のみと金額試算。日ごとに待期か保険対象かを数え、日額の5通りの余りと上限まで検査。
- 各区分の件数と先頭の入力　[計算結果 8,766](https://muratataturo.github.io/japan-law-as-code/#probe/accdays/1)　[個別確認 5,112](https://muratataturo.github.io/japan-law-as-code/#probe/accdays/14)　[情報不足 729](https://muratataturo.github.io/japan-law-as-code/#probe/accdays/121)　[入力エラー 117](https://muratataturo.github.io/japan-law-as-code/#probe/accdays/14601)
- Lean 照合 65,700 回　[loss_holds](../proofs/JapanLaw.lean#L2570)　[waiting_partition](../proofs/JapanLaw.lean#L2575)　[loss_starts](../proofs/JapanLaw.lean#L2580)　[employer_wait](../proofs/JapanLaw.lean#L2585)　[loss_scale](../proofs/JapanLaw.lean#L2595)　[loss_floor](../proofs/JapanLaw.lean#L2602)

### accpay

**労災の休業給付と特別支給金の日額**　[実装](../src/rules/accident.ts#L392)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.14.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000050/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

2026年8月以降の業務・通勤災害の休業1日当たり。療養のため丸一日働けず、賃金を受けない日が対象です。複数就業、部分就労、有給、年金との調整、支給制限等がある場合は個別に確認します。

- 公開ログ 11件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/accpay-official)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/accpay-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/accpay-invalid)
- 出典付きの例　[厚労省の例にある基礎日額6,522円](https://muratataturo.github.io/japan-law-as-code/#logs/public/accpay-official)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154476.html)
- 生成方法　4,350円から12万円まで1円刻みで、基礎日額を5で割った商と余りから60％と20％の合計を検算。待期中や一部就労を区別する。
- 各区分の件数と先頭の入力　[計算結果 115,656](https://muratataturo.github.io/japan-law-as-code/#probe/accpay/4351)　[個別確認 8](https://muratataturo.github.io/japan-law-as-code/#probe/accpay/120003)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/accpay/120015)　[入力エラー 4,357](https://muratataturo.github.io/japan-law-as-code/#probe/accpay/1)
- Lean 照合 44,804 回　[loss_one_day](../proofs/JapanLaw.lean#L2590)　[loss_scale](../proofs/JapanLaw.lean#L2595)　[loss_floor](../proofs/JapanLaw.lean#L2602)

### accbase

**月末締めの労災給付基礎日額**　[実装](../src/rules/accident.ts#L442)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.8.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000050/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

2026年8月1日から基準日までに起きた業務・通勤事故で、直前3か月を通じ月給制・月末締めの1社勤務。除外期間、休業歴、賃金の特例、スライドや年齢別調整等は対象外です。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/accbase-official)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/accbase-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/accbase-invalid)
- 出典付きの例　[月給20万円、月末締めで10月に事故](https://muratataturo.github.io/japan-law-as-code/#logs/public/accbase-official)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154476.html)
- 生成方法　2026年8～12月の直前3暦月の日数を暦から数え、最低保障額と公的設例の前後を1円刻みで再計算する。
- 各区分の件数と先頭の入力　[計算結果 50,020](https://muratataturo.github.io/japan-law-as-code/#probe/accbase/1)　[個別確認 2](https://muratataturo.github.io/japan-law-as-code/#probe/accbase/50021)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/accbase/50031)　[入力エラー 19](https://muratataturo.github.io/japan-law-as-code/#probe/accbase/50023)
- Lean 照合 12,030 回　[base_days](../proofs/JapanLaw.lean#L2607)　[base_ceiling_summer](../proofs/JapanLaw.lean#L2612)　[base_ceiling_winter](../proofs/JapanLaw.lean#L2617)　[base_floor](../proofs/JapanLaw.lean#L2622)

### acccharge

**通勤災害の一部負担金**　[実装](../src/rules/accident.ts#L513)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.22_2.3)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000050/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

同一の通勤災害による療養給付についての一部負担金です。治療費の窓口精算、第三者との示談、損害賠償や休業給付全体の額とは分けて確認します。

- 公開ログ 13件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/acccharge-first)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/acccharge-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/acccharge-invalid)
- 出典付きの例　[通勤災害で初回の休業給付から控除](https://muratataturo.github.io/japan-law-as-code/#logs/public/acccharge-first)　[参照資料](https://www.mhlw.go.jp/content/11200000/001628619.pdf)
- 生成方法　日雇特例の100円、通常の200円と実費の境界を費用1〜500円で検査。第三者行為、負担済み、未受給なら個別の区分を尋ねない。
- 各区分の件数と先頭の入力　[計算結果 5,501](https://muratataturo.github.io/japan-law-as-code/#probe/acccharge/1)　[個別確認 2,001](https://muratataturo.github.io/japan-law-as-code/#probe/acccharge/1001)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/acccharge/7503)　[入力エラー 9](https://muratataturo.github.io/japan-law-as-code/#probe/acccharge/7504)
- Lean 照合 4,575 回　[charge_exempt](../proofs/JapanLaw.lean#L2627)　[charge_minimum](../proofs/JapanLaw.lean#L2632)　[charge_day_worker](../proofs/JapanLaw.lean#L2637)

### accclaim

**労災給付の請求時効**　[実装](../src/rules/accident.ts#L600)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/workAccident.42.1)　[e-Gov](https://laws.e-gov.go.jp/law/322AC0000000050/20260717_508AC0000000060)　[一覧へ](#ルールから探す)

請求権の種類ごとの一般的な期間と起算点です。請求済み、時効の完成猶予・更新、給付間の関係、期間末日の特例や個別の請求可否は扱いません。

- 公開ログ 12件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/accclaim-care)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/accclaim-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/accclaim-invalid)
- 出典付きの例　[立て替えた治療費ごとに数える](https://muratataturo.github.io/japan-law-as-code/#logs/public/accclaim-care)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154480.html)
- 生成方法　同じ死亡日から数える遺族給付と葬祭料を含めて、請求の種類ごとの年数と起算点を照合。
- 各区分の件数と先頭の入力　[計算結果 9](https://muratataturo.github.io/japan-law-as-code/#probe/accclaim/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/accclaim/7)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/accclaim/11)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/accclaim/12)
- Lean 照合 10 回　[claim_longer](../proofs/JapanLaw.lean#L2642)

### accassist

**労災申請と事業主の協力**　[実装](../src/rules/accident.ts#L674)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/accidentRules.23.2)　[e-Gov](https://laws.e-gov.go.jp/law/330M50002000022/20261130_508M60000100160)　[一覧へ](#ルールから探す)

強制適用事業で働く民間の労働者の手続です。労働者性、任意適用、特別加入、通勤や業務との因果関係、給付決定は別に確認します。

- 公開ログ 7件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/accassist-refused)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/accassist-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/accassist-invalid)
- 出典付きの例　[会社が認めず証明を拒んだ](https://muratataturo.github.io/japan-law-as-code/#logs/public/accassist-refused)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154453.html)
- 生成方法　事業主の証明拒否、加入未手続、退職後の請求と、本人が手続できない場合の助力を区別。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/accassist/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/accassist/5)　[情報不足 1](https://muratataturo.github.io/japan-law-as-code/#probe/accassist/6)　[入力エラー 3](https://muratataturo.github.io/japan-law-as-code/#probe/accassist/7)
- Lean 照合 5 回　[procedural_help](../proofs/JapanLaw.lean#L2647)

### injuryreport

**労働者死傷病報告の時期**　[実装](../src/rules/accident.ts#L742)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/safetyRules.97.1)　[e-Gov](https://laws.e-gov.go.jp/law/347M50002000032/20261001_508M60000100116)　[一覧へ](#ルールから探す)

事業者が労働安全衛生規則97条に基づき行う報告です。就業中のけがなど対象に該当し、休業日数が確定している場合。通常の通勤中の事故、別の事故報告・労災申請、遅れての休業、休業の見込みが変わる場合は別に確認します。

- 公開ログ 15件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/injuryreport-three)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/injuryreport-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/injuryreport-invalid)
- 出典付きの例　[3月の業務上のけがで3日休業](https://muratataturo.github.io/japan-law-as-code/#logs/public/injuryreport-three)　[参照資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/denshishinsei_00002.html)
- 生成方法　12か月と休業0〜3,650日の組み合わせで報告の有無、遅滞なく報告、四半期の翌月末と年越しを確認。死亡時は日数を問わない。
- 各区分の件数と先頭の入力　[計算結果 43,813](https://muratataturo.github.io/japan-law-as-code/#probe/injuryreport/1)　[個別確認 1](https://muratataturo.github.io/japan-law-as-code/#probe/injuryreport/43814)　[情報不足 3](https://muratataturo.github.io/japan-law-as-code/#probe/injuryreport/43815)　[入力エラー 11](https://muratataturo.github.io/japan-law-as-code/#probe/injuryreport/43816)
- Lean 照合 13,176 回　[injury_quarter](../proofs/JapanLaw.lean#L2652)　[injury_urgent](../proofs/JapanLaw.lean#L2657)　[injury_month](../proofs/JapanLaw.lean#L2662)　[injury_next_year](../proofs/JapanLaw.lean#L2667)

### legalcare

**法定養育費の月額**　[実装](../src/rules/familyChange.ts#L73)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.766_3.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

法律婚の離婚後、養育費の定めがない間の暫定的な月額です。離婚月・終了月の日割額や、通常の養育費の相場は計算しません。

- 公開ログ 9件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/legalcare-start)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/legalcare-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/legalcare-invalid)
- 出典付きの例　[施行日に離婚・2人を継続して監護](https://muratataturo.github.io/japan-law-as-code/#logs/public/legalcare-start)　[参照資料](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_07/index.html)
- 生成方法　子1〜100人、施行日・基準日の4時点、取決めと監護の全6通り。加算で月額を検査。
- 各区分の件数と先頭の入力　[条件に届かない 1,000](https://muratataturo.github.io/japan-law-as-code/#probe/legalcare/1)　[計算結果 200](https://muratataturo.github.io/japan-law-as-code/#probe/legalcare/601)　[個別確認 1,200](https://muratataturo.github.io/japan-law-as-code/#probe/legalcare/701)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/legalcare/2401)　[入力エラー 12](https://muratataturo.github.io/japan-law-as-code/#probe/legalcare/2402)
- Lean 照合 600 回　[statutory_support](../proofs/JapanLaw.lean#L1643)　[support_by_child](../proofs/JapanLaw.lean#L1648)

### carepriority

**養育費の先取特権の上限**　[実装](../src/rules/familyChange.ts#L168)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.308_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

定額で毎月支払う取決めのある養育費で、1か月分が全額未払いの場合です。差押えの可否や実際の回収額は判断しません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepriority-start)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepriority-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepriority-invalid)
- 出典付きの例　[子2人・月額18万円の取決め](https://muratataturo.github.io/japan-law-as-code/#logs/public/carepriority-start)　[参照資料](https://www.courts.go.jp/saiban/syurui/syurui_minzi/minzi_25_09/minzi_26_01/index.html)
- 生成方法　各月分の発生日4時点、子1〜100人と特例。金額の上下限と人数別上限の前後1円を比較。
- 各区分の件数と先頭の入力　[条件に届かない 1,000](https://muratataturo.github.io/japan-law-as-code/#probe/carepriority/1)　[計算結果 1,000](https://muratataturo.github.io/japan-law-as-code/#probe/carepriority/1001)　[個別確認 2,000](https://muratataturo.github.io/japan-law-as-code/#probe/carepriority/1501)　[情報不足 4](https://muratataturo.github.io/japan-law-as-code/#probe/carepriority/4001)　[入力エラー 14](https://muratataturo.github.io/japan-law-as-code/#probe/carepriority/4002)
- Lean 照合 1,500 回　[priority_by_instalment](../proofs/JapanLaw.lean#L1656)　[security_cap](../proofs/JapanLaw.lean#L1662)

### assetlimit

**財産分与の申立期間**　[実装](../src/rules/familyChange.ts#L294)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.768.2)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

法律婚の離婚後、協議が調わないか、協議ができない場合です。分与額・割合と休日等による末日の調整は扱いません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/assetlimit-start)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/assetlimit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/assetlimit-invalid)
- 出典付きの例　[施行日に離婚・5年の原則](https://muratataturo.github.io/japan-law-as-code/#logs/public/assetlimit-start)　[参照資料](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_04/index.html)
- 生成方法　2008年4月1日から基準日までの全離婚日。各月の末日を独立に調べ、年を進めて比較。通常・特例と範囲外を分離。
- 各区分の件数と先頭の入力　[計算結果 6,836](https://muratataturo.github.io/japan-law-as-code/#probe/assetlimit/1)　[個別確認 6,838](https://muratataturo.github.io/japan-law-as-code/#probe/assetlimit/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/assetlimit/13675)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/assetlimit/13676)
- Lean 照合 6,836 回　[old_divorce_period](../proofs/JapanLaw.lean#L1673)　[divorce_month_end](../proofs/JapanLaw.lean#L1682)

### splitlimit

**離婚時の年金分割請求期間**　[実装](../src/rules/familyChange.ts#L320)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/employeePension.78_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/329AC0000000115/20261201_507AC0000000074)　[一覧へ](#ルールから探す)

法律婚の離婚に伴う厚生年金の合意分割・3号分割の通常の請求期間です。請求資格や按分割合、特例・休日等による調整は扱いません。

- 公開ログ 10件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/splitlimit-start)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/splitlimit-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/splitlimit-invalid)
- 出典付きの例　[施行日に離婚・5年の原則](https://muratataturo.github.io/japan-law-as-code/#logs/public/splitlimit-start)　[参照資料](https://www.nenkin.go.jp/service/jukyu/seido/kyotsu/rikon/20140421-04.html)
- 生成方法　2008年4月1日から基準日までの全離婚日。各月の末日を独立に調べ、年を進めて比較。通常・特例と範囲外を分離。
- 各区分の件数と先頭の入力　[計算結果 6,836](https://muratataturo.github.io/japan-law-as-code/#probe/splitlimit/1)　[個別確認 6,838](https://muratataturo.github.io/japan-law-as-code/#probe/splitlimit/2)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/splitlimit/13675)　[入力エラー 6](https://muratataturo.github.io/japan-law-as-code/#probe/splitlimit/13676)
- Lean 照合 6,836 回　[old_divorce_period](../proofs/JapanLaw.lean#L1673)　[divorce_month_end](../proofs/JapanLaw.lean#L1682)

### jointcare

**共同親権での単独行使**　[実装](../src/rules/familyChange.ts#L371)　[主な根拠](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.824_2.1)　[e-Gov](https://laws.e-gov.go.jp/law/129AC0000000089/20260624_508AC0000000045)　[一覧へ](#ルールから探す)

父母双方が既に親権者で、別途の監護者指定・分掌や親権行使者の指定がない場合です。日常の行為・急迫の事情に当たるかは個別の事実によります。

- 公開ログ 8件　[通常の判定](https://muratataturo.github.io/japan-law-as-code/#logs/public/jointcare-daily)　[情報不足](https://muratataturo.github.io/japan-law-as-code/#logs/public/jointcare-missing)　[入力エラー](https://muratataturo.github.io/japan-law-as-code/#logs/public/jointcare-invalid)
- 出典付きの例　[食事など重大な影響のない日常の世話](https://muratataturo.github.io/japan-law-as-code/#logs/public/jointcare-daily)　[参照資料](https://www.courts.go.jp/saiban/qa/qa_kazi/index.html)
- 生成方法　父母の親権・別段の指定と、日常行為・急迫・他方行使不能・通常・判断保留の全組合せ。
- 各区分の件数と先頭の入力　[計算結果 4](https://muratataturo.github.io/japan-law-as-code/#probe/jointcare/1)　[個別確認 6](https://muratataturo.github.io/japan-law-as-code/#probe/jointcare/5)　[情報不足 2](https://muratataturo.github.io/japan-law-as-code/#probe/jointcare/11)　[入力エラー 5](https://muratataturo.github.io/japan-law-as-code/#probe/jointcare/12)
- Lean 照合 4 回　[joint_act_conditions](../proofs/JapanLaw.lean#L1689)

---
[生成スクリプト](../scripts/coverage.ts) から作成しました。変更後は `npm run coverage -- --update` で更新し、`npm run verify` で照合します。
