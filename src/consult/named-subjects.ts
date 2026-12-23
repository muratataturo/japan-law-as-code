import type { Guidance } from './guides.ts'

export const workDesks = {
  'labor-hotline': {
    title: '労働条件相談ほっとラインは全国から匿名・無料で利用できます',
    answer:
      '労働者も使用者も、違法な時間外労働や残業代の不払いなど、労働条件について電話で相談できます。未払いなら支払日、勤務記録、給与明細や入金履歴を手元に置き、労働基準監督署にも相談できます。',
    limit:
      'この窓口から会社に直接指導はできません。受付時間や対応言語は公式案内を確認してください。相談時間の短縮や具体的な手続の要否は内容によります。',
    refs: [],
    sources: ['workHotline', 'wageDue', 'workerArrears'],
  },
  'labor-desk': {
    title: '総合労働相談コーナーでは、無料・予約不要で職場の問題を相談できます',
    answer:
      '解雇、労働条件、いじめ・嫌がらせなどについて、電話や面談で相談を受け、担当部署や助言・指導、あっせんなどの手続を案内します。労働者も事業主も利用できます。',
    limit:
      '外国語で相談したい場合は、下の外国人労働者向け窓口で対応言語と曜日を確認できます。大阪労働局の窓口は匿名でも相談できます。他地域の匿名対応や、具体的な手続を進める際の本人確認は利用先に確認してください。',
    refs: [],
    sources: ['laborDesk', 'osakaLabor', 'workerLanguages'],
  },
} satisfies Record<string, Guidance>

export function deskAnswers(q: string, add: (key: keyof typeof workDesks) => unknown) {
  if (
    !/相談|支援|匿名|窓口|手続|予約|実名|利用/.test(q) ||
    /偽サイト|なりすまし|求人広告|事業委託|入札/.test(q)
  )
    return
  if (/労働条件相談[「『]?(?:ほっと|ホット)ライン/.test(q)) add('labor-hotline')
  if (/総合労働相談(?:コーナー|窓口)/.test(q)) add('labor-desk')
}

const supplements =
  '対象車両、時間帯、区間などを示す補助標識があれば一緒に確認してください。画像から標識を特定した結果ではありません。'
export const signAdvice = {
  'sign-stop': {
    title: '「止まれ」は徐行だけでは足りません',
    answer:
      '交通整理のない交差点で一時停止の指定がある場合、車両は停止線の直前で完全に止まります。線がなければ交差点の直前です。交差する道路を通る車両などの進行も妨げないようにします。',
    limit:
      '赤の点滅信号でも車両は一時停止しますが、信号による指示です。歩行者はほかの交通に注意して進むことができます。' +
      supplements,
    refs: ['traffic.43.1', 'roadSign.2.1', 'traffic.7.1', 'trafficOrder.2.1'],
    sources: ['trafficSigns', 'trafficSupplements'],
  },
  'sign-slow': {
    title: '「徐行」は、直ちに停止できる速度で進む指示です',
    answer:
      '車両などは徐行の指定がある区間で、すぐに停止できる速度で進みます。法律は一律の時速を決めていません。見通しや路面などによって必要な速度は変わります。',
    limit: supplements,
    refs: ['traffic.2.1', 'traffic.42.1', 'roadSign.2.1'],
    sources: ['trafficSigns', 'trafficSupplements'],
  },
  'sign-no-entry': {
    title: '「車両進入禁止」は標識のある側から車両が入ることを禁じます',
    answer:
      'その方向から規制対象の車両で進入してはいけません。「車両通行止め」とは別の標識です。自転車も車両なので「自転車を除く」などの表示があるかを確かめてください。',
    limit: supplements,
    refs: ['traffic.8.1', 'traffic.2.1', 'roadSign.2.1'],
    sources: ['trafficSigns', 'trafficSupplements', 'oneWayCycle'],
  },
} satisfies Record<string, Guidance>

export function signAnswers(q: string, add: (key: keyof typeof signAdvice) => unknown) {
  if (
    !/標識|規制の意味|標示の意味|マークの意味/.test(q) ||
    !/意味|どんな規制|どのような規制|どのような交通規制|どういう|何を表|表すのは|標識(?:について|を教えて|の説明)|何の標識|何の指示|標識とは|何を示|違い|標識と同じ|点滅信号と同じ|何キロ/.test(
      q,
    ) ||
    /破損|標識がない|撤去|要望|設置(?:基準|場所|者|して|方法)|標識の管理|違反点数|反則金|罰金|標識を作|駐車違反/.test(
      q,
    )
  )
    return
  if (/止まれ|とまれ|一時停止/.test(q) && !/自転車|チャリ/.test(q)) add('sign-stop')
  if (/徐行/.test(q) && !/徐行不要|徐行ではない|徐行でなく|徐行だけで/.test(q)) add('sign-slow')
  if (/車両進入禁止/.test(q) && !/車両進入禁止ではな/.test(q)) add('sign-no-entry')
}
