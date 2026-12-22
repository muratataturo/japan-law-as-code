// A request for background is different from asking which side to use in
// a particular place. 車 in 自転車 is not a second road user.
const reasons = /理由|由来|なぜ|なんで|何故|どうして|いつから|いつごろ|なったの|歴史|決まったの/
const users = /歩行者(?!用|専用)|歩く人|(?:^|[「」、,。とでのは])人(?:は|も|が|を|の)|徒歩|歩いて/
const vehicles = /自動車|クルマ|(?<!転)(?<!停)(?<!駐)車(?:は|が|の|も|を|と)/
const walkingSide = /(?:右|左)(?:側|端)?(?:を?通|を?歩|側|端)|対面交通|人は右|車は左|向き合/
const otherContexts =
  /(?:左|右)(?:に|へ)曲が|先行車|前方の|前の車|先に行く|前を走る|自転車|原付|オートバイ|キックボード|バイク|車いす|車椅子|高速道路|電車|ホーム|行列|歩行者天国|エスカレーター|対面通行区間|片側交互|右折|左折|渋滞|通行止め|車線変更|追い?[抜越]|追い?[ぬこ]|損害賠償|事故|一方通行|私有地|敷地内|廊下|国によって|外国|欧州|イギリス|右側通行の国|英国|日本以外|アメリカ|国がある/
export const humanSide =
  /(?:^|[「、。?!]|けど|でも|道路では|道では)人(?:は|が|も)(?:車と違って)?(?:右|左)側通行/
export function explainDirection(part: string) {
  if (otherContexts.test(part) || !walkingSide.test(part)) return false
  if (/対面交通/.test(part) && /とは|意味|って何|どんな|なぜ|いつ/.test(part)) return true
  if (
    vehicles.test(part) &&
    !/違反|反則|罰金|標識|歩行者|駐車|追越|自動二輪|例外|緊急/.test(part) &&
    /(?:自動車|クルマ|車)(?:の通行|の原則)?(?:は|が|も|って|の)?(?:通常|基本的に|原則(?:として)?)?(?:道路の)?(?:左|右)(?:側通行|側を通|側を走)/.test(
      part,
    )
  )
    return true
  if (!reasons.test(part)) return false
  return (
    users.test(part) ||
    (vehicles.test(part) &&
      /左側通行|左を通|左側を通/.test(part) &&
      /歩行者|人は右|対面交通|歴史|制度|いつから|いつごろ/.test(part))
  )
}
