
import { classifyName, inferFields, Json } from '../util/typeInference.js';

export function genZodSchema(entity: string, sample: Record<string, Json>) {
  const { pascal } = classifyName(entity);
  const fields = inferFields(sample);
  const lines: string[] = [];
  lines.push(`import { z } from 'zod';`);
  lines.push("");
  lines.push(`export const ${pascal}Schema = z.object({`);
  for (const f of fields) {
    let expr = f.zodExpr;
    if (f.optional) expr += ".optional()";
    lines.push(`  ${f.name}: ${expr},`);
  }
  lines.push("});");
  lines.push("");
  lines.push(`export type ${pascal} = z.infer<typeof ${pascal}Schema>;`);
  lines.push("");
  return lines.join("\n");
}
