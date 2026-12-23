import type { Clarification } from './clarify.ts'

// A white line can be a district marking or a traffic control. A cover can
// be public maintenance, private drainage, or construction for access.
// Keep those distinctions before applying the general request vocabulary.
export const officeIssues = [
  {
    label: '修繕・そのほか',
    detail:
      '不具合の場所と通行への影響を伝えてください。道路の異状で通行が危険なときは、安全な場所から道路緊急ダイヤル #9910 へ。',
  },
  {
    label: '新設・拡幅',
    detail:
      'どの区間をどう変えたいか、困っている理由を添えて道路担当課に相談してください。姫路市の一般生活道路のように、自治会の代表者などから要望書を出す地域もあります。',
  },
  {
    label: 'ガードレール・ミラー',
    detail:
      '見通しや通学時の危険など、現地の状況を伝えます。かすみがうら市では、原則として自治会長などを通じて要望し、現地調査を経て可否が決まります。',
  },
  {
    label: '区画線',
    detail:
      '車道の外側線など、道路の区画線は道路管理者に相談してください。横断歩道や一時停止線など、交通規制に関わる標示は所轄の警察署へ。',
  },
  {
    label: '道路照明',
    detail:
      '夜に点かない、昼間も点いているときは、照明の管理者名や場所を確認して道路担当課へ。町内会の防犯灯や商店会の街路灯は管理者が異なることがあります。',
  },
] as const
const widen =
  /(?:道路|市道|町道|村道|県道|国道|公道|通学路|前の道|近所の道|道幅)(?:の|を|が|も|は|や|自体)?(?:もっと|もう少し|少し|さらに|もうちょっと|少々|より)?(?:拡幅|拡張|改良|広[げく]|幅を広|新設|(?:新しく)?(?:造|作|つく))|(?:新し[いく]|改良したい|拡幅したい|広げたい)(?:生活|幹線)?道路|道幅.{0,6}(?:広|拡)/
const street =
  /(?:生活|幹線|一般)?道路|市道|県道|町道|村道|公道|国道|通学路|道幅|(?:家|学校|自宅)の前の道|近所の道/
const rail = /ガードレール|防護柵|横断防止柵|道路反射鏡|カーブミラー/
const line = /区画線|車道外側線|センターライン|(?:道路|公道|[県市町村]道|車道)の?外側線/
const control = /一時停止|一方通行|進入禁止|駐車禁止|車両通行止|速度規制|信号機|横断歩道|停止線|規制標示/
const lamp = /街路灯|(?:道路|[市町村県国]道|公道)の?照明(?:灯)?|道路灯|街灯/
const gutter = /側溝|排水溝|道路脇の溝|グレーチング/
const access = /乗り?入れ|出入(?:り|口)|出(?:入り|はいり)|(?:車庫|駐車場|自宅)(?:に入|から出)|車を入|渡って家/
const task = /作業|工事/
const streetWork = /道路(?:上)?|路上|市道|県道|町道|村道|国道|公道|歩道|車道/
const noService =
  /ゲーム|模型|おもちゃ|写真を|絵を|イラスト|設置しな(?:い|く)|設置してほしくな|ほしくない|要望しない|必要(?:ない|ありません)|不要|反対|取り?やめ|やめて|しないで|中止|整備計画|予定地|入札|工事の求人|受注|見積|賃金|給料|交通事故|違反|反則|処分|検挙|守って|なぜ|起源|意味|教習|違法駐車|事故現場/
const privateOnly =
  /庭の|駐車場内|マンション|自宅内|民間の駐車場|私道|農地|農業|用水路|水田|田んぼ|宅地内|敷地内|工場内|店内|競技場|運動場|校庭|テニス|サッカー|野球/
const inactive =
  /支障(?:が|は)?(?:な[いく]|無|ありませ)|問題(?:が|は)?(?:ない|ありませ)|解決済|開通済|通行(?:は|に)?(?:可能|できます)|倒木(?:は|が)?(?:なく|ない)|渋滞情報|工事(?:中|現場)の(?:騒音|振動)/
const installation =
  /新設|設置|増設|新し[いく]|(?:設け|(?<!見)付け|(?<!見)つけ|増や|作っ|造っ|引[きい]|塗[りっ]|取り?付け|整備)|薄[いくれ]|かすれ|消え/
