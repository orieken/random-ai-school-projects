
import { classifyName, inferFields, prismaTypeFor, Json } from '../util/typeInference.js';

export function genPrismaSchema(entity: string, sample: Record<string, Json>) {
  const { pascal } = classifyName(entity);
  const fields = inferFields(sample);

  const lines: string[] = [];
  lines.push(`// Minimal Prisma schema; edit datasource/provider as needed`);
  lines.push(`generator client {`);
  lines.push(`  provider = "prisma-client-js"`);
  lines.push(`}`);
  lines.push("");
  lines.push(`datasource db {`);
  lines.push(`  provider = "postgresql"`);
  lines.push(`  url      = env("DATABASE_URL")`);
  lines.push(`}`);
  lines.push("");
  lines.push(`model ${pascal} {`);

  let idEmitted = false;
  for (const f of fields) {
    const ptype = prismaTypeFor(f);
    let extras = "";
    if (!idEmitted && (f.name === "id" || f.name.toLowerCase() === `${pascal.toLowerCase()}id`)) {
      if (ptype === "Int") extras = " @id @default(autoincrement())";
      else if (ptype === "String") extras = " @id";
      idEmitted = true;
    }
    const optional = f.optional ? "?" : "";
    lines.push(`  ${f.name}${optional} ${ptype}${extras}`);
  }

  lines.push(`}`);
  lines.push("");
  return lines.join("\n");
}
