import { randomUUID } from "node:crypto";
import { checkImageFile } from "@/features/product/schema";
import { isAdminHeader } from "@/lib/auth";
import { save } from "@/lib/netlify-blobs";

export async function POST(request: Request) {
  // 1. Fakt admin
  if (!isAdminHeader(request.headers.get("authorization"))) {
    return new Response("Login required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Admin"' } });
  }

  // 2. File lo ane check karo
  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose an image." }, { status: 400 });
  const problem = checkImageFile(file);
  if (problem) return Response.json({ error: problem }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return Response.json({ error: "Image must be 4 MB or smaller." }, { status: 400 });

  // 3. Navu naam ane save
  const key = `netlify/${randomUUID()}.${file.type.split("/")[1]}`;
  await save(key, file);
  return Response.json({ key, url: `/api/images/${key.slice("netlify/".length)}` });
}