// A return can be a condition of another procedure rather than the
// requested result. In particular filing with the tax office, the municipality
// and applying for a donation exception are three different decisions.
import { taxList } from './tax-list.ts'

export const filingIds = new Set([
  'payfile',
  'pensionfile',
  'townfile',
  'yearadjust',
  'onestop',
  'sideprofit',
  'fileday',
])
const pay =
  /会社員|給料|給与|年俸|年末調整(?:済|後|を?した|を?してもら|で精算)|サラリーマン|勤務先|ダブルワーク|Wワーク|掛け持ち|働き?先|バイト|パート(?:勤務|代)|正社員|年収(?!がない)/i
const nonPay = /法人の売上|自営業|個人事業|フリーランス|手取り年収|世帯年収|事業収入|合算年収|事業の年収/
const pension =
  /(?:公的|老齢|厚生|国民)年金|年金(?:生活|収入|を(?:受|もら)|受給|暮らし|と給与|と給料|と副業|が年|は年|があり|のみ|だけ)|年金.{0,5}400万/
const town =
  /(?:個人)?(?:住民税|[市区町村](?:・?[道府県])?民税|市民税・県民税|[市区町村]県民税|[市区町村]税の申告|市役所.{0,3}申告)/
const side = /副業|副収入|雑所得|ネットオークション|本業以外|内職/
const inc =
  /(?<!準)確定申告(?!書)|所得税(?:と住民税)?の?申告|所得税の?確申|所得税を申告|所得税(?:も|は|と|や|の)?(?:別に|それぞれ)?申告|申告不要制度/
const exempt =
  /必要|不要|いらな|要(?:らな|る|ります|否)|しなく|しないと|しなきゃ|しなければ|しなくて|するべき|したほう|しないで|省け|省略|免除|義務|しない場合|どんな(?:人|方)|対象|いる[?のか]|すべき|何万|いくら(?:まで|から|なら)/
const timing =
  /いつ(?:から|まで|ごろ|が|提出|なの|払|納|ですか|[?。]|$)|何日|何月|期限|納期|期間|締(?:め)?切(?:り)?|〆切|開始日|提出日|納付日/
const nationalDue =
  /(?<!準)確定申告(?!書の書)|所得税(?:の|は|を|が)?(?:申告|納税|納付|納期|支払|払|納め|確定)|還付申告/
const procedure =
  /申告に行|別物|(?:申告|税務署|市役所).{0,24}(?:違い|どう違う|区別)|申告書(?:は|が|を|の|って)|申告に含め|申告(?:は|を)?どちら|申告(?:の)?窓口|必要書類|提出先|申告先|添付|税務署はどこ|どこ(?:で|へ|に)|窓口|やり方|書き方|申告書の|提出方法|申告方法|e-tax(?:の|で|を)|電子申告の|やり直|申告漏れ|修正申告|更正の請求|無申告加算税|延滞税|還付金|税務相談|予約|申告会場|加算税|罰則|ペナルティ|源泉徴収票(?:は|が|を|の)?(?:紛失|なく|無く|再発行|提出|ない|届か|入手|どこ)|書類をなく|未提出の罰|普通徴収に|特別徴収に|会社に(?:バレ|ばれ|知られ)/i
const donation = /ワンストップ(?:特例|の申請|制度)|ふるさと納税|ふるさと寄附|寄附金税額控除.{0,8}特例/
const dual =
  /所得税(?:の?申告)?(?:と|や|・|、|も)(?:個人)?(?:住民税|[市区町村](?:・?県)?民税)|(?:住民税|[市区町村](?:・?県)?民税)(?:の?申告)?(?:と|や|・|、|も)所得税/
const localAsk =
  /(?:住民税|[市区町村](?:・?県)?民税|市役所)(?:の?方)?(?:は|の|も|を|に|について|への|って|で|、)?(?:別途|別に|改めて|また|別の|所得税の|個別に)?(?:確定)?申告|申告(?:を)?(?:済|した|する|しない|が不要|が必要|後|したら|するなら|しなくても|がいらない|不要|なし|はしない).{0,15}(?:住民税|市民税)(?:も|は|の方|って|[?])/
const skip =
  /相続税|贈与税|準確定申告|亡くな|死亡し|死去|譲渡所得|(?:実家|自宅|土地|家屋|不動産|マンション|住宅|株式|マイホーム)(?:を|の)?(?:譲渡|売却|売った)|上場株式|分離課税|配当(?:所得|金)|償却資産|消費税|法人税|非居住者/
const combine =
  /(?:年末調整|確定申告)(?:の?要否|の?対象|の?必要性)?(?:と|や|・|、|も)(?:年末調整|所得税|確定申告|税金|手取り|ワンストップ)|(?:調整|所得税|税金|手取り|年収|住民税|特例)(?:と|や|・|、|も)(?:年末調整|確定申告)/
