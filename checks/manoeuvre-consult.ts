import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  sigturn: ['indicatorTurn'],
  siglane: ['signalLane'],
  sigscale: ['signalSpeed'],
  siground: ['ringExit'],
  siglamp: ['signalTask'],
  turnpath: ['turnPlace', 'turnArrows', 'turnStreet'],
  lanechange: ['lanePurpose', 'laneDanger', 'laneLine', 'laneException'],
  laneassist: ['followMove', 'followSign', 'followAbrupt'],
}
type Row = {
  id: string
  title: string
  question: string
  expected: string[]
  cases: string[]
  facts: Record<string, Scalar>
}
const rows: Row[] = [
  {
    id: 'lane-switch',
    title: '右折に備えて車線を移る',
    question: '交差点で右折するために右に車線変更します。ウインカーはそれぞれ何秒前、何メートル前？',
    cases: ['siglane-right', 'sigturn-right'],
    expected: ['siglane', 'sigturn'],
    facts: {
      indicatorTurn: 'right',
      signalLane: 'right',
    },
  },
  {
    id: 'lane-left',
    title: '左折前の車線移動',
    question: '普通車で交差点を左折。左の車線へ移る時と曲がる時、合図はいつ出す？',
    cases: ['sigturn-left', 'siglane-left'],
    expected: ['sigturn', 'siglane'],
    facts: {
      indicatorTurn: 'left',
      signalLane: 'left',
    },
  },
  {
    id: 'lane-before',
    title: '左へ移ってから交差点の右折',
    question: '左へ車線変更してから先の交差点で右折する。ウインカーの時期はどう違う？',
    cases: ['siglane-left', 'sigturn-right'],
    expected: ['siglane', 'sigturn'],
    facts: {
      indicatorTurn: 'right',
      signalLane: 'left',
    },
  },
  {
    id: 'lane-two',
    title: '曲がる場所と進路の確認',
    question: '右左折と車線変更でウインカーは3秒前？30m前？時速はまだ決めていない。',
    cases: ['sigturn-right', 'siglane-either', 'sigscale-v36'],
    expected: ['sigturn', 'siglane', 'sigscale'],
    facts: {
      signalLane: 'either',
    },
  },
  {
    id: 'lane-distance',
    title: '一定の時速60kmで比較',
    question: '時速60kmで右へ車線変更するときの合図はいつ？距離に直すと何m？',
    cases: ['siglane-right', 'sigscale-v60'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'right',
      signalSpeed: 60,
    },
  },
  {
    id: 'lane-forty',
    title: '時速40kmでの進路変更',
    question: '車線変更は3秒前って時速40キロで何メートル？',
    cases: ['siglane-either', 'sigscale-v40'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'either',
      signalSpeed: 40,
    },
  },
  {
    id: 'lane-low',
    title: '時速35kmなら30mより短い',
    question: '時速35kmで進路変更の合図は何秒前から？3秒で何m進む？',
    cases: ['siglane-either', 'sigscale-v35'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'either',
      signalSpeed: 35,
    },
  },
  {
    id: 'lane-match',
    title: '3秒と30mが等しくなる場合',
    question: '時速36kmです。交差点の右折と右への車線変更で、ウインカーの3秒と30mは同じ？',
    cases: ['sigturn-right', 'siglane-right', 'sigscale-v36'],
    expected: ['sigturn', 'siglane', 'sigscale'],
    facts: {
      indicatorTurn: 'right',
      signalLane: 'right',
      signalSpeed: 36,
    },
  },
  {
    id: 'lane-high',
    title: '時速37kmなら30mを超える',
    question: '左に進路変更の際の合図と、一定の時速37kmで3秒間に進む距離は？',
    cases: ['siglane-left', 'sigscale-v37'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'left',
      signalSpeed: 37,
    },
  },
  {
    id: 'lane-half',
    title: '秒数がちょうど中間の丸め',
    question: '48km/hのとき、交差点を左折する方向指示器の30m手前は何秒前になる？',
    cases: ['sigturn-left', 'sigscale-v48'],
    expected: ['sigturn', 'sigscale'],
    facts: {
      indicatorTurn: 'left',
      signalSpeed: 48,
    },
  },
  {
    id: 'lane-ninety',
    title: '時速90kmでの比較',
    question: '右の車線に移るウィンカーの時期と3秒で進む距離を時速90キロで教えて。',
    cases: ['siglane-right', 'sigscale-v90'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'right',
      signalSpeed: 90,
    },
  },
  {
    id: 'lane-back',
    title: '転回地点と時間の比較',
    question: '時速20kmでUターンする。合図の30mを秒に直すと何秒？',
    cases: ['sigturn-uturn', 'sigscale-v20'],
    expected: ['sigturn', 'sigscale'],
    facts: {
      indicatorTurn: 'uturn',
      signalSpeed: 20,
    },
  },
  {
    id: 'lane-road-out',
    title: '駐車場へ右折して入る',
    question: '駐車場に右折して入るときどっちに寄る？ウインカーはいつから？',
    cases: ['turnpath-exit-two', 'sigturn-lot-right'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'outRight',
      indicatorTurn: 'outRight',
    },
  },
  {
    id: 'lane-out-left',
    title: '店の手前で左折',
    question: '店へ左折する前に寄る位置とウィンカーを出す距離を知りたい。',
    cases: ['turnpath-exit-left', 'sigturn-lot-left'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'outLeft',
      indicatorTurn: 'outLeft',
    },
  },
  {
    id: 'lane-one',
    title: '一方通行からの右折',
    question: '一方通行から交差点を右折。あらかじめどちら側に寄る？合図を始める距離も。',
    cases: ['turnpath-one', 'sigturn-right'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'right',
      turnStreet: 'one',
      indicatorTurn: 'right',
    },
  },
  {
    id: 'lane-two-way',
    title: '対面通行で指定なし',
    question: '対面通行の交差点で右折、指定通行区分はない。中央に寄る？ウインカーの時期は？',
    cases: ['turnpath-two', 'sigturn-right'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'right',
      turnArrows: 'plain',
      turnStreet: 'two',
      indicatorTurn: 'right',
    },
  },
  {
    id: 'lane-one-lot',
    title: '一方通行から敷地へ',
    question: '一方通行の道から駐車場へ右折する場合はどこに寄せる？ウインカーの時期は？',
    cases: ['turnpath-exit-one', 'sigturn-lot-right'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'outRight',
      turnStreet: 'one',
      indicatorTurn: 'outRight',
    },
  },
  {
    id: 'lane-sign',
    title: '交差点に右折専用の車線',
    question: '普通車で交差点を右折。右折専用車線があるときの位置取りと右折の合図は？',
    cases: ['turnpath-right-arrows', 'sigturn-right'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'right',
      indicatorTurn: 'right',
      turnArrows: 'arrows',
    },
  },
  {
    id: 'lane-arrow',
    title: '進行方向別の指定に従う左折',
    question: '交差点で左折するときの指定通行区分あり。どこを通り、どこでウインカーを出す？',
    cases: ['turnpath-left-arrows', 'sigturn-left'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'left',
      indicatorTurn: 'left',
      turnArrows: 'arrows',
    },
  },
  {
    id: 'lane-edge',
    title: '左折の寄せ方と時期',
    question: '普通車で交差点を左折。通行区分の指定なしなら道路の左端に寄る？何m前からウインカー？',
    cases: ['turnpath-left', 'sigturn-left'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'left',
      indicatorTurn: 'left',
      turnArrows: 'plain',
    },
  },
  {
    id: 'lane-unknown',
    title: '右折の手前と曲がった先を区別',
    question: '交差点を右折した先が一方通行です。どこに寄るのが正しい？ウインカーはいつ？',
    cases: ['turnpath-unknown-street', 'sigturn-right'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'right',
      indicatorTurn: 'right',
    },
  },
  {
    id: 'lane-previous',
    title: '先の道路が一方通行',
    question: '一方通行の道へ入るために交差点で右折する。手前で寄せる位置と合図の時期は？',
    cases: ['turnpath-two', 'sigturn-right'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'right',
      indicatorTurn: 'right',
    },
  },
  {
    id: 'lane-unsure',
    title: '位置も場所も未確認の右折',
    question: '右折の合図を出すのはいつ？どこに寄る？',
    cases: ['sigturn-right', 'turnpath-right-unsure'],
    expected: ['sigturn', 'turnpath'],
    facts: {},
  },
  {
    id: 'lane-exit1',
    title: '入ってすぐに出る環状交差点',
    question: '環状交差点に入ってすぐの出口で出るときの合図と通り方は？',
    cases: ['siground-first', 'turnpath-round'],
    expected: ['siground', 'turnpath'],
    facts: {
      ringExit: 'first',
      turnPlace: 'circle',
    },
  },
  {
    id: 'lane-exit2',
    title: '次の出口を使うラウンドアバウト',
    question: 'ラウンドアバウトの2つ目の出口で出ます。走り方と左の合図を出す時期は？',
    cases: ['turnpath-round', 'siground-later'],
    expected: ['turnpath', 'siground'],
    facts: {
      ringExit: 'later',
      turnPlace: 'circle',
    },
  },
  {
    id: 'lane-exit3',
    title: '3番目の出口',
    question: '環状交差点を時計回りに走る？第3出口から出るときに方向指示器はいつから？',
    cases: ['turnpath-round', 'siground-later'],
    expected: ['turnpath', 'siground'],
    facts: {
      ringExit: 'later',
      turnPlace: 'circle',
    },
  },
  {
    id: 'lane-exit-both',
    title: '2通りの出口を比較',
    question: '環状交差点の入り方とウインカーを出す時期を両方の出口で教えて。',
    cases: ['turnpath-round', 'siground-both'],
    expected: ['turnpath', 'siground'],
    facts: {
      ringExit: 'both',
      turnPlace: 'circle',
    },
  },
  {
    id: 'lane-exit-hand',
    title: '最初の出口での手の合図',
    question: '環状交差点の最初の出口から出るときの手の合図はいつ、どんな方法で？',
    cases: ['siground-first', 'siglamp-exit'],
    expected: ['siground', 'siglamp'],
    facts: {
      ringExit: 'first',
      signalTask: 'exit',
    },
  },
  {
    id: 'lane-outside',
    title: '同じ質問に出入口と歩道',
    question: '普通車で道路外へ左折、歩道を横切る直前の一時停止と寄る位置、左折の合図は？',
    cases: ['turnpath-exit-left', 'sigturn-lot-left'],
    expected: ['turnpath', 'sigturn'],
    facts: {
      turnPlace: 'outLeft',
      indicatorTurn: 'outLeft',
    },
  },
  {
    id: 'lane-line',
    title: '黄線と合図を分けて確認',
    question: '黄色の実線を越えて車線変更してもいい？ウィンカーは何秒前に出すの？',
    cases: ['lanechange-yellow-normal', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      signalLane: 'either',
    },
  },
  {
    id: 'lane-yellow',
    title: '同方向の黄実線がある区間',
    question:
      '同方向の車線を分ける黄色い実線。必要な車線変更で、後続車はいない。右に進路変更できる？合図はいつ？',
    cases: ['lanechange-yellow-normal', 'siglane-right'],
    expected: ['lanechange', 'siglane'],
    facts: {
      laneDanger: 'clear',
      laneLine: 'yellow',
      lanePurpose: 'reason',
      signalLane: 'right',
    },
  },
  {
    id: 'lane-pair',
    title: '自分側が黄の二重線で理由を聞く',
    question:
      '白と黄の二重線で自分側は黄。必要な車線変更で後続車なし。左へ車線変更できる？ウインカーの時期は？',
    cases: ['lanechange-parallel-normal', 'siglane-left'],
    expected: ['lanechange', 'siglane'],
    facts: {
      lanePurpose: 'reason',
      laneDanger: 'clear',
      laneLine: 'parallel',
      signalLane: 'left',
    },
  },
  {
    id: 'lane-works',
    title: '通れない工事でも安全確認は別',
    question: '工事で今の車線が通れない。同方向の黄色の実線を越えて車線変更できる？方向指示器は何秒前？',
    cases: ['lanechange-yellow-works', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      lanePurpose: 'reason',
      laneLine: 'yellow',
      laneException: 'blocked',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-workspair',
    title: '黄白二重線と道路工事',
    question:
      '工事で今の車線が使えない。白と黄で自車側が黄色の実線。後続車はいないが車線変更できる？ウインカーは？',
    cases: ['lanechange-parallel-works', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      lanePurpose: 'reason',
      laneDanger: 'clear',
      laneLine: 'parallel',
      laneException: 'blocked',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-danger',
    title: '工事による通行不能と後続車への影響',
    question:
      '工事で車線が使えない。後続車に急ブレーキをかけさせるおそれがある。車線変更できる？合図はいつ？',
    cases: ['lanechange-unsafe', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      lanePurpose: 'reason',
      laneDanger: 'danger',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-idle',
    title: 'みだりな変更は線の種類を問わない',
    question: '理由もなく右に車線変更してもいい？ウインカーを出すのは何秒前？',
    cases: ['lanechange-idle', 'siglane-right'],
    expected: ['lanechange', 'siglane'],
    facts: {
      lanePurpose: 'idle',
      signalLane: 'right',
    },
  },
  {
    id: 'lane-no-line',
    title: '自分の側に規制がない',
    question:
      '必要な車線変更です。後続車はいない。進路変更禁止の標示はない。左に車線変更できる？合図の時期は？',
    cases: ['lanechange-clear', 'siglane-left'],
    expected: ['lanechange', 'siglane'],
    facts: {
      lanePurpose: 'reason',
      laneDanger: 'clear',
      laneLine: 'none',
      signalLane: 'left',
    },
  },
  {
    id: 'lane-notice',
    title: '予告だけでは場所を確定できない',
    question: '進路変更禁止の注意喚起表示だけを見た。車線変更していいのかと、合図の時期を教えて。',
    cases: ['lanechange-ahead', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      laneLine: 'ahead',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-center',
    title: '中央線の話を別に確認',
    question: '線は黄色い中央線です。車線変更できるの？ウインカーのタイミングは？',
    cases: ['lanechange-center', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      laneLine: 'center',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-traffic',
    title: '渋滞回避のために移る',
    question:
      '同方向の車線境界が黄色の実線です。渋滞を避けるため車線変更していい？左へ進路変更の合図はいつ？',
    cases: ['lanechange-yellow-normal', 'siglane-left'],
    expected: ['lanechange', 'siglane'],
    facts: {
      laneLine: 'yellow',
      laneException: 'normal',
      signalLane: 'left',
    },
  },
  {
    id: 'lane-urgent',
    title: '法40条に従い譲る',
    question:
      '同方向の車線を区切る黄色の実線。法40条に従って寄る場合、進路変更禁止でも車線変更できる？ウインカーの時期は？',
    cases: ['lanechange-yellow-emergency', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      lanePurpose: 'reason',
      laneLine: 'yellow',
      laneException: 'yield',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-restore',
    title: '通行区分に従って復帰',
    question: '工事のあとで通行区分に従って戻る。同方向の黄色の実線を越えて車線変更できる？合図は何秒前？',
    cases: ['lanechange-yellow-return', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      lanePurpose: 'reason',
      laneLine: 'yellow',
      laneException: 'return',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-three',
    title: '黄線と右折レーンと合図',
    question:
      '交差点を右折するために右の車線に移る。車線変更で黄色の実線を越えてもいい？それぞれウインカーはいつ出す？',
    cases: ['sigturn-right', 'siglane-right', 'lanechange-yellow-normal'],
    expected: ['sigturn', 'siglane', 'lanechange'],
    facts: {
      lanePurpose: 'reason',
      indicatorTurn: 'right',
      signalLane: 'right',
    },
  },
  {
    id: 'lane-three-scale',
    title: '進路変更と後方の危険と単位換算',
    question:
      '時速60キロでの車線変更の合図は何秒前で何m？後続車に急な操作をさせるおそれがあっても車線変更できる？',
    cases: ['sigscale-v60', 'siglane-either', 'lanechange-unsafe'],
    expected: ['sigscale', 'siglane', 'lanechange'],
    facts: {
      signalSpeed: 60,
      signalLane: 'either',
      laneDanger: 'danger',
    },
  },
  {
    id: 'lane-shift',
    title: '左への進路変更を手で示す',
    question: '左に車線変更するときの手の合図はどうやって出しますか？何秒前から？',
    cases: ['siglane-left', 'siglamp-left'],
    expected: ['siglane', 'siglamp'],
    facts: {
      signalLane: 'left',
      signalTask: 'left',
    },
  },
  {
    id: 'lane-return',
    title: '転回時の手と時期',
    question: 'Uターンする時の手の合図ってどちらの腕で、何メートル手前で行うの？',
    cases: ['sigturn-uturn', 'siglamp-right'],
    expected: ['sigturn', 'siglamp'],
    facts: {
      indicatorTurn: 'uturn',
      signalTask: 'right',
    },
  },
  {
    id: 'lane-lamp-turn',
    title: '右折の方法と時期',
    question: '交差点で右折する合図は何m手前？手で合図する場合はどちらの腕？',
    cases: ['sigturn-right', 'siglamp-right'],
    expected: ['sigturn', 'siglamp'],
    facts: {
      indicatorTurn: 'right',
      signalTask: 'right',
    },
  },
  {
    id: 'lane-lamp-lane',
    title: '方向指示器と手信号の時期',
    question: '右に進路を変更する場合、手信号ならどうする？ウインカーを出すタイミングは？',
    cases: ['siglane-right', 'siglamp-right'],
    expected: ['siglane', 'siglamp'],
    facts: {
      signalLane: 'right',
      signalTask: 'right',
    },
  },
  {
    id: 'lane-lamp-back',
    title: '後退の合図と進路変更の合図',
    question: 'バックするときの合図は？それと車線変更のウインカーは何秒前？',
    cases: ['siglamp-back', 'siglane-either'],
    expected: ['siglamp', 'siglane'],
    facts: {
      signalTask: 'back',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-lamp-stop',
    title: '停止の合図と進路変更の合図',
    question: '停止の合図は制動灯でいい？車線変更の方向指示器は何秒前？',
    cases: ['siglamp-brake', 'siglane-either'],
    expected: ['siglamp', 'siglane'],
    facts: {
      signalTask: 'stop',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-lamp-slow',
    title: '徐行の合図と進路変更',
    question: '徐行の合図はどうする？進路変更のウィンカーの時期も知りたい。',
    cases: ['siglamp-slow', 'siglane-either'],
    expected: ['siglamp', 'siglane'],
    facts: {
      signalTask: 'slow',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-protect',
    title: '前車が交差点で寄るとき',
    question:
      '前車が交差点で右折するために中央に寄る合図をした。進路を譲る義務は？前車のウインカーは何m前から？',
    cases: ['laneassist-cross-seen', 'sigturn-right'],
    expected: ['laneassist', 'sigturn'],
    facts: {
      followMove: 'cross',
      followSign: 'seen',
      indicatorTurn: 'right',
    },
  },
  {
    id: 'lane-exception',
    title: '譲れば急ブレーキ',
    question:
      '前の車が交差点で左折のため寄る合図をした。私は急ブレーキが必要。譲る義務と合図の時期を教えて。',
    cases: ['laneassist-cross-abrupt', 'sigturn-left'],
    expected: ['laneassist', 'sigturn'],
    facts: {
      followMove: 'cross',
      followSign: 'seen',
      followAbrupt: 'yes',
      indicatorTurn: 'left',
    },
  },
  {
    id: 'lane-nosign',
    title: '前車が寄りたいが合図なし',
    question:
      '前車は交差点の右折で中央に寄るが合図なし。後続車に譲る義務がある？右折の方向指示器はいつ出す？',
    cases: ['laneassist-cross-none', 'sigturn-right'],
    expected: ['laneassist', 'sigturn'],
    facts: {
      followMove: 'cross',
      followSign: 'none',
      indicatorTurn: 'right',
    },
  },
  {
    id: 'lane-front-lot',
    title: '店に入る前車が合図',
    question: '前の車が店へ左折するために寄る合図をした。後続車は妨げてはいけない？前車の合図は何m手前から？',
    cases: ['laneassist-exit-seen', 'sigturn-lot-left'],
    expected: ['laneassist', 'sigturn'],
    facts: {
      followMove: 'exit',
      followSign: 'seen',
      indicatorTurn: 'outLeft',
    },
  },
  {
    id: 'lane-front-drive',
    title: '道路外へ出る前車と後続車の急操作',
    question:
      '前車が駐車場に右折のため寄る合図をした。譲るなら急な操作が必要です。後続車の義務と合図の時期は？',
    cases: ['laneassist-exit-abrupt', 'sigturn-lot-right'],
    expected: ['laneassist', 'sigturn'],
    facts: {
      followMove: 'exit',
      followSign: 'seen',
      followAbrupt: 'yes',
      indicatorTurn: 'outRight',
    },
  },
  {
    id: 'lane-direct',
    title: '指定通行区分に従う前車',
    question:
      '前車が指定通行区分に従って左に車線変更する。合図をした。後続車は譲る必要がある？合図は何秒前に出す？',
    cases: ['laneassist-arrow-seen', 'siglane-left'],
    expected: ['laneassist', 'siglane'],
    facts: {
      followMove: 'arrow',
      followSign: 'seen',
      signalLane: 'left',
    },
  },
  {
    id: 'lane-normal',
    title: '通常の車線変更に譲る場合',
    question: '前の車が普通の車線変更をする。後続車に譲る義務はあるの？合図を出す時期は？',
    cases: ['laneassist-ordinary', 'siglane-either'],
    expected: ['laneassist', 'siglane'],
    facts: {
      followMove: 'ordinary',
      signalLane: 'either',
    },
  },
  {
    id: 'lane-unclear',
    title: '前車の合図の有無は未確認',
    question: '前の車が交差点で右折のために中央に寄る。後ろは譲る？ウインカーは何メートル手前？',
    cases: ['laneassist-cross-unknown', 'sigturn-right'],
    expected: ['laneassist', 'sigturn'],
    facts: {
      followMove: 'cross',
      indicatorTurn: 'right',
    },
  },
  {
    id: 'lane-speed-limit',
    title: '制限速度は実際の速さに使わない',
    question: '制限速度60km/hの道。車線変更の合図は何秒前で、3秒で何m進むか計算したい。',
    cases: ['siglane-either', 'sigscale-v40'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'either',
    },
  },
  {
    id: 'lane-speed-many',
    title: '候補が複数の速度を推測しない',
    question: '時速30キロと時速50キロ。車線変更のウィンカーはいつから？3秒で何m？',
    cases: ['siglane-either', 'sigscale-v50'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'either',
    },
  },
  {
    id: 'lane-speed-range',
    title: '速度の範囲は聞き返す',
    question: '時速40〜60kmで右に車線変更。合図を出す時期と3秒間に進む距離は？',
    cases: ['siglane-right', 'sigscale-v50'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'right',
    },
  },
  {
    id: 'lane-speed-point',
    title: '小数速度を勝手に丸めない',
    question: '時速36.5kmの場合、進路変更の合図はいつ出すのか、3秒間に進む距離は？',
    cases: ['siglane-either', 'sigscale-v37'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'either',
    },
  },
  {
    id: 'lane-speed-zero',
    title: '停止中の値は使わない',
    question: '時速0km。車線変更の合図はいつ？3秒間に進む距離も換算したい。',
    cases: ['siglane-either', 'sigscale-v10'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'either',
    },
  },
  {
    id: 'lane-speed-plus',
    title: '仮定速度の範囲を超える',
    question: '時速121kmでの進路変更の合図の時期と3秒間で進む距離を教えて。',
    cases: ['siglane-either', 'sigscale-v120'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'either',
    },
  },
  {
    id: 'lane-speedless',
    title: '換算する速度を聞き返す',
    question: '進路変更は何秒前に合図？3秒を距離に換算したい。',
    cases: ['siglane-either', 'sigscale-v30'],
    expected: ['siglane', 'sigscale'],
    facts: {
      signalLane: 'either',
    },
  },
  {
    id: 'lane-turn-choice',
    title: '交差点か敷地かを決めない',
    question: '右折のウインカーは何メートル手前？時速50kmで30mは何秒かかる？',
    cases: ['sigturn-lot-right', 'sigscale-v50'],
    expected: ['sigturn', 'sigscale'],
    facts: {
      signalSpeed: 50,
    },
  },
  {
    id: 'lane-unknown-sign',
    title: '車線の色だけでは段階を確定しない',
    question: '黄白の二重線を越えて車線変更できる？合図はいつ必要？',
    cases: ['lanechange-line', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      signalLane: 'either',
    },
  },
  {
    id: 'lane-yellow-work',
    title: '近くの工事だけでは例外にしない',
    question: '近くで工事中です。同方向に黄色い実線がある。車線変更できる？合図はいつ必要ですか？',
    cases: ['lanechange-yellow-check', 'siglane-either'],
    expected: ['lanechange', 'siglane'],
    facts: {
      signalLane: 'either',
      laneLine: 'yellow',
    },
  },
  {
    id: 'lane-change-rule',
    title: '右へ車線変更するが後続車は未確認',
    question: '右折のため右に車線変更していい？ウインカーは何秒前で右折は何m前？',
    cases: ['sigturn-right', 'siglane-right', 'lanechange-uncertain'],
    expected: ['sigturn', 'siglane', 'lanechange'],
    facts: {
      signalLane: 'right',
      lanePurpose: 'reason',
    },
  },
]
export const movementExamples: ConsultExample[] = rows.map(({ question, expected, facts }) => ({
  question,
  expected,
  fields: Object.fromEntries(
    expected
      .filter((k) => Object.hasOwn(blank, k))
      .map((k) => [k, Object.fromEntries(blank[k].map((field) => [field, facts[field] ?? null]))]),
  ),
}))
export const movementJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const movementTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
