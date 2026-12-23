# 道路の要望と工事の相談

[相談画面](https://muratataturo.github.io/japan-law-as-code/#ask)で、例えば「市道の拡幅と信号機の設置を要望したい」と入力します。1つの文に複数の用件があっても、相談先を分けて表示します。

![道路管理者と警察、二つの相談先](screenshots/road-request-two.png)

## 相談の目的から選ぶ

| 相談の例 | 最初に返す内容 | 画面や資料 |
| --- | --- | --- |
| 生活道路の拡幅、ガードレールの設置 | 道路の種類を選ぶと相談先を表示。地域で異なる申請方法は例を示して区別します。 | [選択画面](screenshots/road-request-office.png)・[姫路市](https://www.city.himeji.lg.jp/sangyo/0000001423.html)・[かすみがうら市](https://www.city.kasumigaura.lg.jp/page/page002584.html) |
| 道路の白線を直してほしい | 外側線か、横断歩道・一時停止線かを確認します。運転中の一時停止の位置とは分けます。 | [聞き返し](screenshots/road-request-line.png)・[金沢市](https://www4.city.kanazawa.lg.jp/soshikikarasagasu/dorokanrika/gyomuannai/10/10-1/28373.html)・[警察庁](https://www.npa.go.jp/bureau/traffic/seibi2/annzen-shisetu/hyoushiki-shingouki/hyoushikibox/hyousiki/index.html) |
| 一方通行にしたい | 交通規制は所轄の警察署へ。要望が通るかは判断できません。 | [宇都宮市](https://www.city.utsunomiya.lg.jp/faq/anzen/anzen/1001948.html) |
| 道路照明が消えている | 道路照明の管理者を確認。防犯灯・商店会の街路灯は管理者が違うことがあります。 | [鹿児島市](https://www.city.kagoshima.lg.jp/faq-kankyomachizukuri/dourokanri/q8.html) |
| 道路に倒木や枝が出て通れない | 安全な場所から道路の異状を通報。枝を切る権限や所有者の責任は判定しません。 | [国土交通省](https://www.mlit.go.jp/road/dia/)・[生駒市](https://www.city.ikoma.lg.jp/0000030300.html) |
| 側溝を整備してほしい | 公道の整備・自宅への出入りのための工事・清掃を分けます。宅地内だけの工事は対象外です。 | [選択画面](screenshots/road-request-clarify.png) |
| 乗り入れのため公道の側溝にふたを付けたい | 工事前に道路管理者の承認と費用を確認します。 | [道路法24条・57条](screenshots/road-request-approval.png)・[姫路市](https://www.city.himeji.lg.jp/sangyo/0000027585.html) |
| 公道上で作業をしたい | 道路交通法77条の道路使用許可の窓口と、継続した占用の許可を分けます。 | [警視庁](https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/road_permission.html) |

[狭い画面の例](screenshots/road-request-narrow.png)のように、道路の種類と相談の目的を選び直せます。「案内と根拠を保存」で選んだ2項目、表示した相談先と説明、候補ごとの案内、根拠条文と資料を保存します。入力した住所や原文は含めません。「履歴」で読み込むと保存した選択と説明の組を再構築し、収録内容との一致を検査します。本人の実際の選択や発行元の真正性の証明はできません。

## 既知の問題を再検査した結果

[変更版](https://github.com/muratataturo/japan-law-as-code/tree/c6fa26c98335889f3ce592b0dead278fad3aa103)で検査。初見の結果は[初回](eighth-results.md)と[別資料](eighth-confirm-results.md)を参照してください。期待値を変えずに同じ問いを再利用しています。

- 別資料の道路・交通38問のうち、判定か案内が役立つ18問で6→18問が一致。両方とも対象外の20問に返した案内は1→0件です。全分野で20→32/65問、合成3→4/19組です。地方独自の事業の実施や、未収録の手続に正答できたという意味ではありません。
- 初回の道路・交通の40問ではこの変更で36→35問に下がりました。[初回の側溝の相談](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth/ogaki/ogaki-5)は道路管理者の案内を期待し、[別資料の類似した相談](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/jonan/jonan-6)では施設の種類が分からないとして、直接の案内を期待していません。語尾や助詞で変える根拠はないため、どちらも場所と目的を確認します。両方の事前分類を残しています。
- 自作100文を3表記で実行。うち14文を別件として全182通りで組み合わせて確認し、道路の種類4通りと相談の目的5通りの記録・改変を検査しました。これらも初見の得点には加えていません。

```sh
node --test test/street-requests.test.ts test/road-requests.test.ts test/road-guidance.test.ts
npm run e2e -- e2e/street-requests.spec.ts
npm run -s external:eighth:practice
npm run -s external:eighth:practice -- --confirm
```

最後の2つのコマンドの資料は[復元手順](eighth-replay.md)に従って手元に用意します。
