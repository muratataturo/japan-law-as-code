import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  crossblind: ['signal'],
  schoolbus: ['bus'],
  speedlimit: ['zone', 'posted'],
  followgap: ['gapPath'],
  highgap: ['gapSpeed', 'gapSurface', 'gapTyres'],
  tramstop: ['tramStop', 'tramZone', 'tramPeople', 'tramGap'],
  busstart: ['busPosition', 'busSignal', 'busAbrupt'],
  passcut: ['queueCause', 'queueState', 'queueMove'],
  passgain: ['rearMaximum', 'rearSlower'],
  yieldpass: ['yieldBands', 'yieldRoom', 'rearMaximum', 'rearSlower'],
  passkind: ['passAction'],
  passside: ['frontPosition'],
  passkeep: ['passBands', 'bandAction', 'slowBlock'],
  siglane: ['signalLane'],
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
    id: 'space-high-dry',
    title: '車間距離と追越し後の戻り先',
    question:
      '高速道路で時速80キロ。乾いた路面でタイヤは新品です。車間距離は何メートル？片側2車線で追越しが終わったらどこへ戻りますか？',
    cases: ['highgap-dry80', 'passkeep-two-finish'],
    expected: ['highgap', 'passkeep'],
    facts: {
      gapSpeed: 80,
      gapSurface: 'dry',
      gapTyres: 'new',
      passBands: 'two',
      bandAction: 'finish',
    },
  },
  {
    id: 'space-high-rain',
    title: '雨でぬれた路面と摩耗タイヤ、左への合図',
    question:
      '高速道路を時速100kmで走行。雨で路面がぬれていてタイヤはすり減っている。車間距離と左へ車線変更する合図の時期は？',
    cases: ['highgap-rain100', 'siglane-left'],
    expected: ['highgap', 'siglane'],
    facts: {
      gapSpeed: 100,
      gapSurface: 'rain',
      gapTyres: 'worn',
      signalLane: 'left',
    },
  },
  {
    id: 'space-high-sign',
    title: '自分が走る速度と標識の数字',
    question: '高速道路を80km/hで走る。車間距離の目安と制限速度はどう調べる？',
    cases: ['highgap-dry80', 'speedlimit-limit'],
    expected: ['highgap', 'speedlimit'],
    facts: {
      gapSpeed: 80,
    },
  },
  {
    id: 'space-high-try',
    title: '日常の言い回しで距離と速度制限',
    question: '高速で100km/hです。乾燥路で新品タイヤ。車間距離と制限速度を知りたい',
    cases: ['highgap-dry100', 'speedlimit-express'],
    expected: ['highgap', 'speedlimit'],
    facts: {
      gapSpeed: 100,
      gapSurface: 'dry',
      gapTyres: 'new',
    },
  },
  {
    id: 'space-high-order',
    title: '制限速度と高速の車間を逆順で相談',
    question: '高速道路の制限速度と車間距離を知りたい。時速80キロ、タイヤは新品。',
    cases: ['speedlimit-express', 'highgap-dry80'],
    expected: ['speedlimit', 'highgap'],
    facts: {
      gapSpeed: 80,
      gapTyres: 'new',
    },
  },
  {
    id: 'space-high-only',
    title: '標識の80kmを自分の速度と混同しない',
    question: '高速道路で制限速度の標識は時速80キロです。車間距離の目安と最高速度も知りたい。',
    cases: ['speedlimit-limit', 'highgap-dry100'],
    expected: ['speedlimit', 'highgap'],
    facts: {
      posted: 'k80',
    },
  },
  {
    id: 'space-high-two',
    title: '自分の速度と前の車の速度を区別',
    question: '高速道路で前の車は80km/h、自分は100km/hです。車間距離と最高速度を教えて。',
    cases: ['highgap-dry100', 'speedlimit-express'],
    expected: ['highgap', 'speedlimit'],
    facts: {},
  },
  {
    id: 'space-high-ninety',
    title: '90km/hでは教則の2例を比例計算しない',
    question: '高速道路を90km/hで走るときの車間距離は？右へ進路変更する合図は何秒前ですか？',
    cases: ['highgap-speed-90', 'siglane-right'],
    expected: ['highgap', 'siglane'],
    facts: {
      gapSpeed: 90,
      signalLane: 'right',
    },
  },
  {
    id: 'space-high-rain-new',
    title: 'タイヤが新しい雨天と進路変更',
    question:
      '高速道路を時速100キロ。雨で路面が濡れているがタイヤは新品。車間距離の目安と左への車線変更の合図は？',
    cases: ['highgap-rain-new-100', 'siglane-left'],
    expected: ['highgap', 'siglane'],
    facts: {
      gapSpeed: 100,
      gapSurface: 'rain',
      gapTyres: 'new',
      signalLane: 'left',
    },
  },
  {
    id: 'space-high-snow',
    title: '凍結時に乾燥の数値は使わない',
    question: '高速道路で80km/hです。路面は凍結。車間距離は？左へ車線変更する合図は？',
    cases: ['highgap-snow-80', 'siglane-left'],
    expected: ['highgap', 'siglane'],
    facts: {
      gapSpeed: 80,
      gapSurface: 'other',
      signalLane: 'left',
    },
  },
  {
    id: 'space-high-worn',
    title: '時速80キロの高速道路、雨天と摩耗',
    question:
      '高速道路で八十キロ、雨で濡れた路面をすり減ったタイヤで走る。車間距離と進路変更のウインカーは？',
    cases: ['highgap-rain80', 'siglane-either'],
    expected: ['highgap', 'siglane'],
    facts: {
      gapSpeed: 80,
      gapSurface: 'rain',
      gapTyres: 'worn',
      signalLane: 'either',
    },
  },
  {
    id: 'space-high-drywear',
    title: '乾燥だが摩耗したタイヤ',
    question: '高速道路で時速80キロ、乾燥路でタイヤは摩耗している。車間距離と追越車線を走り続けていいか？',
    cases: ['highgap-dry-worn-80', 'passkeep-two-cruise'],
    expected: ['highgap', 'passkeep'],
    facts: {
      gapSpeed: 80,
      gapSurface: 'dry',
      gapTyres: 'worn',
    },
  },
  {
    id: 'space-high-duty',
    title: '車間の義務と高速道路での数値の確認',
    question:
      '高速道路で同じ進路の直後を時速80キロで走る。乾いた路面に新品タイヤ。車間距離の保持義務と距離の目安は？',
    cases: ['highgap-dry80', 'followgap-direct'],
    expected: ['highgap', 'followgap'],
    facts: {
      gapSpeed: 80,
      gapSurface: 'dry',
      gapTyres: 'new',
      gapPath: 'direct',
    },
  },
  {
    id: 'space-high-legal',
    title: '追突の回避と教則の距離',
    question: '車間距離は法律上どう決まる？高速道路で時速100kmです。',
    cases: ['highgap-dry100', 'followgap-direct'],
    expected: ['highgap', 'followgap'],
    facts: {
      gapSpeed: 100,
    },
  },
  {
    id: 'space-time',
    title: '目印で数える秒数と右への合図',
    question: '車間距離は2秒あけると聞きました。右へ車線変更の合図は何秒前？',
    cases: ['followgap-direct', 'siglane-right'],
    expected: ['followgap', 'siglane'],
    facts: {
      signalLane: 'right',
    },
  },
  {
    id: 'space-direct',
    title: '同じ進路の前車に接近、追越車線を通行',
    question: '前車の真後ろにいます。車間距離を詰めていいの？追越車線を走り続けていい？',
    cases: ['followgap-direct', 'passkeep-two-cruise'],
    expected: ['followgap', 'passkeep'],
    facts: {
      gapPath: 'direct',
    },
  },
  {
    id: 'space-tram-edge',
    title: '安全地帯なしで150cmと発進するバス',
    question:
      '乗降のため停車中の路面電車、安全地帯なし、乗降客なし。左側に1.5m空けられます。バス停から発進する路線バスの方は？',
    cases: ['tramstop-equal', 'busstart-light-yield'],
    expected: ['tramstop', 'busstart'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'no',
      tramPeople: 'no',
      tramGap: 150,
    },
  },
  {
    id: 'space-tram-149',
    title: '1cm足りない路面電車と路線バス',
    question:
      '路面電車が乗降のため停車中。安全地帯がない。乗り降りする人はいない。左に149cm。路線バスが発車の合図をした場合は？',
    cases: ['tramstop-cm-149', 'busstart-hand-yield'],
    expected: ['tramstop', 'busstart'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'no',
      tramPeople: 'no',
      tramGap: 149,
    },
  },
  {
    id: 'space-tram-151',
    title: '路面電車を徐行で通過できるときの確認',
    question: '路面電車は乗降のため停車。安全地帯はなし、乗降客はいない、左の間隔は151cm。車間距離も教えて。',
    cases: ['tramstop-cm-151', 'followgap-direct'],
    expected: ['tramstop', 'followgap'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'no',
      tramPeople: 'no',
      tramGap: 151,
    },
  },
  {
    id: 'space-tram-mixed',
    title: '150cmは左の間隔。車間ではない',
    question:
      '路面電車が乗降のため停車。安全地帯はない、乗降客もなし。左側に1メートル50センチ確保できます。前車との車間距離は？',
    cases: ['tramstop-equal', 'followgap-direct'],
    expected: ['tramstop', 'followgap'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'no',
      tramPeople: 'no',
      tramGap: 150,
    },
  },
  {
    id: 'space-tram-zone',
    title: '安全地帯あり。合図は方向指示器',
    question:
      '安全地帯がある電停で乗降中の路面電車の横は徐行？ それと路線バスがウインカーで発進の合図をしたときは？',
    cases: ['tramstop-zone', 'busstart-light-yield'],
    expected: ['tramstop', 'busstart'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'yes',
      busSignal: 'light',
    },
  },
  {
    id: 'space-tram-riders',
    title: '乗り降り中の人がいる。距離だけで徐行させない',
    question:
      '乗降客がいる市電。安全地帯なし。左側に1.5m取れても通過してよい？ 同じ進路で前車との車間距離は？',
    cases: ['tramstop-people', 'followgap-direct'],
    expected: ['tramstop', 'followgap'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'no',
      tramPeople: 'yes',
    },
  },
  {
    id: 'space-tram-wait',
    title: '停車理由が不明な市電と発車の合図がないバス',
    question: '停車中の市電の横を通ってよい？ バス停の路線バスの合図なしで発進する場合も教えて。',
    cases: ['tramstop-unknown', 'busstart-none'],
    expected: ['tramstop', 'busstart'],
    facts: {
      busSignal: 'none',
    },
  },
  {
    id: 'space-tram-signal',
    title: '赤信号で止まった路面電車と割込み',
    question: '信号待ちの路面電車の横は徐行？ 信号待ちの列に割り込んでいい？',
    cases: ['tramstop-signal', 'passcut-law-line-ahead'],
    expected: ['tramstop', 'passcut'],
    facts: {
      tramStop: 'signal',
      queueCause: 'law',
      queueMove: 'insert',
    },
  },
  {
    id: 'space-tram-question',
    title: '進行中の方向と停車中の乗降',
    question: '路面電車を追い越す方向と停車中の乗降客がいる時は？',
    cases: ['passside-tram', 'tramstop-people'],
    expected: ['passside', 'tramstop'],
    facts: {
      tramStop: 'passengers',
      tramPeople: 'yes',
    },
  },
  {
    id: 'space-tram-rail',
    title: '軌道の中央と乗客のための停車',
    question: '走行中の路面電車を追い越すのは左右どちらから？軌道は道路の中央。電停で乗降のため停車中は？',
    cases: ['passside-tram', 'tramstop-zone'],
    expected: ['passside', 'tramstop'],
    facts: {
      tramStop: 'passengers',
    },
  },
  {
    id: 'space-tram-position',
    title: '安全地帯不明時には左の間隔で埋めない',
    question: '停車中の路面電車。安全地帯があるか不明です。前車との車間距離を知りたい。',
    cases: ['tramstop-unclear', 'followgap-direct'],
    expected: ['tramstop', 'followgap'],
    facts: {},
  },
  {
    id: 'space-tram-no-measure',
    title: '停留所までの距離は横の間隔に転用しない',
    question:
      '停留所まで5m。乗降のため停車した路面電車。安全地帯なし、乗降客なし。左側を通れる？前車とどれくらい離れるべき？',
    cases: ['tramstop-equal', 'followgap-direct'],
    expected: ['tramstop', 'followgap'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'no',
      tramPeople: 'no',
    },
  },
  {
    id: 'space-tram-unknown',
    title: '安全地帯と人の有無は別',
    question:
      '路面電車が乗降のため停車中、安全地帯なし。乗降客がいるか不明。停留所から出る路線バスを優先する？',
    cases: ['tramstop-crowd', 'busstart-hand-yield'],
    expected: ['tramstop', 'busstart'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'no',
    },
  },
  {
    id: 'space-tram-precision',
    title: '端数のある間隔を丸めずに聞き直す',
    question:
      '乗降のため停車中の路面電車。安全地帯はない。乗降客なし。左に1.499m空けたら徐行できる？車間距離も聞きたい。',
    cases: ['tramstop-cm-149', 'followgap-direct'],
    expected: ['tramstop', 'followgap'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'no',
      tramPeople: 'no',
    },
  },
  {
    id: 'space-tram-side',
    title: '路面電車の左に2m、路線バスは手で合図',
    question:
      '市電が乗降のため停車。安全地帯もなく乗降客もいない。左の間隔は2m。路線バスが手で合図して発進します。',
    cases: ['tramstop-cm-200', 'busstart-hand-yield'],
    expected: ['tramstop', 'busstart'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'no',
      tramPeople: 'no',
      tramGap: 200,
      busSignal: 'hand',
    },
  },
  {
    id: 'space-bus-light',
    title: '方向指示器で発進の合図、後方は通常の操作で譲れる',
    question:
      '停留所で乗降後の路線バスの後ろにいます。バスが方向指示器で発進の合図をした。急な操作は不要です。車間距離も知りたい。',
    cases: ['busstart-light-yield', 'followgap-direct'],
    expected: ['busstart', 'followgap'],
    facts: {
      busPosition: 'behind',
      busSignal: 'light',
      busAbrupt: 'normal',
    },
  },
  {
    id: 'space-bus-brake',
    title: '急な速度変更が必要な場合と車間の義務',
    question: 'バス停から路線バスが発進。バスがウィンカーを出したが急ブレーキが必要です。車間距離も教えて。',
    cases: ['busstart-light-brake', 'followgap-direct'],
    expected: ['busstart', 'followgap'],
    facts: {
      busSignal: 'light',
      busAbrupt: 'brake',
    },
  },
  {
    id: 'space-bus-hand',
    title: '手による発進の合図と急な方向変更',
    question:
      '乗降のため停留所で止まった路線バスの後ろです。バスが手で合図して発進。急ハンドルが必要です。車間距離は？',
    cases: ['busstart-hand-steer', 'followgap-direct'],
    expected: ['busstart', 'followgap'],
    facts: {
      busPosition: 'behind',
      busSignal: 'hand',
      busAbrupt: 'steer',
    },
  },
  {
    id: 'space-bus-unknown',
    title: '手で合図があっても後続車の操作は不明',
    question: '路線バスが手で合図しバス停から発進する。乗降するため停車中の路面電車との違いは？',
    cases: ['busstart-hand-check', 'tramstop-zone'],
    expected: ['busstart', 'tramstop'],
    facts: {
      busSignal: 'hand',
      tramStop: 'passengers',
    },
  },
  {
    id: 'space-bus-none',
    title: '合図なしと列への割込み',
    question: 'バス停で路線バスが合図なしで発進した場合は？赤信号で停止中の車の前に割り込むのは？',
    cases: ['busstart-none', 'passcut-law-front-ahead'],
    expected: ['busstart', 'passcut'],
    facts: {
      busSignal: 'none',
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'insert',
    },
  },
  {
    id: 'space-bus-school',
    title: '通園バスと路線バスの違い',
    question: '通園バスの横を通るときと、路線バスがバス停から発進するときの違い',
    cases: ['schoolbus-boarding', 'busstart-light-yield'],
    expected: ['schoolbus', 'busstart'],
    facts: {},
  },
  {
    id: 'space-bus-school-rev',
    title: '同じバスでも確かめる義務は異なる',
    question: 'バス停で路線バスが手で合図して発進する場面と、通学バスの側方を通過するときの義務は？',
    cases: ['busstart-hand-yield', 'schoolbus-boarding'],
    expected: ['busstart', 'schoolbus'],
    facts: {
      busSignal: 'hand',
    },
  },
  {
    id: 'space-bus-school-clock',
    title: '発車の合図と通園バスの乗り降り',
    question: '通園バスの横は徐行しますか。路線バスが発進の合図を出す場合は？',
    cases: ['schoolbus-boarding', 'busstart-light-brake'],
    expected: ['schoolbus', 'busstart'],
    facts: {},
  },
  {
    id: 'space-bus-tram',
    title: 'バスの発進と市電の乗降',
    question: '路線バスが発車するとき後ろの車は優先する？市電は乗降のため停車中。安全地帯があるときは徐行？',
    cases: ['busstart-light-yield', 'tramstop-zone'],
    expected: ['busstart', 'tramstop'],
    facts: {
      tramStop: 'passengers',
      tramZone: 'yes',
    },
  },
  {
    id: 'space-bus-steer',
    title: 'バス停を出るバスと信号待ちの列',
    question:
      '路線バスが方向指示器で発進の合図。急ハンドルを切らないと譲れない。信号待ちの車列の前を横切るのも禁止？',
    cases: ['busstart-light-steer', 'passcut-law-line-cross'],
    expected: ['busstart', 'passcut'],
    facts: {
      busSignal: 'light',
      busAbrupt: 'steer',
      queueCause: 'law',
      queueMove: 'across',
    },
  },
  {
    id: 'space-bus-speed',
    title: '急な速度変更が必要なときと横断歩道',
    question:
      'バス停で路線バスが手で合図して発進。急にブレーキを踏まないと譲れない。横断歩道で停車中の車の横、通ってよい？',
    cases: ['busstart-hand-brake', 'crossblind-open'],
    expected: ['busstart', 'crossblind'],
    facts: {
      busSignal: 'hand',
      busAbrupt: 'brake',
    },
  },
  {
    id: 'space-bus-first',
    title: '路線バスの発進と自分の進路変更のタイミング',
    question: '路線バスが発進の合図をしている。自分が右に車線変更する合図は何秒前ですか？',
    cases: ['busstart-light-yield', 'siglane-right'],
    expected: ['busstart', 'siglane'],
    facts: {
      signalLane: 'right',
    },
  },
  {
    id: 'space-bus-tour',
    title: '貸切バスと信号待ちの車',
    question: '停留所からの発進で路線バスでなく観光バスの場合は？信号待ちの車の前を横切ってよい？',
    cases: ['busstart-tour', 'passcut-law-front-cross'],
    expected: ['busstart', 'passcut'],
    facts: {
      busPosition: 'another',
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'across',
    },
  },
  {
    id: 'space-cut-signal',
    title: '信号待ちの先頭への割込みと車間',
    question: '信号待ちの先頭の車に割り込みはできる？車間距離も知りたい。',
    cases: ['passcut-law-front-ahead', 'followgap-direct'],
    expected: ['passcut', 'followgap'],
    facts: {
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'insert',
    },
  },
  {
    id: 'space-cut-line',
    title: '信号待ちの列の2台目も対象か',
    question: '信号待ちの二台目の前を横切って良いですか？前車との間隔は？',
    cases: ['passcut-law-line-cross', 'followgap-direct'],
    expected: ['passcut', 'followgap'],
    facts: {
      queueCause: 'law',
      queueState: 'line',
      queueMove: 'across',
    },
  },
  {
    id: 'space-cut-police',
    title: '警察官の指示で停止と後続の車',
    question: '警察官の指示で停止した車の前を横切るのは？路線バスが発進するときは譲る？',
    cases: ['passcut-police-front-cross', 'busstart-light-yield'],
    expected: ['passcut', 'busstart'],
    facts: {
      queueCause: 'police',
      queueState: 'front',
      queueMove: 'across',
    },
  },
  {
    id: 'space-cut-follow',
    title: '警察官の命令と徐行する後続車',
    question: '警察官の命令で停止、それに続いて徐行中の車に割って入れる？同時に車間距離のルールも教えて。',
    cases: ['passcut-police-line-ahead', 'followgap-direct'],
    expected: ['passcut', 'followgap'],
    facts: {
      queueCause: 'police',
      queueState: 'line',
      queueMove: 'insert',
    },
  },
  {
    id: 'space-cut-danger',
    title: '危険防止のために停止した車',
    question: '危険を避けるため停止した車に横入りしてもいい？通園バスの横は徐行する？',
    cases: ['passcut-danger-front-ahead', 'schoolbus-boarding'],
    expected: ['passcut', 'schoolbus'],
    facts: {
      queueCause: 'danger',
      queueState: 'front',
      queueMove: 'insert',
    },
  },
  {
    id: 'space-cut-approach',
    title: '危険を避ける車とその後を進む車両',
    question: '危険防止のため停止し、それに続いて停止する車の前を横切れる？車間距離を保つ義務もある？',
    cases: ['passcut-danger-line-cross', 'followgap-direct'],
    expected: ['passcut', 'followgap'],
    facts: {
      queueCause: 'danger',
      queueState: 'line',
      queueMove: 'across',
    },
  },
  {
    id: 'space-cut-jam',
    title: '渋滞という語だけで原因を決めない',
    question: '渋滞の車列に割り込みしていいのかな。車間はどれくらい空ける？',
    cases: ['passcut-jam', 'followgap-direct'],
    expected: ['passcut', 'followgap'],
    facts: {
      queueMove: 'insert',
    },
  },
  {
    id: 'space-cut-blind',
    title: '横断歩道手前での側方通過と割込み',
    question: '横断歩道で停車中の車の横、通ってよい？信号待ちの車に割り込むのは？',
    cases: ['crossblind-open', 'passcut-law-front-ahead'],
    expected: ['crossblind', 'passcut'],
    facts: {
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'insert',
    },
  },
  {
    id: 'space-cut-unknown',
    title: '列のどの車かが分からない',
    question: '信号待ちで停止中。前を横切ることはできる？あと路線バスが手で合図して発進するときは？',
    cases: ['passcut-law-line-cross', 'busstart-hand-yield'],
    expected: ['passcut', 'busstart'],
    facts: {
      queueCause: 'law',
      queueMove: 'across',
      busSignal: 'hand',
    },
  },
  {
    id: 'space-cut-kind',
    title: '割り込む動作と追越しとを分ける',
    question: '信号待ちの車の前を横切るのは？追い抜きと追い越しの違いも知りたい。',
    cases: ['passcut-law-front-cross', 'passkind-straight'],
    expected: ['passcut', 'passkind'],
    facts: {
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'across',
    },
  },
  {
    id: 'space-cut-law',
    title: '踏切の手前で止まった車と自分の車間',
    question: '踏切で一時停止した車に割込んだら？前の車との距離も教えて。',
    cases: ['passcut-law-front-ahead', 'followgap-direct'],
    expected: ['passcut', 'followgap'],
    facts: {
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'insert',
    },
  },
  {
    id: 'space-cut-ahead',
    title: '停止の理由が明示されない',
    question: '車列の先頭の前を横切ってよい？車間距離のルールも聞きたい',
    cases: ['passcut-danger-front-cross', 'followgap-direct'],
    expected: ['passcut', 'followgap'],
    facts: {
      queueMove: 'across',
    },
  },
  {
    id: 'space-cut-gap',
    title: '車間と車列への進入を別々に確認',
    question: '前車の真後ろです。車間距離は？赤信号で止まった先頭の車へ割り込むのは違反ですか？',
    cases: ['followgap-direct', 'passcut-law-front-ahead'],
    expected: ['followgap', 'passcut'],
    facts: {
      gapPath: 'direct',
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'insert',
    },
  },
  {
    id: 'space-cut-neg',
    title: '被害を受けた側を割込みの行為者にしない',
    question: '信号待ちの車の前で割り込まれました。車間距離はどれだけ必要？',
    cases: ['passcut-law-front-ahead', 'followgap-direct'],
    expected: ['passcut', 'followgap'],
    facts: {
      queueCause: 'law',
      queueState: 'front',
    },
  },
  {
    id: 'space-gain-basic',
    title: '後ろから速い車が来たときの二つの義務',
    question: '後続車に追いつかれたらどうすればいいですか？',
    cases: ['passgain-higher', 'yieldpass-higher'],
    expected: ['passgain', 'yieldpass'],
    facts: {},
  },
  {
    id: 'space-gain-rule',
    title: '追い付かれた側の原則',
    question: '普通車を運転しています。追い付かれた車の義務を教えて',
    cases: ['passgain-same', 'yieldpass-same'],
    expected: ['passgain', 'yieldpass'],
    facts: {},
  },
  {
    id: 'space-gain-lane',
    title: '通行帯のある道でも加速は別',
    question:
      '法定最高速度が高い車に追いつかれた。加速してもいい？車両通行帯がある道路でも道を譲る必要はある？',
    cases: ['passgain-higher', 'yieldpass-bands'],
    expected: ['passgain', 'yieldpass'],
    facts: {
      rearMaximum: 'higher',
      yieldBands: 'present',
    },
  },
  {
    id: 'space-gain-room',
    title: '通行帯がなく余地が十分',
    question:
      '車両通行帯のない道路で後ろの車に追いつかれた。十分な余地がある。左に寄る必要と加速のルールは？',
    cases: ['yieldpass-room', 'passgain-higher'],
    expected: ['yieldpass', 'passgain'],
    facts: {
      yieldBands: 'absent',
      yieldRoom: 'room',
    },
  },
  {
    id: 'space-gain-higher',
    title: '法定最高速度が高い車が追い付いた',
    question:
      '後続車に追いつかれた。後続車の法定最高速度が自分より高い。車両通行帯はなく余地がない。加速や左に寄る義務は？',
    cases: ['passgain-higher', 'yieldpass-higher'],
    expected: ['passgain', 'yieldpass'],
    facts: {
      rearMaximum: 'higher',
      yieldBands: 'absent',
      yieldRoom: 'tight',
    },
  },
  {
    id: 'space-gain-same',
    title: '同じ最高速度で遅いまま走る',
    question:
      '車両通行帯なしで余地が足りない。法定最高速度が同じ車に追い付かれた。相手より遅い速度で走り続ける。加速は？道を譲る？',
    cases: ['passgain-same', 'yieldpass-same'],
    expected: ['passgain', 'yieldpass'],
    facts: {
      rearMaximum: 'same',
      rearSlower: 'yes',
      yieldBands: 'absent',
      yieldRoom: 'tight',
    },
  },
  {
    id: 'space-gain-low',
    title: '法定最高速度は低くても遅く走り続ける場合',
    question: '法定最高速度が低い車に追いつかれた。相手より遅く走り続ける。加速と左に寄る義務を知りたい。',
    cases: ['passgain-same', 'yieldpass-same'],
    expected: ['passgain', 'yieldpass'],
    facts: {
      rearMaximum: 'same',
      rearSlower: 'yes',
    },
  },
  {
    id: 'space-gain-faster',
    title: '速度を維持する条件を区別',
    question: '法定最高速度が同じ車に追いつかれた。相手と同じ速度を続ける。加速と進路を譲る義務は？',
    cases: ['passgain-faster', 'yieldpass-faster'],
    expected: ['passgain', 'yieldpass'],
    facts: {
      rearMaximum: 'same',
      rearSlower: 'no',
    },
  },
  {
    id: 'space-gain-both',
    title: '低いまま走り続けるなら比較不明でも結論が出る',
    question:
      '後ろから車が追いついた。相手より遅い速度を続けます。加速してもいいですか、道を譲る義務もある？',
    cases: ['passgain-continue', 'yieldpass-continue'],
    expected: ['passgain', 'yieldpass'],
    facts: {
      rearSlower: 'yes',
    },
  },
  {
    id: 'space-gain-sign',
    title: '道路標識の速度から法定の高低を決めない',
    question: '普通車に追いつかれた。道路標識の最高速度は50km/h。加速と左に寄る義務を知りたい。',
    cases: ['passgain-sign', 'yieldpass-sign'],
    expected: ['passgain', 'yieldpass'],
    facts: {},
  },
  {
    id: 'space-gain-maybe',
    title: '法定最高速度の高低が分からない',
    question: '追いつかれた。相手の法定最高速度が高いかどうかは不明。左に寄る必要や加速のルールは？',
    cases: ['yieldpass-unknown', 'passgain-unknown'],
    expected: ['yieldpass', 'passgain'],
    facts: {},
  },
  {
    id: 'space-gain-later',
    title: '速度比較は判明、今後の予定が不明',
    question: '相手の法定最高速度は同じ。後続車に追いつかれたら加速はだめ？譲るべきですか',
    cases: ['passgain-later', 'yieldpass-later'],
    expected: ['passgain', 'yieldpass'],
    facts: {
      rearMaximum: 'same',
    },
  },
  {
    id: 'space-gain-bands',
    title: '車両通行帯の有無を一般の車線数から断定しない',
    question: '片側2車線の道で追いつかれたら加速禁止？道を譲る義務は？',
    cases: ['passgain-higher', 'yieldpass-no-mark'],
    expected: ['passgain', 'yieldpass'],
    facts: {},
  },
  {
    id: 'space-gain-road',
    title: '一方通行の余地の考え方',
    question: '一方通行で中央まで余地がない。車両通行帯がない道路で追いつかれたら加速は？左に寄る？',
    cases: ['passgain-higher', 'yieldpass-room-unknown'],
    expected: ['passgain', 'yieldpass'],
    facts: {
      yieldBands: 'absent',
    },
  },
  {
    id: 'space-gain-fast',
    title: '後続車の速度だけから判断しない',
    question: '後ろから時速90キロの車に追いつかれた。スピードを上げるのと道を譲るのはどうすべき？',
    cases: ['passgain-higher', 'yieldpass-higher'],
    expected: ['passgain', 'yieldpass'],
    facts: {},
  },
  {
    id: 'space-gain-gap',
    title: '加速と前の車との間隔',
    question: '後続車に追いつかれても加速していい？車間距離はどう取る？',
    cases: ['passgain-higher', 'followgap-direct'],
    expected: ['passgain', 'followgap'],
    facts: {},
  },
  {
    id: 'space-gain-home',
    title: '追い越されている時と横断歩道の手前',
    question: '車を運転中、追い越される時に加速できる？横断歩道で停車中の車の横、通ってよい？',
    cases: ['passgain-same', 'crossblind-open'],
    expected: ['passgain', 'crossblind'],
    facts: {},
  },
  {
    id: 'space-gain-turn',
    title: '加速と自分が出す合図',
    question: '後続車に追い付かれたら加速はできる？右に車線変更する合図は何秒前？',
    cases: ['passgain-higher', 'siglane-right'],
    expected: ['passgain', 'siglane'],
    facts: {
      signalLane: 'right',
    },
  },
  {
    id: 'space-give-exit',
    title: '左に寄る義務と前の車との間隔',
    question: '車両通行帯がある。後続車に追い付かれたら左に寄るべき？車間距離はどうすればいい？',
    cases: ['yieldpass-bands', 'followgap-direct'],
    expected: ['yieldpass', 'followgap'],
    facts: {
      yieldBands: 'present',
    },
  },
  {
    id: 'space-give-room',
    title: '余地がある場合の譲る義務と車間',
    question:
      '車間距離を教えて。後ろの車に追い付かれた。車両通行帯はないけど十分な余地がある場合も左に寄る？',
    cases: ['followgap-direct', 'yieldpass-room'],
    expected: ['followgap', 'yieldpass'],
    facts: {
      yieldBands: 'absent',
      yieldRoom: 'room',
    },
  },
  {
    id: 'space-give-bus',
    title: '路線バスの発車と後続車に対する義務',
    question: '路線バスが発進する場面と、車に追いつかれたら左に寄る義務を教えて。',
    cases: ['busstart-light-yield', 'yieldpass-higher'],
    expected: ['busstart', 'yieldpass'],
    facts: {},
  },
  {
    id: 'space-give-slot',
    title: '左に寄る義務と停止列を横切る場合',
    question: '車に追いつかれたら道を譲る？信号待ちの車の前を横切るのはいい？',
    cases: ['yieldpass-same', 'passcut-law-front-cross'],
    expected: ['yieldpass', 'passcut'],
    facts: {
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'across',
    },
  },
  {
    id: 'space-many-start',
    title: '停止列と路線バス、車間を一度に聞く',
    question: '信号待ちの車の前を横切ってよい？バス停で路線バスが手で合図して発進。車間距離の義務も教えて。',
    cases: ['passcut-law-front-cross', 'busstart-hand-yield', 'followgap-direct'],
    expected: ['passcut', 'busstart', 'followgap'],
    facts: {
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'across',
      busSignal: 'hand',
    },
  },
  {
    id: 'space-many-end',
    title: '加速・左寄り・前方の車間を個別に確認',
    question: '法定最高速度が高い車に追いつかれたら加速は？左に寄る？前車との距離は？',
    cases: ['passgain-higher', 'yieldpass-higher', 'followgap-direct'],
    expected: ['passgain', 'yieldpass', 'followgap'],
    facts: {
      rearMaximum: 'higher',
    },
  },
  {
    id: 'space-many-lane',
    title: '通行帯の有無、余地、割込みを分ける',
    question: '車両通行帯がない道で後続車に追いつかれたら加速は？道を譲る？信号待ちの車に割込んでよい？',
    cases: ['passgain-same', 'yieldpass-same', 'passcut-law-front-ahead'],
    expected: ['passgain', 'yieldpass', 'passcut'],
    facts: {
      yieldBands: 'absent',
      queueCause: 'law',
      queueState: 'front',
      queueMove: 'insert',
    },
  },
]
export const spacingExamples: ConsultExample[] = rows.map(({ question, expected, facts }) => ({
  question,
  expected,
  fields: Object.fromEntries(
    expected
      .filter((k) => Object.hasOwn(blank, k))
      .map((k) => [
        k,
        Object.fromEntries(
          blank[k].map((field) => [
            field,
            k === 'yieldpass' &&
            (facts.yieldBands === 'present' || facts.yieldRoom === 'room') &&
            (field === 'rearMaximum' || field === 'rearSlower')
              ? null
              : (facts[field] ?? null),
          ]),
        ),
      ]),
  ),
}))
export const spacingJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const spacingTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
