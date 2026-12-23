# 融資や訪問販売で困ったときの相談

[相談画面](https://muratataturo.github.io/japan-law-as-code/#ask)に、下のような質問を入力できます。例は架空です。口座番号、氏名、認証コード、契約番号は書かずに状況を説明してください。

## 送金の前後で、先にすることが変わります

「①年収5000万円の税金は？②融資のため保証金を振り込めと言われた。送金はまだです。」を入力すると、先に送金についての注意が開きます。画面上の「年収と税金の内訳」に切り替えると、給与を前提に試算できる範囲を確認できます。送金額や任意の番号を年収に入れません。注意画面では質問文を折り畳み、案内の保存にも原文を含めません。

![別件を残して送金の相談を優先](screenshots/sales-combined.png)

| 聞き方 | 最初に見る内容 |
| --- | --- |
| 融資の審査のために先に送金と言われた | [追加の操作をせず確認する手順](screenshots/sales-loan.png)。[警察庁の融資保証金詐欺の解説](https://www.npa.go.jp/bureau/safetylife/sos47/case/special/)にリンクします。 |
| 借金の一本化のため保証金を振り込んだが連絡が取れない | [振込先の金融機関と警察への連絡、記録の保存](screenshots/sales-sent.png)。[金融庁の案内](https://www.fsa.go.jp/policy/kyuusai/furikome/index.html)から分配の条件も確認できます。画面から送金の停止や通報はできません。 |
| カードローンの返済が苦しい。どこに相談したらいい？ | [借入先ごとに手元で整理する項目](screenshots/sales-debt.png)と[財務局の窓口](https://www.fsa.go.jp/policy/kashikin/index.html)。整理方法の選択や返済額の確定は扱いません。利息の上限も尋ねた場合は別に確認できます。 |

## 売買の経緯を確認する

- [点検後の購入](screenshots/sales-inspection.png)では、何を申し込み、どこで契約したかを確認します。点検を頼んだ時点で商品の購入を決めたとは扱いません。
- [路上のアンケートから店舗へ](screenshots/sales-invitation.png)の例では、店舗での購入が明確なら仮入力します。アンケートへの協力だけでは、呼び止めて同行させた場合に当たるかを聞き返します。[消費者庁の訪問販売の解説](https://www.no-trouble.caa.go.jp/what/doortodoorsales/)と照合できます。
- [業者が自宅で記念品を買い取った例](screenshots/sales-ring.png)では、[訪問購入](https://www.no-trouble.caa.go.jp/what/doortodoorpurchases/)の勧誘と、適用される場合の期間を分けます。対象外の品物、書面の受領日、第三者への譲渡、回収の可否は自動で決めません。
- [勧誘を断った後に商品が届いた例](screenshots/sales-refused.png)では、まず家族の注文や誤配送を確認します。[注文のない商品についての消費者庁のQ&A](https://www.no-trouble.caa.go.jp/qa/negativeoption.html)を参照してください。[断るために書面を返した例](screenshots/sales-form.png)では、契約が成立したかや販売方法を推定しません。[電話勧誘販売の資料](https://www.no-trouble.caa.go.jp/what/telemarketing/)などで取引の種類を確かめてください。

## 対応範囲と再検査

[第9回の初回](ninth-results.md)に使った消費者分野の22問で開発中の版を調べ直しました。対応可能4問と部分対応10問のうち、期待した判定・案内が過不足なく揃ったのは4問から14問に、入力も一致したのは4問から13問になりました。残る1問では、路上でのアンケートを受けただけで法的な区分を仮入力せず、誘われた経緯を再確認しています。部分対応の10件には、勧誘に伴う取消しや返金など別途検討すべき内容が残ります。

初回に対応外とした7問での自動判定開始は1件から0件に減りました。返済難に対する新しい相談先案内は初回の期待値に含まれないため、元の採点では引き続き不一致です。この測定はすでに見た質問での変化であり、未知の質問への正答率には使えません。

全履歴のあるクローンで `npm ci` を実行し、[第9回の取得手順](ninth-sample.md)を済ませた後、[開発時の版](https://github.com/muratataturo/japan-law-as-code/tree/1565215df11e14f9ffa2da4da22ed122f78f5198)で次を試せます。最初の行は資料を取り直さなくても実行できます。

```sh
node --test test/sales-story.test.ts test/consumer-safety.test.ts test/trade.test.ts test/requests.test.ts
npm run external:ninth:practice -- --details .local/sales-study.jsonl
```

[送金と返済の画面テスト](../e2e/consumer-safety.spec.ts)と[取引の画面テスト](../e2e/trade.spec.ts)では、小さな画面での表示、選択肢、別件の切り替え、根拠を含む保存記録を検査します。
