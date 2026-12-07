// The static asset binding answers Range requests with the whole file, so
// browsers cannot seek in videos they have not fully buffered. Media requests
// run through the Worker first and get byte ranges from here.

const mediaHeaders = {
  "Accept-Ranges": "bytes",
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Content-Type-Options": "nosniff",
}

/**
 * Parse a single `bytes=` range against a known size.
 * Returns `null` for absent or unsupported ranges (served as 200) and
 * `"unsatisfiable"` for ranges outside the file (served as 416).
 *
 * @param {string | null} header
 * @param {number} size
 * @returns {{ start: number, end: number } | null | "unsatisfiable"}
 */
export function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? "")
  if (!match || (match[1] === "" && match[2] === "")) return null

  let start
  let end
  if (match[1] === "") {
    const suffix = Number(match[2])
    if (suffix === 0) return "unsatisfiable"
    start = Math.max(size - suffix, 0)
    end = size - 1
  } else {
    start = Number(match[1])
    end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1)
  }

  if (start >= size || start > end) return "unsatisfiable"
  return { start, end }
}

/**
 * Serve a media file from the asset binding, honoring a single byte range.
 *
 * @param {Request} request
 * @param {{ fetch(request: Request | string): Promise<Response> }} assets
 * @returns {Promise<Response>}
 */
export async function serveMedia(request, assets) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } })
  }

  const asset = await assets.fetch(new Request(request.url))
  if (!asset.ok) return asset

  const headers = new Headers(asset.headers)
  for (const [name, value] of Object.entries(mediaHeaders)) headers.set(name, value)

  const ifRange = request.headers.get("If-Range")
  const etag = asset.headers.get("ETag")
  const rangeHeader = ifRange && ifRange !== etag ? null : request.headers.get("Range")

  const body = await asset.arrayBuffer()
  const size = body.byteLength
  const range = parseRange(rangeHeader, size)

  if (range === "unsatisfiable") {
    headers.set("Content-Range", `bytes */${size}`)
    headers.delete("Content-Length")
    return new Response(null, { status: 416, headers })
  }

  if (range === null) {
    headers.set("Content-Length", String(size))
    return new Response(request.method === "HEAD" ? null : body, { status: 200, headers })
  }

  const { start, end } = range
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`)
  headers.set("Content-Length", String(end - start + 1))
  return new Response(request.method === "HEAD" ? null : body.slice(start, end + 1), { status: 206, headers })
}
