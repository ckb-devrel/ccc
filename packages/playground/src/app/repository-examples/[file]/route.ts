import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { REPOSITORY_EXAMPLES } from "../../examples";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return REPOSITORY_EXAMPLES.map(({ file }) => ({ file }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!REPOSITORY_EXAMPLES.some((example) => example.file === file)) {
    return new Response("Example not found", { status: 404 });
  }

  const source = await readFile(
    join(process.cwd(), "../examples/src", file),
    "utf8",
  );
  return new Response(source, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