export function filingRequests(raw: string) {
  const s = raw.normalize('NFKC').replace(/\s/g, '')
  const found = new Map<string, string>()
  if (!/申告|申請|年末調整|ワンストップ|ふるさと|納期|所得税|経費|雑所得|副業|副収入|20万円?ルール/.test(s))
    return found
  const list = taxList(s)
  if (list && !skip.test(s)) {
    if (list.national)
      found.set(
        'payfile',
        s.match(/確定申告|所得税の申告/)?.[0] ?? (list.municipal && s.includes('所得税') ? '所得税' : '申告'),
      )
    if (list.municipal) found.set('townfile', s.match(/住民税の?申告/)?.[0] ?? '住民税')
  }
  const parts = s
    .split(
      /[。?!;]+|(?<=(?:要否|申告|必要か|必要性|期限|内訳|税額|できるか|いるか|納付|できるのか|対象か)と)、/,
    )
    .filter(Boolean)
  for (const [i, q] of parts.entries()) {
    const prev = parts[i - 1]?.slice(-60) ?? ''
    const next = parts[i + 1]?.slice(0, 40) ?? ''
    const older = parts[i - 2] ?? ''
    const sameSubject =
      (side.test(prev) || /年末調整|勤務先|ほかの所得|所得の合計/.test(prev)) &&
      !/他の人|夫の|妻の|別件|別の人|もう一つ|今度は/.test(prev + q)
    const ctx = (sameSubject && !skip.test(older) ? older.slice(-48) : '') + prev + q
    if (skip.test(q) || (skip.test(prev) && !pay.test(q) && !pension.test(q) && !donation.test(q))) continue
    const add = (id: string, hit: RegExp) => {
      const trigger = q.match(hit)?.[0]
      if (trigger && !found.has(id)) found.set(id, trigger)
    }
    const request = /申告/.test(q)
    const formal = procedure.test(q) || /(?:源泉徴収票|添付書類).{0,20}(?:紛失|なくした|入手|提出)/.test(ctx)
    const furusato = donation.test(q)
    const wantsDate =
      nationalDue.test(q) &&
      (!/納付期限|納期限/.test(q) || /申告期限|申告期間/.test(q)) &&
      timing.test(q) &&
      !/(?:住民税|[市区町村](?:・?県)?民税|個人事業税|固定資産税)(?:は|の|を|も|、)?(?:確定)?申告/.test(q) &&
      !/納税通知|予定納税|振替納税|還付金|年末調整の?(?:提出)?期限|住民税の?(?:申告|納付)?(?:期限|期間)|特例の?(?:申請)?期限|源泉所得税|源泉徴収税額/.test(
        q,
      )
    if (
      wantsDate &&
      (!formal ||
        /申告期間|申告期限|医療費控除(?:の|を受けるための)?確定申告書(?:は|の提出は|の提出期限は)(?:いつまで|何月何日)/.test(
          q,
        ))
    )
      add('fileday', nationalDue)
    const required = exempt.test(q)
    const returnList = list?.nationalOnly && dual.test(q)
    const local =
      !returnList &&
      town.test(q) &&
      (localAsk.test(q) ||
        (dual.test(q) &&
          /(?:所得税|住民税|民税).{0,24}申告/.test(q) &&
          !/(?:内訳|手取り|負担率|税率|いくら|税額|何円).{0,18}確定申告/.test(q)) ||
        (request &&
          !/普通徴収|特別徴収|どこに|通知書/.test(q) &&
          /副業|年金収入|副収入/.test(ctx) &&
          !/確定申告(?:済|し|を済|する場合)/.test(q)))
    if (
      local &&
      !formal &&
      (!timing.test(q) || required) &&
      !/申告(?:の)?(?:時期|手順)|納付|非課税証明|所得証明|保険料の|申告(書)?の提出が遅|徴収方法/.test(q)
    )
      add('townfile', town)
    const stop =
      furusato &&
      !/上限|いくらまで寄|寄(?:付|附)限度|自己負担|通知カード|申請(?:書|期限|方法|先)|いつまでに申請|変更届の|番号|返礼品/.test(
        q,
      ) &&
      (/ワンストップ|医療費控除|団体|市町村|自治体|市区町村|何(?:か|カ|ヶ|箇)所|寄附先|寄付先/.test(q) ||
        (request && required))
    if (stop) add('onestop', donation)
    const profit =
      side.test(ctx) &&
      /(?:必要)?経費|売上.{0,14}(?:所得(?!税)|利益|赤字)|売上(?:から|と).{0,9}いくら|赤字|損益通算|所得(?:の計算|を計算|はいくら)|雑所得(?:の金額|を計算)/.test(
        q,
      ) &&
      !/経費(?:に|とし|か|で落|として|の範囲)|申告書の|領収書|仕訳|経費(?:性|科目)|経費で[すし]|事業所得に|計上でき|経費になる/.test(
        q,
      )
    if (profit) add('sideprofit', /副業|雑所得|副収入|必要経費|経費|売上|所得|赤字/)
    const adjusting =
      !/確定申告.{0,8}(?:違い|異な|比較|何が違)|年末調整.{0,8}(?:違い|何が違)|年末調整と(?:扶養|保険|生命|医療|住宅)|(?:控除|所得控除).{0,16}年末調整(?:で|に)|年末調整(?:だけ|済み|をした|した|後)で/.test(
        q,
      ) &&
      /年末調整/.test(q) &&
      (!/年末調整(?:済|を済|後|して|をして|した|をした|された|されなかった給与|を受けた|で(?:既に|すでに|控除))/.test(
        q,
      ) ||
        /年末調整の?対象/.test(q)) &&
      !/年末調整(?:は|に|で|の)?(?:いつ|提出|方法|手続|時期|書類|還付|生命保険料|保険料|住宅|医療|扶養控除|配偶者|控除|定額減税)|必要書類|還付金|年末調整の?申告書|年末調整に?間に合/.test(
        q,
      )
    if (
      adjusting &&
      (!/年末調整は?$/.test(q) ||
        /年末調整の対象|給与|会社員|年収|転職|会社で|扶養控除等申告書|副業先|^年末調整は?$/.test(ctx)) &&
      (/年末調整(?:を|は|が|って|の|も)?(?:対象|要件|いくらまで|でき|してもら|しない|しなく|するの|受け|の対象|必要|要る|不要|される|し(?:てくれ|てもら)|どうなる|の可否|は$|$)|年末調整は副業先でもでき|いくらまで年末調整|年末調整.{0,8}(?:対象者|まで可能|対象か|対象です|対象になる)|転職.{0,12}年末調整$/.test(
        q,
      ) ||
        combine.test(q))
    )
      add('yearadjust', /年末調整/)
    const salary = pay.test(ctx) && (!nonPay.test(ctx) || /給与|会社員|勤務先/.test(ctx))
    const pens = pension.test(ctx) && !/遺族年金|障害年金|個人年金|年金保険料/.test(q)
    const bare = request && !local && !/年末調整|扶養控除等申告|青色申告|白色申告/.test(q) && (salary || pens)
    const ask =
      inc.test(q) ||
      bare ||
      (local &&
        dual.test(q) &&
        required &&
        request &&
        !/住民税(?:の)?申告先|住民税の?申告書|手続|方法|課税の違い|計算方法|申告方法/.test(q) &&
        /(?:所得税[・や、]住民税|住民税[・や、]所得税)(?:の|は|も)?申告/.test(q)) ||
      /20万円?ルール/.test(q)
    const returnAsCondition =
      /(?:確定申告|所得税の申告)(?:は|を)?(?:済|した|をした|して|する(?:場合|予定|と|なら|ので|ため)|しない(?:場合|と|ので|予定)|不要(?:です|だ|であ|なら|なので|のとき)|後)/.test(
        q,
      ) && !/申告(?:は|が)?(?:必要か|不要か|不要ですか|要否)/.test(q)
    if (
      !ask ||
      formal ||
      returnAsCondition ||
      (stop && !/年末調整と確定申告|確定申告の?要否|申告が必要かどうか|申告の義務/.test(q)) ||
      (local && !dual.test(q) && !/確定申告(?:の?要否|は必要|と住民税|も必要)/.test(q))
    )
      continue
    if (
      wantsDate &&
      !/要否|不要制度|申告(?:は|が)?(?:必要|不要|いる|しなきゃ|しなくて)|必要かどうか|申告の?(?:義務|要件)|年末調整と確定申告|必要なら|必要な場合/.test(
        q,
      )
    )
      continue
    if (
      /控除|納付|外国税額|住宅ローン|税額控除|確定申告で.{0,14}(?:受け|控除|適用|戻|減税)/.test(q) &&
      !required &&
      !/不要制度/.test(q)
    )
      continue
    const cue = /(?<!準)確定申告(?!書)|所得税|20万円?ルール|申告/
    if (pens) add('pensionfile', cue)
    if (
      (salary &&
        (!pens ||
          /会社員|年間給与|給与(?:の方|所得者|収入)|給与.*(?:不要制度|のとき)|給与と年金の両方/.test(ctx))) ||
      (!pens && !salary && pay.test(next) && /^(?:会社員|給与年収|給与収入|年収|サラリーマン)/.test(next))
    )
      add('payfile', cue)
  }
  return found
}
