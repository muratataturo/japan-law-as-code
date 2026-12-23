# 契約をやめたいとき、取引の種類と今の段階から調べる

[Ask を開く](https://muratataturo.github.io/japan-law-as-code/#ask) · [質問と分岐](../test/trade.test.ts) · [画面の検査](../e2e/trade.spec.ts)

契約書を貼り付ける必要はありません。品物を買ったのか、買い取ってもらったのか、何が起きていて、何を知りたいのかを書きます。個人名、住所や契約番号は書かずに試せます。

## 書き方を知りたいとき

> クーリングオフの書面にハンコと電話番号は必要？

「空欄のままコピー」で訪問販売の記入例を取り出し、手元で編集できます。Ask から相手への送信は行いません。販売会社の正式名が分かり、代表者の氏名を知らないときの宛名は別に調べられます。根拠と一緒に保存する案内には画面と同じ記入例が入ります。

<img src="screenshots/trade-letter.png" width="270" alt="訪問販売の通知に記載する内容と空欄の記入例">

[東京都のQ&A](https://www.shouhiseikatu.metro.tokyo.lg.jp/sodan/k_c_off/)で宛名や押印、[国民生活センターの記載例](https://www.kokusen.go.jp/soudan_now/data/coolingoff.html)で項目、[消費者庁の解説](https://www.no-trouble.caa.go.jp/qa/coolingoff.html)で電子通知の送信先と記録を確認できます。書き方だけなら日付は尋ねません。「期間はいつまで？」を付け加えると期限の確認も始まります。

## 契約後の出来事があるとき

<img src="screenshots/trade-work.png" width="246" alt="完工後の訪問販売。解除の条件と期間の質問"> <img src="screenshots/trade-hold.png" width="246" alt="訪問購入。品物の引渡しを拒める期間と例外"> <img src="screenshots/trade-reserve.png" width="246" alt="賃貸。申込金を預けた後に確認すること">

| 試せる質問 | 最初に確認すること | 根拠の読み方 |
| --- | --- | --- |
| 訪問販売でリフォームが終わった。クーリングオフできる？ | 工事の完了と契約解除を分け、販売方法と適用条件を確かめます。「不備・妨害・適用除外」なら日付を出さずに個別確認に進みます。 | 特定商取引法9条・26条と[消費者庁の工事の事例](https://www.no-trouble.caa.go.jp/case/doortodoorsales/case03.html) |
| 出張買取で売った時計はすぐ渡す必要がある？　転売されたら？ | 引渡しを拒める期間、対象外の品目、転売時の通知、第三者との関係を整理します。 | 同法58条の11・14・15などと[訪問購入の解説](https://www.no-trouble.caa.go.jp/what/doortodoorpurchases/) |
| 賃貸の申込金を返してもらえる？ | 預り金の受領者、申込みの撤回、契約成立の時期を確認します。 | 宅建業法47条の2第3項・施行規則16条の11と[東京都の相談例](https://www.shouhiseikatu.metro.tokyo.lg.jp/sodan/faq/main/135.html) |
| 貸主です。仲介会社の広告料も払う？ | 媒介報酬とは別に依頼した広告の内容や費用を確認します。 | 宅建業法46条、[報酬告示 第十一](https://www.mlit.go.jp/totikensangyo/const/content/001750229.pdf)と[大阪府の事例](https://www.pref.osaka.lg.jp/o130200/kenshin/sodanjirei/no7.html) |
| 分譲マンションの一室を貸す。何を届ける？ | 実際の規約を優先します。画面では単棟型の例を示します。 | 区分所有法30条・46条と[標準管理規約19条・31条](https://www.mlit.go.jp/jutakukentiku/house/content/002048162.pdf) |
| 不動産売買の違約金を請求された。支払う？ | 売主自身が宅建業者か、解除の根拠は何かを切り分けます。請求額から平均的な損害は推定しません。 | 宅建業法38条・39条・78条、消費者契約法9条・11条と[売買契約の注意点](https://www.pref.osaka.lg.jp/o130200/kenshin/chotto_anshin/chui.html) |

## 結果を確かめる

- [16種類の案内本文と条項](../src/consult/trade-guides.ts)を画面と記録の双方で使います。案内の追加は、個別の解除の有効性を決めるルールの追加には数えません。
- [分類](../src/router/trade.ts)は「リフォーム」を電子通知用の「フォーム」として扱わず、訪問販売と訪問購入、介護施設の入居と賃貸の入居を区別します。複数の販売方法の比較や否定では、どれかを自動で選ぶのを避けます。
- `node --test test/trade.test.ts test/guides.test.ts` で開発用の対象52文、似た話題40文と各表記違い、複数の論点、案内と記録の一致を検査します。未見の質問や専門家による採点とは別の回帰テストです。
- [外部質問の採点](eighth-results.md)で凍結した正解はこの追加に合わせて変更しません。使用済み商品や施術後の説明を出すと、以前の正解集合との完全一致を失う場合があります。
