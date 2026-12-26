import { bonusCut, missingTerms, sideJobRestriction, thirdPartyLoss, wageCut } from './work-concerns.ts'
import { accidentRequests } from './accident.ts'
import type { EmploymentKey } from '../consult/employment-guides.ts'

// A short heading can name a procedure without supplying any of its inputs.
// Remove only conventional headings, politeness and recognised aliases.
// Keep restrictions, numbers, quoted examples and negation in the clause.
function subject(line: string) {
  return line
    .replace(/^(?:(?:すみません|相談です|質問です|教えてください|お聞きします|例えば)[、,:]*)/, '')
    .replace(/^(?:また|それと|あと|次に|続いて|あわせて|そして|ついでに)[、,:]*/, '')
    .replace(/(?:教えて(?:ください|下さい|ほしい|欲しい)?|知りたい|お願い(?:します)?)$/, '')
    .replace(/(?:詳しく|簡単に|わかりやすく|ですか|ですが|です|でしょうか)$/, '')
    .replace(/[、,]$/, '')
    .replace(/(?:について|に関して|とは|って(?:何|なに)?|のこと|の件|を|が|は|も)$/, '')
    .replace(
      /\((?:ボーナス|賞与|年次有給休暇|有給休暇|年休|パワハラ|パワーハラスメント|カスハラ|カスタマーハラスメント|競業避止義務|雇い?止め|残業|時間外労働)\)/g,
      '',
    )
    .replace(/(?:の(?:概要|基本|基礎|一般論|仕組み|注意点|考え方|ルール)|全般)$/, '')
}
const workplace = /^(?:(?:勤務先|職場|会社|バイト先|勤め先|仕事)(?:での|の|からの|で|に|が|を)?)/
const ignore =
  /^(?:.*(?:は|を|に|も)(?:無関係|不要|聞いていない|聞いていません|要らない|いらない|関係ない|除外|除いて|除く|別です|ではなく|じゃなく|抜き)|.*(?:わけでは(?:な|ありま)|質問はありませ|研修資料|翻訳して|を英訳|という言葉|という語|の翻訳|の読み方|の例文|の意味では))/
const specialist =
  /外国法|海外勤務|外国の法律|国外で|海外の会社|国家公務員|地方公務員|自衛官|海外で働|外国で働|日本以外/

// Preserve the complete question for facts, guide records and other domains.
// Extra headings are only evidence of intent, never independent user sessions.
const heading =
  /^(?:職場(?:で|の)|勤務先(?:で|の)|会社(?:で|の)|給与年収|年収|所得税|手取り|給料|給与|賃金|未払|雇用保険|加入漏れ|労働契約|雇用契約|就職時|休憩室|時間外(?:勤務|労働)|パワー?ハラ|カス(?:タマー)?ハラ|労働条件|雇い?止め|有期雇用|定期健診|定期健康診断|健康診断|パート|出向|転籍|配置転換|派遣|退職|賞与|ボーナス|解雇|産前|産休|育休|育児|競業|残業代)/
const payItem = /賞与|ボーナス|退職金|退職手当/
const activePayment = /支給され|未払|不払|もらえ|出な|出ま|払われ|請求|支払義務|支給義務|支給条件/
const fiscal =
  /(?:年収|額面|所得|手取り|税金|税額|所得税|住民税|課税|確定申告|年末調整|税率|源泉|控除|保険料)/
function headings(line: string) {
  if (
    !/[とや、,・]/.test(line) ||
    ignore.test(line) ||
    /[「『]|を含|を除|対象外|以外|ではない|じゃない|に対する|算定基礎|時効|支払報告書|支払届|営業|利息|遺族|相続|給付基礎|違約金|(?:会社|勤務先|給料)と(?:の|は|して)|(?:違い|との比較)だけ/.test(
      line,
    )
  )
    return []
  const terms: string[] = []
  let start = 0
  for (const m of line.matchAll(/(?:、?それと|と、?|、|,|・|や)(?:あと|あわせて)?/g)) {
    const at = m.index! + m[0].length
    if (!heading.test(line.slice(at))) continue
    terms.push(line.slice(start, m.index))
    start = at
  }
  if (!start) return []
  terms.push(line.slice(start))
  if (terms.length > 8 || terms.some((t) => !t || t.length > 88 || !heading.test(t))) return []
  // "賞与と退職金の税金" shares a tax goal. An independent question
  // about an unpaid award has its own predicate and can still be answered.
  return terms.filter(
    (t) =>
      !(fiscal.test(line) && payItem.test(t) && !activePayment.test(t)) &&
      !/^(?:出向|転籍|配置転換|産休|育休)$/.test(t) &&
      !(
        /^(?:パワハラ|カスハラ|パワーハラスメント|カスタマーハラスメント)$/.test(t) &&
        /相談窓口|相談先|会社の対策|記録|違いだけ/.test(line)
      ),
  )
}

