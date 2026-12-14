/*
 * SQL — constraints in depth and query building blocks: operators, logical
 * operators, ORDER BY / TOP / DISTINCT, every JOIN type, aliases, comments
 * and NULL functions. Merged via course-extensions/sql.js.
 * Examples are SQLite-compatible unless a comment names another database.
 */

// Shared sample data for the query examples.
const STAFF = `-- Sample data -------------------------------------------------
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);
CREATE TABLE staff (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  dept_id INTEGER REFERENCES departments(id),
  manager_id INTEGER REFERENCES staff(id),
  salary REAL NOT NULL,
  bonus REAL,
  email TEXT,
  hired_on TEXT NOT NULL
);
INSERT INTO departments VALUES (1,'Engineering','Lisbon'),(2,'Sales','Berlin'),(3,'Marketing','Paris'),(4,'Legal','Lisbon');
INSERT INTO staff VALUES
  (1,'Alice',  1, NULL, 9000, 1500, 'alice@corp.io', '2018-03-01'),
  (2,'Bob',    1, 1,    6500, NULL, 'bob@corp.io',   '2020-07-15'),
  (3,'Charlie',1, 1,    7200, 800,  NULL,            '2019-11-04'),
  (4,'Diana',  2, NULL, 7000, 2000, 'diana@corp.io', '2017-01-20'),
  (5,'Eve',    2, 4,    4800, NULL, 'eve@corp.io',   '2022-05-09'),
  (6,'Frank',  3, NULL, 5300, 300,  NULL,            '2021-02-28'),
  (7,'Grace',  NULL, 4, 4800, NULL, 'grace@corp.io', '2023-09-01');
-- ---------------------------------------------------------------
`;

