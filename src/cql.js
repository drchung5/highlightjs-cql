/**
 * highlight.js language definition for Cassandra Query Language (CQL)
 *
 * @param {HLJSApi} hljs
 * @returns {LanguageDefinition}
 */
export default function cql(hljs) {
  // -----------------------------------------------------------------
  // Keywords
  // -----------------------------------------------------------------
  // CQL language keywords (DDL / DML / DCL)
  const KEYWORDS = [
    'ADD',          'AGGREGATE',    'ALL',          'ALLOW',
    'ALTER',        'AND',          'ANY',          'APPLY',
    'AS',           'ASC',          'AUTHORIZE',    'BATCH',
    'BEGIN',        'BY',           'CALLED',       'CLUSTERING',
    'COLUMNFAMILY', 'COMPACT',      'CONTAINS',     'CREATE',
    'CUSTOM',       'DEFAULT',      'DELETE',       'DESC',
    'DESCRIBE',     'DISTINCT',     'DROP',         'ENTRIES',
    'EXECUTE',      'EXISTS',       'FILTERING',    'FINALFUNC',
    'FROM',         'FROZEN',       'FULL',         'FUNCTION',
    'FUNCTIONS',    'GRANT',        'IF',           'IN',
    'INDEX',        'INFINITY',     'INITCOND',     'INPUT',
    'INSERT',       'INTO',         'IS',           'JSON',
    'KEY',          'KEYS',         'KEYSPACE',     'KEYSPACES',
    'LANGUAGE',     'LIMIT',        'LIST',         'LOGGED',
    'LOGIN',        'MATERIALIZED', 'MODIFY',       'NAN',
    'NOLOGIN',      'NORECURSIVE',  'NOSUPERUSER',  'NOT',
    'NULL',         'OF',           'ON',           'OPTIONS',
    'OR',           'ORDER',        'PARTITION',    'PASSWORD',
    'PER',          'PERMISSION',   'PERMISSIONS',  'PRIMARY',
    'RENAME',       'REPLACE',      'RETURNS',      'REVOKE',
    'ROLE',         'ROLES',        'SELECT',       'SET',
    'SFUNC',        'STATIC',       'STORAGE',      'STYPE',
    'SUPERUSER',    'TABLE',        'TABLES',       'TIMESTAMP',
    'TO',           'TOKEN',        'TRUNCATE',     'TTL',
    'TYPE',         'TYPES',        'UNLOGGED',     'UPDATE',
    'USE',          'USER',         'USING',
    'VALUES',       'VIEW',         'WHERE',        'WITH',
    'WRITETIME',
  ];

  // cqlsh shell-only commands (not part of the CQL grammar)
  const CQLSH_KEYWORDS = [
    'CAPTURE',    'CLEAR',      'CLUSTER',    'CONSISTENCY',
    'COPY',       'EXPAND',     'EXIT',       'PAGING',
    'SHOW',       'SOURCE',     'TIMING',     'TRACING',
    'UNRESTRICT',
  ];

  // Built-in CQL data types
  const TYPES = [
    'ascii',    'bigint',   'blob',      'boolean',
    'counter',  'date',     'decimal',   'double',
    'duration', 'float',    'frozen',    'inet',
    'int',      'list',     'map',       'set',
    'smallint', 'text',     'time',      'timestamp',
    'timeuuid', 'tinyint',  'tuple',     'uuid',
    'varchar',  'varint',
  ];

  // Built-in CQL functions
  const FUNCTIONS = [
    'avg',             'blobAs',          'blobasbigint',    'blobasboolean',
    'blobasdecimal',   'blobasdouble',    'blobasfloat',     'blobasint',
    'blobastimestamp', 'blobastinyint',   'blobassmallint',  'blobasvarchar',
    'blobasvarint',    'count',           'dateOf',          'dateof',
    'fromJson',        'fromjson',        'max',             'maxTimeuuid',
    'maxtimeuuid',     'min',             'minTimeuuid',     'mintimeuuid',
    'now',             'sum',             'toDate',          'todate',
    'toTimestamp',     'totimestamp',     'toUnixTimestamp', 'tounixtimestamp',
    'token',           'typeAsBlob',      'typeasbigint',    'unixTimestampOf',
    'unixtimestampof', 'uuid',            'writetime',
  ];

  // Literals
  const LITERALS = [
    'true',         'false',        'null',         'nan',
    'infinity',
    // Consistency levels
    'ANY',          'ONE',          'TWO',          'THREE',
    'QUORUM',       'ALL',          'LOCAL_ONE',    'LOCAL_QUORUM',
    'EACH_QUORUM',  'SERIAL',       'LOCAL_SERIAL',
  ];

  // -----------------------------------------------------------------
  // Sub-modes
  // -----------------------------------------------------------------

  // Single-quoted string  'hello'  (escape: '' or \')
  const STRING = {
    className: 'string',
    begin: /'/,
    end: /'/,
    contains: [{ begin: /''/ }],
  };

  // Dollar-sign quoted string  $$...$$  (used in function bodies)
  const DOLLAR_STRING = {
    className: 'string',
    begin: /\$\$/,
    end: /\$\$/,
  };

  // Numbers: integer, float, hex, duration literals (e.g. 12h30m)
  const NUMBER = {
    className: 'number',
    variants: [
      { begin: /\b0x[0-9a-fA-F]+\b/ },                 // hex
      { begin: /\b\d+(\.\d+)?([eE][+-]?\d+)?\b/ },     // int / float
      { begin: /\b\d+(y|mo|w|d|h|m|s|ms|us|µs|ns)\b/ }, // duration
    ],
  };

  // UUID literal  xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  const UUID = {
    className: 'literal',
    begin: /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/,
  };

  // Blob literal  0x...
  const BLOB = {
    className: 'literal',
    begin: /\b0x[0-9a-fA-F]+\b/,
  };

  // Single-line comment  --  or  //
  const LINE_COMMENT = hljs.COMMENT('--', '$');
  const CPP_COMMENT  = hljs.COMMENT('//', '$');

  // Block comment  /* ... */
  const BLOCK_COMMENT = hljs.COMMENT('/\\*', '\\*/');

  // Quoted identifier  "myColumn"
  const QUOTED_IDENTIFIER = {
    className: 'variable',
    begin: /"/,
    end: /"/,
    contains: [{ begin: /""/ }],
  };

  // Built-in function call  — highlight function name before the '('
  const FUNCTION_CALL = {
    className: 'built_in',
    begin:
      '\\b(' +
      FUNCTIONS.join('|') +
      ')\\s*(?=\\()',
    relevance: 0,
  };

  // Type name — used after column definition, CAST, etc.
  const TYPE = {
    className: 'type',
    begin: '\\b(' + TYPES.join('|') + ')\\b',
    relevance: 0,
  };

  // Bind marker  :name  or  ?
  const BIND_MARKER = {
    className: 'template-variable',
    variants: [
      { begin: /:[a-zA-Z_][a-zA-Z0-9_]*/ },
      { begin: /\?/ },
    ],
  };

  // Table/keyspace references should win over keywords used as identifiers.
  const TABLE_REFERENCE = {
    className: 'title',
    begin: /(?<=\b(?:FROM|INTO|UPDATE|USE|TRUNCATE|TABLE(?:\s+IF\s+NOT\s+EXISTS)?|VIEW|INDEX|KEYSPACE|ON)\s+)[a-zA-Z_][a-zA-Z0-9_]*(?:\s*\.\s*[a-zA-Z_][a-zA-Z0-9_]*)*/i,
    relevance: 0,
  };

  const USERS_KEYWORD = {
    className: 'keyword',
    begin: /(?<=\bLIST\s+)USERS\b/i,
    relevance: 0,
  };

  // -----------------------------------------------------------------
  // Language definition
  // -----------------------------------------------------------------
  return {
    name: 'CQL',
    aliases: ['cassandra'],
    case_insensitive: true,
    keywords: {
      keyword: KEYWORDS,
      meta: CQLSH_KEYWORDS,
      type: TYPES,
      built_in: FUNCTIONS,
      literal: LITERALS,
    },
    contains: [
      LINE_COMMENT,
      CPP_COMMENT,
      BLOCK_COMMENT,
      STRING,
      DOLLAR_STRING,
      QUOTED_IDENTIFIER,
      UUID,
      BLOB,
      NUMBER,
      USERS_KEYWORD,
      TABLE_REFERENCE,
      FUNCTION_CALL,
      TYPE,
      BIND_MARKER,
      {
        // Keyspace or table references:  keyspace.table
        className: 'title',
        begin: /\b[a-zA-Z_][a-zA-Z0-9_]*\s*\.\s*[a-zA-Z_][a-zA-Z0-9_]*\b/,
        relevance: 0,
      },
    ],
  };
}
