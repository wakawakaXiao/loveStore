import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'

const worker = `export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request)
    const url = new URL(request.url)

    if (response.status === 404 && !url.pathname.includes('.')) {
      return env.ASSETS.fetch(new Request(new URL('/index.html', url), request))
    }

    return response
  },
}
`

const distDirectory = new URL('../dist/', import.meta.url)
const retainedEntries = new Set(['.openai', 'client', 'server'])

for (const entry of await readdir(distDirectory)) {
  if (!retainedEntries.has(entry)) {
    await rm(new URL(`../dist/${entry}`, import.meta.url), { recursive: true, force: true })
  }
}

await mkdir(new URL('../dist/server/', import.meta.url), { recursive: true })
await writeFile(new URL('../dist/server/index.js', import.meta.url), worker)
