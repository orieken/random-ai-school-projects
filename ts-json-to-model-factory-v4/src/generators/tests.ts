
    import { classifyName, Json } from '../util/typeInference.js';

    export function genVitest(entity: string) {
      const { pascal, camel } = classifyName(entity);
      return `
import { describe, it, expect } from 'vitest';
import { make${pascal} } from '../factories/${entity.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase()}.factory.js';

describe('make${pascal}', () => {
  it('creates a valid ${pascal} with defaults', () => {
    const obj = make${pascal}();
    expect(obj).toBeTruthy();
    // spot-check a few common fields if present
    if ('email' in obj) expect(obj.email).toMatch(/@/);
    if ('name' in obj) expect(typeof obj.name).toBe('string');
  });

  it('allows overrides', () => {
    const obj = make${pascal}({ name: 'Override' as any });
    if ('name' in obj) expect(obj.name).toBe('Override');
  });
});
`;
    }
