import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateSlug,
  formatPrice,
  filterAndSortProducts,
  validateInquiry,
  sanitizeInput,
} from './product-logic.ts';
import type { Product } from './product-logic.ts';

test('generateSlug converts strings to clean URL slugs', () => {
  assert.equal(
    generateSlug('Ashwagandha Restorative Elixir!'),
    'ashwagandha-restorative-elixir'
  );
  assert.equal(
    generateSlug('Curcumax (Turmeric & Pepper)  #1'),
    'curcumax-turmeric-pepper-1'
  );
  assert.equal(generateSlug('  Trailing Spaces  '), 'trailing-spaces');
});

test('formatPrice formats currency correctly or handles nulls', () => {
  assert.equal(formatPrice(34.5), 'Rs 34.50');
  assert.equal(formatPrice(null), 'Consult for pricing');
  assert.equal(formatPrice(undefined), 'Consult for pricing');
});

test('filterAndSortProducts filters by category and search keyword', () => {
  const sampleProducts: Product[] = [
    {
      id: 'p1',
      name: 'Ashwagandha Elixir',
      slug: 'ashwagandha-elixir',
      short_description: 'Calming tonic for vitality',
      full_description: 'Full description',
      image_url: '/img1.jpg',
      category_id: 'cat-vitality',
      ingredients: 'Ashwagandha root, Honey',
      intended_use: 'Daily calm',
      directions: '10 drops',
      warnings: 'Consult physician',
      storage_instructions: 'Cool dry place',
      price: 34,
      availability_status: 'in_stock',
      is_featured: true,
      status: 'published',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    },
    {
      id: 'p2',
      name: 'Curcumax Boost',
      slug: 'curcumax-boost',
      short_description: 'Joint & mobility support',
      full_description: 'Full description',
      image_url: '/img2.jpg',
      category_id: 'cat-joints',
      ingredients: 'Turmeric extract, Piperine',
      intended_use: 'Mobility support',
      directions: '2 capsules',
      warnings: 'Do not exceed dose',
      storage_instructions: 'Keep sealed',
      price: 29.5,
      availability_status: 'in_stock',
      is_featured: false,
      status: 'published',
      created_at: '2026-01-02T00:00:00Z',
      updated_at: '2026-01-02T00:00:00Z',
    },
    {
      id: 'p3',
      name: 'Draft Tonic',
      slug: 'draft-tonic',
      short_description: 'Experimental blend',
      full_description: 'Full description',
      image_url: '/img3.jpg',
      category_id: 'cat-vitality',
      ingredients: 'Ginger, Ginseng',
      intended_use: 'Testing',
      directions: 'None',
      warnings: 'None',
      storage_instructions: 'None',
      price: 15,
      availability_status: 'out_of_stock',
      is_featured: false,
      status: 'draft',
      created_at: '2026-01-03T00:00:00Z',
      updated_at: '2026-01-03T00:00:00Z',
    },
  ];

  // Search by name
  const searchResults = filterAndSortProducts(sampleProducts, { search: 'turmeric' });
  assert.equal(searchResults.length, 1);
  assert.equal(searchResults[0].name, 'Curcumax Boost');

  // Filter by category
  const categoryResults = filterAndSortProducts(sampleProducts, { categoryId: 'cat-vitality' });
  assert.equal(categoryResults.length, 2);

  // Filter by published status
  const publishedOnly = filterAndSortProducts(sampleProducts, { statusFilter: 'published' });
  assert.equal(publishedOnly.length, 2);

  // Sort by price ascending
  const sortedPrice = filterAndSortProducts(sampleProducts, {
    statusFilter: 'published',
    sortBy: 'price-asc',
  });
  assert.equal(sortedPrice[0].price, 29.5);
  assert.equal(sortedPrice[1].price, 34);
});

test('validateInquiry catches empty or malformed fields', () => {
  const invalid = validateInquiry({ name: '', email: 'not-an-email', message: 'hi' });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateInquiry({
    name: 'Syeda Fatima',
    email: 'syedasyed1122@gmail.com',
    message: 'I would like to inquire about bulk ordering the Ashwagandha Elixir.',
  });
  assert.equal(valid.isValid, true);
  assert.equal(Object.keys(valid.errors).length, 0);
});

test('sanitizeInput escapes HTML tags to prevent XSS', () => {
  const raw = '<script>alert("xss")</script>';
  const sanitized = sanitizeInput(raw);
  assert.equal(sanitized, '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
});


