# 日本法をコードで検証する / Japan Law as Code

日本の法令のうち、条件を明示できる規定を一つずつ実装する公開の検証プロジェクトです。対象を限定し、条文の版、入力した事実、計算過程、判定を追えるようにします。

## 検証の約束

- e-Gov 法令検索の法令 ID と改正履歴 ID を残し、判定に使った条項を特定します。
- 公的機関の設例と、実装者が作った境界値・異常入力のテストを区別します。
- 自然文の分類と法的な条件の計算は分離します。適用関係が分からないときは条件を補いません。
- Lean による数学的な証明は、明示した定義の性質について行います。法解釈の正しさは別途点検が必要です。
- 実装、検証、画面は [Pull Requests](https://github.com/muratataturo/japan-law-as-code/pulls?q=is%3Apr) で段階的に公開します。

学習・検証用です。収録していない条項や例外もあります。個別案件の法律相談や公的な判定には使えません。

## 検証を実行する

Node.js 24 で `npm ci && npm run verify` を実行します。[法源台帳と再取得手順](data/README.md)では、オフラインの検査と e-Gov への照合を分けています。

[CLI で判定ログを作成して再生する](docs/decisions.md) · [労働分野の設例](src/examples/labor.ts)

[Lean で証明した性質と再現手順](proofs/README.md) · [日本語の定理一覧](proofs/manifest.json) · [比較結果](proofs/results.json)
