# 違反の名前から反則金と点数を確認する

[表を開く](https://muratataturo.github.io/japan-law-as-code/#laws/traffic)　[通常の車間距離不保持](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-6/car)　[高速自動車国道等での同違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-4/car)

普通車で「車間」と検索すると、6,000円・基礎1点と9,000円・基礎2点の2行が出ます。高速自動車国道等には自動車専用道路も含まれます。有料かどうかだけでは行を選べません。[道路交通法75条の3](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_3.1)と施行令別表第二備考の各定義、[警視庁の反則金一覧](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)・[点数一覧](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/tensu.html)で確かめられます。

<p align="center">
  <img width="30%" alt="車間の検索で出る二つの行" src="screenshots/traffic-search.png"/>
  <img width="30%" alt="普通車の反則金、基礎点数と通行制限" src="screenshots/traffic-answer.png"/>
  <img width="30%" alt="車種ごとの比較と自転車への適用の保留" src="screenshots/traffic-bicycle.png"/>
</p>

運転中は使わないでください。表は違反名と車種が分かっているときの参考です。取締りの当否、個別の支払義務、刑事罰の罰金、車両の使用者への放置違反金、免許停止や取消しの有無は判定しません。[車間距離の義務と教則の例](spacing.md)は別に確認できます。

## 金額と点数の読み方

1. [道路交通法125条](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.125.3)と同法別表第二に反則行為の範囲と反則金の限度額があります。表で示す金額は[施行令45条1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.45.1)が参照する別表第六から取りました。16歳未満、必要な免許がない場合、当該違反で交通事故を起こした場合などでは適用が変わります。
2. [施行令33条の2第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.33_2.3)と同令別表第二の一・二の表に基づいて基礎点数を示します。同時に複数の種別に当たるときは同別表備考一の1に最高点を使う規定があります。個々の行を単純合計しません。事故、一定の酒気帯び、過去の違反歴も考慮が必要です。[点数計算の原則](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/gyosei16.html)
3. 例えば[免許証不携帯の普通車](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f20-2/car)には反則金3,000円の行があります。「無免許運転」で検索した場合、反則金表に該当行はなく、基礎点数表には25点の行があります。どちらも未掲載の値を0としません。
4. [自転車](https://www.npa.go.jp/bureau/traffic/bicycle/portal/faq.html)は16歳以上を想定し、軽車両の欄を参照します。運転免許の点数は付きません。危険な違反では免許停止処分の可能性があります。高速道路の行に数値があっても、通行できない一般原付・自転車には金額と点数を当てはめず、比較欄を「通行不可」「保留」とし、記載値は根拠に残します。[警察庁の教則71頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=71)・[国土交通省の通行制限の案内](https://www.qsr.mlit.go.jp/nobeoka/pdf/kousokunotukaikata.pdf#page=1)

## 数字の出所

2026年12月18日を基準に、[道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)と[同施行令](https://laws.e-gov.go.jp/law/335CO0000000270)の版を指定して取得します。警視庁のCSVは取得時の公表資料です。基準日に配布されていたバイト列と同一かどうかは未確認です。法令・資料の版とハッシュは「照合した資料と範囲」で確認できます。

| 対象 | 検査した内容 |
| --- | --- |
| 施行令別表第六 | 20区分の109種類を展開。施行令上の「原付等」は小型特殊車、一般原付、自転車で車種別の照合先を分けます。 |
| 警視庁の反則金一覧 | 98行×6列の484個の数値を千円から円に直して照合。104個の「＊」は金額を表示しません。 |
| 警視庁の駐停車表 | 20行の78個の数値を照合。許可や枠外などに関する行では専用場所の列でも通常額になる箇所があります。画面からの参照は冒頭の一般的な4行のうち車種に対応する欄に限ります。 |
| 施行令別表第二 | 一・二の表を合わせ132種類。警視庁の点数一覧112行で通常の基礎点数を照合。赤色等と点滅は施行令では同じ「信号無視」に対応し、照合できた名称は111種類です。酒気帯びの併記列は対象外です。 |

反則行為109種類のうち、警視庁の2つの金額表で照合できたのは106種類です。[環状交差点安全進行義務違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-8/car)、[環状交差点通行車妨害等](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f17-9/car)、[環状交差点左折等方法違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f19-8/car)の3種類については、照合先のCSVに該当する行がなく、金額は施行令のみを参照しています。

## 再現手順

Node.js 24で `npm ci` を実行してから、次のコマンドを使えます。

```sh
npm run traffic:check
node --test test/traffic-grid.test.ts
npm run traffic:verify
```

最初の2つは[固定データ](../data/traffic-tables.json)と[照合記録](../checks/traffic-tables.json)を使います。別表の名称・数値、備考の定義、金額と基礎点数の区分の違い、車種ごとの654組を検査します。金額や対象外記号を書き換えたデータを使い、ハッシュだけを再計算しても照合が失敗することも検査します。

最後のコマンドは[取得・照合処理](../scripts/traffic-tables.ts)でe-Govの指定版と警視庁の3つのCSVを再取得し、保管した内容と比較します。差が出たときは対象の版・列・備考を確認し、根拠を確認するまでは新しい数値を採用しません。[画面検査](../e2e/traffic-grid.spec.ts)では全行について、検索結果の金額、点数、保留の表示、各リンクを照合します。数値の転記や実装の整合性に対する検査であり、実際の違反の成立を保証するものではありません。
