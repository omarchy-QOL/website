import { handle } from "@astrojs/cloudflare/handler"

import { serveMedia } from "./media-range.js"

export default {
  /**
   * @param {Request} request
   * @param {{ ASSETS: { fetch(request: Request | string): Promise<Response> } }} env
   * @param {ExecutionContext} context
   */
  fetch(request, env, context) {
    if (new URL(request.url).pathname.startsWith("/media/")) return serveMedia(request, env.ASSETS)
    return handle(request, env, context)
  },
}
