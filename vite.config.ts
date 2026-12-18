import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execFileSync } from 'node:child_process'
import { engineId, consultId } from './scripts/engine-id.ts'
import { readFileSync } from 'node:fs'

const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const proofBody = readFileSync('proofs/JapanLaw.lean', 'utf8').split('\n')
const lines = Object.fromEntries(
  proofBody.flatMap((s, i) => {
    const name = s.match(/^theorem (\w+)/)?.[1]
    return name ? [[name, i + 1]] : []
  }),
)
export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/ },
            { name: 'provisions', test: /data\/provisions\.json$/ },
          ],
        },
      },
    },
  },
  plugins: [react()],
  define: {
    __ENGINE__: JSON.stringify(engineId),
    __CONSULT__: JSON.stringify(consultId),
    __COMMIT__: JSON.stringify(commit),
    __PROOF_LINES__: JSON.stringify(lines),
  },
})
