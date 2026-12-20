import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { verifyGuide } from '../src/guide-record.ts'
import { verifyArticle } from '../src/article-record.ts'
import { parseVolume, volumePath } from '../src/law-volume.ts'
const file = process.argv[2]
if (!file) throw Error('条文の参照記録のJSONファイルを指定してください。')
const data = readFileSync(file === '-' ? 0 : file)
if (data.length > 8_000_000) throw Error('ファイルが大きすぎます。')
const raw = JSON.parse(data.toString('utf8'))
const guide = raw?.format === 'jp-law-guide/v1'
const ok = await (guide ? verifyGuide : verifyArticle)(raw, async (v) => {
  const bytes = readFileSync(volumePath(v))
  if (createHash('sha256').update(bytes).digest('hex') !== v.sha256)
    throw Error('保存した法令本文に差があります。')
  return parseVolume(bytes.toString('utf8'))
})
if (!ok) throw Error('参照記録をこの版の条文で再現できません。')
console.log(
  guide
    ? '案内文、資料情報と収録した根拠条文が一致しました。'
    : '条文の版、参照位置と本文がすべて一致しました。',
)
