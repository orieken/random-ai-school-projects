
import { classifyName, inferFields, Json } from '../util/typeInference.js';

export function genFactory(entity: string, sample: Record<string, Json>) {
  const { pascal, camel } = classifyName(entity);
  const fields = inferFields(sample);
  const lines: string[] = [];
  lines.push(`import { faker } from '@faker-js/faker';`);
  lines.push(`import type { ${pascal} } from '../types/${pascal}.js';`);
  lines.push("");
  lines.push(`export function make${pascal}(overrides: Partial<${pascal}> = {}): ${pascal} {`);
  lines.push(`  const ${camel}: ${pascal} = {`);
  for (const f of fields) {
    let v = "null as any";
    if (f.tsType.startsWith("string")) {
      if (/email/i.test(f.name)) v = "faker.internet.email()";
      else if (/name/i.test(f.name)) v = "faker.person.fullName()";
      else if (/(created|updated|signup)_?at/i.test(f.name)) v = "faker.date.recent().toISOString()";
      else if (/url|website/i.test(f.name)) v = "faker.internet.url()";
      else v = "faker.lorem.words(2)";
    } else if (f.tsType.startsWith("number")) {
      v = "faker.number.int({ min: 1, max: 1000 })";
    } else if (f.tsType.startsWith("boolean")) {
      v = "faker.datatype.boolean()";
    } else if (f.tsType.endsWith("[]")) {
      v = "[]";
    } else if (f.tsType.startsWith('{')) {
      v = "{} as any";
    }
    lines.push(`    ${f.name}: ${v},`);
  }
  lines.push("    ...overrides,");
  lines.push("  };");
  lines.push(`  return ${camel};`);
  lines.push("}");
  lines.push("");
  return lines.join("\n");
}
