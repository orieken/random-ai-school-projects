
import { camelCase, pascalCase } from 'change-case';

export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

export interface Field {
  name: string;
  tsType: string;
  optional: boolean;
  zodExpr: string;
  kind: 'string'|'int'|'float'|'boolean'|'datetime'|'array'|'object'|'unknown';
  isArray: boolean;
}

export function isISODateString(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(value);
}

function inferPrimitive(value: Exclude<Json, object | any[]>): { ts: string; zod: string; kind: Field['kind'] } {
  if (value === null) return { ts: "null", zod: "z.any().nullable()", kind: 'unknown' };
  if (typeof value === "string") {
    if (isISODateString(value)) return { ts: "string", zod: "z.string()", kind: 'datetime' };
    return { ts: "string", zod: "z.string()", kind: 'string' };
  }
  if (typeof value === "number") {
    return Number.isInteger(value) ? { ts: "number", zod: "z.number().int()", kind: 'int' } : { ts: "number", zod: "z.number()", kind: 'float' };
  }
  if (typeof value === "boolean") return { ts: "boolean", zod: "z.boolean()", kind: 'boolean' };
  return { ts: "unknown", zod: "z.any()", kind: 'unknown' };
}

export function inferFields(sample: { [k: string]: Json }): Field[] {
  const fields: Field[] = [];
  for (const [key, value] of Object.entries(sample)) {
    let tsType = "unknown";
    let zodExpr = "z.any()";
    let optional = false;
    let kind: Field['kind'] = 'unknown';
    let isArray = false;

    if (value === null) {
      optional = true;
      tsType = "unknown";
      zodExpr = "z.any().nullable()";
      kind = 'unknown';
    } else if (Array.isArray(value)) {
      isArray = true;
      if (value.length === 0) {
        tsType = "any[]";
        zodExpr = "z.array(z.any())";
        kind = 'array';
      } else {
        const first = value[0];
        if (Array.isArray(first)) {
          tsType = "any[][]";
          zodExpr = "z.array(z.array(z.any()))";
          kind = 'array';
        } else if (first && typeof first === "object") {
          tsType = "{ [key: string]: any }[]";
          zodExpr = "z.array(z.record(z.any()))";
          kind = 'array';
        } else {
          const prim = inferPrimitive(first as any);
          tsType = prim.ts + "[]";
          zodExpr = `z.array(${prim.zod})`;
          kind = prim.kind;
          isArray = true;
        }
      }
    } else if (typeof value === "object") {
      tsType = "{ [key: string]: any }";
      zodExpr = "z.record(z.any())";
      kind = 'object';
    } else {
      const prim = inferPrimitive(value);
      tsType = prim.ts;
      zodExpr = prim.zod;
      kind = prim.kind;
    }

    fields.push({ name: key, tsType, zodExpr, optional, kind, isArray });
  }
  return fields;
}

export function classifyName(entity: string) {
  return {
    entity,
    pascal: pascalCase(entity),
    camel: camelCase(entity),
  };
}

// Prisma helpers
export function prismaTypeFor(field: Field): string {
  const base = ((): string => {
    switch (field.kind) {
      case 'string': return 'String';
      case 'int': return 'Int';
      case 'float': return 'Float';
      case 'boolean': return 'Boolean';
      case 'datetime': return 'DateTime';
      case 'array':
      case 'object':
      case 'unknown':
      default: return 'Json';
    }
  })();
  return base + (field.isArray ? '[]' : '');
}

// OpenAPI helpers
export function openapiSchemaFor(field: Field): any {
  const base = ((): any => {
    switch (field.kind) {
      case 'string': return { type: 'string' };
      case 'int': return { type: 'integer' };
      case 'float': return { type: 'number' };
      case 'boolean': return { type: 'boolean' };
      case 'datetime': return { type: 'string', format: 'date-time' };
      case 'object': return { type: 'object', additionalProperties: TrueAny };
      case 'unknown': return TrueAny;
      default: return TrueAny;
    }
  })();
  if (field.isArray) {
    return { type: 'array', items: base };
  }
  return base;
}

// Represents "any" in JSON Schema/OpenAPI
export const TrueAny = { };
