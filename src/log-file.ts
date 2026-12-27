// Count bytes on disk, including the final newline. Large compound exports
// retain all input values, evidence and hashes. Only JSON whitespace changes.
export const maxLogBytes = 5_000_000

export function jsonFile(data: unknown) {
  const pretty = JSON.stringify(data, null, 2) + '\n'
  if (new TextEncoder().encode(pretty).byteLength <= maxLogBytes) return pretty
  return JSON.stringify(data) + '\n'
}
