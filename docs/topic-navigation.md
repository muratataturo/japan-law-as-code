# 複合相談で、確かめたい要点へ移動する

> 年収5000万円の会社員の税金と確定申告は？昼間の暗い一般道で視界50m、普通車はライトをつける必要がある？水たまりで泥はねを防ぐには？

[この質問と操作記録を開く](https://muratataturo.github.io/japan-law-as-code/#results/compound/light-full)。「この質問で相談する」で試せます。元の質問の下に分野名と通し番号が並びます。移動しただけで候補が回答として確定することはありません。

| 4つの要点から選ぶ | 泥はね防止へ移動した後 |
| --- | --- |
| <img alt="税金と交通に分けた目次。年収と税額、給与の確定申告、走行時の点灯、泥はね防止の順" src="screenshots/topics-mixed.png" width="310"> | <img alt="4番の泥はね防止。根拠、前の項目、目次に戻る、質問からの候補と条件の確認" src="screenshots/topics-mixed-jump.png" width="310"> |

1. 「泥はね防止」を選ぶと第4項目へ移動します。「根拠」で対象の条文を確認します。候補は元の相談文と比較できます。
2. 「目次に戻る」で同じボタンから再開できます。キーボード操作でも選んだ項目へフォーカスが移ります。隣の項目へは左右の矢印で移動します。
3. 「条件を確認する」で個別の質問に進みます。年収は給与の候補です。交通の条件には使いません。複数の回答を終えたら、判定ログでテーマごとの入力と根拠を確認できます。

## 何が表示されるか

分野をまたぐ相談や、原則3項目以上ある相談では目次を表示します。色に加えて番号と名前で識別します。給与の税目を切り替える専用の画面には目次を重ねません。原表の照合や一般的な案内は別の見出しから開きます。

| 給与と雇止め | 税金・仕事・交通 |
| --- | --- |
| <img alt="税額と申告の後に雇止めの予告と理由証明" src="screenshots/topics-work.png" width="310"> | <img alt="年収、解雇予告手当、走行中の点灯の3項目" src="screenshots/topics-three.png" width="310"> |
| [反則金の原表](ask-traffic.md)と相談の区別 | [運転の4場面を一度に質問](https://muratataturo.github.io/japan-law-as-code/#results/compound/light-four) |
| <img alt="普通車の無灯火の原表、走行中の点灯と年収の目次" src="screenshots/topics-early.png" width="310"> | <img alt="点灯、駐停車、減光、泥はねの順で移動できる目次" src="screenshots/topics-lights.png" width="310"> |

## 検証する

[表示の実装](../web/consult/topic-navigation.tsx)と[ブラウザ検査](../e2e/topic-navigation.spec.ts)を参照してください。操作前後の入力、焦点の位置、スマートフォンの幅、テーマ別の根拠、回答後のログを確かめます。表示例はテスト用の質問です。実際の質問に対する読み取りの成績は[検証画面](https://muratataturo.github.io/japan-law-as-code/#results/unknown)で別に報告しています。
