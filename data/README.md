# 法源と再現手順

**出典**　デジタル庁 [e-Gov 法令検索](https://laws.e-gov.go.jp/) の [法令 API Version 2](https://laws.e-gov.go.jp/api/2/swagger-ui/)。2026-12-17（日本時間）の時点を指定して取得し、本プロジェクトが抜粋・整形・索引化したものです。公的機関による認証はありません。

- `catalog.jsonl` は [法令一覧](https://laws.e-gov.go.jp/api/2/laws?asof=2026-12-17&limit=15000&omit_current_revision_info=true&response_format=json) のスナップショット。各行は法令 ID、名称、番号、分類、取得時の版状態、履歴 ID、略称、種別の順です。未施行、廃止、状態不明も含みます。一覧に載るだけでは、適用可能性も実装済みであることも意味しません。
- `provisions.json` は [選択リスト](../scripts/selection.mjs) にある本則の条・項です。附則は含みません。条のない本則は `body` とします。ルビの読みと項番号表示を除き、改行と表の区切りを整えました。列結合・インデント等の原レイアウトは保持しません。原文の確認には履歴 ID のリンクを使ってください。
- 各項の SHA-256 は整形後の文字列を UTF-8 にした値です。ファイル自体は `sources.lock.json` と照合できます。ハッシュは差分検出用であり、署名ではありません。法令全体の改正版の施行日は、個々の条文が変わった日と一致するとは限りません。

```sh
npm run sources:check     # オフラインで項、索引、版、ハッシュを検査
npm run sources:verify    # 同じ基準日を指定し、選択条文を再取得・比較
```

改正を反映するときは `scripts/selection.mjs` の基準日を更新し、`npm run sources:refresh -- --catalog` を実行します。現行の条文に対して、経過措置・適用日・特例・新旧のテストを見直し、変更箇所を PR で説明してください。ネットワーク障害で検証が不安定にならないよう、通常の CI は保存した版を検査します。
