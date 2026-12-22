# 通勤中・仕事中の事故を相談する

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[判定コード](../src/rules/accident.ts)　·　[根拠と事例](../src/examples/accident.ts)　·　[相談ログの再検査](consult-replay.md)

> 自転車通勤で転倒して休業5日。通勤災害になる？ 休業給付は何日分でいくら？ 治療費は？

経路、休業給付、治療費をそれぞれ開けます。「5日」は休業日数の候補です。入院日数、給付が決まった日数、事故日、被災者の給付基礎日額までは推定しません。

事故現場で急いで救急車を呼びたい場合は、この画面の入力を続けず、安全を確保して[119番](https://www.fdma.go.jp/mission/enrichment/kyukyumusen_kinkyutuhou/119.html)へ。交通事故の当事者は直ちに停止し、負傷者の救護と道路上の危険防止を行い、警察へ報告してください。[道路交通法72条1項](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/72/1)と[警察庁の案内](https://www.npa.go.jp/bureau/traffic/anzen/poster/r8_leaflet_japan_anzenunten_jp.pdf#page=2)を確認できます。アプリに通報機能はありません。[緊急の言い方を認識した場合](../src/consult/immediate.ts)は給付の聞き取りに先立って案内します。すべての緊急事態を認識できるわけではありません。

## 通勤中のけがで5日休んだ例

1. 自宅と職場の間の合理的な経路・方法で寄り道なしと選ぶと、移動が通勤に含まれる条件を満たすと表示します。[会社への届出と異なる場合](https://jsite.mhlw.go.jp/tottori-roudoukyoku/oyakudachi/yokuaru_soudanjirei/22situmon_rodohoken.html)は、実際の移動の合理性を確認します。事故の原因や給付の認定、社内規程の扱いは別に確認が必要です。
2. 通勤災害、療養で終日働けず無給、初めての休業、同一の算定済み基礎日額6,522円を仮定します。[5日の事例](https://muratataturo.github.io/japan-law-as-code/#case/accdays-bike)では待期3日、支給対象2日。1日あたり休業給付3,913円と特別支給金1,304円で、控除前の計は **10,434円** です。待期3日間の労基法上の事業主の休業補償は業務災害に限ります。[厚労省の設例](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154476.html)と[待期の説明](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154475.html)を参照できます。
3. [病院と申請書の区分](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/rousaihoken.html)では、労災指定の病院かどうか、既に健康保険で受診したかを確認します。例では指定医療機関の窓口に通勤災害の様式第16号の3を提出します。[同じ通勤災害で初めて休業給付を受ける場合の一部負担金](https://jsite.mhlw.go.jp/ishikawa-roudoukyoku/hourei_seido_tetsuzuki/rousai_hoken/hourei_seido/kyufu/kyufu02.html)は、第三者の行為、給付の組合せ、療養費用の総額、日雇特例被保険者の区分で変わります。
4. 「判定の詳細・ログを見る」で入力値、出力、各段階で使った条項と計算を確認できます。「案内と根拠を保存」では制度の案内文、参照した本則、資料のURLと取得時のハッシュを保存します。保存したファイルは[履歴](https://muratataturo.github.io/japan-law-as-code/#logs)に読み込んで再照合できます。

## 10判定の範囲

| 質問 | 判定と条件 | 資料 |
| --- | --- | --- |
| アルバイトの配達中の転倒も対象か | `acccover` で労働者・適用事業・業務との関係を確認。雇用関係が不明、業務委託、特別加入などは個別確認 | [厚労省の配達例](https://www.check-roudou.mhlw.go.jp/qa/roudousya/sonota/q7.html) |
| 買い物から帰る途中か、まだ買い物中か | `commuteway` で移動の目的、逸脱や中断、例外に当たる日常生活の行為、経路への復帰を区別 | [東京労働局](https://jsite.mhlw.go.jp/tokyo-roudoukyoku/hourei_seido_tetsuzuki/rousai_hoken/tuukin.html) |
| 健康保険を使った後はどうするか | `accmed` で初回の病院受診を扱う。転医や第三者との精算は対象外 | [保険の切替](https://www.mhlw.go.jp/file/06-Seisakujouhou-11200000-Roudoukijunkyoku/PDF_7.pdf) |
| 最初の3日は誰が補償するか | `accdays` で業務災害と通勤災害を分けて1～365日の待期・対象日数を確認。有給や一部就労が混じる場合は保留 | [待期](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154475.html) |
| 休業給付と特別支給金は1日いくらか | `accpay` で全日無給の日の60％と20％を別々に円未満切捨て。年収を基礎日額に転用しない | [給付の計算例](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154476.html) |
| 直前3か月の賃金から日額を出せるか | `accbase` は2026年8月1日～12月18日の事故、1社で月末締めの月給制、除外期間なし等を確認。対象賃金を暦日数で割り、円未満を切り上げ、最低保障4,350円と比較 | [厚労省告示第271号](https://www.mhlw.go.jp/web/t_doc?dataId=75ac1190&dataType=0&pageNo=1)・[適用時期](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/rousai/topics/rousainenkin-slideinfo.html) |
| 通勤災害の負担金は何回か | `acccharge` で徴収の有無と上限を確認。給付の小計とは分けて表示 | [石川労働局](https://jsite.mhlw.go.jp/ishikawa-roudoukyoku/hourei_seido_tetsuzuki/rousai_hoken/hourei_seido/kyufu/kyufu02.html) |
| 葬祭料と遺族給付はいつ時効になるか | `accclaim` で死亡日の翌日からそれぞれ2年と5年を並記。療養費・休業・障害・介護を含む一覧も表示。完成猶予等や個別の満了日は扱わない | [給付別の時効](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154480.html) |
| 会社が証明を拒むと請求できないか | `accassist` で証明拒否、保険未手続、退職、本人の手続困難を区別。受理後の認定は監督署が判断 | [証明が得られない場合](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154453.html)・[未手続の場合](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154445.html) |
| 会社の死傷病報告はいつか | `injuryreport` で対象に当たる前提で死亡・休業4日以上の「遅滞なく」と休業1～3日の四半期ごとの報告を区別。通勤災害というだけでは報告対象と判断しない | [厚労省の手続](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/denshishinsei_00002.html) |

## 数値を出さずに確認するケース

- **通院距離がちょうど2km**。[厚労省の案内の本文2頁](https://www.mhlw.go.jp/content/11200000/001743836.pdf#page=3)と[鹿児島労働局](https://jsite.mhlw.go.jp/kagoshima-roudoukyoku/hourei_seido_tetsuzuki/rousai_hoken/rousai07.html)は「以上」、[厚労省FAQ](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154467.html)は「超える」と記載しています。距離だけの自動判定は設けず、通院先の選択や交通機関を必要とする事情も監督署へ確認するよう案内します。
- **年休を使った日や別の病気と重なる日**。[賃金を受けない日の要件](https://www.mhlw.go.jp/web/t_doc?dataId=00tc5754&dataType=1&pageNo=1)、[協会けんぽの併給調整](https://www.kyoukaikenpo.or.jp/electronic_application/faq/)を参照し、2つの給付を単純に加算しません。
- **治療を終えたとき**。通院の最終日を自動で症状固定日にせず、[障害が残った場合の請求書類](https://www.mhlw.go.jp/content/11200000/001743836.pdf#page=13)を案内します。医学的判断や等級認定はしません。

## 検証の読み方

[119件の事例](../src/examples/accident.ts)は厚労省の計算例2件、公的資料の条件を適用した37件、相談事例に前提を置いて再構成した5件、自作75件です。実際の受給決定件数には換算できません。[検査用の期待値](../checks/accident.ts)を別に用意し、236,228件の入力と20種類のコード改変を追加しました。

[Leanの26定理](../proofs/JapanLaw.lean)と[140,348行の実行照合](../proofs/README.md)はモデルの定義と実装の対応を調べます。`loss_floor` は2つの給付を個別に丸めた合計と、一括で80％を切り捨てた値の差が高々1円であることを示します。条文の読み方、質問分類、個別事案の認定の正しさを直接証明するものではありません。

[入力候補・誤誘導の検査](../test/accident.test.ts)、[複合相談](../checks/compound.ts)、[スマホ幅での操作](../e2e/accident.spec.ts)は別々に実行します。以前の外部評価で得た質問を再度使った結果を初見の成績には加えません。
