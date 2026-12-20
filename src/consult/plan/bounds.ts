// A topic word can describe context rather than the user's request. Only start
// an intake when its questions can actually resolve the requested issue.
type Boundary = { purpose: RegExp; elsewhere: RegExp; message: string }
const paperwork =
  /申告書|申請書|明細書|証明書|源泉徴収票|源泉徴収義務|支払調書|調査票|個人番号|マイナンバー|添付書類|必要書類|手続(?:き)?方法|提出(?:先|方法)|記載|書き方|記入|届出先|登録方法/
const valuation =
  /評価(?:額|方法|基準|時点|する|し|でき|され|の方法)|時価|純資産価額|路線価|宅地等|土地の価額|資産の価額|課税価格に?算入/
const relief =
  /納税猶予|(?:の|に係る|について)(?:税額)?(?:軽減|特例|減免|免除)|特例の(?:適用|対象|要件)|小規模宅地|(?:農地|事業承継)等?|非課税(?:の|枠|に|とな|財産|とし)|控除(?:を)?(?:でき|の対象|の適用|を適用)|(?:控除|加算)の規定|相続時精算課税|繰り?越す|外国税額/
const taxProcess =
  /源泉徴収|還付(?:金|申告|され)|納付(?:期限|方法|先)|申告(?:先|期限|方法)|税法上|消費税(?:では?|について|の取扱)|税務上|課税関係|課税対象|課税上|課税されるか|猶予期限|取得費加算|譲渡所得|特別徴収|天引き.{0,12}(?:変更|やめ|止め)/
const taxes =
  '税務手続・財産の評価・特例の適用は個別に確認してください。ここでは条件を確認できた税額の計算を扱います。'
