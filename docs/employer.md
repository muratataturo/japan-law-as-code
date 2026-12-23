# 入退社や転勤で、会社が届け出る日を確認する

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)に「2026年3月31日退職。雇用保険と社会保険の喪失届はいつまで？」と入力して、各手続きの結果を開きます。保険を指定せずに「資格喪失届はいつまで？」と聞くと、[どの保険かを選ぶ](screenshots/employer-choose.png)ところから始められます。本人の氏名、会社名、被保険者番号は不要です。

<img src="screenshots/employer-days.png" width="306" alt="雇用保険の資格喪失までの経過と10日間を1日ずつ確認する画面"> <img src="screenshots/employer-compare.png" width="306" alt="健康保険と厚生年金で初日の扱いによる5日目の違いを見比べる画面">

| 通常の退職の場合 | 画面で確かめること |
| --- | --- |
| 雇用保険 | 3月31日に退職して4月1日に資格を喪失。翌2日が1日目、11日が10日目です。土日を挟むため期限は13日です。途中の土日は10日間に含みます。 |
| 健康保険・厚生年金 | 4月1日の資格喪失から5日以内。初日を含める数え方と含めない数え方で、休日調整前の5日目は5日と6日です。提出先に初日の扱いと受付日を確認してください。画面でも確定期限とは表示しません。 |

基準日は最後に出勤した日と異なることがあります。確認済みの雇用保険の資格喪失日を選んだ場合、退職日の翌日に直す処理は行いません。途中の日付、判定に使った条件、条文は各結果のログにも残ります。[厚生労働省の届出一覧](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/koyouhoken/tetsuduki_ichiran01.html)、[長崎労働局の例](https://jsite.mhlw.go.jp/nagasaki-roudoukyoku/content/contents/no50-25122201.pdf#page=2)、[日本年金機構の喪失届](https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha1/20150407-02.html)で手続きを確認できます。

## ほかの場面を試す

- [4月1日入社](screenshots/employer-acquire.png)では、雇用保険の資格取得日を確認してから判定します。2026年の例では翌月10日が日曜のため5月11日になります。[ハローワーク倉敷中央の案内](https://jsite.mhlw.go.jp/okayama-roudoukyoku/news_topics/_70188/33030_00010.html)と[健康保険・厚生年金の資格取得届](https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha1/20150422.html)も参照できます。
- [12月19日の転勤](screenshots/employer-transfer.png)では、別の雇用保険適用事業所に移るかを確認します。2026年の例で10日目の12月29日から年末年始の休日を繰り越すと、2027年1月4日です。
- 「本人が離職票を希望しない」ときは[離職日の年齢を確認](screenshots/employer-age.png)します。通常の資格喪失届に添える離職証明書は、58歳では省略でき、[59歳では必要](screenshots/employer-letter.png)です。後日請求されたときは、事業主が証明書を提出済みかどうかでも分かれます。[埼玉労働局の案内](https://jsite.mhlw.go.jp/saitama-roudoukyoku/content/contents/002510667.pdf#page=7)、[本人に届かない場合の確認先](https://jsite.mhlw.go.jp/aichi-hellowork/list/naka/faq.html)を参照できます。
- [年収5000万の税金と、社員の雇用保険と社会保険の資格取得届はいつまでですか](screenshots/employer-salary.png)では、年収の試算と会社の2つの届出を分けます。年収から従業員の加入条件や資格日を推定しません。

## 何を検査したか

[実装した6ルール](../src/rules/employer.ts)に対し、[掲載87事例](../src/examples/employer.ts)、[生成25,434件](../checks/employer.ts)、複合20組を追加しました。公的な説明に沿って作った例を、実際に処理された案件としては扱いません。

[質問の検査](../test/employer.test.ts)では当初、対象60問のうち57問が一致し、周辺70問のうち13問に誤反応しました。修正後は60問が一致し、周辺への誤反応は0件です。日付や年齢などの候補49例と[画面での7本](../e2e/employer.spec.ts)も検査します。これらは開発に使った質問です。

[Lean](../proofs/JapanLaw.lean)で16定理を追加し、15,474行をTypeScriptと照合しました。手続きの対象か、例外の有無、窓口の受付日や実際に離職票が届く日は別に確認が必要です。意図的な誤変更20種類のうち、年初の休日を元日だけに変える誤りは当初見逃しました。1月2日と3日が平日になる例を加え、再検査で検出しました。
