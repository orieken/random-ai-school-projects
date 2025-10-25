
import { classifyName, inferFields, openapiSchemaFor, Json } from '../util/typeInference.js';

export function genOpenAPIDocument(entity: string, sample: Record<string, Json>) {
  const { pascal } = classifyName(entity);
  const fields = inferFields(sample);

  const properties: Record<string, any> = {};
  const required: string[] = [];
  for (const f of fields) {
    properties[f.name] = openapiSchemaFor(f);
    if (!f.optional) required.push(f.name);
  }

  const schema = {
    type: 'object',
    properties,
    ...(required.length ? { required } : {}),
    additionalProperties: false
  };

  const doc = {
    openapi: '3.1.0',
    info: { title: `${pascal} API`, version: '0.1.0' },
    paths: {} as Record<string, any>,
    components: {
      schemas: {
        [pascal]: schema
      }
    }
  };
  return JSON.stringify(doc, null, 2);
}
