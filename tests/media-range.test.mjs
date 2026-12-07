import assert from "node:assert/strict"
import test from "node:test"

import { parseRange, serveMedia } from "../infra/media-range.js"

const bytes = new Uint8Array(Array.from({ length: 100 }, (_, index) => index))
const assets = {
  fetch: async (request) => {
    const { pathname } = new URL(typeof request === "string" ? request : request.url)
    if (pathname !== "/media/demo-v1.0.0.mp4") return new Response("missing", { status: 404 })
    return new Response(bytes, { headers: { "Content-Type": "video/mp4", ETag: '"abc"' } })
  },
}

const get = (headers = {}, method = "GET", path = "/media/demo-v1.0.0.mp4") =>
  serveMedia(new Request(`https://omarchyqol.com${path}`, { method, headers }), assets)

test("parses explicit, open and suffix ranges", () => {
  assert.deepEqual(parseRange("bytes=0-9", 100), { start: 0, end: 9 })
  assert.deepEqual(parseRange("bytes=90-", 100), { start: 90, end: 99 })
  assert.deepEqual(parseRange("bytes=-10", 100), { start: 90, end: 99 })
  assert.deepEqual(parseRange("bytes=95-500", 100), { start: 95, end: 99 })
  assert.equal(parseRange(null, 100), null)
  assert.equal(parseRange("bytes=0-1,5-6", 100), null)
  assert.equal(parseRange("bytes=100-", 100), "unsatisfiable")
  assert.equal(parseRange("bytes=9-3", 100), "unsatisfiable")
})

test("serves a byte range as 206 with matching headers", async () => {
  const response = await get({ Range: "bytes=10-19" })

  assert.equal(response.status, 206)
  assert.equal(response.headers.get("content-range"), "bytes 10-19/100")
  assert.equal(response.headers.get("content-length"), "10")
  assert.equal(response.headers.get("accept-ranges"), "bytes")
  assert.equal(response.headers.get("content-type"), "video/mp4")
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [10, 11, 12, 13, 14, 15, 16, 17, 18, 19])
})

test("serves the whole file with range support advertised", async () => {
  const response = await get()

  assert.equal(response.status, 200)
  assert.equal(response.headers.get("accept-ranges"), "bytes")
  assert.equal(response.headers.get("cache-control"), "public, max-age=31536000, immutable")
  assert.equal((await response.arrayBuffer()).byteLength, 100)
})

test("rejects ranges outside the file", async () => {
  const response = await get({ Range: "bytes=200-" })

  assert.equal(response.status, 416)
  assert.equal(response.headers.get("content-range"), "bytes */100")
})

test("ignores a range when If-Range no longer matches", async () => {
  const response = await get({ Range: "bytes=0-9", "If-Range": '"stale"' })

  assert.equal(response.status, 200)
})

test("answers HEAD without a body and passes misses through", async () => {
  const head = await get({ Range: "bytes=0-9" }, "HEAD")
  assert.equal(head.status, 206)
  assert.equal(head.body, null)

  const missing = await get({}, "GET", "/media/nope-v1.0.0.mp4")
  assert.equal(missing.status, 404)
})
