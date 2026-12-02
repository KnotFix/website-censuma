import { llms_full_response } from "@/lib/llms_full";

/** La documentacion entera en un solo Markdown. Ver `lib/llms_full.js`. */
export const dynamic = "force-static";

export function GET() {
  return llms_full_response("es");
}