const visible = /道路|公道|市道|歩道|県道|町道|道路脇|路肩|国道|通学路/
export function initialIssue(text: string): number {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const issues = [widen.test(q) && street.test(q), rail.test(q), line.test(q), lamp.test(q)]
  const matches = issues.map((ok, i) => (ok ? i + 1 : 0)).filter(Boolean)
  if (matches.length > 1 && /新設/.test(q) && matches[0] === 1 && !/拡幅|改良/.test(q)) matches.shift()
  return matches.length === 1 ? matches[0] : 0
}
export function streetNeeds(part: string, follow: string, eligible: boolean, wants: boolean) {
  const text = part + follow
  const active = eligible && !privateOnly.test(text) && !noService.test(text)
  const requireChange =
    wants || /ほしい|欲しい|してくれ|して下さい|てもらえ|を求め|の相談先|頼め|新設したい|の要望/.test(text)
  const cover = gutter.test(part) && /ふた|蓋|フタ|グレーチング|鉄板|ふさぎ|塞ぎ/.test(part)
  const crossing =
    cover &&
    access.test(text) &&
    !privateOnly.test(text) &&
    !/自宅内|敷地内|私有地内|水路|道路以外|怪我|けが|清掃|掃除|工事費の見積|修理代|賠償|こわれ|破損した|自転車を修理/.test(
      text,
    )
  const roadWork =
    streetWork.test(part) &&
    task.test(part) &&
    /(?:道路(?:上)?|路上|[市県町村国公歩車]道)(?:において|で|にて|の上で|を使って|の一部を使って|上で|における|上の|にての|での|の上の|上に).{0,18}(?:工事|作業)|(?:作業|工事)(?:を|するために|のために?).{0,6}(?:公道|道路|路上)(?:で|を使|を使用|を占用)/.test(
      part,
    ) &&
    /どうすれ|手続|届[け出]|許可|申請|何が必要|必要な書類|使いたい|使用したい|どこに出|行いたい|をしたい|始めたい|するには|して(?:いい|もいい|よい)|しても大丈夫/.test(
      text,
    ) &&
    !privateOnly.test(text) &&
    !/見かけ|見つけ|迂回|通行止|渋滞|工事中|工事車両|騒音|苦情|振動|事故|違反|入札|受注|作業員|就職|求人|労災|補修して|側溝の清掃|工事をしてほし|工事を頼|工事をやめ|工事を止め|工事を中止|工事を見|道路沿いの建物|中の安全|工事台帳|事故防止/.test(
      text,
    )
  const hazard =
    /(?:倒木|立木|庭木|樹木|枝(?:葉)?|竹木|木の幹|木が倒れ)/.test(part) &&
    /通行(?:人|の|に|上|が|を|でき|出来|の邪魔)|歩けな|走れな|通せんぼ|通れな|通れませ|道をふさ|道を塞|道路.{0,6}(?:はみ出|張り?出|ふさ|塞|覆)|歩道をふさ/.test(
      text,
    ) &&
    /通れな|通れませ|通行(?:が|は)?(?:危険|不可能|困難|できない|出来ない|にくい)|歩けな|走れな|ぶつかりそう|支障|妨[げ害]|遮断|邪魔|危険|ふさ|塞|封鎖|障害/.test(
      text,
    ) &&
    !inactive.test(text) &&
    !/支障(?:が|は|を|に|と)?(?:な[いく]|無|ありませ)|妨げ(?:ない|ず|ません)|権利|通行が危険ではな|ふさいでいな/.test(
      text,
    ) &&
    !privateOnly.test(text) &&
    !/損害|賠償|私有地内|所有者の責任|勝手に|権利|境界|剪定費|切っていい|伐採していい|事故|解除|通行料/.test(
      text,
    )
  const signal =
    active &&
    control.test(part) &&
    /(?:信号機|横断歩道)(?:の|を|も)?(?:増設|設置|新設|つけて|作って|造って)|(?:規制|一時停止|一方通行|進入禁止|通行止め|駐車禁止)(?:等|など)?(?:に|を|と)?(?:して|変え|設け|かけ|とし|にし|指定)|(?:規制|一方通行|進入禁止|一時停止).{0,9}(?:要望|設置|相談先|新設)|(?:規制|一方通行|進入禁止|一時停止)の標識.{0,11}(?:ほし|欲し|要望)/.test(
      text,
    ) &&
    (requireChange || /(?:信号機|横断歩道)も(?:設置|新設)して$/.test(text)) &&
    !/工事|イベント|撮影|運転者|自動車に|人に|車に|運転中|停止を守|取[り]?締|一時停止して(?!もらうため)|止まって|自分で|設置したい/.test(
      text,
    )
  const office =
    active &&
    !crossing &&
    ((requireChange &&
      street.test(part) &&
      widen.test(text) &&
      !/私有地|自分で|駐車場|出入口|高速道路|道の駅|幅員証明|予定|買収|補償/.test(text)) ||
      (requireChange &&
        rail.test(part) &&
        installation.test(text) &&
        !/撤去|取り外|移設|除去|どけ|外して|購入|価格|事故/.test(text)) ||
      (line.test(part) &&
        (!control.test(part) ||
          /(?:外側線|区画線)(?:と|や|・|及び|、)|(?:と|や|・|及び|、)(?:車道)?(?:外側線|区画線)/.test(
            part,
          )) &&
        (requireChange || /薄[いくれ]|かすれ|消え/.test(text)) &&
        installation.test(text) &&
        !/踏んだ|はみ出|追越|色の|区画線図|引いていい|越えて|土地|敷地|駐車場/.test(text) &&
        (!/センターライン/.test(part) || streetWork.test(part))) ||
      (lamp.test(part) &&
        !/防犯灯|私設|買いたい|欲しくない|故障してな|車の|自転車/.test(text) &&
        /無灯火|不点灯|消えて|消えた|暗いまま|つかな|点かな|点かず|昼(?:間|も|なのに|に).{0,7}(?:点いて|点灯|ついて)|点きっぱなし|つきっぱなし|点滅して|夜に消灯/.test(
          text,
        )))
  return { office, signal, hazard, crossing, roadWork }
}

