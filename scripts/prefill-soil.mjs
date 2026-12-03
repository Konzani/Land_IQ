#!/usr/bin/env node
/**
 * Pre-seed the soil cache.
 *
 * The soil route already reads a per-cell cache first, falls back to the live
 * provider, then to a stale cached reading. Filling that cache for the grid you
 * care about turns a live dependency into a local lookup: assessments become
 * instant, survive a provider outage, and stop hammering a public service.
 *
 * Usage:
 *   node scripts/prefill-soil.mjs --bbox=33.9,-4.7,41.9,5.0 --step=0.05
 *   node scripts/prefill-soil.mjs --bbox=... --step=0.05 --base=http://localhost:3000
 *
 * It calls the deployed /api/soil route rather than reimplementing the
 * derivation, so the cached payloads are exactly the ones the app would produce.
 * Keep the concurrency low: the upstream soil dataset is a public service.
 */

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .filter((a) => a.startsWith('--'))
    .map((a) => {
      const [k, ...rest] = a.slice(2).split('=')
      return [k, rest.join('=')]
    }),
)

const base = (args.base || 'https://terrafact.alethevis.org').replace(/\/+$/, '')
const step = Number(args.step || 0.05)
const concurrency = Math.max(1, Math.min(4, Number(args.concurrency || 2)))
const bbox = (args.bbox || '33.9,-4.7,41.9,5.0').split(',').map(Number)

if (bbox.length !== 4 || bbox.some((n) => !Number.isFinite(n))) {
  console.error('Bad --bbox. Expected minLon,minLat,maxLon,maxLat')
  process.exit(1)
}
if (!Number.isFinite(step) || step <= 0) {
  console.error('Bad --step. Expected a positive number of degrees, e.g. 0.05')
  process.exit(1)
}

const [minLon, minLat, maxLon, maxLat] = bbox
const cells = []
for (let lon = minLon; lon <= maxLon; lon += step) {
  for (let lat = minLat; lat <= maxLat; lat += step) {
    cells.push([Number(lon.toFixed(4)), Number(lat.toFixed(4))])
  }
}

console.log(`target ${base}`)
console.log(`grid ${((maxLon - minLon) / step + 1).toFixed(0)} x ${((maxLat - minLat) / step + 1).toFixed(0)} = ${cells.length} cells, step ${step} deg, concurrency ${concurrency}`)

let ok = 0
let unavailable = 0
let failed = 0
let index = 0
const started = Date.now()

async function fetchCell([lon, lat]) {
  const res = await fetch(`${base}/api/soil`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ points: [[lon, lat]] }),
    signal: AbortSignal.timeout(30_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const body = await res.json()
  if (body && body.available === false) return 'unavailable'
  return 'ok'
}

async function worker() {
  for (;;) {
    const i = index++
    if (i >= cells.length) return
    const cell = cells[i]
    try {
      const result = await fetchCell(cell)
      if (result === 'ok') ok += 1
      else unavailable += 1
    } catch {
      failed += 1
    }
    const done = ok + unavailable + failed
    if (done % 25 === 0 || done === cells.length) {
      const elapsed = Math.round((Date.now() - started) / 1000)
      console.log(`${done}/${cells.length}  cached ${ok}  unavailable ${unavailable}  failed ${failed}  ${elapsed}s`)
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, worker))
console.log('done', { cells: cells.length, ok, unavailable, failed })
if (unavailable === cells.length) {
  console.log('Every cell was unavailable: the soil provider is down. Run again when it recovers.')
}
