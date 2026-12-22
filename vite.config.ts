import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execFileSync } from 'node:child_process'
import { engineId, consultId, evidenceId } from './scripts/engine-id.ts'
import { proofLines } from './scripts/proof-lines.ts'

const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
export default defineConfig({
  base: './',
  // Local proof builds, browser profiles and generated replay logs can be very large.
  server: {
    watch: { ignored: ['**/.local/**', '**/.lake/**', '**/test-results/**', '**/playwright-report/**'] },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/ },
            { name: 'sixth-records', test: /checks\/external\/sixth-observed\.jsonl/ },
            { name: 'provisions', test: /data\/provisions\.json$/ },
          ],
        },
      },
    },
  },
  plugins: [react()],
  define: {
    __EVIDENCE__: JSON.stringify(evidenceId),
    __ENGINE__: JSON.stringify(engineId),
    __CONSULT__: JSON.stringify(consultId),
    __COMMIT__: JSON.stringify(commit),
    __PROOF_LINES__: JSON.stringify(proofLines),
  },
})
