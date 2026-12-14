/**
 * Basic smoke-tests for the CQL highlight.js language module.
 *
 * Run with:  node test/test.js
 *
 * Each test highlights a CQL snippet and asserts that specific HTML class
 * tokens appear in the output, confirming that the grammar fires correctly.
 */

// ---------------------------------------------------------------------------
// Tiny test harness
// ---------------------------------------------------------------------------
let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ ${message}`);
    failed++;
  }
}

function suite(name, fn) {
  console.log(`\n${name}`);
  fn();
}

// ---------------------------------------------------------------------------
// Load highlight.js + register CQL
// ---------------------------------------------------------------------------
import hljs from 'highlight.js/lib/core';
import cql from '../src/cql.js';

hljs.registerLanguage('cql', cql);

function hl(code) {
  return hljs.highlight(code, { language: 'cql' }).value;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

suite('Keywords', () => {
  const out = hl('SELECT * FROM users WHERE id = 1;');
  assert(out.includes('class="hljs-keyword"'), 'SELECT/FROM/WHERE are highlighted as keywords');
  assert(!out.includes('class="hljs-keyword">users</span>'), 'Table name is not highlighted as a keyword');
  assert(!out.includes('class="hljs-title">users</span>'), 'Table name is not highlighted as a label');
  assert(!hl('SELECT * FROM my_keyspace.users;').includes('class="hljs-title"'), 'Qualified table names are not highlighted as labels');
  assert(hl('LIST USERS;').includes('class="hljs-keyword">USERS</span>'), 'USERS is highlighted as a keyword in cqlsh commands');
});

suite('DDL — CREATE TABLE', () => {
  const unqualified = hl('CREATE TABLE IF NOT EXISTS users (id int);');
  assert(unqualified.includes('class="hljs-keyword">IF</span>'), 'IF NOT EXISTS is highlighted');
  assert(!unqualified.includes('class="hljs-keyword">users</span>'), 'Unqualified table name is not highlighted as a keyword');

  const code = `
    CREATE TABLE IF NOT EXISTS my_keyspace.users (
      id uuid PRIMARY KEY,
      name text,
      age int,
      created_at timestamp
    ) WITH CLUSTERING ORDER BY (name ASC);
  `;
  const out = hl(code);
  assert(out.includes('class="hljs-keyword"'), 'DDL keywords highlighted');
  assert(out.includes('class="hljs-type"'),    'Column types highlighted');
  assert(!out.includes('class="hljs-title"'),  'Qualified table name is not highlighted as a label');
});

suite('DDL — CREATE INDEX / MATERIALIZED VIEW', () => {
  const code = `
    CREATE INDEX ON users (name);
    CREATE MATERIALIZED VIEW active_users AS
      SELECT * FROM users WHERE active IS NOT NULL AND id IS NOT NULL
      PRIMARY KEY (active, id);
  `;
  const out = hl(code);
  assert(out.includes('class="hljs-keyword"'), 'MATERIALIZED VIEW keywords highlighted');
});

suite('DML — INSERT', () => {
  const code = `INSERT INTO users (id, name) VALUES (uuid(), 'Alice') USING TTL 86400;`;
  const out = hl(code);
  assert(out.includes('class="hljs-keyword"'),  'INSERT/INTO/VALUES/USING/TTL highlighted');
  assert(out.includes('class="hljs-string"'),   'String literal highlighted');
  assert(out.includes('class="hljs-built_in"'), 'uuid() built-in highlighted');
  assert(out.includes('class="hljs-number"'),   'TTL number highlighted');
});

suite('DML — UPDATE / DELETE', () => {
  const updateOut = hl(`UPDATE users SET name = 'Bob' WHERE id = :id;`);
  assert(updateOut.includes('class="hljs-keyword"'),          'UPDATE keywords highlighted');
  assert(updateOut.includes('class="hljs-string"'),           'String in SET highlighted');
  assert(updateOut.includes('class="hljs-template-variable"'), 'Bind marker :id highlighted');

  const deleteOut = hl(`DELETE FROM users WHERE id = ?;`);
  assert(deleteOut.includes('class="hljs-template-variable"'), 'Positional bind marker ? highlighted');
});

suite('Lightweight transactions', () => {
  const insertOut = hl('INSERT INTO users (id) VALUES (1) IF NOT EXISTS;');
  assert(insertOut.includes('class="hljs-keyword">IF</span>'), 'IF NOT EXISTS condition is highlighted');

  const updateOut = hl('UPDATE users SET value = 2 WHERE id = 1 IF value = 1;');
  assert(updateOut.includes('class="hljs-keyword">IF</span>'), 'Conditional UPDATE IF is highlighted');
});

suite('BATCH', () => {
  const code = `
    BEGIN BATCH
      INSERT INTO users (id, name) VALUES (now(), 'Carol');
      UPDATE counters SET total = total + 1 WHERE key = 'hits';
    APPLY BATCH;
  `;
  const out = hl(code);
  assert(out.includes('class="hljs-keyword"'), 'BEGIN/BATCH/APPLY keywords highlighted');
});

suite('Comments', () => {
  const lineOut1 = hl(`-- this is a comment\nSELECT 1;`);
  assert(lineOut1.includes('class="hljs-comment"'), '-- comment highlighted');

  const lineOut2 = hl(`// another comment\nSELECT 1;`);
  assert(lineOut2.includes('class="hljs-comment"'), '// comment highlighted');

  const blockOut = hl(`/* block comment */\nSELECT 1;`);
  assert(blockOut.includes('class="hljs-comment"'), '/* */ block comment highlighted');
});

suite('Strings', () => {
  const out = hl(`SELECT * FROM t WHERE name = 'O''Brien';`);
  assert(out.includes('class="hljs-string"'), 'Single-quoted string highlighted');
});

suite('Dollar-quoted string (function body)', () => {
  const code = `CREATE FUNCTION state_func(state int, val int) RETURNS NULL ON NULL INPUT RETURNS int LANGUAGE java AS $$ return state + val; $$;`;
  const out = hl(code);
  assert(out.includes('class="hljs-string"'), 'Dollar-quoted string highlighted');
});

suite('UUID literal', () => {
  const out = hl(`SELECT * FROM t WHERE id = 550e8400-e29b-41d4-a716-446655440000;`);
  assert(out.includes('class="hljs-literal"'), 'UUID literal highlighted');
});

suite('Numbers', () => {
  const out = hl(`INSERT INTO t (i, f, d) VALUES (42, 3.14, 10h30m);`);
  assert(out.includes('class="hljs-number"'), 'Numeric literals highlighted');
});

suite('Quoted identifiers', () => {
  const out = hl(`SELECT "myColumn" FROM "MyTable";`);
  assert(out.includes('class="hljs-variable"'), 'Quoted identifier highlighted');
});

suite('Literals (true/false/null)', () => {
  const out = hl(`UPDATE t SET active = true, note = null WHERE id = 1;`);
  assert(out.includes('class="hljs-literal"'), 'Boolean/null literals highlighted');
});

suite('Type highlighting', () => {
  const out = hl(`ALTER TABLE t ADD col frozen<list<text>>;`);
  assert(out.includes('class="hljs-type"'), 'Type names highlighted');
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log(`\n${'─'.repeat(40)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
