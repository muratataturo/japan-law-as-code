# 2026年12月26日の出典確認

[前回の確認](publication-changes.md)に続き、発行元が配信している資料と照合しました。法令の基準日は2026年12月18日です。公表時点の運用情報を扱う[電子申請の案内](portal.md)には発表日も残しています。

| 資料の区分             | 照合件数 | ファイル全体が一致 | 配信差などを個別に照合 |
| ---------------------- | -------: | -----------------: | ---------------------: |
| 判定・事例の出典       |      393 |                343 |                     50 |
| 給与試算の出典         |       10 |                  8 |                      2 |
| 給与試算の再確認用の版 |        5 |                  3 |                      2 |
| 手続案内               |      550 |                460 |                     90 |

最後に実行したときの件数です。同じURLを異なる用途で検査するため、合計して固有の資料数とはしません。手続案内のうち[掲載箇所のみの記録](../data/guide-locations.json)5件は別枠で、ファイル自体の一致は検証していません。

## 本文を読み直した箇所

- [厚生労働省の年休Q&A](https://www.check-roudou.mhlw.go.jp/qa/roudousya/yukyu/q1.html)にシフト制の説明が追加されました。シフト調整済みを理由に取得を一律に拒む扱いと、付与日数の計算を分けます。既存の付与例では前提と計算結果を照合しました。
- [警察庁のチャイルドシート案内](https://www.npa.go.jp/bureau/traffic/anzen/childseat.html)の追加コンテンツ、[林野庁の森林環境税](https://www.rinya.maff.go.jp/j/keikaku/kankyouzei/kankyouzei_jouyozei.html)の集計の更新を確認しました。使用義務の基準と市町村が賦課徴収する年額の判定は変更していません。
- [警視庁の放置駐車違反の流れ](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/ihan/nagare.html)では、使用者への弁明の機会と審査結果の扱いを再確認しました。[横浜市の納税相談](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/choshu-taisaku/20211022111142637.html)、[徴収猶予](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/nouzei-soudan/nouzei-okomari/choshu-yuyo.html)、[換価の猶予](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/nouzei-soudan/nouzei-okomari/kanka-yuyo.html)、[還付と充当](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/choshu-taisaku/20211022113039253.html)も再読しました。この5ページは比較できる旧ファイルを手元で確認できず、変更の原因は確定していません。再取得した同一版を記録し、一般的な変更の許容条件には加えませんでした。
- [協会けんぽ滋賀支部](https://www.kyoukaikenpo.or.jp/shibu/shiga/news/r08_dec/7543.html)は業務委託に関するメニューの追加、[中野区の国保](https://www.city.tokyo-nakano.lg.jp/kurashi/hoken/tetsuduki/kanyu.html)、[西東京市](https://www.city.nishitokyo.lg.jp/kurasi/zeikin/kozinsiminzei/nenkintokucyo.html)、[熊谷市](https://www.city.kumagaya.lg.jp/kurashi/zeikin/1001912/1007570/1001940.html)、[大垣市](https://www.city.ogaki.lg.jp/0000001834.html)、[姫路市](https://www.city.himeji.lg.jp/sangyo/0000027585.html)は案内リンクや表示の変更を確認しました。個人情報保護委員会の9件は共通メニューの4区間を旧版と同じ内容に戻すと、各ファイルの全体が保存した値と一致しました。これらも新しい版を記録しています。

## 許容する差の境界

- 警視庁の13ページはおすすめ欄の3件を復元し、保存した長さ・SHA-256と一致することを照合しました。再読した駐車違反の1件は、新しく保存した版を今後の比較元にします。[対象URLと元のリンク](../scripts/police-links.ts)を固定し、別のホスト・外部リンク・本文変更・件数の違いは許容しません。
- 厚生労働省の派遣、募集時の条件、高額療養費の3件は、配信時に変わる端末別コメントと空白文字の表記の数をページ別に固定しました。静岡市の児童手当は、判定・事例側と同じ末尾の指定タグのみを分けて比較します。広島市の退職所得の証明は既知の配信値2種を照合します。連絡先リンク自体は未照合です。
- これらの条件でも本文が変われば通常の照合で失敗します。配信ファイルが異なるケースをすべて失敗とする場合は `--strict` を指定します。参照元が停止していたら、残りの検査を続けて最後に失敗した資料をまとめます。失敗したまま資料の台帳を更新しません。

```sh
node --test test/download-diff.test.ts test/check-publications.test.ts
npm run references:verify -- --content
npm run guides:verify
```

[判定・事例の台帳](../data/references.lock.json)と[手続案内の台帳](../data/guide-links.lock.json)で変更した値を追跡できます。ファイルの一致から、個々の設問への法令適用や発行元の記載の正しさまでは分かりません。
