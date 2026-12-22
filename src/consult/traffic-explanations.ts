import { signalCycle } from './road-views.ts'
import type { Guidance } from './guides.ts'
import { explainDirection } from '../router/traffic-explanation.ts'
export const trafficBackground = {
  'road-facing': {
    title: '「人は右、車は左」は、お互いが向き合うためです',
    answer:
      '車両は原則として道路の中央より左を通ります。歩道や十分な幅の路側帯と車道の区別がない道路では、歩行者は原則右端です。車と人が向き合って通れるように、1949年11月に歩行者の通る側が変わりました。',
    limit:
      '歩道などと車道が分かれていれば、歩行者は原則として歩道などを通ります。区別のない道路でも、右端が危険な場合などは左端に寄ることができます。実施時期は警察白書の記述です。',
    refs: ['traffic.10.1', 'traffic.10.2', 'traffic.17.4', 'traffic.17.5'],
    sources: ['trafficStart', 'walker'],
  },
  'road-zebra': {
    title: '横断歩道は、歩行者が横断する場所として示された道路の部分です',
    answer:
      '道路標識や道路標示で示されます。付近に横断歩道があれば、歩行者はそこを使って渡ります。対面する信号にも従います。自転車横断帯とは別のものです。',
    limit:
      '宮城県警の解説では、1920年1月に東京で市電の線路を渡るために設けられた場所が始まりです。車の停止義務は、信号や渡る人の状況も確認します。',
    refs: ['traffic.2.1', 'traffic.7.1', 'traffic.12.1', 'traffic.38.1'],
    sources: ['roadCross', 'trafficSchool'],
  },
  'road-control': {
    title: '交通管制センターは車の流れを把握して信号の時間を調整します',
    answer:
      '道路のセンサーやカメラ、パトカーなどから交通状況を把握し、信号の制御や情報板による渋滞情報の提供に役立てます。',
    limit:
      '法律では都道府県公安委員会による信号機の設置・管理などを定めています。センターの業務の例は宮城県警の資料によります。現在の所要時間や渋滞の有無は判定していません。',
    refs: ['traffic.4.1'],
    sources: ['trafficSchool'],
  },
  'road-signal-origin': {
    title: '日本では文字板による合図から、電気式の三色信号へ移りました',
    answer:
      '宮城県警は、1919年に東京・上野で文字板による合図が始まり、1930年に東京・日比谷に電気式信号機が設置されたと紹介しています。赤・黄・青の三色方式は海外の例にならったものです。',
    limit:
      '信号の由来は警察の解説によります。現在の信号に従う義務は道路交通法、灯火の種類と意味は施行令に規定されています。個別の交差点の設置時期を示すものではありません。',
    refs: ['traffic.7.1', 'trafficOrder.2.1'],
    sources: ['trafficSchool'],
  },
} satisfies Record<string, Guidance>

export function trafficExplanations(q: string, add: (id: keyof typeof trafficBackground) => void) {
  for (const part of q.split(/[。!?;！？]|別件|それと|それから/)) {
    if (explainDirection(part)) add('road-facing')
    if (
      /横断歩道(?:って何(?:ですか|なの)?$|とは何(?:ですか|なの)?$|とは[?？]?$|の意味|の定義|の歴史|の起源|の始まり|の由来|とはどんな|とはどういった|とはどういう|はいつ(?:から|ごろ).{0,6}(?:始ま|できた|生ま))|(?:いつから|歴史).{0,5}横断歩道が(?:始ま|できた)/.test(
        part,
      ) &&
      !/この横断歩道|あの横断歩道|駅前|新設|設置予定|ではなく|じゃなく|歩道橋|通学路|撤去|通行止め/.test(part)
    )
      add('road-zebra')
    if (
      signalCycle.test(part) &&
      !/電車|列車|鉄道|信号処理|デジタル|電気信号|無線|故障|横断禁止|違反|設置予定|罰金|カメラの信号/.test(
        part,
      )
    )
      add('road-control')
    if (
      /交通管制センター/.test(part) &&
      /どんな|どのような|どの様な|役割|業務|仕事|何を|とは|って何|仕組み/.test(part) &&
      !/求人|採用|勤務|年収|個人情報|開示|電話番号|見学|場所|所在地|行き方/.test(part)
    )
      add('road-control')
    if (
      /信号機|交通信号|三色信号|信号の(?:色|三色|3色)/.test(part) &&
      (/始まり|はじまり|歴史|由来|起源|最初の交通信号|日本初|日本で初めて/.test(part) ||
        (/なぜ|なんで|どうして|何故|理由/.test(part) &&
          ((/赤/.test(part) && /黄/.test(part) && /青/.test(part)) || /[3三]色/.test(part)))) &&
      !/この信号機|あの信号機|駅前|設置予定|鉄道|列車|歩行者専用|点滅|矢印|海外|英国|米国|アメリカ/.test(part)
    )
      add('road-signal-origin')
  }
}
