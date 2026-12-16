# 形式証明の範囲

[JapanLaw.lean](JapanLaw.lean) には自然数や真偽値で表現した条件と、Lean が検査する31定理を置いています。[日本語の対応表](manifest.json) は定理名、関連するルール ID、内容の順です。対応表に挙げたルールにも未証明の部分があります。

## 3種類の検査

1. **定義内の証明**　例えば `income_equals_quick` は千円単位の任意の課税額について、累進税率の各区間を足す式と、[国税庁の所得税速算表](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm) を転記した式の等価性を証明します。[贈与税2表](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4408.htm) と [相続税の1人分](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4155.htm) にも同じ検査があります。速算表の転記や適用対象は人がレビューする必要があります。
2. **公理の検査**　[スクリプト](../scripts/proofs.ts) は警告をエラーとして扱い、各定理の `#print axioms` で標準の `propext`、`Quot.sound`、`Classical.choice` 以外の依存を拒否します。証明の省略や独自の公理を許容しません。
3. **別実装との比較**　[Compare.lean](Compare.lean) で数値を出力し、アプリの判定関数またはそこで用いる数値関数と比較します。[結果](results.json) の `rows` は比較用データの行数です。例えば税の1行では4つの式を比較します。同一入力を別テストでも使うため件数を合算しません。

## 再現

Node.js 24 と [Lean 4.37.0](https://github.com/leanprover/lean4/releases/tag/v4.37.0) を使用します。elan がある場合はリポジトリの `lean-toolchain` が版を選択します。外部の Lean パッケージは不要です。

```sh
lean --version
npm run prove
# 通常のテストも併せて実行する場合
npm ci
npm run verify:all
```

証明と比較データを変更した場合は `npm run prove -- --update` で件数・SHA-256 を更新して差分をレビューしてください。CI は保存値を書き換えません。

## 限界

Lean で検査するのは数式や命題です。条文をどのように読むか、事実が証明されたか、当事者に法令が適用されるか、入力が正しいかは別の問題です。TypeScript の全入力に対する同値性、ブラウザやコンパイラの正しさ、個別の法的結論を証明したものではありません。例えば `inclusive_window` は暦日を連続した番号に直した後の式に限り、暦の実装や休日判断は含みません。
