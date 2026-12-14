/*
 * SQL — fundamentals: data, databases & DBMS, data types, and each command
 * group (DDL, DML, DCL, TCL) in depth. Merged via course-extensions/sql.js.
 * Examples are SQLite-compatible unless a comment names another database.
 */

export default [
  {
    title: 'Data, Database & DBMS',
    before: 'What is SQL',
    image: '/images/sql/sql-dbms.svg',
    content: `Before learning SQL it helps to be precise about three words that are often mixed up: **data**, **database** and **DBMS**.

### What is data?

**Data** is raw facts — numbers, text, dates, images — with no context: \`42\`, \`"Lisbon"\`, \`2026-01-05\`. When data is organised and given meaning ("customer *Alice*, age *42*, lives in *Lisbon*") it becomes **information**, which people use to make decisions.

| | Data | Information |
|---|---|---|
| Nature | raw, unprocessed facts | processed, organised, meaningful |
| Example | \`120.50\`, \`2026-01-05\`, \`C-17\` | "Customer C-17 spent €120.50 on 5 Jan 2026" |
| Useful alone? | rarely | yes — answers a question |

Data can be **structured** (fits rows and columns: orders, invoices), **semi-structured** (JSON, XML, logs with some structure) or **unstructured** (images, videos, free text).

### What is a database?

A **database** is an organised, persistent collection of related data, stored so it can be **searched, updated and shared** efficiently and safely. A spreadsheet of customers is a tiny database; a bank's account system is a huge one.

Why not just files? Plain files make it hard to avoid **duplicate and inconsistent data**, to let **many users** work at once, to **secure** individual fields, to **recover** after a crash, and to **query** quickly.

### What is a DBMS?

A **Database Management System (DBMS)** is the *software* that creates, stores, protects and queries databases. Applications never touch the data files directly — they send requests (usually **SQL**) to the DBMS.

A DBMS provides:

- **Data definition** — create tables, types and relationships.
- **Data manipulation** — insert, read, update and delete rows.
- **Query optimisation** — finds the fastest way to answer a query.
- **Concurrency control** — many users at once without corrupting data.
- **Transactions & recovery** — ACID guarantees, backups, crash recovery.
- **Security** — users, roles, permissions (\`GRANT\` / \`REVOKE\`).
- **Integrity** — constraints such as primary and foreign keys.

### Types of DBMS

| Type | Organises data as | Examples |
|---|---|---|
| **Relational (RDBMS)** | tables related by keys, queried with SQL | PostgreSQL, MySQL, SQL Server, Oracle, SQLite |
| Document | JSON-like documents | MongoDB, Couchbase |
| Key-value | key → value pairs | Redis, DynamoDB |
| Column-family | wide rows grouped in column families | Cassandra, HBase |
| Graph | nodes and edges | Neo4j |
| Hierarchical / network (historic) | trees / linked records | IBM IMS |

This course focuses on **relational** databases: data lives in **tables** (relations) of **rows** (records / tuples) and **columns** (fields / attributes), and tables are linked through **keys**.

### Relational vocabulary

| Term | Meaning | Also called |
|---|---|---|
| Table | a set of rows with the same columns | relation |
| Row | one record, e.g. one customer | tuple, record |
| Column | one property of every row | attribute, field |
| Primary key | column(s) that uniquely identify a row | PK |
| Foreign key | column that points to a primary key in another table | FK |
| Schema | the structure: tables, columns, types, constraints | — |`,
    code: `-- A tiny relational database: two related tables

CREATE TABLE customers (
  id    INTEGER PRIMARY KEY,         -- identifies each row
  name  TEXT NOT NULL,
  city  TEXT
);

CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),   -- relationship
  ordered_on  TEXT,
  total       REAL
);

-- Data: raw facts
INSERT INTO customers VALUES (1, 'Alice', 'Lisbon'), (2, 'Ben', 'Berlin');
INSERT INTO orders VALUES (10, 1, '2026-01-05', 120.50), (11, 1, '2026-02-01', 80.00), (12, 2, '2026-02-03', 45.25);

-- Information: data combined and summarised to answer a question
SELECT c.name,
       COUNT(o.id)  AS orders_placed,
       SUM(o.total) AS total_spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.name
ORDER BY total_spent DESC;`,
    codeLabel: 'From raw data to information',
    codeLanguage: 'sql',
    keyPoints: [
      'Data = raw facts; information = data processed into something meaningful.',
      'A database is an organised, persistent collection of related data.',
      'A DBMS is the software that stores, secures, queries and recovers databases.',
      'Relational DBMSs store data in tables linked by keys and are queried with SQL.',
      'Rows are records, columns are attributes, and the schema describes the structure.',
    ],
  },
  {
    title: 'Data Types & Length',
    after: 'What is SQL',
    image: '/images/sql/sql-data-types.svg',
    content: `Every column has a **data type** that decides what values it can hold, how much space each value takes, which operations are allowed and how values sort. Many types also take a **length**, **precision** or **scale** in parentheses.

### Numeric types

| Type | Size | Range / precision | Use for |
|---|---|---|---|
| \`TINYINT\` | 1 byte | 0–255 (SQL Server) or −128–127 (MySQL) | flags, small codes |
| \`SMALLINT\` | 2 bytes | −32,768 to 32,767 | small counters |
| \`INT\` / \`INTEGER\` | 4 bytes | about ±2.1 billion | ids, quantities |
| \`BIGINT\` | 8 bytes | about ±9.2 × 10¹⁸ | large ids, counters |
| \`DECIMAL(p, s)\` / \`NUMERIC(p, s)\` | varies | exact: *p* total digits, *s* after the point | **money**, rates |
| \`FLOAT\` / \`REAL\` / \`DOUBLE\` | 4 / 8 bytes | approximate (binary floating point) | measurements, science |

\`DECIMAL(7, 2)\` stores up to **7 digits, 2 of them after the decimal point** → max \`99999.99\`. Never store money in \`FLOAT\`: \`0.1 + 0.2\` is not exactly \`0.3\`.

### String (character) types

| Type | Storage | Notes |
|---|---|---|
| \`CHAR(n)\` | always *n* characters (padded with spaces) | fixed-length codes: \`CHAR(2)\` country, \`CHAR(3)\` currency |
| \`VARCHAR(n)\` | actual length + 1–2 bytes | most text: names, e-mails; *n* = maximum length |
| \`TEXT\` / \`CLOB\` / \`VARCHAR(MAX)\` | large, variable | descriptions, articles |
| \`NCHAR(n)\` / \`NVARCHAR(n)\` | Unicode (SQL Server) | names in any language; MySQL/PostgreSQL use UTF-8 \`VARCHAR\` instead |

**Length matters:** inserting 120 characters into \`VARCHAR(100)\` raises an error in PostgreSQL, SQL Server and strict-mode MySQL. (SQLite does not enforce lengths — it treats \`VARCHAR(100)\` as \`TEXT\`.) Choose limits from real business rules: e-mail ≤ 254, ISO country code = 2, phone ≤ 20.

### Date and time types

| Type | Example | Notes |
|---|---|---|
| \`DATE\` | \`2026-12-14\` | calendar date only |
| \`TIME\` | \`14:30:00\` | time of day |
| \`DATETIME\` / \`DATETIME2\` | \`2026-12-14 14:30:00\` | SQL Server / MySQL |
| \`TIMESTAMP\` | \`2026-12-14 14:30:00\` | PostgreSQL; \`TIMESTAMPTZ\` stores time-zone-aware instants |
| \`INTERVAL\` | \`'7 days'\` | PostgreSQL durations |

Always write dates in ISO format \`'YYYY-MM-DD'\` — it is unambiguous and sorts correctly.

### Other types

\`BOOLEAN\` (\`BIT\` in SQL Server), \`BLOB\` / \`VARBINARY\` / \`BYTEA\` for binary data, \`JSON\` / \`JSONB\`, \`UUID\` / \`UNIQUEIDENTIFIER\`, \`XML\`, \`ENUM\` (MySQL), arrays (PostgreSQL).

### Same idea, different names

| Concept | PostgreSQL | MySQL | SQL Server | Oracle | SQLite |
|---|---|---|---|---|---|
| Integer | \`INTEGER\` | \`INT\` | \`INT\` | \`NUMBER(10)\` | \`INTEGER\` |
| Exact decimal | \`NUMERIC(10,2)\` | \`DECIMAL(10,2)\` | \`DECIMAL(10,2)\` | \`NUMBER(10,2)\` | \`NUMERIC\` |
| Variable text | \`VARCHAR(n)\` / \`TEXT\` | \`VARCHAR(n)\` | \`NVARCHAR(n)\` | \`VARCHAR2(n)\` | \`TEXT\` |
| Date + time | \`TIMESTAMP\` | \`DATETIME\` | \`DATETIME2\` | \`TIMESTAMP\` | \`TEXT\` (ISO string) |
| Boolean | \`BOOLEAN\` | \`TINYINT(1)\` / \`BOOLEAN\` | \`BIT\` | \`NUMBER(1)\` | \`INTEGER\` 0/1 |

### Choosing a type

Pick the **smallest type that safely fits** the data: smaller rows mean more rows per page, smaller indexes and faster queries. Use \`DECIMAL\` for money, \`DATE\`/\`TIMESTAMP\` (not strings) for dates in server databases, and the same type on both sides of a join.`,
    code: `CREATE TABLE products (
  id          INTEGER       PRIMARY KEY,
  sku         CHAR(8)       NOT NULL,          -- always 8 chars, e.g. 'PEN-0001'
  name        VARCHAR(80)   NOT NULL,          -- up to 80 chars
  description TEXT,                            -- long, optional
  price       DECIMAL(10,2) NOT NULL,          -- exact: 99999999.99 max
  weight_kg   REAL,                            -- approximate is fine here
  in_stock    BOOLEAN       DEFAULT 1,
  released_on DATE,
  updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO products (id, sku, name, price, weight_kg, released_on)
VALUES (1, 'PEN-0001', 'Fountain Pen', 24.90, 0.035, '2026-03-01'),
       (2, 'NTB-0002', 'Notebook A5',   6.50, 0.210, '2025-11-15');

-- Inspect the type of each value (SQLite)
SELECT name, typeof(price) AS price_type, typeof(released_on) AS date_type,
       length(sku) AS sku_len, length(name) AS name_len
FROM products;

-- Why DECIMAL for money: floating point is approximate
SELECT 0.1 + 0.2              AS float_sum,          -- 0.30000000000000004
       CAST(0.1 + 0.2 AS TEXT) AS as_text;

-- Converting between types
SELECT CAST('42' AS INTEGER) + 1 AS num,
       CAST(24.90 AS INTEGER)    AS truncated,
       CAST(7 AS REAL) / 2       AS real_division;`,
    codeLabel: 'Choosing types and lengths',
    codeLanguage: 'sql',
    examples: [
      {
        title: 'Length, precision and scale errors (PostgreSQL / SQL Server)',
        language: 'sql',
        explanation: 'Server databases enforce declared lengths and precision. SQLite does not, which is why this example targets PostgreSQL.',
        code: `CREATE TABLE t (
  code  CHAR(3),
  name  VARCHAR(5),
  price NUMERIC(5, 2)      -- max 999.99
);

INSERT INTO t VALUES ('EUR', 'Pen', 12.345);
-- price is rounded to 12.35 (scale 2)

INSERT INTO t VALUES ('USD', 'Notebook', 1.00);
-- ERROR: value too long for type character varying(5)

INSERT INTO t VALUES ('GBP', 'Ink', 1000.00);
-- ERROR: numeric field overflow (precision 5, scale 2 → |x| < 1000)

SELECT code, length(code), octet_length(code) FROM t;
-- CHAR(3) always uses 3 characters`,
      },
    ],
    keyPoints: [
      'The data type controls allowed values, storage size, operations and sorting.',
      '`VARCHAR(n)` = variable length up to n; `CHAR(n)` = always n (padded).',
      '`DECIMAL(p, s)` is exact: p total digits, s after the point — use it for money.',
      'Use real `DATE`/`TIMESTAMP` types and ISO `YYYY-MM-DD` literals.',
      'Type names differ between databases; the concepts are the same.',
    ],
  },
  {
    title: 'DDL: CREATE, ALTER, DROP & TRUNCATE',
    after: 'SQL Commands: DDL, DQL, DML, DCL & TCL',
    image: '/images/sql/sql-ddl.svg',
    content: `**DDL (Data Definition Language)** statements create and change the **structure** of the database — tables, columns, indexes, views — rather than the rows inside them.

### CREATE

\`CREATE\` builds a new object. For tables you list each column with its **type** and optional **constraints**.

- \`CREATE TABLE name (...)\` — new table.
- \`CREATE TABLE IF NOT EXISTS ...\` — skip if it already exists (PostgreSQL, MySQL, SQLite).
- \`CREATE TABLE copy AS SELECT ...\` — new table from a query (structure + data, no constraints).
- Also: \`CREATE DATABASE\`, \`CREATE SCHEMA\`, \`CREATE INDEX\`, \`CREATE VIEW\`.

### ALTER

\`ALTER TABLE\` changes an existing table without losing its data.

| Change | Standard / PostgreSQL | MySQL | SQL Server |
|---|---|---|---|
| Add column | \`ADD COLUMN phone VARCHAR(20)\` | same | \`ADD phone VARCHAR(20)\` |
| Drop column | \`DROP COLUMN phone\` | same | same |
| Rename column | \`RENAME COLUMN a TO b\` | same (8.0+) | \`EXEC sp_rename 't.a', 'b', 'COLUMN'\` |
| Change type | \`ALTER COLUMN x TYPE BIGINT\` | \`MODIFY COLUMN x BIGINT\` | \`ALTER COLUMN x BIGINT\` |
| Add constraint | \`ADD CONSTRAINT chk CHECK (x > 0)\` | same | same |
| Rename table | \`RENAME TO new_name\` | \`RENAME TO new_name\` | \`EXEC sp_rename 'old', 'new'\` |

### DROP

\`DROP TABLE\` removes the table **definition and all its data, indexes, constraints and triggers**. It cannot be undone outside a transaction. \`DROP TABLE IF EXISTS\` avoids an error when it is missing; \`CASCADE\` (PostgreSQL) also drops dependent views and foreign keys.

### TRUNCATE

\`TRUNCATE TABLE\` deletes **all rows** quickly but **keeps the structure**. It deallocates data pages instead of deleting row by row, so it is much faster than \`DELETE\` on big tables, usually resets identity/auto-increment counters, does not fire row triggers and cannot have a \`WHERE\` clause. It fails if other tables reference the table through foreign keys (unless \`CASCADE\` in PostgreSQL). SQLite has no \`TRUNCATE\` — use \`DELETE FROM t;\`.

### DELETE vs TRUNCATE vs DROP

| | \`DELETE\` | \`TRUNCATE\` | \`DROP\` |
|---|---|---|---|
| Category | DML | DDL | DDL |
| Removes | rows matching \`WHERE\` | all rows | table + rows |
| \`WHERE\` allowed | yes | no | no |
| Structure kept | yes | yes | no |
| Speed | slower (logged per row) | fast | fast |
| Triggers fire | yes | no | no |
| Resets identity | no | yes (most engines) | — |`,
    code: `-- CREATE ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
  id         INTEGER PRIMARY KEY,
  name       VARCHAR(80) NOT NULL,
  email      VARCHAR(254) UNIQUE,
  enrolled   DATE DEFAULT CURRENT_DATE
);

INSERT INTO students (name, email) VALUES ('Ana', 'ana@uni.edu'), ('Ben', 'ben@uni.edu');

-- ALTER: add, rename, drop columns ---------------------------------------
ALTER TABLE students ADD COLUMN phone VARCHAR(20);
ALTER TABLE students RENAME COLUMN phone TO mobile;
ALTER TABLE students DROP COLUMN mobile;
ALTER TABLE students RENAME TO learners;

-- CREATE TABLE AS SELECT: copy structure + data ---------------------------
CREATE TABLE learners_backup AS SELECT * FROM learners;

-- CREATE INDEX (also DDL) ---------------------------------------------------
CREATE INDEX idx_learners_name ON learners(name);

-- TRUNCATE (SQLite has none: DELETE without WHERE is optimised the same way)
DELETE FROM learners_backup;            -- PostgreSQL/MySQL/SQL Server: TRUNCATE TABLE learners_backup;
SELECT COUNT(*) AS rows_after_truncate FROM learners_backup;   -- 0, table still exists

-- DROP --------------------------------------------------------------------
DROP INDEX idx_learners_name;
DROP TABLE IF EXISTS learners_backup;

-- Inspect what is left (SQLite catalog)
SELECT type, name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%';`,
    codeLabel: 'CREATE, ALTER, TRUNCATE and DROP in sequence',
    codeLanguage: 'sql',
    examples: [
      {
        title: 'ALTER in the main dialects',
        language: 'sql',
        code: `-- PostgreSQL
ALTER TABLE employees ADD COLUMN bonus NUMERIC(10,2) DEFAULT 0;
ALTER TABLE employees ALTER COLUMN bonus TYPE NUMERIC(12,2);
ALTER TABLE employees ALTER COLUMN bonus SET NOT NULL;
ALTER TABLE employees ADD CONSTRAINT chk_bonus CHECK (bonus >= 0);
TRUNCATE TABLE audit_log RESTART IDENTITY CASCADE;

-- MySQL
ALTER TABLE employees ADD COLUMN bonus DECIMAL(10,2) DEFAULT 0 AFTER salary;
ALTER TABLE employees MODIFY COLUMN bonus DECIMAL(12,2) NOT NULL;
TRUNCATE TABLE audit_log;

-- SQL Server
ALTER TABLE employees ADD bonus DECIMAL(10,2) NOT NULL CONSTRAINT df_bonus DEFAULT 0;
ALTER TABLE employees ALTER COLUMN bonus DECIMAL(12,2) NOT NULL;
EXEC sp_rename 'employees.bonus', 'annual_bonus', 'COLUMN';
TRUNCATE TABLE audit_log;`,
        explanation: 'Syntax for changing column types and renaming differs most between databases; adding and dropping columns is almost identical.',
      },
    ],
    keyPoints: [
      'DDL defines structure: `CREATE`, `ALTER`, `DROP`, `TRUNCATE` (plus `RENAME`, `COMMENT`).',
      '`ALTER TABLE` adds, drops, renames and retypes columns while keeping the data.',
      '`TRUNCATE` empties a table fast and keeps it; `DROP` removes the table entirely.',
      'Use `IF EXISTS` / `IF NOT EXISTS` to write re-runnable scripts.',
      'DDL auto-commits in MySQL and Oracle — run it carefully in production.',
    ],
  },
  {
    title: 'DML: INSERT, UPDATE & DELETE',
    after: 'DDL: CREATE, ALTER, DROP & TRUNCATE',
    image: '/images/sql/sql-dml.svg',
    content: `**DML (Data Manipulation Language)** changes the **rows** stored in tables. DML is fully transactional, so changes can be rolled back until they are committed.

### INSERT

| Form | Example |
|---|---|
| Single row, named columns (**recommended**) | \`INSERT INTO emp (name, salary) VALUES ('Ana', 5000);\` |
| Many rows at once | \`INSERT INTO emp (name, salary) VALUES ('Ben', 4000), ('Cy', 3000);\` |
| From a query | \`INSERT INTO archive (id, name) SELECT id, name FROM emp WHERE left_on IS NOT NULL;\` |
| Default values | omitted columns get their \`DEFAULT\` (or \`NULL\`) |
| Return generated keys | \`RETURNING id\` (PostgreSQL, SQLite 3.35+), \`OUTPUT inserted.id\` (SQL Server) |

Always list the column names: the statement keeps working when someone adds a column later.

### UPDATE

\`UPDATE table SET col = value, ... WHERE condition;\` changes matching rows. Expressions can use the current value (\`salary = salary * 1.10\`), \`CASE\`, or a subquery. **Without \`WHERE\` every row changes.**

### DELETE

\`DELETE FROM table WHERE condition;\` removes matching rows. Foreign keys may block it (\`RESTRICT\`) or remove children too (\`ON DELETE CASCADE\`). **Without \`WHERE\` every row is deleted.**

### Safe-change routine

1. Write the \`WHERE\` as a \`SELECT\` first and check the rows/count.
2. Run the \`UPDATE\` / \`DELETE\` inside \`BEGIN … COMMIT\`.
3. Check the affected-row count; \`ROLLBACK\` if it is not what you expected.
4. Prefer **soft deletes** (\`deleted_at\` column) for business data you may need later.

### Upsert (insert or update)

| Database | Syntax |
|---|---|
| PostgreSQL / SQLite | \`INSERT … ON CONFLICT (key) DO UPDATE SET …\` |
| MySQL | \`INSERT … ON DUPLICATE KEY UPDATE …\` |
| SQL Server / Oracle | \`MERGE INTO target USING source ON … WHEN MATCHED THEN UPDATE … WHEN NOT MATCHED THEN INSERT …\` |`,
    code: `CREATE TABLE employees (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  name    TEXT NOT NULL,
  dept    TEXT NOT NULL,
  salary  REAL NOT NULL,
  active  INTEGER NOT NULL DEFAULT 1
);

-- INSERT: one row, many rows, defaults
INSERT INTO employees (name, dept, salary) VALUES ('Ana', 'IT', 5000);
INSERT INTO employees (name, dept, salary) VALUES
  ('Ben', 'IT', 4000), ('Cy', 'HR', 3000), ('Dee', 'Sales', 3500);

-- INSERT ... RETURNING the generated id (PostgreSQL, SQLite 3.35+)
INSERT INTO employees (name, dept, salary) VALUES ('Eve', 'HR', 3200) RETURNING id, name;

-- UPDATE: preview first, then change
SELECT * FROM employees WHERE dept = 'IT';
UPDATE employees SET salary = salary * 1.10 WHERE dept = 'IT';

-- UPDATE several columns with CASE
UPDATE employees
SET salary = CASE WHEN dept = 'HR' THEN salary + 200 ELSE salary END,
    active = CASE WHEN name = 'Dee' THEN 0 ELSE active END;

-- DELETE matching rows
DELETE FROM employees WHERE active = 0;

-- INSERT ... SELECT: copy rows into another table
CREATE TABLE it_team (id INTEGER, name TEXT);
INSERT INTO it_team (id, name) SELECT id, name FROM employees WHERE dept = 'IT';

-- Upsert: insert or update on key conflict (PostgreSQL / SQLite)
CREATE TABLE stock (sku TEXT PRIMARY KEY, qty INTEGER);
INSERT INTO stock VALUES ('PEN', 10);
INSERT INTO stock VALUES ('PEN', 5)
  ON CONFLICT (sku) DO UPDATE SET qty = stock.qty + excluded.qty;

SELECT * FROM employees;
SELECT * FROM stock;          -- PEN | 15`,
    codeLabel: 'INSERT, UPDATE, DELETE and upsert',
    codeLanguage: 'sql',
    examples: [
      {
        title: 'Safe UPDATE / DELETE inside a transaction',
        language: 'sql',
        code: `CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, status TEXT);
INSERT INTO accounts VALUES (1,'Ana','active'),(2,'Ben','closed'),(3,'Cy','closed');

BEGIN;
  SELECT COUNT(*) AS will_delete FROM accounts WHERE status = 'closed';  -- expect 2
  DELETE FROM accounts WHERE status = 'closed';
  SELECT changes() AS deleted;          -- SQLite; @@ROWCOUNT (SQL Server), ROW_COUNT() (MySQL)
COMMIT;                                 -- or ROLLBACK if the count was wrong

SELECT * FROM accounts;`,
        explanation: 'Counting first and wrapping the change in a transaction turns a risky one-liner into a reversible operation.',
      },
      {
        title: 'MERGE (SQL Server / Oracle / PostgreSQL 15+)',
        language: 'sql',
        code: `MERGE INTO stock AS t
USING (VALUES ('PEN', 5), ('INK', 20)) AS s(sku, qty)
   ON t.sku = s.sku
WHEN MATCHED THEN
     UPDATE SET qty = t.qty + s.qty
WHEN NOT MATCHED THEN
     INSERT (sku, qty) VALUES (s.sku, s.qty);`,
        explanation: '`MERGE` synchronises a target table with a source in one statement: update matches, insert the rest (and optionally delete).',
      },
    ],
    keyPoints: [
      'DML changes rows: `INSERT`, `UPDATE`, `DELETE` (and `MERGE` / upsert).',
      'Always name columns in `INSERT`; insert many rows with one multi-row `VALUES`.',
      '`UPDATE` and `DELETE` without `WHERE` affect every row — preview with `SELECT` first.',
      'Wrap risky changes in a transaction and check the affected-row count.',
      'Use `ON CONFLICT` / `ON DUPLICATE KEY` / `MERGE` for insert-or-update.',
    ],
  },
  {
    title: 'DCL: GRANT & REVOKE',
    after: 'DML: INSERT, UPDATE & DELETE',
    image: '/images/sql/sql-dcl.svg',
    content: `**DCL (Data Control Language)** decides **who may do what** in the database. Server databases (PostgreSQL, MySQL, SQL Server, Oracle) have users and roles; embedded SQLite has none — access is controlled by file permissions.

### Privileges

| Privilege | Allows |
|---|---|
| \`SELECT\` | read rows (optionally specific columns) |
| \`INSERT\`, \`UPDATE\`, \`DELETE\` | change rows |
| \`EXECUTE\` | run a stored procedure / function |
| \`CREATE\`, \`ALTER\`, \`DROP\` | change structure |
| \`REFERENCES\` | create foreign keys pointing at a table |
| \`ALL PRIVILEGES\` | everything on the object |

### GRANT

\`GRANT privilege [, …] ON object TO user_or_role [WITH GRANT OPTION];\`

\`WITH GRANT OPTION\` lets the receiver pass the privilege on — use it sparingly.

### REVOKE

\`REVOKE privilege [, …] ON object FROM user_or_role;\` takes a privilege away. (SQL Server also has \`DENY\`, which blocks a privilege even if a role grants it.)

### Roles

A **role** is a named bundle of privileges. Grant privileges to roles (\`reporting\`, \`app_rw\`, \`admin\`) and add users to roles; when someone changes jobs you change their role membership instead of dozens of individual grants.

### Principle of least privilege

- The application account gets only \`SELECT/INSERT/UPDATE/DELETE\` on its tables — **never** \`DROP\` or superuser.
- Reporting tools get read-only access, ideally to **views** that hide sensitive columns.
- Migrations run with a separate, more powerful account.
- Review grants regularly and revoke what is unused.`,
    code: `-- PostgreSQL syntax (MySQL and SQL Server are very similar; SQLite has no users)

-- 1. Create roles that describe jobs
CREATE ROLE reporting;                       -- read-only analysts
CREATE ROLE app_rw;                          -- the application

-- 2. Grant privileges to roles
GRANT SELECT ON customers, orders TO reporting;
GRANT SELECT, INSERT, UPDATE, DELETE ON customers, orders TO app_rw;
GRANT USAGE, SELECT ON SEQUENCE orders_id_seq TO app_rw;   -- needed for SERIAL ids

-- Column-level grant: hide salary from HR assistants
GRANT SELECT (id, name, dept) ON employees TO hr_assistant;

-- 3. Create login users and put them in roles
CREATE USER anna     WITH PASSWORD 'change-me';
CREATE USER shop_api WITH PASSWORD 'from-a-secret-store';
GRANT reporting TO anna;
GRANT app_rw    TO shop_api;

-- 4. Take privileges away
REVOKE DELETE ON orders FROM app_rw;         -- app may no longer delete orders
REVOKE reporting FROM anna;                  -- anna leaves the analytics team

-- 5. Inspect grants
SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_name IN ('customers', 'orders');

-- MySQL equivalents
-- CREATE USER 'anna'@'%' IDENTIFIED BY 'change-me';
-- GRANT SELECT ON shop.* TO 'anna'@'%';
-- REVOKE SELECT ON shop.* FROM 'anna'@'%';
-- SHOW GRANTS FOR 'anna'@'%';

-- SQL Server equivalents
-- CREATE LOGIN anna WITH PASSWORD = 'Change-me1!';  CREATE USER anna FOR LOGIN anna;
-- ALTER ROLE db_datareader ADD MEMBER anna;
-- GRANT EXECUTE ON dbo.usp_PlaceOrder TO app_rw;
-- DENY DELETE ON dbo.orders TO app_rw;`,
    codeLabel: 'Roles, GRANT and REVOKE (PostgreSQL, with MySQL / SQL Server notes)',
    codeLanguage: 'sql',
    keyPoints: [
      'DCL controls access: `GRANT` gives privileges, `REVOKE` removes them.',
      'Grant privileges to roles, then add users to roles.',
      'Follow least privilege: application accounts never need `DROP` or admin rights.',
      'Column-level grants and views can hide sensitive data.',
      'SQLite has no users; DCL applies to server databases.',
    ],
  },
  {
    title: 'TCL: BEGIN, COMMIT, ROLLBACK & SAVEPOINT',
    after: 'DCL: GRANT & REVOKE',
    image: '/images/sql/sql-tcl.svg',
    content: `**TCL (Transaction Control Language)** groups several statements into one **transaction** — a unit of work that either succeeds completely or has no effect at all.

| Command | Effect |
|---|---|
| \`BEGIN\` / \`BEGIN TRANSACTION\` / \`START TRANSACTION\` | start a transaction (turns off autocommit until it ends) |
| \`COMMIT\` | make every change since \`BEGIN\` permanent and visible to others |
| \`ROLLBACK\` | undo every change since \`BEGIN\` |
| \`SAVEPOINT name\` | mark a point inside the transaction |
| \`ROLLBACK TO [SAVEPOINT] name\` | undo only the work after that savepoint; the transaction stays open |
| \`RELEASE SAVEPOINT name\` | forget a savepoint (keep its changes) |

### Autocommit

By default most tools run in **autocommit** mode: every single statement is its own transaction and is committed immediately. An explicit \`BEGIN\` is needed whenever several statements must succeed or fail **together** — the classic example is moving money between two accounts.

### When to use savepoints

Savepoints let a long transaction recover from a partial failure — e.g. importing an order with many lines, skipping a bad line without throwing away the whole order.

### Good habits

- Keep transactions **short**: they hold locks that block other users.
- Never wait for user input while a transaction is open.
- Let the application framework manage transactions (e.g. Spring's \`@Transactional\`) and roll back on any exception.
- See *Transactions, ACID & Isolation* later in the course for isolation levels and locking.`,
    code: `CREATE TABLE accounts (
  id      INTEGER PRIMARY KEY,
  owner   TEXT NOT NULL,
  balance REAL NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts VALUES (1, 'Ana', 500), (2, 'Ben', 100);

-- 1. Successful transfer: both updates or neither
BEGIN TRANSACTION;
UPDATE accounts SET balance = balance - 200 WHERE id = 1;
UPDATE accounts SET balance = balance + 200 WHERE id = 2;
COMMIT;

SELECT * FROM accounts;            -- Ana 300, Ben 300

-- 2. Changed our mind: ROLLBACK undoes everything since BEGIN
BEGIN;
UPDATE accounts SET balance = 0 WHERE id = 1;
ROLLBACK;

SELECT * FROM accounts;            -- still Ana 300, Ben 300

-- 3. SAVEPOINT: undo only part of the work
BEGIN;
UPDATE accounts SET balance = balance - 50 WHERE id = 1;     -- keep this
SAVEPOINT before_fee;
UPDATE accounts SET balance = balance - 5  WHERE id = 2;     -- fee, then undone
ROLLBACK TO before_fee;
RELEASE before_fee;
COMMIT;

SELECT * FROM accounts;            -- Ana 250, Ben 300

-- 4. A failing statement inside a transaction (uncomment to try):
-- BEGIN;
-- UPDATE accounts SET balance = balance - 1000 WHERE id = 2;  -- violates CHECK → error
-- ROLLBACK;                                                  -- the application undoes the work`,
    codeLabel: 'BEGIN, COMMIT, ROLLBACK and SAVEPOINT',
    codeLanguage: 'sql',
    examples: [
      {
        title: 'Error handling with TRY…CATCH (SQL Server)',
        language: 'sql',
        code: `BEGIN TRY
    BEGIN TRANSACTION;
        UPDATE accounts SET balance = balance - 200 WHERE id = 1;
        UPDATE accounts SET balance = balance + 200 WHERE id = 2;
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;           -- re-raise the original error to the caller
END CATCH;`,
        explanation: 'Production procedures roll back on any error so a half-finished transfer is never committed.',
      },
    ],
    keyPoints: [
      'A transaction is all-or-nothing: `BEGIN` … `COMMIT` or `ROLLBACK`.',
      'Autocommit makes each statement its own transaction unless you `BEGIN` explicitly.',
      '`SAVEPOINT` + `ROLLBACK TO` undo part of a transaction without abandoning it.',
      'Keep transactions short to avoid holding locks.',
    ],
  },
];
