import { createHash } from 'node:crypto'

// Only the reviewed pages. Do not inherit future additions to the catalog.
export const taxGuidePages: ReadonlySet<string> = new Set(
  [
    'life/1001688/1028218/1002935',
    'life/1001688/1028218/1002936',
    'life/1001688/1028218/1002950',
    'life/1001689/1002958',
    'zei/1002291/1028110/1006248',
    'zei/1002291/1028110/1006253',
    'zei/1002291/1028111/1006244',
    'zei/1002291/1028112/1028113/1006241',
    'zei/1002291/1028112/1028113/1006251',
    'zei/1002291/1028112/1028113/1006252',
    'zei/1002291/1028112/1028114/1006231',
    'zei/1002291/1028112/1028114/1006242',
    'zei/1002291/1028115/1028117/1003138',
    'zei/1002291/1028115/1028118/1006270',
    'zei/1002291/1028115/1028119/1006265',
    'zei/1002291/1028115/1028119/1006266',
    'zei/1002291/1028115/1028119/1006274',
    'zei/1002291/1028120/1028121/1006236',
    'zei/1002291/1028120/1028121/1006239',
    'zei/1002291/1028120/1028121/1006246',
    'zei/1002291/1028120/1028121/1006247',
    'zei/1002291/1028120/1028121/1006258',
    'zei/1002291/1028120/1028121/1015362',
    'zei/1002291/1028120/1028122/1006249',
    'zei/1002291/1028123/1028124/1006233',
    'zei/1002291/1028123/1028124/1006234',
    'zei/1002291/1028123/1028124/1006243',
    'zei/1002291/1028123/1028124/1015363',
    'zei/1002291/1028123/1036097/1006238',
    'zei/1002291/1028128/1002283',
    'zei/1002291/1028128/1006255',
  ].map((id) => `https://www.city.hiroshima.lg.jp/faq/${id}.html`),
)

// Keep the wire hash as well. Treat an absent tag and exactly one observed
// terminal tag alike, preserving the preceding newline and the closing HTML.
export function taxGuideDigest(url: string, bytes: Buffer): string | undefined {
  if (!taxGuidePages.has(url)) return
  const html = bytes.toString('latin1')
  const tail =
    /\n<script type="text\/javascript" src="\/_Incapsula_Resource\?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=[1-4]&cb=\d{1,12}" async><\/script>(?=<\/body>\s*<\/html>\s*$)/
  const stable = html.split('/_Incapsula_Resource?').length === 2 ? html.replace(tail, '\n') : html
  return createHash('sha256').update(stable, 'latin1').digest('hex')
}
