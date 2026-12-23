# 公開サイトのデータを検証する

[配信中の版](https://muratataturo.github.io/japan-law-as-code/data/version.json)でコミット、法令基準日、判定コードと法源のハッシュを確認できます。検証する版のリポジトリで Node.js 24 以上を使ってください。配信直後はキャッシュに前の版が残ることがあります。

## ブラウザで公開事例を全件再計算する

[公開ログの一括照合](https://muratataturo.github.io/japan-law-as-code/#results/audit)から「照合を開始」を押します。版を確認した後、公開事例の JSON を4件ずつ取得します。数千回の通信が発生します。[画面例の版](https://github.com/muratataturo/japan-law-as-code/commit/1a437759d57bf389cd79cd9e778541c2b081469d)では3,267ファイル、圧縮前の合計は28,015,615バイトです。転送量は版や通信環境で変わります。照合の対象は配信された公開事例だけです。個人の履歴・レビューは読み込みません。

![照合中の件数と、進み具合を示す一覧](screenshots/batch-active.png)

[スマートフォンでの表示](screenshots/batch-compact.png)では、表示するマスが多くてもその下の開始・中止ボタンが画面内に収まるようにしています。

一つのマスが一つの事例です。件数と一覧でも進み具合を確認できます。「一致」は実装が記録どおりに動いたことを示し、個別確認や入力エラーになった事例も期待どおりなら含まれます。

- 不一致や取得失敗があると「要確認」に絞り込みます。各行から個別の公開ログを開けます。
- ページを離れるか「照合を中止」を押すと取得を止めます。中止した検査の結果は保存できません。完了後に同じ画面内で公開ログを開いて戻ると集計を再表示します。ページの再読み込みで集計は消えます。
- 「結果を保存」で取り出す JSON は集計と事例別の照合結果です。判定を自分の環境で再現するには個別の判定 JSON または以下のコマンドを使います。
- 開発用サーバーでは配信データを書き出さないため、手元で一括照合を試す場合は `npm run build` 後に `npm run preview` を実行します。

## 配信データと判定ログをまとめて照合する

```sh
npm ci
npm run build
npm run site:check
npm run site:verify
node scripts/check-site.ts --online --json > site-audit.json
```

- ビルドの最後に `site:check` で手元の `dist/` を照合します。配信済みのサイトを検査するのは `site:verify` です。接続先はこのプロジェクトの GitHub Pages に固定しています。
- 判定コードの版、条文、法令索引、最低賃金、出典、事例、組合せ・分類・誤り検出の検証結果と Lean の集計など、[配信対象のデータ](../scripts/public-files.ts)をリポジトリから組み立て、本文検索用の146法令とその一覧を含む161ファイルと[読み合わせ用 PDF](handout.md)の計162ファイルをバイト単位で比較します。画面用の CSS や JavaScript は比較対象に含めていません。
- 事例ごとの JSON を4件ずつ並行して取得します。各判定を再計算し、事例 ID、事実、条文、判定の流れ、判定コードと法源の版、SHA-256 の一致と、事例に指定した期待値を検査します。取得できなかったファイルを手元の判定で補うことはありません。
- 全件一致したときだけ、事例の登録順で「事例 ID、半角空白、判定ログの SHA-256、改行」を連結して SHA-256 を計算します。[組合せ検査の記録](../checks/matrix.json)の `exampleDigest` と比較します。取得した順番は影響しません。
- 配信データまたは判定に差があれば終了コードは1です。JSON 出力の `files` にファイルごとの比較結果、`audit.checks` に事例ごとの結果があります。ファイルが取れなかった場合は `unavailable`、別の事例のログは `case`、判定と期待値が異なる場合は `expectation` です。

判定ログは JSON として再計算して比較します。空白やプロパティの順序だけの違いは判定に影響しません。ハッシュの一致は法解釈や入力の真偽を保証しません。出典そのものに変更があったかは、[外部資料の再取得手順](../data/README.md)で別に検証します。

## 1件だけ調べる

[所得税の公開ログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-nta)と同じファイルを取得し、ブラウザを介さずに照合できます。

```sh
curl --fail --silent --show-error https://muratataturo.github.io/japan-law-as-code/data/receipts/income-nta.json | node scripts/law.ts verify -
```

自分の入力内容は上記の一括照合に含まれません。端末で保存した JSON の照合には [CLI](decisions.md) または[履歴画面](https://muratataturo.github.io/japan-law-as-code/#logs)を使ってください。