const procedure = '書類や申請手続の判断は扱っていません。期限や年齢など、確かめたい条件を指定してください。'
function any(...patterns: RegExp[]) {
  return new RegExp(patterns.map((r) => '(?:' + r.source + ')').join('|'))
}
const fileOrRelief = any(paperwork, valuation, relief, taxProcess)
const timeOfBirth = /何歳|何才|年齢|未満|才から|歳から|何年生|何年生まれ|いつから|適齢/
const election: Boundary = {
  purpose: any(timeOfBirth, /選挙権|被選挙権|誕生日|投票できる年/),
  elsewhere: /期日前投票|不在者投票|投票(?:率|場所|時間|方法|手続|の仕方)|開票|供託金|公示日|選挙運動/,
  message: '投票の場所や手続、期日前投票の期間は扱っていません。選挙に関する年齢の要件を確認できます。',
}
const limits: Record<string, Boundary> = {
  estate: {
    purpose:
      /相続税の?総額|相続税(?:額)?(?:は|が|を)?(?:いくら|何円|計算|試算|どのくらい)|課税遺産総額.{0,10}[0-9億万]/,
    elsewhere: any(fileOrRelief, /相続税法(?:第)?(?!16条|15条)\d+条|控除の可否|債務控除/),
    message: taxes,
  },
  allowance: {
    purpose: /相続税の?基礎控除|遺産に係る基礎控除|遺産の基礎控除|法定相続人の数/,
    elsewhere: any(paperwork, /所得税の?基礎控除|住民税の?基礎控除|贈与税の?基礎控除|精算課税|基礎控除申告/),
    message: taxes,
  },
  gift: {
    purpose:
      /贈与税(?:額)?(?:は|を|が|の)?(?:いくら|何円|計算|試算|どのくらい|税率)|暦年課税(?:の税額|で計算)/,
    elsewhere: any(fileOrRelief, /贈与税の配偶者控除|住宅取得等資金/),
    message: taxes,
  },
  income: {
    purpose:
      /所得税(?:額)?(?:は|が|を|の)?(?:いくら|計算|試算|税率|何円|どのくらい)|課税所得(?:金額)?(?:が|は|:)?[0-9億万]|累進税率|所得税法(?:第)?89条/,
    elsewhere: any(
      fileOrRelief,
      /所得税法(?:第)?(?!89条)\d+条|給与所得の範囲|所得区分|税の?取扱|適用対象者|優遇制度|所得(?:です|になります)か/,
    ),
    message: taxes,
  },
  salary: {
    purpose:
      /(?:年収|年俸|年間の?給与).{0,21}(?:手取り|いくら(?:残|引)|税金|税額|住民税|所得税)|(?:給料|給与)(?:から|の)(?:手取り|税額)/,
    elsewhere: any(fileOrRelief, /法人税法|年末調整(?:の手続|の結果|の対象)/),
    message: taxes,
  },
  inheritance: {
    purpose:
      /法定相続分|相続分(?:は|が|を|の)?(?:いくら|何|どの|計算)|遺産.{0,10}(?:割合|取り分|どう分け)|相続の割合|何分の/,
    elsewhere: any(
      paperwork,
      valuation,
      /合併|倒産|承認申請|国庫帰属|届出|登記|遺産分割(?:協議|のやり直し)|共有物|代襲相続人に?と?な(?:る|り)|相続人(?:ですか|になりますか)/,
    ),
    message:
      '法定相続分の計算には、相続する人の範囲を先に確認する必要があります。登記・財産評価・相続人の認定はこの計算には含みません。',
  },
  land: {
    purpose: /借地(?:権|契約)?.{0,8}(?:何年|期間|更新)|土地.{0,10}何年/,
    elsewhere: any(paperwork, valuation, relief),
    message: '借地の契約期間を扱います。土地の評価や税務手続は対象外です。',
  },
  building: {
    purpose: /借家|契約期間|更新期間|賃貸.{0,10}何年/,
    elsewhere: any(paperwork, valuation, relief),
    message: '建物の賃貸借の期間を扱います。建物の評価や税務手続は対象外です。',
  },
  interest: {
    purpose: /利息の上限|上限(?:金利|利率)|利息制限法(?:第)?1条|年利.{0,11}(?:超え|違法|合法|大丈夫)/,
    elsewhere: any(paperwork, taxProcess, /損金|寄附金|経費|利子所得|配賦|返還請求|時効|の会計処理|過払/),
    message: '貸付利息の上限を確認できます。会計・税務上の扱いや過払い金の返還は対象外です。',
  },
  stock: {
    purpose: /決議要件|決議の成立|可決|何票|定足数|賛成|出席の?割合|議決権の割合/,
    elsewhere: any(
      paperwork,
      taxProcess,
      /役員給与|損金|同族会社|株主(?:の)?名簿|株主(?:の)?リスト|個人情報|警備|議事録|招集/,
    ),
    message: '株主総会については決議の人数・議決権の条件を扱います。税務や個人情報の扱いは判定できません。',
  },
  break: {
    purpose: /何分|最低時間|何時間|長さ|必要な休憩時間/,
    elsewhere: /外出|許可制|離席|賃金の?支払|休憩(?:中|時間中).{0,10}(?:喫煙|飲酒|スマホ|事故|けが|怪我)/,
    message: '休憩時間の長さを確認できます。外出の許可や休憩中の行動については個別確認が必要です。',
  },
  leave: {
    purpose: /(?:年休|有給|有休).{0,15}(?:何日|何回|もらえる|つきます|付く|付与日数|日数を)|比例付与/,
    elsewhere:
      /休暇扱い|休[暇日]と?して(?:扱|処理)|(?:一斉|年度で|個別に|ごとに)管理|管理簿|買い?取|時季変更権|年休の理由|休[暇日]の申請方法|時効|退職(?:時|前)の消化/,
    message: '年休の付与日数を確認できます。休暇扱いにできるか、会社での管理方法などは別途確認してください。',
  },
  designation: {
    purpose: /あと何日|残り(?:の|は)?何日|何日(?:取|指定|必要)|義務(?:がある|の対象)/,
    elsewhere: /管理簿|年度で管理|ごとに管理|年度単位/,
    message: '年5日取得に対する不足日数を確認できます。基準日の統一や管理方法の判断は扱っていません。',
  },
  notice: {
    purpose: /予告手当|何日前|何日分|手当の計算|解雇予告(?:の|は)?(?:期間|日数)/,
    elsewhere: /理由|正当性|正当か|有効|無効|不当解雇|撤回|争える|解雇してい(?:い|る)|解雇できる/,
    message: '解雇の有効性や理由の判断は扱っていません。解雇予告の日数と手当を確認できます。',
  },
  registry: {
    purpose: /(?:出生届|死亡届).{0,11}(?:期限|何日|いつまで)|届出期限/,
    elsewhere: any(paperwork, /在留資格|中長期在留|出す順|手続の順|どちら.{0,8}先|手続き?を先/),
    message: procedure,
  },
  election,
  minor: {
    purpose: /親(?:権者|の)?.{0,6}(?:同意|承諾|許可)|契約.{0,6}(?:一人|ひとり)|未成年者取消/,
    elsewhere: /容器|商品名|表示|デザイン|誤飲|誤って購入|酒類|たばこ|誇大広告/,
    message: '未成年者の契約と法定代理人の同意について確認できます。商品の表示・広告の規制は対象外です。',
  },
  marriage: {
    purpose: any(timeOfBirth, /結婚できる|婚姻できる|入籍できる/),
    elsewhere: any(
      paperwork,
      /結婚(?:した(?!い|り)|しま(?:した|して)|して(?:から|年|い|お)|後|を機に)|婚姻(?:後|届|中|期間)|年金|配偶者控除|扶養(?:家族|親族|控除)|在留|夫婦別姓|戸籍|苗字|名字|改姓|離婚/,
    ),
    message: '婚姻年齢を確認するテーマです。結婚に伴う年金・税金や氏名変更などの手続は別途確認してください。',
  },
}
// When two independent requests appear together, keep the one we can resolve.
export function outsidePurpose(text: string, id: string) {
  const guard = limits[id]
  if (!Object.hasOwn(limits, id) || !guard.elsewhere.test(text)) return
  const separate = text.split(
    /[。!?;]|それと|それから|、(?:また|あと|一方)|(?<=(?:何日|何分|いくら|年齢|総額|期間|税率|金額|いつまで|手取り|差引額|税金|日数|の計算|の試算))(?:と|や|、|も)/,
  )
  const remove = !separate.some((x) => guard.purpose.test(x) && !guard.elsewhere.test(x))
  return { remove, message: guard.message }
}
