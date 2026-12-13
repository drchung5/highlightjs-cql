# highlightjs-cql

[Cassandra Query Language (CQL)](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/) syntax highlighting for [highlight.js](https://highlightjs.org/).

## Installation

```bash
npm install highlightjs-cql
```

## Usage

### ES Module

```js
import hljs from 'highlight.js/lib/core';
import cql  from 'highlightjs-cql';

hljs.registerLanguage('cql', cql);
hljs.highlightAll();
```

### CommonJS

```js
const hljs = require('highlight.js/lib/core');
const cql  = require('highlightjs-cql');

hljs.registerLanguage('cql', cql);
hljs.highlightAll();
```

### Browser (via CDN)

```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/default.min.css">

<script type="module">
  import hljs from 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/es/highlight.min.js';
  import cql  from 'https://unpkg.com/highlightjs-cql/src/cql.js';

  hljs.registerLanguage('cql', cql);
  hljs.highlightAll();
</script>
```

Mark code blocks with the `cql` or `cassandra` language tag:

````markdown
```cql
SELECT id, name FROM my_keyspace.users WHERE active = true LIMIT 10;
```
````

## Token reference

| Token class | highlight.js class | Examples |
|---|---|---|
| Keywords | `hljs-keyword` | `SELECT` `CREATE` `INSERT` `WHERE` `WITH` |
| Types | `hljs-type` | `uuid` `text` `int` `timestamp` `frozen` `list` `map` |
| Built-in functions | `hljs-built_in` | `now()` `uuid()` `token()` `writetime()` `toDate()` |
| Literals | `hljs-literal` | `true` `false` `null` `nan` `infinity` |
| Consistency levels | `hljs-literal` | `QUORUM` `LOCAL_ONE` `EACH_QUORUM` `SERIAL` |
| Strings | `hljs-string` | `'hello'` `'O''Brien'` `$$function body$$` |
| Numbers | `hljs-number` | `42` `3.14` `0xFF` `1h30m` |
| UUID values | `hljs-literal` | `550e8400-e29b-41d4-a716-446655440000` |
| Comments | `hljs-comment` | `-- …` `// …` `/* … */` |
| Quoted identifiers | `hljs-variable` | `"myColumn"` `"MyTable"` |
| Bind markers | `hljs-template-variable` | `:userId` `?` |
| Table/keyspace names | `hljs-title` | `users` `keyspace.table` |
| cqlsh commands | `hljs-meta` | `DESCRIBE` `TRACING` `CONSISTENCY` `COPY` `EXIT` |

## What is highlighted

### DDL

```cql
CREATE TABLE IF NOT EXISTS my_keyspace.users (
    id         uuid      PRIMARY KEY,
    name       text,
    age        int,
    created_at timestamp
) WITH CLUSTERING ORDER BY (name ASC)
   AND default_time_to_live = 86400;

CREATE INDEX ON users (name);

CREATE MATERIALIZED VIEW active_users AS
    SELECT * FROM users
    WHERE active IS NOT NULL AND id IS NOT NULL
    PRIMARY KEY (active, id);
```

### DML

```cql
INSERT INTO users (id, name) VALUES (uuid(), 'Alice') USING TTL 3600;

UPDATE users SET name = 'Bob' WHERE id = :userId;

SELECT id, name, writetime(name)
FROM my_keyspace.users
WHERE id = 550e8400-e29b-41d4-a716-446655440000
LIMIT 100;

DELETE FROM users WHERE id = ?;
```

### BATCH

```cql
BEGIN UNLOGGED BATCH
    INSERT INTO users (id, name) VALUES (uuid(), 'Carol');
    UPDATE counters SET total = total + 1 WHERE key = 'hits';
APPLY BATCH;
```

### User-defined functions

```cql
CREATE OR REPLACE FUNCTION my_keyspace.state_func (state int, val int)
    CALLED ON NULL INPUT
    RETURNS int
    LANGUAGE java
AS $$
    return state + val;
$$;
```

### cqlsh commands

```cql
DESCRIBE TABLES;
CONSISTENCY LOCAL_QUORUM;
TRACING ON;
COPY users (id, name) TO 'export.csv' WITH HEADER = TRUE;
EXIT;
```

## Development

```bash
# install dependencies
npm install

# run tests
npm test

# preview in browser (requires a local server due to ES module imports)
npx serve . --listen 3456
# then open http://localhost:3456/demo/index.html
```

## License

MIT