export function staffRequests(text: string) {
  const guides = new Set<EmploymentKey>()
  const rules = new Map<string, string>()
  const omit = new Set<string>()
  const result = { guides, rules, omit, pension: false, harassment: false }
  if (text.length > 300 || specialist.test(text)) return result
  const q = text.normalize('NFKC').replace(/\s/g, '')
  if (
    !/副業|兼業|掛け持ち|かけもち|ダブルワーク|仕事の?内容|業務の?内容|勤務地|就業場所|得意先|取引先|破損|壊し|求償|労|働|契約|求人|募集|解雇|クビ|退職|離職|辞め|やめ|雇|給|金|手当|賃|天引|残業|時間外|出産|産休|育休|ハラ|嫌がらせ|いじめ|休憩室|休養室|パート|転籍|配置転換|配転|出向|派遣|賞与|ボーナス|競業|競合|同業|弁償|損害|賠償|修理費|全額負担|未払い|就業規則|顧客|客から|産前|育児/.test(
      q,
    )
  )
    return result
  const lines = q.split(/[。!?;]+/).filter(Boolean)
  for (const [i, raw] of [...lines, ...lines.flatMap(headings)].entries()) {
    if (!raw || ignore.test(raw)) continue
    const line = subject(raw)
    // Only a directly adjoining, subjectless follow-up may provide the goal.
    const next = lines[i + 1] || ''
    const related =
      /^(?:それ|この変更|労働者|本人|私|同意|承諾|いきなり|突然|拒否)/.test(next) &&
      /承諾|合意|同意|納得|不利益|拒否/.test(next)
    if (wageCut(related && !ignore.test(next) ? raw + next : raw)) guides.add('terms-worse')
    if (bonusCut(raw)) guides.add('award-terms')
    if (missingTerms(raw)) guides.add('job-terms')
    const previous = i < lines.length ? (lines[i - 1] ?? '') : ''
    const requestBefore =
      /(?:会社|勤務先|上司|職場)から.{0,10}(?:損害賠償|弁償|求償).{0,7}(?:求め|請求|言われ)/.test(previous)
    const accident =
      requestBefore && !ignore.test(previous) && /(?:勤務|営業|配送|業務|仕事|配達)中/.test(raw)
        ? previous + raw
        : raw
    if (thirdPartyLoss(accident, ignore.test(next) ? '' : next)) guides.add('staff-loss')
    if (sideJobRestriction(raw)) {
      guides.add('side-work')
      if (!/何人|人数|常時|人以上|作成義務|労基署|監督署/.test(q)) omit.add('regulations')
    }
    const follow =
      /^(?:その場合[、,]?|この場合[、,]?)?(?:全額|一部|弁償|賠償|修理費|派遣(?:元|先)(?:に|ですか|と)|どちらに|どっちに)/.test(
        next,
      ) &&
      !ignore.test(next) &&
      !/別の|別件|別会社|自分の|事故|個人の|取引先|保険会社|学校/.test(next)
        ? next
        : ''
    const part = line.replace(workplace, '')
    const add = (id: string, anchor: RegExp) => {
      if (!rules.has(id)) rules.set(id, line.match(anchor)?.[0] || line)
    }
    if (
      /雇用保険/.test(part) &&
      /厚生年金/.test(part) &&
      /(?:パート|アルバイト|短時間労働者|バイト)/.test(part) &&
      /加入(?:の)?(?:条件|要件|基準)|適用(?:の)?(?:条件|要件|基準)|入れますか|加入でき|加入の対象/.test(
        part,
      ) &&
      !/控除|天引き|免除|金額|届出|資格喪失|証明|率|記録/.test(part)
    ) {
      result.pension = true
      add('jobcover', /雇用保険/)
    }
    if (
      /^(?:労働|雇用)契約(?:の?(?:締結時|締結|内容|手続き?)|を(?:結ぶ|締結する|交わす)(?:とき|時|際|にあたって|前|には)?|書(?:の確認)?|するとき|時)?$/.test(
        part,
      ) ||
      /^(?:入社|就職|採用)(?:時|するとき|の際)(?:の|に)(?:(?:雇用|労働)契約|労働条件|契約書)(?:の確認)?$/.test(
        part,
      ) ||
      (/(?:求人(?:票|情報|広告|内容)?|募集(?:時|要項|内容)|面接の説明).{0,18}(?:違(?:う|い|って|った)|異な|話が違|相違|通りでない|食い違|嘘)/.test(
        part,
      ) &&
        !/履歴書|説明義務|(?:求人(?:広告|情報|票)?)[とや、](?:求人|募集|職務経歴書)|書き方|記入|掲載料|職種コード/.test(
          part,
        ))
    )
      guides.add('job-terms')
    if (
      /^(?:賃金|給与|給料)(?:の?支払(?:い)?(?:の)?)?の?(?:5|五|基本)(?:大)?原則$|^(?:賃金|給与|給料)(?:の)?(?:支払い?方|支払い?の方法|支払い?原則)$/.test(
        part,
      )
    )
      guides.add('pay-method')
    if (
      /^(?:(?:給料日なのに)?(?:賃金|給料|給与)(?:の|が|を)?(?:(?:支)?払われません|払ってもらえ(?:ない|ません)|出ない|振り込まれなかった|未払[い分]?|不払い?|遅配|払われ(?:てい)?な(?:い|かった)|支払われ(?:てい)?な(?:い|かった))|(?:未払[い分]?|不払い?)の?(?:賃金|給料|給与)|(?:支払われない|払われない)(?:賃金|給料|給与))(?:(?:が|の|は)?(?:ある|あった|発生した|続いている|とき|時|場合|です|だった|なら|で困っている|で困っています|どうする|どうしたらいい|相談先|に困っています))*$/.test(
        part,
      )
    )
      guides.add('labor-hotline')
    if (
      /^(?:(?:給料|給与|賃金)(?:から|より)?(?:の|で|を)?(?:差し引き|差引き|天引き|控除)(?:[・やと](?:控除|天引き))?|賃金控除)(?:の原則)?$/.test(
        part,
      )
    )
      add('paydeduct', /天引き|差し?引き|控除/)
    if (/^(?:時間外(?:の)?(?:勤務|労働|労務)|法定時間外労働)(?:の?(?:規制|原則))?$/.test(part))
      add('overtime', /時間外/)
    if (
      /^(?:退職させてもらえない|退職を拒否された|退職を拒否されました)$|^(?:退職|辞職)(?:を)?したい(?:のに|が|けど|けれど)(?:できない|させて(?:くれない|もらえない)|認められない|(?:辞|や)められない)(?:とき|時|場合|なら)?$|^(?:(?:辞|や)めたい(?:のに|が|けど|けれど)(?:(?:辞|や)められない|(?:辞|や)めさせて(?:もらえない|くれません|くれない))|退職を認めてくれない)$/.test(
        part,
      )
    )
      guides.add('own-resignation')
    if (
      /^(?:(?:突然|いきなり|急に)?(?:解雇された|解雇されました|解雇を受けた|解雇を告げられた|クビにされた|解雇)(?:とき|時|際|場合|ら|後|の有効性|の効力|への対応|の対応)?|不当解雇)$/.test(
        part,
      )
    )
      guides.add('dismissal-validity')
    if (
      /(?:有給休暇|年次有給休暇|有給|有休|年休)を?(?:消化|取得)して(?:から)?(?:退職|辞め)|(?:退職|辞める|やめる|退社)(?:日|時|直前|の際|まで|前|のとき|にあたって|するとき|する前|後)?(?:まで)?(?:の|に|、)?(?:残った|残りの)?(?:有給休暇|年次有給休暇|有給|年休|有休)(?:の|を|は|が)?(?:取得|消化|使用|使いた|取りたい|取れる|使える|消化でき|申請)?/.test(
        part,
      ) &&
      !/買[い取]|何日|付与|繰越|繰り越|手当|賃金|計算|給付/.test(part)
    ) {
      guides.add('leave-timing')
      if (!/何日|付与|入社|週\d|勤続/.test(q)) omit.add('leave')
    }
    if (
      /^(?:(?:有期|期間の定め.{0,4})(?:雇用|労働)?契約.{0,15}(?:更新拒(?:否|絶)|更新しない|満了時のトラブル|終了に伴うトラブル)|(?:有期雇用|契約社員|パート|アルバイト|有期契約)(?:の|で)?(?:雇い?止め|更新拒(?:否|絶))|雇い?止め)(?:された|にあった|の対応|のトラブル|されたとき)?$/.test(
        part,
      )
    ) {
      guides.add('work-renewal')
      guides.add('renewal-notice')
      if (!/通算|無期|転換|何年|更新回数/.test(q)) omit.add('conversion')
    }
    if (/^(?:パワー?ハラスメント|パワハラ)(?:の?(?:定義|意味|基準|判断基準))?$/.test(part))
      add('powercheck', /パワ/)
    if (
      /^(?:カスタマーハラスメント|カスハラ|顧客の迷惑行為|客からの嫌がらせ)(?:の?(?:定義|意味|判断基準))?$/.test(
        part,
      )
    )
      add('customercheck', /カスタマー|カスハラ|顧客|客/)
    if (
      line !== part &&
      /^(?:ハラスメント|いじめ|嫌がらせ|いじめ[・やと]嫌がらせ)(?:への対応|の相談先)?$/.test(part)
    ) {
      guides.add('labor-desk')
      result.harassment = true
    }
    if (
      /^(?:産前産後(?:の)?休(?:業|暇)|産休|出産(?:休業|休暇)?)(?:と|や|・|、|に伴う)(?:育児(?:のための|の)?休(?:業|暇)|育休|子育てのための休業)$|^(?:育休|育児休業)(?:と|や|・|、)(?:産前産後休業|産休)$/.test(
        part,
      )
    ) {
      add('prenatal', /出産|産休|産前/)
      add('postpartum', /出産|産休|産前/)
      add('parententry', /育児|育休|子育て/)
    }
    if (part === '休憩室') add('restspace', /休憩室/)
    if (part === '休養室' && workplace.test(line)) add('liespace', /休養室/)

    const wages =
      /手取|税金|所得税|住民税|扶養|保険料|源泉|相続|倒産|破産|立替払|差押|差し押さ|時効|平均賃金|最低賃金|不動産|確定申告|年収/.test(
        part,
      )
    if (
      /労働条件|雇用条件|雇用契約|労働契約|基本給|給与|賃金|就業規則|給料/.test(line) &&
      !/シフト|契約更新|転籍|最低賃金|労働条件通知書の|助成金|派遣先|給与所得|労働条件明示/.test(part) &&
      (/不利益(?:な)?変更|一方的.{0,14}(?:変[更えわ]|引き?下げ|下げ|減[額給ら])|(?:勝手に|無断で|同意なく|同意なし[にで]|合意なく|相談なし[にで]).{0,12}(?:変[更えわ]|引き?下げ|下げ|減[額給ら])|(?:変更|下げ|減額).{0,8}(?:同意|合意|拒否)/.test(
        line,
      ) ||
        /^(?:(?:労働|雇用)条件|労働契約)(?:の)?(?:一方的な?)?変更(?:をされた(?:とき|ら)?)?$/.test(part) ||
        /(?:就業規則).{0,9}(?:賃金|給料|給与).{0,8}(?:カット|減|下げ)/.test(line))
    )
      guides.add('terms-worse')
    if (!wages) {
      const money =
        /(?:支給|支払[いわ日]|払[ういわっ]|受[け取]|もら|貰|出|くれ|請求|不支給|未払|権利|義務|必[要須]|ある|ない|もらえる|決ま|規程|規則|条件)/
      for (const [term, key] of [
        [/賞与|ボーナス/, 'award-terms'],
        [/退職金|退職手当/, 'retire-terms'],
      ] as const) {
        const found = part.match(term)
        if (
          !found ||
          (key === 'award-terms' &&
            /(?:減額|カット|引き?下げ)(?:を|は)?(?:しない|なかった|しません|されていない)/.test(part)) ||
          /死亡|遺族|カード|ローン|ボーナス払い|チャンス|スロット|パチンコ|申告書|支払届|支払報告|支給届|課税|仕入れ|減税|控除額|労働保険料|ゲーム|ポイント|宝くじ|投資|ボーナスステージ|ボーナス確率|児童手当|公務員|企業年金|退職手当等申告書/.test(
            line,
          )
        )
          continue
        if (
          part === found[0] ||
          money.test(part.slice(found.index! + found[0].length)) ||
          /未払い?の?|不払い?の?|出ない|出なかった|払われない|支給されない/.test(part.slice(0, found.index))
        )
          guides.add(key)
      }
    }
    if (
      !/(?:どこ|どちら|誰|だれ)(?:に|へ|で)(?:相談|連絡)|^.{0,32}相談窓口/.test(q) &&
      /配(置転換|転命令)|在籍出向|出向(?!く|い|か|き|け|日|[地先]の住所)|転籍/.test(line) &&
      !/本籍|戸籍|転籍届|筆頭者|転出届|転校|学校|入管|在留|国籍|特別徴収|国保|健康保険|雇用保険|労災|厚生年金|派遣|出向料|税務/.test(
        line,
      ) &&
      /会社|職場|勤務|社員|仕事|雇用|労働|配置転換|配転命令|出向|在籍|グループ|関連企業|他社/.test(line) &&
      (/(?:命令|言われ|命じ|拒|嫌|同意|承諾|断|違[いう]|比較|強制|変更|有効|承認|提示|従う|義務|無効|しても|できる)/.test(
        line,
      ) ||
        /^(?:在籍出向|出向|配置転換|配転命令|転籍)(?:[・とや、/](?:在籍出向|出向|配置転換|配転|転籍))*$/.test(
          part,
        ))
    )
      guides.add('staff-move')
    if (
      ((/競業避止|競業を?禁止|競合他社|同業他社|競合(?:企業|会社)/.test(line) &&
        /契約|誓約|転職|退職|就職|就業|制限|禁[じ止]|入社|勤務|働|有効|無効|強制|サイン|在職中/.test(line)) ||
        /^競業(?:避止|禁止)(?:義務|契約|条項)?$/.test(part)) &&
      !/委託|請負|企業間|役員|会社法|取締役|提携|買収|事業譲渡|個人事業主|フリーランス|営業譲渡|フランチャイズ/.test(
        line,
      )
    )
      guides.add('work-competition')
    const harm =
      /弁償|賠償|損害|修理費|全額負担/.test(line + follow) &&
      /従業員|社員|勤務先|上司|仕事|バイト|会社|業務中/.test(line)
    if (
      harm &&
      /(?:会社|勤務先|職場|バイト先)(?:に|の)(?:大きな)?損害|仕事の(?:失敗|ミス)|(?:会社|バイト先|職場|勤務先)の(?:車|備品|パソコン|商品)|(?:勤務|業務)中.{0,8}(?:壊し|ミス|失敗|破損)|会社から.{0,15}(?:損害賠償|弁償)/.test(
        line,
      ) &&
      !/車両保険|当てられ|傷つけられ|壊された|衝突|ぶつけられ|交通事故|自賠責|工事|委託|請負|取引先|従業員のけが|賃貸|契約書の書き方|業務委託|違約金|入社前|罰金|パワハラ|セクハラ|ハラスメント|退職したら/.test(
        line,
      )
    )
      guides.add('staff-loss')
    const injury = /労災(?:保険)?|労働災害/.test(line)
    const temp = /派遣/.test(line)
    if (
      injury &&
      !/通勤|出勤|帰宅|帰り道|寄り道|交通事故|労災の請求|死傷病|補償給付|労災保険料/.test(q) &&
      /^(?:労災(?:保険)?|労働災害)(?:の?(?:制度|手続き?))?$/.test(part)
    )
      guides.add('injury-start')
    if (
      injury &&
      (temp || !accidentRequests(q).has('accassist')) &&
      /協力し|非協力|申請してくれな|認めてくれない|書いてくれな|証明し(?:てくれ)?ない|会社が断|手続き?をしない/.test(
        line,
      )
    )
      guides.add(temp ? 'temp-injury' : 'injury-start')
    if (
      temp &&
      injury &&
      (/(?:どこ|どっち|どちら|連絡|報告|手続|責任|担当|どうすれば|どうしたら|派遣元か|申請先|労災に遭)/.test(
        line + follow,
      ) ||
        /^派遣(?:社員|スタッフ|労働者|先|元|の人|の仕事)?(?:の|での)?労災(?:保険)?$/.test(part))
    )
      guides.add('temp-injury')
    if (
      temp &&
      (/派遣(?:社員|スタッフ|労働者)ができない(?:仕事|業務)|派遣(?:の|が|を)?(?:禁[止じ]|ダメ|不可|できない|してはいけない|してはならない|では働けない|適用除外)|派遣.{0,8}(?:禁止業務|除外業務|認められない業務|どんな業務が禁止)|(?:禁止|除外).{0,5}(?:されている|の)派遣/.test(
        part,
      ) ||
        (/港湾運送|建設(?:現場|工事|業務)|警備(?:業務|の仕事)|病院での医療|医療関係業務/.test(part) &&
          /可能|働ける|大丈夫|できる|良い|いいの|禁止|例外/.test(part))) &&
      !/日雇|短期派遣|期間制限|二重派遣|紹介料|出向|海外派遣|自衛隊|兵士|軍隊|派遣会社を設立/.test(line)
    )
      guides.add('temp-bar')
  }
  return result
}
