# 再取得した公的資料はどこが違ったか

2026年12月28日（日本時間）に照合しました。法令の基準日は2026年12月18日のままです。ページの再取得で本文が一字でも変わった場合は、引き続き照合が必要です。

| 公表元 | 観測した差 | 採用する条件 |
| --- | --- | --- |
| [佐賀県警・追突防止](https://www.police.pref.saga.jp/koutsu/jikoboshi/_6705.html) | 終端の配信日時コメント89バイトの有無、または日時19文字 | コメントなしは21,576バイトの確認版だけ。定型のコメントを補った指紋が以前の記録と一致すること。付いている場合は実在する日時、ファイル名、位置、空白まで検査 |
| [自動車安全運転センター・交通事故証明書](https://www.jsdc.or.jp/certificate/tabid/113/Default.aspx) | 隠し項目 `__VIEWSTATE` の値の長さが63,848字と64,908字。他のバイトは同一 | 122,591バイトと123,651バイトの2版に限定。値を取り除いて判定する処理は使わず、2版とも全体のSHA-256を照合 |
| [中野区・国保加入](https://www.city.tokyo-nakano.lg.jp/kurashi/hoken/tetsuduki/kanyu.html) | 「類似ページ」4件の有無とリンク先・表示文。30,836バイト版の285行目の直後に22行を挿入した2版を確認。案内本文は一致 | 元の版と31,691・31,814バイトの2版をそれぞれURL、全長、HTML全体のSHA-256で識別。欄の読み飛ばしはしない |
| [西東京市・公的年金の特別徴収](https://www.city.nishitokyo.lg.jp/kurasi/zeikin/kozinsiminzei/nenkintokucyo.html) | 「よくある質問」のリンクと見出し3組だけが変化 | 38,006バイトと38,080バイトの2版の全体の指紋を照合。次の組合せは要確認 |
| [広島市・通勤手当](https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028112/1028113/1006241.html) | 末尾の外部スクリプトのURLの2変数が変更 | 新しく観測した `ns=5` は当該ページの46,573バイト全体が確認版に一致した場合に限定。既存の32件の照合で許す値の範囲は維持 |
| 厚生労働省の[教育訓練](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000160564_00045.html)、[最低賃金](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43880.html)、[雇用保険Q&A](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000139508.html) | 既知のHTMLコメント11・11・9か所と空白文字参照4・0・72個の書式 | URLごとに決めた位置・個数・書式を検査し、保存時の書式に戻した全バイトの長さと指紋を照合 |

[保存した原本の指紋](../data/references.lock.json)と[手続案内の指紋](../data/guide-links.lock.json)は更新していません。佐賀県警の保存済み配信9件は、日時あり7件とコメントなし2件で表の3行が一致しました。それぞれ先頭・途中・末尾の1バイトを変えた27件はすべて拒否しました。センターの2版を比較した際は、該当する属性値だけを1文字の `*` に置き換えたバイト列のSHA-256がともに `6dc28b76203e2e50b615170f835751fca9087f25de6a046d31622565c5299062` でした。

## 確認方法

```sh
node --test test/manoeuvres.test.ts test/download-diff.test.ts
npm run signals:verify
npm run references:verify -- --content
npm run guides:verify
```

出典455件中408件は全体が一致。給与の資料は10件中8件、再確認用の資料は5件中5件です。残る差は上記を含む確認済みの書式等で、内容確認が必要な差は各0件でした。別の手続案内621件も照合しました。掲載箇所だけを記録する5件はダウンロードの対象外です。資料が重複するため件数は足しません。

`--strict` では確認済みの配信差も失敗に含みます。ネットワークエラーや未確認の差が残ったまま「一致」とは扱いません。リンク先の全ページや隠し項目の意味、配信スクリプトの動作までは検証しません。原本の照合と、法的評価や判断結果の正しさの検証は別です。

[配信版の判別](../scripts/download-diff.ts)・[佐賀県警の末尾](../scripts/saga-cache.ts)・[表の再計算](../checks/signal-table.ts)・[手続案内](../scripts/guide-links.ts)
