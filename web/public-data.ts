// WebKit can reject Response.json() with a DOMException named "SyntaxError".
// Parse the body explicitly so both readers distinguish bad JSON from I/O errors.
export async function readPublished(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch('./' + path, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
    cache: 'no-cache',
    redirect: 'error',
  })
  if (!response.ok) throw new Error('Cannot retrieve published data')
  return JSON.parse(await response.text()) as unknown
}
