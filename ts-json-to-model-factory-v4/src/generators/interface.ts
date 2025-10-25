
import { classifyName, inferFields, Json } from '../util/typeInference.js';

export function genInterface(entity: string, sample: Record<string, Json>) {
  const { pascal } = classifyName(entity);
  const fields = inferFields(sample);
  const lines: string[] = [];
  lines.push(`export interface ${pascal} {`);
  for (const f of fields) {
    const q = f.optional ? "?" : "";
    lines.push(`  ${f.name}${q}: ${f.tsType};`);
  }
  lines.push("}");
  lines.push("");
  return lines.join("\n");
}
