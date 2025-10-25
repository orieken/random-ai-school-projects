#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { genInterface } from './generators/interface.js';
import { genFactory } from './generators/factory.js';
import { genZodSchema } from './generators/zod.js';
import { genPrismaSchema } from './generators/prisma.js';
import { genOpenAPIDocument } from './generators/openapi.js';
import { genVitest } from './generators/tests.js';

const argv = await yargs(hideBin(process.argv))
  .option('in', { type: 'string', demandOption: true, describe: 'Path to input JSON (single object)' })
  .option('entity', { type: 'string', demandOption: true, describe: 'Entity name (e.g., User)' })
  .option('out', { type: 'string', default: 'out', describe: 'Output directory' })
  .option('interface', { type: 'boolean', default: false, describe: 'Emit TypeScript interface' })
  .option('factory', { type: 'boolean', default: false, describe: 'Emit TypeScript faker factory' })
  .option('zod', { type: 'boolean', default: false, describe: 'Emit Zod schema' })
  .option('prisma', { type: 'boolean', default: false, describe: 'Emit Prisma schema scaffold' })
  .option('openapi', { type: 'boolean', default: false, describe: 'Emit OpenAPI 3.1 (JSON) based on inferred types' })
  .option('tests', { type: 'boolean', default: false, describe: 'Emit Vitest tests for the factory' })
  .strict()
  .help()
  .parse();

const inputPath = path.resolve(argv.in as string);
const entity = argv.entity as string;
const outDir = path.resolve(argv.out as string);
const doInterface = !!argv.interface || !!argv.factory || !!argv.zod;
const doFactory = !!argv.factory;
const doZod = !!argv.zod;
const doPrisma = !!argv.prisma;
const doOpenAPI = !!argv.openapi;
const doTests = !!argv.tests;

if (!fs.existsSync(inputPath)) {
  console.error(`Input file not found: ${inputPath}`);
  process.exit(1);
}

const raw = fs.readFileSync(inputPath, 'utf-8');
let sample: any;
try {
  sample = JSON.parse(raw);
} catch (e) {
  console.error('Invalid JSON:', e);
  process.exit(1);
}
if (Array.isArray(sample)) {
  console.error('Please provide a single JSON object, not an array');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

if (doInterface) {
  const typesDir = path.join(outDir, 'types');
  fs.mkdirSync(typesDir, { recursive: true });
  const ts = genInterface(entity, sample);
  fs.writeFileSync(path.join(typesDir, `${entity}.ts`), ts);
}

if (doFactory) {
  const factoryDir = path.join(outDir, 'factories');
  fs.mkdirSync(factoryDir, { recursive: true });
  const factory = genFactory(entity, sample);
  const file = path.join(factoryDir, `${entity.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase()}.factory.ts`);
  fs.writeFileSync(file, factory);

  // Also emit a JS ESM version so runtime consumers (Playwright/tests) can import the generated factory.
  // Use conservative, targeted transforms to avoid breaking object literals.
  const pascal = entity;
  const camel = pascal.charAt(0).toLowerCase() + pascal.slice(1);
  let jsFactory = factory
    // remove Type-only imports like `import type { X } from '...';`
    .replace(/import type\s+\{[^}]+}\s+from\s+['"][^'"]+['"];?\s*/g, '')
    // replace typed function signature `export function makeX(overrides: Partial<X> = {}): X {` -> `export function makeX(overrides = {}) {`
    .replace(new RegExp(`export function make${pascal}\\([^)]*\\):\\s*${pascal}\\s*\\{`), `export function make${pascal}(overrides = {}) {`)
    // replace typed const declaration `const name: Type = {` -> `const name = {`
    .replace(new RegExp(`const ${camel}:\\s*${pascal}\\s*=\\s*\{`), `const ${camel} = {`)
    // remove ` as any` occurrences
    .replace(/\s+as any/g, '');

  const jsFile = file.replace(/\.ts$/, '.js');
  fs.writeFileSync(jsFile, jsFactory);
}

if (doZod) {
  const schemasDir = path.join(outDir, 'schemas');
  fs.mkdirSync(schemasDir, { recursive: true });
  const zodSchema = genZodSchema(entity, sample);
  fs.writeFileSync(path.join(schemasDir, `${entity}.schema.ts`), zodSchema);
}

if (doPrisma) {
  const prismaDir = path.join(outDir, 'prisma');
  fs.mkdirSync(prismaDir, { recursive: true });
  const prismaSchema = genPrismaSchema(entity, sample);
  fs.writeFileSync(path.join(prismaDir, `schema.prisma`), prismaSchema);
}

if (doOpenAPI) {
  const openapiDir = path.join(outDir, 'openapi');
  fs.mkdirSync(openapiDir, { recursive: true });
  const doc = genOpenAPIDocument(entity, sample);
  fs.writeFileSync(path.join(openapiDir, `openapi.json`), doc);
}

if (doTests) {
  const testsDir = path.join(outDir, 'tests');
  fs.mkdirSync(testsDir, { recursive: true });
  const spec = genVitest(entity);
  const file = path.join(testsDir, `${entity.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase()}.factory.spec.ts`);
  fs.writeFileSync(file, spec);
}

console.log('Generation complete ->', outDir);
