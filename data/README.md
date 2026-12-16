# 法源と再現手順

**出典**　デジタル庁 [e-Gov 法令検索](https://laws.e-gov.go.jp/) の [法令 API Version 2](https://laws.e-gov.go.jp/api/2/swagger-ui/)。2026-12-17（日本時間）の時点を指定して取得し、本プロジェクトが抜粋・整形・索引化したものです。公的機関による認証はありません。

- `catalog.jsonl` は [法令一覧](https://laws.e-gov.go.jp/api/2/laws?asof=2026-12-17&limit=15000&omit_current_revision_info=true&response_format=json) のスナップショット。各行は法令 ID、名称、番号、分類、取得時の版状態、履歴 ID、略称、種別の順です。未施行、廃止、状態不明も含みます。一覧に載るだけでは、適用可能性も実装済みであることも意味しません。
- `provisions.json` は [選択リスト](../scripts/selection.ts) にある本則の条・項です。附則は含みません。条のない本則は `body` とします。ルビの読みと項番号表示を除き、改行と表の区切りを整えました。列結合・インデント等の原レイアウトは保持しません。原文の確認には履歴 ID のリンクを使ってください。
- 各項の SHA-256 は整形後の文字列を UTF-8 にした値です。ファイル自体は `sources.lock.json` と照合できます。ハッシュは差分検出用であり、署名ではありません。法令全体の改正版の施行日は、個々の条文が変わった日と一致するとは限りません。

```sh
npm run sources:check     # オフラインで項、索引、版、ハッシュを検査
npm run sources:verify    # 同じ基準日を指定し、選択条文を再取得・比較
npm run catalog:audit     # 索引を再取得し、状態の欠損と実質的な変更を区別
node scripts/sources.ts --catalog  # 索引も保存時と完全一致することを要求
```

同じ日付で一覧を取得しても、版状態（`current_revision_status`）の一部が `null` になる場合があります。2026年12月17日の再照合でも、履歴 ID 等が一致したままこの欄の欠損数が変わりました。`catalog:audit` はファイルの完全一致を `exactMatch` に示し、片方が空欄の場合だけ `statusMissing` または `statusAvailable` として別に報告します。法令の増減、履歴 ID・名称の変更、既知の状態同士の差異などは `changed` に記録して失敗します。空欄から施行状況を推定せず、ルールの根拠は個別に取得した改正版に固定します。

改正を反映するときは `scripts/selection.ts` の基準日を更新し、`npm run sources:refresh -- --catalog` を実行します。現行の条文に対して、経過措置・適用日・特例・新旧のテストを見直し、変更箇所を PR で説明してください。ネットワーク障害で検証が不安定にならないよう、通常の CI は保存した版を検査します。

## 祝日計算の別系統の照合

春分日・秋分日は [国立天文台の暦要項](https://eco.mtk.nao.ac.jp/koyomi/yoko/) の2022〜2027年各年から入力しました。祝日法と政令を使って休日を生成します。期待値は [内閣府の祝日一覧](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) の CSV から該当年を抽出し、日付を ISO 形式に変換した `cabinet-holidays.json` です。検証には祝日法上の休日でない日も含めます。CSV の「休日」は一括表記なので、振替と両側を祝日に挟まれた休日の区別には別途、備考欄に基づく設例を使っています。

`npm run holidays:verify` で CSV と保存した期待値を照合できます。外挿は行いません。2020・2021年の祝日移動など、特例が必要な年は対象外です。
