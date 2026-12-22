import type { Guidance } from './guides.ts'

// These explain the conditions, without asserting facts about a particular
// crossing, municipal removal area, or the configuration of a bicycle.
export const bicycleGuides = {
  'bike-signal': {
    title: '「歩行者・自転車専用」の表示を最初に確認します',
    answer:
      '進む方向にこの表示のある信号があれば、車道からでも歩道からでも、その専用信号に従います。専用の表示がなく車両用と歩行者用の両方があるとき、車道を進む自転車は車両用、歩道から横断歩道を進む普通自転車は歩行者用に従います。',
    limit:
      '対面する信号を確認します。警察官等による交通整理には従ってください。信号の区別だけで歩道通行や横断が許されるとは限りません。',
    refs: ['traffic.7.1', 'trafficOrder.2.1', 'trafficOrder.2.4', 'trafficOrder.2.5'],
    sources: ['bikeQuiz', 'bikeKoshigaya'],
  },
  'bike-night': {
    title: '夜間は明るい商店街でもライトを点灯します',
    answer:
      '日没から日出までに道路を自転車で走るときは、原則として前照灯などの灯火をつけます。一般道で前方50mまではっきり見える照明があるトンネルの例外は、街灯や店舗の明かりがあるだけの道には適用されません。',
    limit:
      '必要な灯火の種類や性能は、走る場所の都道府県公安委員会の規則を確認してください。後方の反射器材や尾灯の扱いは別に確認が必要です。',
    refs: ['traffic.52.1', 'trafficOrder.18.1'],
    sources: ['bikeQuiz', 'bikeRules'],
  },
  'bike-crossing': {
    title: '自転車横断帯が近くにあれば、そこを通ります',
    answer:
      '自転車で横断するときは付近の自転車横断帯を使います。交差点を通るときも、その交差点か付近に横断帯があればそこを進みます。横断帯がなく横断歩道を渡る場合、歩行者の通行を妨げるおそれがあれば、乗ったまま横断せず降りて押してください。',
    limit:
      '横断歩道と自転車横断帯は別の表示です。横断中の歩行者がいないなど、通行を妨げるおそれがない場合も、信号・警察官等の指示や他の車両に注意してください。警察庁の資料はPDFの45ページを参照してください。',
    refs: ['traffic.63_6.1', 'traffic.63_7.1', 'traffic.25_2.1', 'traffic.7.1'],
    sources: ['bikeBook', 'bikeQuiz'],
  },
  'bike-signs': {
    title: '自転車にも道路標識や道路標示の規制が適用されます',
    answer:
      '自転車を対象に含む通行禁止や一時停止の指定を守ります。例えば、交通整理のない交差点で一時停止の指定があれば、停止線の直前、停止線がなければ交差点の直前で止まります。',
    limit: '「自転車を除く」などの補助標識や、規制の対象、時間帯、方向も確認してください。',
    refs: ['traffic.8.1', 'traffic.43.1'],
    sources: ['bikeKoshigaya'],
  },
  'bike-parking': {
    title: '短時間でも、歩道に置いたままにせず駐輪場へ',
    answer:
      '買い物などで自転車を離れ、すぐ運転できない状態なら、数分でも駐車に当たり得ます。駐停車が禁止される場所があり、駐車方法にも制限があります。歩行者や車いすの通行を妨げないよう、駐輪場を利用してください。',
    limit:
      '信号待ちとは区別します。放置禁止区域や撤去の条件は、場所を管轄する自治体の条例や掲示で確認してください。越谷市の案内は地域の例です。',
    refs: ['traffic.2.1', 'traffic.44.1', 'traffic.45.1', 'traffic.47.2'],
    sources: ['bikeKoshigaya'],
  },
} satisfies Record<string, Guidance>
