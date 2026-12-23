# 住民税の通知が複数届いたら

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask) で質問を入力してください。氏名や住所、通知書番号、口座番号は不要です。

> 給与と年金の両方から住民税が引かれていますが、納付書も届きました。二重払いですか？

通知の枚数だけで二重払いとは判断できません。画面では、同じ人・年度・自治体の最新の通知をそろえ、各徴収方法の年額を比べ、実際に納めた期や月を領収書や明細で確認する手順を示します。[玉野市の説明](https://www.city.tamano.lg.jp/soshiki/4/13323.html)も参照してください。

[年税額と3つの内訳の合計を照合する](collection.md)には、画面の「通知の年額を照合する」を選びます。初年度は「年金天引き初年度の5回分を計算」から月別に確認できます。

[いわき市の初年度の例](https://www.city.iwaki.lg.jp/www/contents/1001000003522/index.html)では、6月と8月は普通徴収、10月・12月・翌年2月は年金からの特別徴収です。これは開始時の例で、全国の納期限を確定するものではありません。従来の[普通徴収4期・仮徴収後の本徴収3回](resident.md)のボタンは、複数の納め方が混ざる質問には出しません。

## 質問に合う窓口を選ぶ

| 試せる文 | 画面で確認する内容 |
| --- | --- |
| 年収5000万円のそれぞれの税金は？ 還付金はいつ？ | 給与試算と確認待ちの還付を別々に開きます。年収から還付先や入金日は推測しません。 |
| 住民税は払ったが所得税を払えない | [所轄税務署の徴収担当への相談](https://www.nta.go.jp/taxes/shiraberu/taxanswer/osirase/9206.htm)を案内します。市区町村への分納申請と混ぜません。 |
| 市民税の督促が来た。分納できますか？ | [期限後の扱い](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/choshu-taisaku/20211022111602225.html)と[支払いが難しいときの窓口](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/choshu-taisaku/20211022111142637.html)を分けます。個別の猶予の可否は判断しません。 |
| 督促状が届きました | 表題を確認し、個人住民税・所得税・国民年金保険料などから選びます。[国民年金保険料](https://www.nenkin.go.jp/service/kokunen/hokenryo/entaikin.html)では元の納付期限と指定期限を区別します。 |
| 還付金がいつ振り込まれるか知りたい | [市区町村の還付・充当](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/choshu-taisaku/20211022113039253.html)、[所得税の処理状況](https://www.e-tax.nta.go.jp/kakunin/kanpukinsyori.htm)、電話でのATM操作の指示を分けます。電子申告から約2週間、書面から約1か月は処理状況を確認できる目安です。 |
| 転職先で住民税の特別徴収を続けたい。妻の非課税証明書を代理で取得するには？ | [異動届出書](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/hojin-kazei/20230227132420610.html)と[代理人の持ち物](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/somu-seimu/20211022141344871.html)を分けます。通知の発行元によって必要書類は異なります。 |
| 亡くなった母の納税通知書が届いた | 通知の税目を聞き返します。個人住民税、[土地・家屋の固定資産税](https://www.city.asaka.lg.jp/soshiki/9/kotei-souzoku-touki.html)、[自動車税](https://web.pref.hyogo.lg.jp/kk22/qa10.html)、[軽自動車税](https://www.city.tamano.lg.jp/soshiki/4/2452.html)に応じて窓口を変えます。書類の受取人が全額負担するとは推定しません。 |

給与額や未払い額の質問が併記されているときも、確認済みの入力を各判定に使います。「退職金50万円のうち12万円が未払い」のような一部未払いでは総額を未払額に流用しません。「複数の話題を分けたいときは別件として書く」「1、2と番号を振って各質問を完結させる」方法も使えます。

## 根拠と確認方法

「すべて開く」または各見出しから、該当する条文と公的機関の資料に進めます。「案内と根拠を保存」のJSONに入るものは案内文、適用上の注意、引用した法令の版と本文、資料のURLと取得時の記録です。質問文・手元のチェック状態は含みません。記録の照合では当時の版との一致を検査します。外部ページの現在の記載、個人の課税関係、実際の入出金は検証していません。

- [通知の解釈](../src/router/resident-letters.ts)と[手続の選択](../src/router/payment.ts)は、判定と分離しています。[案内文](../src/consult/resident-letter-views.ts)と[相談先](../src/consult/payment-guides.ts)から、各項目の資料をたどれます。
- [開発時の160問](../test/resident-letters.test.ts)には肯定例・別の税目・否定・他人の支払い・還付を装う連絡を含めました。 [選択後と複合質問のテスト](../test/subject-details.test.ts)では税目を選び直した結果や、給与試算に渡す額も確認します。
- [第8回A群](eighth-results.md)を開発用に再検査しました。判定と案内の集合が合ったものは前の版の81問から84問（108問中）、採点した入力値も一致したものは75問から78問。独立した2件を並べた76問は49問、入力込み40問。前の対応範囲外285問のうち判定開始は13問、案内も含めると72問です。新たな手続案内が該当する場合も、事前に決めた対応範囲は変更していません。5問は同じ分野の案内でも表示する説明の識別子が異なり、故人宛てで税目を聞き返した1問も不一致です。
- 以上は開発に使った質問の再検査です。未見の質問の正解率、専門家による法律判断の正しさを示す値ではありません。

```sh
node --test test/resident-letters.test.ts test/subject-details.test.ts test/guides.test.ts
npm run guides:check
npm run e2e -- e2e/resident-letters.spec.ts
```
