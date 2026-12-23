# 勤務先が倒産したら、給料と退職金はどうなる？

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[立替払いと税金を順に再生](https://muratataturo.github.io/japan-law-as-code/#results/compound/unpaid-tax)　·　[給与年収と立替額を別々に試算](https://muratataturo.github.io/japan-law-as-code/#results/compound/bank-salary)

> 会社が倒産。32歳で退職し、定期賃金50万円と退職手当120万円が未払い。立替払額と源泉徴収は？受給申告書は未提出。

まず年齢、定期賃金、退職手当を確認します。対象の期間や差し引く金額が分からない場合は「賞与や支払済みの額を含む・不明」を選べます。実際の相談に会社名や口座番号は不要です。

## 支給前と源泉徴収時の金額

- 退職・倒産・支払期日等の条件を満たし、上記の計170万円がすべて対象になる場合、32歳の限度額220万円に収まります。170万円の80%は **136万円** です。[労働者健康安全機構の計算例1](https://www.johas.go.jp/financial/unpaid-wage-payment/unpaid-wage-overview/)と[計算のログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundsum-split)を比較できます。
- 次のテーマで「この1項目を使う」を選ぶと、立替払額136万円を引き継ぎます。支給決定額が異なる場合は自分で支給額を入力してください。元の未払総額170万円は引き継ぎません。基の回答を訂正すると、そこから引き継いだ値と判定を解除します。
- 2026年に国内で居住者が受け取る場合を扱います。受給申告書を出していない仮定で国税の源泉徴収は136万円 × 20.42%で **277,712円** です。ここは[国税庁の説明](https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2732.htm)に沿って作成した[組み合わせ例](https://muratataturo.github.io/japan-law-as-code/#logs/public/fundtax-national)です。住民税、最終的な税額、口座への入金額を確定するものではありません。申告書の提出済みを選ぶと一律の計算を止めます。

## 何をいつまでに確認するか

| 相談 | 手がかり | 確認すること |
| --- | --- | --- |
| 倒産しそうで心配 | [機構のよくある質問](https://www.johas.go.jp/financial/unpaid-wage-payment/unpaid-wage-faq/) | 給与明細・通帳・勤務記録を確保。勤務先の所在地を管轄する労働基準監督署などに相談 |
| 立替払の対象か | [退職・事業と倒産](https://muratataturo.github.io/japan-law-as-code/#rule/fundcase) | 退職した労働者、労災保険の適用事業で1年以上の事業活動、法律上の倒産や認定の有無。申立て中や行方不明だけなら個別確認 |
| 事実上の倒産の認定 | [中小企業の範囲](https://muratataturo.github.io/japan-law-as-code/#rule/fundsize) | 業種、個人・法人、人数と資本金等。規模だけでは認定は決まりません |
| 対象になる退職日 | [退職時期](https://muratataturo.github.io/japan-law-as-code/#rule/fundend) | 原則として最初の申立日や認定申請日の6か月前から2年間。職権の場合は基準日を切り替えます |
| 申請・請求の期限 | [初日と末日](https://muratataturo.github.io/japan-law-as-code/#rule/fundwhen) | 事実上の倒産の認定申請は退職日の翌日から6か月。機構への請求は開始決定・命令や倒産認定の翌日から2年 |
| 対象になる未払分 | [賃金の種類と期日](https://muratataturo.github.io/japan-law-as-code/#rule/funditem) | 基準退職日の6か月前から請求日の前日までに支払期日が来た定期賃金と退職手当。賞与・解雇予告手当・遅延利息等は除外 |
| いくら立て替えるか | [合計と上限](https://muratataturo.github.io/japan-law-as-code/#rule/fundsum) | 総額が2万円未満なら対象外。対象額を合算し、年齢別の上限を適用してから80%を計算し、[1円未満を切り捨て](https://www.johas.go.jp/wp-content/uploads/2026/03/shomeisho_kinyurei-R4.8.pdf#page=1) |
| 退職後の未払給与の利息 | [期間と年率](https://muratataturo.github.io/japan-law-as-code/#rule/paylate) | 退職日と支払期日の遅い方の翌日から。[年14.6%の例外](https://www.mhlw.go.jp/web/t_doc?dataId=73044000&dataType=0&pageNo=1)や一部支払いがあれば個別確認。年をまたぐ場合とうるう年は日数と年率まで |
| 何所得か | [所得区分と源泉徴収](https://muratataturo.github.io/japan-law-as-code/#rule/fundtax) | 国の立替払いには退職手当とみなす特例があります。会社が直接支払う通常の未払給与と支払者を区別します |

[厚生労働省の制度説明](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/faq_miharaichingin.html)を照合し、日付は暦上の末日を示します。休日や郵送、複数回の申立てなどの個別事情は窓口で確認してください。6か月前の月に同じ日がない場合は保留します。

[国税庁 No.2736](https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2736.htm)の令和8年4月1日現在の解説で参照される条番号と、収録基準日（2026年12月18日）の条番号が異なります。判定時には収録版の[租税特別措置法第29条の5第1項](https://muratataturo.github.io/japan-law-as-code/#laws/text/special/29_5/1)で「未払賃金に係る弁済」を確認できます。

## 検証の範囲

[公開事例](../src/examples/insolvency.ts)は73件です。公的設例5件は機構の2件（32歳と48歳）、厚生労働省の2件（35歳で未払200万円と300万円）、国税庁の退職手当800万円の例です。[独立計算](../checks/insolvency.ts)では年齢の境目、限度額の前後、丸め、日付、欠落、対象外を確認します。[Lean](../proofs/JapanLaw.lean)の定理22件と40,294行の照合は式や境界の検査です。法解釈、事実認定、自然言語の理解は別に点検します。

[質問の検査](../test/insolvency.test.ts)は開発用に作成した57文に、金額や日付の曖昧な表現、回答の訂正、引き継ぎ元の整合性の検査を加えたものです。「倒産後」と「産後」、取引先と勤務先の破産、家賃と未払賃金の立替金を区別します。対象外の20文はこの8ルールが始まらないことを確認します。未知の質問への正答率は表しません。