export default [
  {
    title: 'Keys & Constraints: PRIMARY, UNIQUE, FOREIGN, CHECK, DEFAULT, INDEX & AUTO INCREMENT',
    after: 'Tables, Schema, Data Types & Constraints',
    image: '/images/sql/sql-keys-constraints.svg',
    content: `**Constraints** are rules the database enforces on every \`INSERT\` and \`UPDATE\`. They keep bad data out no matter which application, script or person writes it.

### PRIMARY KEY

Uniquely identifies each row. Implies **NOT NULL + UNIQUE**, one per table, and is indexed automatically. It can be a single column (\`id\`) or **composite** (\`PRIMARY KEY (order_id, line_no)\`). Prefer short, stable, meaningless *surrogate keys* (auto-increment integers or UUIDs) over business data such as e-mail.

### UNIQUE KEY

No two rows may share the value (or combination of values). Unlike the primary key, a table can have many unique constraints and the column may be \`NULL\` (most databases allow multiple NULLs; SQL Server allows only one). Use it for natural identifiers: e-mail, username, SKU.

### FOREIGN KEY

A column that must match a primary/unique key in a **parent** table, preventing *orphan* rows. Referential actions decide what happens when the parent changes:

| Action | When the parent row is deleted / its key updated |
|---|---|
| \`NO ACTION\` / \`RESTRICT\` (default) | the change is rejected while children exist |
| \`CASCADE\` | children are deleted / updated too |
| \`SET NULL\` | children's FK becomes \`NULL\` |
| \`SET DEFAULT\` | children's FK gets its default value |

*(SQLite enforces foreign keys only after \`PRAGMA foreign_keys = ON;\`.)*

### NOT NULL, CHECK, DEFAULT

| Constraint | Rule | Example |
|---|---|---|
| \`NOT NULL\` | a value is required | \`name VARCHAR(80) NOT NULL\` |
| \`CHECK\` | a boolean condition must not be false | \`CHECK (salary >= 0)\`, \`CHECK (end_date > start_date)\` |
| \`DEFAULT\` | value used when the column is omitted | \`status VARCHAR(10) DEFAULT 'NEW'\`, \`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\` |

### INDEX

An **index** is not a rule but a lookup structure (usually a B-tree) that speeds up \`WHERE\`, \`JOIN\` and \`ORDER BY\` on its columns, at the cost of extra storage and slower writes. A **unique index** also enforces uniqueness. Primary keys and unique constraints create indexes automatically; foreign key columns usually need one created by hand.

### AUTO INCREMENT (identity)

Lets the database generate the next id automatically. Every engine spells it differently:

| Database | Syntax |
|---|---|
| SQL standard / PostgreSQL 10+ / Oracle 12c+ | \`id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY\` |
| PostgreSQL (classic) | \`id SERIAL PRIMARY KEY\` / \`BIGSERIAL\` |
| MySQL / MariaDB | \`id INT AUTO_INCREMENT PRIMARY KEY\` |
| SQL Server | \`id INT IDENTITY(1,1) PRIMARY KEY\` (seed, increment) |
| SQLite | \`id INTEGER PRIMARY KEY\` (add \`AUTOINCREMENT\` to never reuse ids) |
| Oracle (classic) | \`CREATE SEQUENCE\` + \`DEFAULT seq.NEXTVAL\` |

Get the generated value with \`RETURNING id\` (PostgreSQL/SQLite), \`LAST_INSERT_ID()\` (MySQL), \`SCOPE_IDENTITY()\` / \`OUTPUT inserted.id\` (SQL Server). Gaps in the sequence are normal (rolled-back inserts, deletes) — never rely on ids being consecutive.

### Naming constraints

Give constraints explicit names (\`CONSTRAINT uq_users_email UNIQUE (email)\`). Error messages become readable and you can drop or alter them by name later.`,
    code: `PRAGMA foreign_keys = ON;                       -- SQLite only: enforce FKs

CREATE TABLE departments (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,        -- PK + auto increment
  name  VARCHAR(80) NOT NULL,
  CONSTRAINT uq_departments_name UNIQUE (name)    -- named UNIQUE
);

CREATE TABLE employees (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  email     VARCHAR(254) NOT NULL UNIQUE,
  name      VARCHAR(80)  NOT NULL,
  salary    DECIMAL(10,2) NOT NULL CONSTRAINT chk_salary CHECK (salary >= 0),
  status    VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE'
                         CHECK (status IN ('ACTIVE', 'ON_LEAVE', 'LEFT')),
  dept_id   INTEGER CONSTRAINT fk_emp_dept REFERENCES departments(id) ON DELETE SET NULL,
  hired_on  DATE NOT NULL DEFAULT CURRENT_DATE
);

-- Composite primary key
CREATE TABLE project_members (
  project_id  INTEGER NOT NULL,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  role        VARCHAR(20) DEFAULT 'member',
  PRIMARY KEY (project_id, employee_id)
);

-- Index on the FK column used in joins / filters
CREATE INDEX idx_employees_dept ON employees(dept_id);

INSERT INTO departments (name) VALUES ('Engineering'), ('Sales');           -- ids 1, 2 generated
INSERT INTO employees (email, name, salary, dept_id)
VALUES ('ana@corp.io', 'Ana', 5000, 1), ('ben@corp.io', 'Ben', 4000, 2);   -- status, hired_on defaulted

SELECT * FROM employees;

-- Each of these violates a constraint (uncomment one at a time to see the error):
-- INSERT INTO employees (email, name, salary) VALUES ('ana@corp.io', 'Dup', 1);     -- UNIQUE
-- INSERT INTO employees (email, name, salary) VALUES ('x@corp.io', NULL, 1);        -- NOT NULL
-- INSERT INTO employees (email, name, salary) VALUES ('y@corp.io', 'Neg', -5);      -- CHECK
-- INSERT INTO employees (email, name, salary, dept_id) VALUES ('z@corp.io','Z',1,99); -- FOREIGN KEY

-- ON DELETE SET NULL in action
DELETE FROM departments WHERE id = 2;
SELECT name, dept_id FROM employees;     -- Ben now has dept_id NULL`,
    codeLabel: 'All constraint types in one schema',
    codeLanguage: 'sql',
    examples: [
      {
        title: 'AUTO INCREMENT in each database',
        language: 'sql',
        code: `-- PostgreSQL (standard identity)
CREATE TABLE orders (
  id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  total NUMERIC(10,2) NOT NULL
);
INSERT INTO orders (total) VALUES (19.99) RETURNING id;

-- MySQL
CREATE TABLE orders (
  id    BIGINT AUTO_INCREMENT PRIMARY KEY,
  total DECIMAL(10,2) NOT NULL
) AUTO_INCREMENT = 1000;                 -- start at 1000
INSERT INTO orders (total) VALUES (19.99);
SELECT LAST_INSERT_ID();

-- SQL Server
CREATE TABLE orders (
  id    BIGINT IDENTITY(1000, 1) PRIMARY KEY,   -- seed 1000, step 1
  total DECIMAL(10,2) NOT NULL
);
INSERT INTO orders (total) OUTPUT inserted.id VALUES (19.99);

-- Oracle 12c+
CREATE TABLE orders (
  id    NUMBER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  total NUMBER(10,2) NOT NULL
);`,
        explanation: 'Same concept, five spellings. `GENERATED … AS IDENTITY` is the SQL standard and works in PostgreSQL, Oracle and DB2.',
      },
      {
        title: 'Adding and dropping constraints on an existing table',
        language: 'sql',
        code: `-- PostgreSQL / SQL Server / MySQL 8 (SQLite needs a table rebuild for most of these)
ALTER TABLE employees ADD CONSTRAINT uq_emp_email UNIQUE (email);
ALTER TABLE employees ADD CONSTRAINT chk_emp_salary CHECK (salary BETWEEN 0 AND 1000000);
ALTER TABLE employees ADD CONSTRAINT fk_emp_dept
      FOREIGN KEY (dept_id) REFERENCES departments(id) ON DELETE RESTRICT;
ALTER TABLE employees ALTER COLUMN name SET NOT NULL;          -- PostgreSQL
ALTER TABLE employees DROP CONSTRAINT chk_emp_salary;           -- MySQL: DROP CHECK chk_emp_salary

CREATE UNIQUE INDEX ux_emp_lower_email ON employees (LOWER(email));  -- case-insensitive uniqueness`,
      },
    ],
    keyPoints: [
      'PRIMARY KEY = unique + not null, one per table; prefer surrogate keys.',
      'UNIQUE prevents duplicates and allows NULLs; a table can have many.',
      'FOREIGN KEY keeps relationships valid; choose CASCADE / SET NULL / RESTRICT deliberately.',
      'NOT NULL, CHECK and DEFAULT enforce business rules in the database itself.',
      'AUTO INCREMENT is spelled IDENTITY, SERIAL, AUTO_INCREMENT or INTEGER PRIMARY KEY depending on the engine.',
      'Indexes speed reads but are not constraints (except UNIQUE indexes).',
    ],
  },
  {
    title: 'SELECT, WHERE, Comparison & Arithmetic Operators',
    after: 'CRUD Operations & Filtering',
    image: '/images/sql/sql-operators.svg',
    content: `### The SELECT statement

\`SELECT\` reads data. Only \`SELECT\` (and in most databases \`FROM\`) is mandatory; the other clauses are optional but must appear **in this order**:

~~~sql
SELECT [DISTINCT] columns / expressions
FROM table [JOIN …]
WHERE row_condition
GROUP BY columns
HAVING group_condition
ORDER BY columns
LIMIT n  /  TOP n  /  FETCH FIRST n ROWS ONLY
~~~

- \`SELECT *\` returns all columns — fine for exploring, avoid in application code.
- You can select **expressions**: \`price * qty\`, \`UPPER(name)\`, literals like \`'EUR'\`.
- \`SELECT 1 + 1;\` without \`FROM\` works in PostgreSQL, MySQL, SQL Server and SQLite (Oracle needs \`FROM dual\`).

![Written order vs execution order](/images/sql/sql-query-order.svg)

### The WHERE clause

\`WHERE\` keeps only the rows for which the condition is **TRUE**. Rows where it is FALSE **or UNKNOWN (NULL)** are discarded. It works in \`SELECT\`, \`UPDATE\` and \`DELETE\`. Because \`WHERE\` runs before \`SELECT\`, it cannot use column aliases or aggregates (use \`HAVING\` for aggregates).

### Comparison operators

| Operator | Meaning | Example |
|---|---|---|
| \`=\` | equal | \`dept_id = 1\` |
| \`<>\` or \`!=\` | not equal (\`<>\` is standard) | \`status <> 'LEFT'\` |
| \`<\`, \`<=\` | less than (or equal) | \`salary < 5000\` |
| \`>\`, \`>=\` | greater than (or equal) | \`hired_on >= '2020-01-01'\` |
| \`BETWEEN a AND b\` | inclusive range: \`>= a AND <= b\` | \`salary BETWEEN 5000 AND 7000\` |
| \`IN (…)\` | equal to any value in a list / subquery | \`dept_id IN (1, 3)\` |
| \`LIKE\` | pattern: \`%\` any chars, \`_\` exactly one | \`email LIKE '%@corp.io'\` |
| \`IS NULL\` / \`IS NOT NULL\` | missing / present value | \`bonus IS NULL\` |
| \`NOT\` + any of the above | negation | \`NOT BETWEEN\`, \`NOT IN\`, \`NOT LIKE\` |

Text comparisons are case-sensitive or not depending on the database **collation** (MySQL and SQL Server default to case-insensitive; PostgreSQL is case-sensitive — use \`ILIKE\` or \`LOWER()\`). To search for a literal \`%\` or \`_\` use \`ESCAPE\`: \`LIKE '50\\%%' ESCAPE '\\'\`.

### Arithmetic operators

| Operator | Meaning | Example | Result |
|---|---|---|---|
| \`+\` | add | \`salary + bonus\` | sum |
| \`-\` | subtract | \`price - discount\` | difference |
| \`*\` | multiply | \`price * qty\` | product |
| \`/\` | divide | \`7 / 2\` → \`3\`, \`7.0 / 2\` → \`3.5\` | integer ÷ integer truncates in PostgreSQL, SQL Server, SQLite (MySQL returns 3.5000) |
| \`%\` | modulo (remainder) | \`7 % 3\` | \`1\` (Oracle: \`MOD(7, 3)\`) |

Arithmetic follows normal precedence (\`*\`, \`/\`, \`%\` before \`+\`, \`-\`); use parentheses for clarity. **Any arithmetic with \`NULL\` returns \`NULL\`**: \`salary + NULL\` is \`NULL\`, so wrap optional columns in \`COALESCE(bonus, 0)\`. Division by zero is an error in most databases — guard with \`NULLIF(divisor, 0)\`.`,
    code: STAFF + `
-- SELECT specific columns and an arithmetic expression
SELECT name, salary, salary * 12 AS annual_salary
FROM staff;

-- = and <> / !=
SELECT name FROM staff WHERE dept_id = 1;
SELECT name FROM staff WHERE dept_id <> 1;      -- note: rows with NULL dept_id are NOT returned

-- <, <=, >, >=
SELECT name, salary FROM staff WHERE salary >= 7000;
SELECT name, hired_on FROM staff WHERE hired_on < '2020-01-01';

-- BETWEEN (inclusive)
SELECT name, salary FROM staff WHERE salary BETWEEN 5000 AND 7200;

-- IN / NOT IN
SELECT name FROM staff WHERE dept_id IN (2, 3);

-- LIKE patterns
SELECT name FROM staff WHERE name LIKE 'A%';          -- starts with A
SELECT name FROM staff WHERE name LIKE '%e';          -- ends with e
SELECT name FROM staff WHERE name LIKE '_r%';         -- 2nd letter r
SELECT name FROM staff WHERE email LIKE '%@corp.io';

-- IS NULL / IS NOT NULL (never "= NULL")
SELECT name FROM staff WHERE bonus IS NULL;
SELECT name FROM staff WHERE email IS NOT NULL;

-- Arithmetic operators
SELECT name,
       salary + COALESCE(bonus, 0)        AS total_pay,
       salary - 1000                      AS minus_1000,
       salary * 1.05                      AS after_raise,
       salary / 12                        AS monthly,
       id % 2                             AS odd_even,      -- 1 = odd id
       salary + bonus                     AS null_if_no_bonus
FROM staff;

SELECT 7 / 2 AS int_div, 7.0 / 2 AS real_div, 7 % 3 AS remainder, 10 / NULLIF(0, 0) AS safe_div;`,
    codeLabel: 'Every comparison and arithmetic operator',
    codeLanguage: 'sql',
    keyPoints: [
      'Clauses are written SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT.',
      'WHERE keeps rows where the condition is TRUE; NULL comparisons are UNKNOWN and dropped.',
      'BETWEEN is inclusive; IN matches a list; LIKE uses `%` (many chars) and `_` (one char).',
      'Use `IS NULL` / `IS NOT NULL`, never `= NULL`.',
      'Arithmetic: `+ - * / %`; integer division truncates; anything with NULL becomes NULL.',
    ],
  },
  {
    title: 'AND, OR & NOT',
    after: 'SELECT, WHERE, Comparison & Arithmetic Operators',
    image: '/images/sql/sql-logical-operators.svg',
    content: `**Logical operators** combine conditions in \`WHERE\`, \`HAVING\`, \`ON\` and \`CASE\`.

| Operator | Result is TRUE when | Example |
|---|---|---|
| \`AND\` | **both** conditions are true | \`dept_id = 1 AND salary > 7000\` |
| \`OR\` | **at least one** condition is true | \`dept_id = 1 OR dept_id = 2\` |
| \`NOT\` | the condition is false | \`NOT (salary > 7000)\` |

### Precedence

SQL evaluates **NOT first, then AND, then OR** — exactly like \`*\` before \`+\` in maths. This query:

~~~sql
WHERE dept_id = 1 OR dept_id = 2 AND salary > 6000
~~~

means \`dept_id = 1 OR (dept_id = 2 AND salary > 6000)\`, which returns *every* engineer regardless of salary. **Always add parentheses when mixing AND and OR.**

### Three-valued logic

Because of \`NULL\`, conditions can be TRUE, FALSE or **UNKNOWN**:

- \`TRUE AND UNKNOWN\` → UNKNOWN; \`FALSE AND UNKNOWN\` → FALSE.
- \`TRUE OR UNKNOWN\` → TRUE; \`FALSE OR UNKNOWN\` → UNKNOWN.
- \`NOT UNKNOWN\` → UNKNOWN.

That is why \`WHERE NOT (dept_id = 1)\` does **not** return rows where \`dept_id\` is NULL: the comparison is UNKNOWN and so is its negation. Add \`OR dept_id IS NULL\` when you want them.

### Tips

- A long chain of \`OR\` on one column is clearer as \`IN (…)\`.
- \`NOT IN (subquery)\` returns nothing if the subquery contains a NULL — prefer \`NOT EXISTS\`.
- Push the most selective conditions to indexed columns so the optimiser can use indexes.`,
    code: STAFF + `
-- AND: both must be true
SELECT name, dept_id, salary
FROM staff
WHERE dept_id = 1 AND salary > 7000;

-- OR: either may be true
SELECT name, dept_id
FROM staff
WHERE dept_id = 2 OR salary >= 9000;

-- NOT
SELECT name FROM staff WHERE NOT (salary > 6000);
SELECT name FROM staff WHERE email NOT LIKE '%@corp.io' OR email IS NULL;

-- Precedence trap: AND binds before OR
SELECT name, dept_id, salary FROM staff
WHERE dept_id = 1 OR dept_id = 2 AND salary > 6000;          -- all of dept 1 + rich in dept 2

SELECT name, dept_id, salary FROM staff
WHERE (dept_id = 1 OR dept_id = 2) AND salary > 6000;        -- what we usually mean

-- OR chain vs IN
SELECT name FROM staff WHERE dept_id = 1 OR dept_id = 3 OR dept_id = 4;
SELECT name FROM staff WHERE dept_id IN (1, 3, 4);           -- same, shorter

-- NULL and NOT: Grace (dept_id NULL) is missing from the first query
SELECT name FROM staff WHERE NOT (dept_id = 1);
SELECT name FROM staff WHERE NOT (dept_id = 1) OR dept_id IS NULL;

-- Truth table for UNKNOWN (SQLite prints NULL for unknown)
SELECT (1 = 1) AND NULL AS true_and_unknown,
       (1 = 0) AND NULL AS false_and_unknown,
       (1 = 1) OR  NULL AS true_or_unknown,
       NOT NULL         AS not_unknown;`,
    codeLabel: 'AND, OR, NOT, precedence and NULL',
    codeLanguage: 'sql',
    keyPoints: [
      'AND needs both conditions true; OR needs at least one; NOT negates.',
      'Precedence is NOT → AND → OR — use parentheses whenever you mix AND and OR.',
      'NULL makes conditions UNKNOWN; WHERE drops UNKNOWN rows.',
      'Replace long OR chains on one column with IN; prefer NOT EXISTS over NOT IN.',
    ],
  },
  {
    title: 'ORDER BY, TOP / LIMIT & DISTINCT',
    after: 'AND, OR & NOT',
    image: '/images/sql/sql-order-top-distinct.svg',
    content: `### ORDER BY

Without \`ORDER BY\` the database may return rows in **any order** — and that order can change between runs. \`ORDER BY\` sorts the final result:

- \`ASC\` (default) ascending, \`DESC\` descending.
- Several keys: \`ORDER BY dept_id ASC, salary DESC\` sorts by department, then by salary within each department.
- Sort by an expression or alias: \`ORDER BY total_pay DESC\` (aliases are allowed because \`ORDER BY\` runs after \`SELECT\`).
- Sort by a column position: \`ORDER BY 2\` (works, but fragile).
- NULL placement: PostgreSQL/Oracle put NULLs **last** for \`ASC\`, MySQL/SQL Server/SQLite put them **first**. Control it with \`NULLS FIRST\` / \`NULLS LAST\` (PostgreSQL, Oracle, SQLite 3.30+) or \`ORDER BY col IS NULL, col\`.
- Custom order: \`ORDER BY CASE status WHEN 'URGENT' THEN 1 WHEN 'HIGH' THEN 2 ELSE 3 END\`.

### TOP / LIMIT / FETCH — returning the first N rows

| Database | Syntax |
|---|---|
| SQL Server | \`SELECT TOP 5 … ORDER BY …\` · \`TOP 10 PERCENT\` · \`TOP 3 WITH TIES\` |
| MySQL, PostgreSQL, SQLite | \`… ORDER BY … LIMIT 5\` · paging: \`LIMIT 5 OFFSET 10\` |
| SQL standard, PostgreSQL, Oracle 12c+, SQL Server 2012+ | \`… ORDER BY … OFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY\` |
| Oracle (old) | \`WHERE ROWNUM <= 5\` |

Always combine row limits with \`ORDER BY\`; otherwise "top 5" is just "any 5". \`WITH TIES\` (SQL Server, standard \`FETCH … WITH TIES\`) also returns rows that tie with the last one.

For deep pages, \`OFFSET\` gets slow because the skipped rows are still read. **Keyset pagination** — \`WHERE id > :last_seen_id ORDER BY id LIMIT 20\` — stays fast.

### DISTINCT

\`SELECT DISTINCT\` removes duplicate **rows** from the result. With several columns, the **combination** must be unique: \`SELECT DISTINCT dept_id, city\`. Common uses:

- list the distinct values of a column: \`SELECT DISTINCT city FROM customers\`;
- count distinct values: \`COUNT(DISTINCT customer_id)\`;
- PostgreSQL's \`DISTINCT ON (col)\` keeps the first row per value (with \`ORDER BY\`).

\`DISTINCT\` costs a sort or hash; if you need it to hide duplicate rows produced by a join, the join is probably missing a condition.

### DISTINCT, UNION, UNION ALL, INTERSECT and EXCEPT

\`DISTINCT\` deduplicates *one* query; the **set operators** combine *two* queries and follow the same rule: \`UNION\`, \`INTERSECT\` and \`EXCEPT\` remove duplicates, \`UNION ALL\` keeps them. See *Set Operators* for full examples.`,
    code: STAFF + `
-- ORDER BY one column, descending
SELECT name, salary FROM staff ORDER BY salary DESC;

-- ORDER BY several columns
SELECT dept_id, name, salary FROM staff ORDER BY dept_id ASC, salary DESC;

-- ORDER BY an alias / expression
SELECT name, salary + COALESCE(bonus, 0) AS total_pay
FROM staff
ORDER BY total_pay DESC;

-- NULLs last explicitly
SELECT name, bonus FROM staff ORDER BY bonus DESC NULLS LAST;

-- Custom order with CASE
SELECT name, dept_id FROM staff
ORDER BY CASE dept_id WHEN 2 THEN 0 ELSE 1 END, name;     -- Sales first

-- TOP N:  SQL Server → SELECT TOP 3 name, salary FROM staff ORDER BY salary DESC;
SELECT name, salary FROM staff ORDER BY salary DESC LIMIT 3;

-- Paging: page 2 with 3 rows per page
SELECT name FROM staff ORDER BY id LIMIT 3 OFFSET 3;

-- Keyset pagination (fast for deep pages)
SELECT id, name FROM staff WHERE id > 3 ORDER BY id LIMIT 3;

-- DISTINCT values and combinations
SELECT DISTINCT dept_id FROM staff;
SELECT DISTINCT dept_id, salary FROM staff ORDER BY dept_id;
SELECT COUNT(*) AS rows_total, COUNT(DISTINCT salary) AS distinct_salaries FROM staff;

-- DISTINCT vs UNION / UNION ALL
SELECT city FROM departments UNION     SELECT 'Lisbon';      -- duplicates removed
SELECT city FROM departments UNION ALL SELECT 'Lisbon';      -- duplicates kept`,
    codeLabel: 'Sorting, limiting and removing duplicates',
    codeLanguage: 'sql',
    examples: [
      {
        title: 'TOP, PERCENT and WITH TIES (SQL Server)',
        language: 'sql',
        code: `-- Top 3 salaries
SELECT TOP (3) name, salary FROM staff ORDER BY salary DESC;

-- Top 3 including everyone tied with the 3rd salary
SELECT TOP (3) WITH TIES name, salary FROM staff ORDER BY salary DESC;

-- Top 10 percent of rows
SELECT TOP (10) PERCENT name, salary FROM staff ORDER BY salary DESC;

-- Standard paging (SQL Server 2012+, PostgreSQL, Oracle 12c+)
SELECT name, salary
FROM staff
ORDER BY salary DESC
OFFSET 3 ROWS FETCH NEXT 3 ROWS ONLY;`,
        explanation: '`TOP` is SQL Server\'s row limit; the portable form is `OFFSET … FETCH`.',
      },
    ],
    keyPoints: [
      'Without ORDER BY row order is not guaranteed.',
      'Sort by several columns, expressions or aliases; control NULL placement explicitly.',
      'Row limits: `TOP` (SQL Server), `LIMIT` (MySQL/PostgreSQL/SQLite), `FETCH FIRST` (standard).',
      'Always pair TOP/LIMIT with ORDER BY; use keyset pagination for deep pages.',
      'DISTINCT removes duplicate rows; UNION removes duplicates between queries, UNION ALL keeps them.',
    ],
  },
  {
    title: 'JOIN Types Explained: INNER, LEFT, RIGHT, FULL, SELF & CROSS',
    after: 'JOINs, Self Joins & Relationships',
    image: '/images/sql/sql-self-cross-join.svg',
    content: `This topic takes each join type separately, using the same two small tables so you can compare the results side by side.

**customers**

| id | name |
|---|---|
| 1 | Ana |
| 2 | Ben |
| 3 | Cy |

**orders**

| id | customer_id | total |
|---|---|---|
| 10 | 1 | 120 |
| 11 | 1 | 80 |
| 12 | 2 | 300 |
| 13 | 9 | 50 |

Ana has two orders, Ben one, **Cy none**, and order **13 belongs to an unknown customer 9**.

### INNER JOIN — only matching rows

\`FROM customers c INNER JOIN orders o ON o.customer_id = c.id\` (the word \`INNER\` is optional).

| name | order id | total |
|---|---|---|
| Ana | 10 | 120 |
| Ana | 11 | 80 |
| Ben | 12 | 300 |

Cy and order 13 disappear: they have no partner.

### LEFT (OUTER) JOIN — all rows from the left table

\`FROM customers c LEFT JOIN orders o ON o.customer_id = c.id\`

| name | order id | total |
|---|---|---|
| Ana | 10 | 120 |
| Ana | 11 | 80 |
| Ben | 12 | 300 |
| Cy | *NULL* | *NULL* |

Every customer appears; missing order columns are \`NULL\`. Add \`WHERE o.id IS NULL\` to find customers **without** orders (an *anti-join*). **Trap:** a condition on the right table in \`WHERE\` (e.g. \`WHERE o.total > 100\`) removes the NULL rows and silently turns the LEFT JOIN into an INNER JOIN — put such conditions in the \`ON\` clause instead.

### RIGHT (OUTER) JOIN — all rows from the right table

\`FROM customers c RIGHT JOIN orders o ON o.customer_id = c.id\`

| name | order id | total |
|---|---|---|
| Ana | 10 | 120 |
| Ana | 11 | 80 |
| Ben | 12 | 300 |
| *NULL* | 13 | 50 |

The mirror image of LEFT JOIN. Most teams rewrite it as a LEFT JOIN with the tables swapped, which reads more naturally.

### FULL (OUTER) JOIN — all rows from both tables

\`FROM customers c FULL JOIN orders o ON o.customer_id = c.id\`

| name | order id | total |
|---|---|---|
| Ana | 10 | 120 |
| Ana | 11 | 80 |
| Ben | 12 | 300 |
| Cy | *NULL* | *NULL* |
| *NULL* | 13 | 50 |

Useful for reconciliation ("what is in A but not B, and vice versa"). MySQL has no FULL JOIN — emulate it with \`LEFT JOIN … UNION … RIGHT JOIN\`.

### SELF JOIN — a table joined to itself

A self join is an ordinary join where both sides are the **same table** with different **aliases**. Typical uses: employee → manager, category → parent category, comparing rows of the same table (e.g. customers in the same city).

### CROSS JOIN — every combination

\`FROM sizes CROSS JOIN colours\` returns *rows(A) × rows(B)* rows (the Cartesian product) and has no \`ON\` clause. Use it deliberately to generate combinations — sizes × colours, every store × every day for a calendar report. An accidental Cartesian product (a forgotten join condition) is a classic performance bug.

### Summary

| Join | Keeps unmatched rows from | Rows in example |
|---|---|---|
| INNER | neither | 3 |
| LEFT | left table | 4 |
| RIGHT | right table | 4 |
| FULL | both | 5 |
| CROSS | — (no matching at all) | 3 × 4 = 12 |`,
    code: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL);
INSERT INTO customers VALUES (1, 'Ana', 'Lisbon'), (2, 'Ben', 'Berlin'), (3, 'Cy', 'Lisbon');
INSERT INTO orders VALUES (10, 1, 120), (11, 1, 80), (12, 2, 300), (13, 9, 50);

-- INNER JOIN
SELECT c.name, o.id AS order_id, o.total
FROM customers c
INNER JOIN orders o ON o.customer_id = c.id;

-- LEFT JOIN
SELECT c.name, o.id AS order_id, o.total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;

-- LEFT JOIN anti-join: customers with no orders
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;

-- LEFT JOIN with the filter in ON (keeps Cy and Ana)
SELECT c.name, o.total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.total > 100;

-- RIGHT JOIN (SQLite 3.39+)
SELECT c.name, o.id AS order_id, o.total
FROM customers c
RIGHT JOIN orders o ON o.customer_id = c.id;

-- FULL OUTER JOIN (SQLite 3.39+, PostgreSQL, SQL Server, Oracle)
SELECT c.name, o.id AS order_id, o.total
FROM customers c
FULL OUTER JOIN orders o ON o.customer_id = c.id;

-- SELF JOIN: customers living in the same city
SELECT a.name AS customer, b.name AS neighbour, a.city
FROM customers a
JOIN customers b ON a.city = b.city AND a.id < b.id;

-- CROSS JOIN: every size with every colour
CREATE TABLE sizes (size TEXT);     INSERT INTO sizes   VALUES ('S'), ('M'), ('L');
CREATE TABLE colours (colour TEXT); INSERT INTO colours VALUES ('Red'), ('Blue');
SELECT s.size, c.colour
FROM sizes s
CROSS JOIN colours c
ORDER BY s.size, c.colour;`,
    codeLabel: 'Each JOIN type on the same data',
    codeLanguage: 'sql',
    examples: [
      {
        title: 'SELF JOIN: employee → manager → manager\'s manager',
        language: 'sql',
        code: STAFF + `
SELECT e.name  AS employee,
       m.name  AS manager,
       mm.name AS managers_manager
FROM staff e
LEFT JOIN staff m  ON m.id  = e.manager_id
LEFT JOIN staff mm ON mm.id = m.manager_id
ORDER BY e.id;

-- Employees who earn more than their manager
SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM staff e
JOIN staff m ON m.id = e.manager_id
WHERE e.salary > m.salary;`,
        explanation: 'Aliases (`e`, `m`, `mm`) let the same table play different roles. LEFT JOIN keeps top-level employees whose `manager_id` is NULL.',
      },
      {
        title: 'FULL JOIN in MySQL (emulated)',
        language: 'sql',
        code: `SELECT c.name, o.id AS order_id, o.total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
UNION
SELECT c.name, o.id, o.total
FROM customers c
RIGHT JOIN orders o ON o.customer_id = c.id;`,
        explanation: 'MySQL lacks FULL OUTER JOIN; the UNION of a LEFT and a RIGHT join gives the same rows.',
      },
      {
        title: 'Joining three tables',
        language: 'sql',
        code: STAFF + `
CREATE TABLE projects (id INTEGER PRIMARY KEY, name TEXT, lead_id INTEGER REFERENCES staff(id));
INSERT INTO projects VALUES (1, 'Website', 2), (2, 'CRM', 5), (3, 'Audit', NULL);

SELECT p.name AS project, s.name AS lead, d.name AS department, d.city
FROM projects p
LEFT JOIN staff s       ON s.id = p.lead_id
LEFT JOIN departments d ON d.id = s.dept_id
ORDER BY p.id;`,
        explanation: 'Each JOIN adds one table; the ON clause links it to a table already in the query.',
      },
    ],
    keyPoints: [
      'INNER returns only matches; LEFT/RIGHT keep all rows of one side; FULL keeps both.',
      'Unmatched columns in outer joins are NULL — `WHERE right.id IS NULL` finds rows with no match.',
      'Filters on the optional side of a LEFT JOIN belong in ON, not WHERE.',
      'A SELF JOIN uses two aliases of one table (hierarchies, comparisons).',
      'CROSS JOIN produces every combination: rows(A) × rows(B).',
    ],
  },
  {
    title: 'Aliases & Comments',
    after: 'JOIN Types Explained: INNER, LEFT, RIGHT, FULL, SELF & CROSS',
    image: '/images/sql/sql-aliases-comments.svg',
    content: `### Aliases

An **alias** is a temporary name that exists only for the duration of one query.

**Column aliases** rename output columns or name calculated expressions:

- \`salary * 12 AS annual_salary\` — the keyword \`AS\` is optional but recommended.
- Use double quotes (standard, PostgreSQL, Oracle, SQLite), square brackets (SQL Server) or backticks (MySQL) for names with spaces or reserved words: \`AS "Annual Pay"\`.
- Column aliases can be used in \`ORDER BY\` (and in MySQL/PostgreSQL also in \`GROUP BY\`/\`HAVING\`), but **not in \`WHERE\`**, because \`WHERE\` runs before \`SELECT\`. Repeat the expression or wrap the query in a subquery / CTE instead.

**Table aliases** shorten table names and are **required** whenever the same table appears twice (self joins) or a derived table / subquery needs a name:

- \`FROM employees AS e\` or simply \`FROM employees e\` (Oracle does not accept \`AS\` for tables).
- Once a table has an alias, refer to it **only** by the alias: \`e.name\`, not \`employees.name\`.
- Prefix every column with its alias in multi-table queries — it documents where each column comes from and avoids "ambiguous column" errors.

### Comments

Comments are ignored by the database and explain *why* a query is written a certain way.

| Style | Syntax | Notes |
|---|---|---|
| Single-line | \`-- comment\` | to end of line; standard. MySQL needs a space after \`--\` |
| Multi-line / block | \`/* comment */\` | can span lines or sit inside a line |
| MySQL only | \`# comment\` | not portable |

Use comments to explain business rules, document parameters at the top of scripts and procedures, and temporarily disable a line while debugging. Avoid commenting the obvious (\`-- select the name\`). Most databases can also store comments **in the schema**: \`COMMENT ON COLUMN employees.salary IS 'Gross monthly, EUR'\` (PostgreSQL/Oracle) or \`COMMENT 'text'\` in MySQL column definitions — handy for data catalogues.`,
    code: STAFF + `
/*  Report: pay overview per employee
    Author: analytics team
    Note:   bonus is optional, treat missing as 0  */
SELECT s.name                              AS employee,          -- column alias
       d.name                              AS department,
       s.salary * 12                       AS "Annual Salary",   -- quoted alias with a space
       s.salary * 12 + COALESCE(s.bonus, 0) AS total_comp
FROM staff AS s                                                    -- table alias with AS
LEFT JOIN departments d ON d.id = s.dept_id                       -- table alias without AS
ORDER BY total_comp DESC;                                          -- alias allowed in ORDER BY

-- Aliases cannot be used in WHERE (runs before SELECT)...
-- SELECT salary * 12 AS annual FROM staff WHERE annual > 80000;  -- error: no such column
-- ...so repeat the expression or use a subquery / CTE:
SELECT * FROM (
  SELECT name, salary * 12 AS annual FROM staff
) AS t                                                             -- derived tables need an alias
WHERE t.annual > 80000;

SELECT name /* inline comment */ , salary FROM staff WHERE dept_id = 1;`,
    codeLabel: 'Column aliases, table aliases and both comment styles',
    codeLanguage: 'sql',
    keyPoints: [
      'Column aliases rename output and name expressions: `expr AS alias`.',
      'Quote aliases that contain spaces or reserved words.',
      'Table aliases shorten queries and are required for self joins and derived tables.',
      'Aliases work in ORDER BY but not in WHERE.',
      'Use `--` for single-line and `/* … */` for block comments; explain why, not what.',
    ],
  },
  {
    title: 'NULL Functions: COALESCE, ISNULL, IFNULL, NVL & NULLIF',
    after: 'CASE, NULL Handling & Common Functions',
    image: '/images/sql/sql-null-functions.svg',
    content: `\`NULL\` means **missing or unknown**. It is not zero and not an empty string, and it spreads: \`NULL + 1\`, \`'a' || NULL\` (in most databases) and \`NULL = NULL\` all yield NULL/UNKNOWN. **NULL functions** replace or produce NULLs so results stay correct and readable.

### COALESCE(a, b, c, …) — standard, works everywhere

Returns the **first non-NULL** argument, or NULL if all are NULL. Accepts any number of arguments, so it can walk a list of fallbacks: \`COALESCE(mobile, work_phone, home_phone, 'no phone')\`. Evaluation stops at the first non-NULL value.

### ISNULL(x, replacement) — SQL Server

Two arguments only: returns \`replacement\` when \`x\` is NULL. The result takes the **data type of the first argument**, which can truncate: \`ISNULL(CAST(NULL AS VARCHAR(2)), 'unknown')\` returns \`'un'\`. In **MySQL**, \`ISNULL(x)\` is different: it takes one argument and returns 1/0 (is it NULL?).

### IFNULL / NVL

\`IFNULL(x, y)\` (MySQL, SQLite) and \`NVL(x, y)\` (Oracle) behave like SQL Server's two-argument \`ISNULL\`.

### NULLIF(a, b)

The reverse: returns NULL **when a = b**, otherwise \`a\`. Mostly used to prevent division by zero — \`total / NULLIF(qty, 0)\` — or to turn sentinel values like \`''\` or \`-1\` into real NULLs: \`NULLIF(TRIM(email), '')\`.

### Which one should I use?

| Function | Databases | Arguments | Notes |
|---|---|---|---|
| \`COALESCE\` | all | 2 or more | **standard — prefer it** |
| \`ISNULL\` | SQL Server | 2 | type of first argument |
| \`IFNULL\` | MySQL, SQLite | 2 | — |
| \`NVL\` | Oracle | 2 | \`NVL2(x, if_not_null, if_null)\` also exists |
| \`NULLIF\` | all | 2 | returns NULL when equal |

### NULLs in aggregates

\`COUNT(*)\` counts rows, but \`COUNT(col)\`, \`SUM\`, \`AVG\`, \`MIN\` and \`MAX\` **ignore NULLs**. \`AVG(bonus)\` averages only people who have a bonus; \`AVG(COALESCE(bonus, 0))\` averages over everyone — choose deliberately. \`SUM\` of no rows is NULL; wrap it in \`COALESCE(SUM(x), 0)\` when you want 0.`,
    code: STAFF + `
-- COALESCE: first non-NULL value
SELECT name,
       bonus,
       COALESCE(bonus, 0)                       AS bonus_or_zero,
       COALESCE(email, 'no-email@corp.io')      AS contact,
       COALESCE(email, CAST(manager_id AS TEXT), 'n/a') AS first_known
FROM staff;

-- IFNULL (SQLite / MySQL) - same as ISNULL(x, y) in SQL Server, NVL(x, y) in Oracle
SELECT name, IFNULL(bonus, 0) AS bonus FROM staff;

-- Arithmetic with NULL vs COALESCE
SELECT name,
       salary + bonus              AS wrong_total,     -- NULL when no bonus
       salary + COALESCE(bonus, 0) AS right_total
FROM staff;

-- NULLIF: avoid division by zero / turn '' into NULL
SELECT 100 / NULLIF(0, 0)        AS safe_division,     -- NULL instead of error
       NULLIF('', '')            AS empty_to_null,
       NULLIF('Lisbon', 'Paris') AS unchanged;

-- NULLs in aggregates
SELECT COUNT(*)                 AS all_rows,
       COUNT(bonus)             AS with_bonus,
       AVG(bonus)               AS avg_of_bonus_holders,
       AVG(COALESCE(bonus, 0))  AS avg_over_everyone,
       COALESCE(SUM(CASE WHEN dept_id = 99 THEN salary END), 0) AS sum_or_zero
FROM staff;`,
    codeLabel: 'COALESCE, IFNULL, NULLIF and NULL-aware aggregates',
    codeLanguage: 'sql',
    examples: [
      {
        title: 'SQL Server ISNULL vs COALESCE',
        language: 'sql',
        code: `-- SQL Server
SELECT name,
       ISNULL(bonus, 0)                AS bonus_isnull,
       COALESCE(bonus, 0)              AS bonus_coalesce,
       ISNULL(email, 'no email')       AS contact
FROM staff;

DECLARE @code VARCHAR(2) = NULL;
SELECT ISNULL(@code, 'unknown')   AS isnull_result,    -- 'un'  (typed as VARCHAR(2))
       COALESCE(@code, 'unknown') AS coalesce_result;  -- 'unknown'

-- MySQL: ISNULL is a test, not a replacement
-- SELECT ISNULL(bonus) FROM staff;      -- 1 when NULL, else 0
-- SELECT IFNULL(bonus, 0) FROM staff;   -- replacement`,
        explanation: 'Same name, different behaviour across databases — another reason to prefer the portable COALESCE.',
      },
    ],
    keyPoints: [
      'NULL = unknown; it propagates through arithmetic and comparisons.',
      '`COALESCE(a, b, …)` returns the first non-NULL value and works in every database.',
      '`ISNULL` (SQL Server), `IFNULL` (MySQL/SQLite) and `NVL` (Oracle) are two-argument equivalents.',
      '`NULLIF(a, b)` returns NULL when a = b — use it to avoid division by zero.',
      'Aggregates other than `COUNT(*)` ignore NULLs.',
    ],
  },
];