export const ditchLocation = (q: string) =>
  visible.test(q) || /市役所|町役場|市の管理|市管理|道路管理者|自治体|道沿い|道端|町内会|国交省/.test(q)
export function streetClarify(q: string): Clarification | undefined {
  if (
    q.length > 110 ||
    privateOnly.test(q) ||
    noService.test(q) ||
    /海外|外国|米国|看板|有料道路|自宅の庭|私有地|田畑|家の中|雨樋|下水管|給料|補償|駐車場の白線/.test(q)
  )
    return
  const change =
    /修理|塗り|引き|引い|描き|設け|つけて|作って|ほし|欲し|取替|要望|相談|設備|補修|修繕|整備|設置|新設|どこ|手続|連絡|薄く|消え|かすれ/
  if (
    gutter.test(q) &&
    change.test(q) &&
    !ditchLocation(q) &&
    !access.test(q) &&
    !/清掃|つまり|詰ま|壊れ|破損|用水|農道|川の|畑/.test(q)
  )
    return {
      subject: 'road',
      prompt: 'どの場所の側溝ですか？',
      detail:
        '公道に整備を頼む場合と、自宅の出入りのために自分で工事する場合で確認先が変わります。宅地内だけの工事はこの案内の範囲外です。',
      options: [
        { label: '道路の整備を頼みたい', hint: '道路管理者に相談', question: '公道の側溝を整備してほしい' },
        {
          label: '出入りのためにふたを付けたい',
          hint: '工事の承認と費用',
          question: '車の出入りのため道路の側溝に蓋をつけたい',
        },
        {
          label: '道路の側溝を掃除してほしい',
          hint: '排水や詰まりの相談',
          question: '道路の側溝を清掃してほしい',
        },
      ],
    }
  if (
    /白線/.test(q) &&
    /(?:道路|公道|市道|県道|国道|車道|通学路|横断|歩行者|交差点|路面|路側|車線|路肩)|^白線/.test(q) &&
    !control.test(q) &&
    !line.test(q) &&
    change.test(q) &&
    !/追越|駐車枠|競技|走って|踏んで|沿って|またい|越え|走行|運動会|校内|廊下|駅の|ホーム/.test(q)
  )
    return {
      subject: 'road',
      prompt: 'どの白線を直したいですか？',
      detail:
        '道路の端を示す区画線と、交通規制を示す標示で相談先が異なります。道路上の線について、分かるものを選んでください。',
      options: [
        { label: '道路の外側線', hint: '道路の区画線', question: '道路の車道外側線を引き直してほしい' },
        { label: '横断歩道', hint: '警察への要望', question: '横断歩道の線が薄くなったので直してほしい' },
        { label: '一時停止線', hint: '規制標示の相談', question: '一時停止線の規制標示を塗り直してほしい' },
      ],
    }
}
