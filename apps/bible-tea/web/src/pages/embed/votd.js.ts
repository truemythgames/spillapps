import { buildEmbedScript } from "../../lib/votd-embed";

export function GET() {
  return new Response(buildEmbedScript("en"), {
    headers: { "Content-Type": "application/javascript; charset=utf-8" },
  });
}
