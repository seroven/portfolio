import { videoResponse } from './videos';

interface Env {
  /** Los archivos publicados. */
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** Solo recibe los videos: lo demás lo entrega Cloudflare sin pasar por aquí. */
export default {
  async fetch(request: Request, { ASSETS }: Env) {
    return videoResponse(request, await ASSETS.fetch(request));
  },
};
