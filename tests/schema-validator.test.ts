import { describe, expect, it } from 'vitest';

import {
  generateExamplePayload,
  validatePayload,
} from '../lib/validators/schema-validator';
import { generateSchemaFallback } from '../lib/services/architect-engine';
import type { ResourceSchema } from '../types';

const schema: ResourceSchema = {
  name: 'string',
  price: 'number',
  available: 'boolean',
  owner_email: 'email',
};

describe('validatePayload', () => {
  it('accepts a payload that matches the schema', () => {
    expect(
      validatePayload(
        {
          name: 'Control cabinet',
          price: 2500,
          available: true,
          owner_email: 'operator@example.com',
        },
        schema,
      ),
    ).toEqual({ valid: true, errors: [] });
  });

  it('reports missing, invalid, and unknown fields together', () => {
    const result = validatePayload(
      {
        name: '',
        price: '2500',
        available: true,
        extra: 'not allowed',
      },
      schema,
    );

    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(
      expect.arrayContaining([
        'Unknown field "extra". Allowed fields: name, price, available, owner_email',
        'Field "name" cannot be empty',
        'Field "price" must be a number',
        'Field "owner_email" is required',
      ]),
    );
  });
});

describe('generateExamplePayload', () => {
  it('creates values that pass the same validator', () => {
    const example = generateExamplePayload(schema);
    expect(validatePayload(example, schema)).toEqual({ valid: true, errors: [] });
  });
});

describe('generateSchemaFallback', () => {
  it('recognizes multiple domain resources', () => {
    const result = generateSchemaFallback('A bookstore API for books and authors');
    expect(Object.keys(result.schema)).toEqual(['books', 'authors']);
    expect(result.schema.books.author_id).toBe('uuid');
  });

  it('returns a deterministic generic resource for an unknown domain', () => {
    const result = generateSchemaFallback('A completely novel domain');
    expect(result.name).toBe('Items API');
    expect(result.schema.items).toBeDefined();
  });
});
