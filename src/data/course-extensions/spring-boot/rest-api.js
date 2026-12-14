/*
 * Spring Boot — REST API development: design, a complete step-by-step API,
 * OpenAPI docs / CORS / versioning, and file upload & download.
 * Merged into the Spring Boot course via course-extensions/spring-boot.js.
 */

export default [
  {
    title: 'REST API Design Principles',
    after: 'Forms, Validation & CRUD Pages',
    image: '/images/springboot/springboot-rest-conventions.svg',
    content: `A **REST API** exposes your data as **resources** identified by URLs and manipulated with standard **HTTP methods**. Good design makes an API predictable: a client developer who has seen one endpoint can guess the rest.

### Core rules

| Rule | Do | Avoid |
|---|---|---|
| Resources are **nouns**, plural | \`/api/products\`, \`/api/orders/42/items\` | \`/api/getProducts\`, \`/api/createOrder\` |
| The **method** is the verb | \`DELETE /api/products/7\` | \`POST /api/products/7/delete\` |
| Nest only for ownership | \`/api/customers/5/orders\` | more than two levels deep |
| Filter, sort, page with **query params** | \`?status=PAID&sort=createdAt,desc&page=0&size=20\` | \`/api/orders/paid/sorted\` |
| Use **JSON** with consistent names | \`camelCase\` fields, ISO-8601 dates \`"2026-12-14T10:15:00Z"\` | mixed casing, locale-formatted dates |
| Return the right **status code** | 201 + \`Location\` for creates, 204 for deletes | 200 with \`{"error":…}\` in the body |
| Never expose **entities** directly | request/response **DTOs** (Java records) | returning \`@Entity\` objects (lazy-loading errors, leaking fields) |
| One **error format** | RFC 9457 \`ProblemDetail\` (\`type\`, \`title\`, \`status\`, \`detail\`) | different shapes per endpoint |
| **Version** breaking changes | \`/api/v1/…\` or a header | silently changing field meaning |

### HTTP methods

| Method | Meaning | Body | Safe | Idempotent |
|---|---|---|---|---|
| \`GET\` | read | no | ✔ | ✔ |
| \`POST\` | create / trigger action | yes | ✘ | ✘ |
| \`PUT\` | replace whole resource | yes | ✘ | ✔ |
| \`PATCH\` | change some fields | yes | ✘ | usually ✘ |
| \`DELETE\` | remove | no | ✘ | ✔ |

*Idempotent* means repeating the request leaves the server in the same state — clients can safely retry it after a timeout.

### Status codes you will use every day

| Code | When |
|---|---|
| **200 OK** | successful GET / PUT / PATCH with a body |
| **201 Created** | POST created something — include a \`Location\` header |
| **204 No Content** | success with no body (DELETE) |
| **400 Bad Request** | malformed JSON or validation failed |
| **401 Unauthorized** | missing / invalid credentials |
| **403 Forbidden** | authenticated but not allowed |
| **404 Not Found** | resource does not exist |
| **409 Conflict** | duplicate key, version conflict |
| **422 Unprocessable Content** | well-formed but violates business rules (optional alternative to 400) |
| **500 Internal Server Error** | unexpected bug — never leak stack traces |`,
    code: `### Create
POST /api/v1/products HTTP/1.1
Content-Type: application/json

{ "name": "Fountain Pen", "price": 24.90, "stock": 10, "categoryId": 2 }

HTTP/1.1 201 Created
Location: /api/v1/products/7
Content-Type: application/json

{ "id": 7, "name": "Fountain Pen", "price": 24.90, "stock": 10, "category": "Stationery" }

### List with filter, sort and paging
GET /api/v1/products?category=Stationery&sort=price,desc&page=0&size=2 HTTP/1.1

HTTP/1.1 200 OK
{ "content": [ { "id": 7, "name": "Fountain Pen", "price": 24.90 },
               { "id": 3, "name": "Notebook",     "price": 6.50 } ],
  "page": { "size": 2, "number": 0, "totalElements": 14, "totalPages": 7 } }

### Validation error (RFC 9457 problem detail)
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json

{ "type": "about:blank", "title": "Bad Request", "status": 400,
  "detail": "Validation failed", "instance": "/api/v1/products",
  "errors": { "name": "must not be blank", "price": "must be greater than 0" } }

### Not found
GET /api/v1/products/999 HTTP/1.1

HTTP/1.1 404 Not Found
{ "title": "Not Found", "status": 404, "detail": "Product 999 not found" }`,
    codeLabel: 'Requests and responses of a well-designed API',
    codeLanguage: 'http',
    keyPoints: [
      'URLs name resources (plural nouns); HTTP methods say what to do.',
      'Return precise status codes: 201 + Location for create, 204 for delete, 4xx for client errors.',
      'Use DTOs for input/output and one consistent error format (ProblemDetail).',
      'Filter, sort and paginate with query parameters; version breaking changes.',
      'GET, PUT and DELETE are idempotent and safe to retry; POST is not.',
    ],
  },
  {
    title: 'Building a Complete REST API Step by Step',
    after: 'Validation & Global Error Handling',
    image: '/images/springboot/springboot-rest-lifecycle.svg',
    content: `This walkthrough builds a production-style **Products API** from an empty project: entity → repository → DTOs → service → controller → error handling → run and test. Every class goes under \`com.example.demo.product\` (package-by-feature).

### Step 1 — Dependencies

Create the project with **Spring Web**, **Spring Data JPA**, **Validation**, **H2** (or **PostgreSQL Driver**) and **Spring Boot DevTools** (see *Installing Tools & Running the App*).

### Step 2 — Configuration

Use H2 while developing (\`spring.datasource.url=jdbc:h2:mem:demo\`) and switch to PostgreSQL with a profile later. Seed sample rows with \`src/main/resources/data.sql\` (set \`spring.jpa.defer-datasource-initialization=true\` so it runs after Hibernate creates the tables).

### Step 3 — Entity and repository

The \`@Entity\` maps to a table; the repository interface gets CRUD, paging and derived queries for free.

### Step 4 — DTOs

Records make concise, immutable request/response types. Put validation annotations on the **request** record; shape the **response** record for the client (for example, the category *name* instead of the whole category entity).

### Step 5 — Service

Business rules, transactions and mapping between DTOs and entities live here. Throw domain exceptions (\`NotFoundException\`, \`DuplicateException\`) instead of building HTTP responses.

### Step 6 — Controller

The controller only translates HTTP ↔ Java: read path/query/body, call the service, choose the status code.

### Step 7 — Errors

A single \`@RestControllerAdvice\` converts exceptions into \`ProblemDetail\` JSON so every endpoint fails the same way (see *Validation & Global Error Handling*).

### Step 8 — Run and try it

Start with \`./mvnw spring-boot:run\` and call the endpoints with \`curl\`, Postman, IntelliJ's HTTP client or the Swagger UI from the next topic.

| Endpoint | Description |
|---|---|
| \`GET /api/v1/products?q=&page=&size=&sort=\` | search with paging |
| \`GET /api/v1/products/{id}\` | one product |
| \`POST /api/v1/products\` | create → 201 + Location |
| \`PUT /api/v1/products/{id}\` | full update |
| \`PATCH /api/v1/products/{id}/stock\` | partial update of one field |
| \`DELETE /api/v1/products/{id}\` | delete → 204 |`,
    code: `// ===== model: Product.java ==============================================
@Entity
@Table(name = "products")
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    private int stock;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Category category;

    @CreationTimestamp private Instant createdAt;
    @UpdateTimestamp   private Instant updatedAt;

    protected Product() {}                       // required by JPA
    public Product(String name, BigDecimal price, int stock, Category category) {
        this.name = name; this.price = price; this.stock = stock; this.category = category;
    }
    // getters + setters
}

@Entity
public class Category {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true) private String name;
    // getters + setters
}

// ===== ProductRepository.java / CategoryRepository.java ==================
public interface CategoryRepository extends JpaRepository<Category, Long> {}

public interface ProductRepository extends JpaRepository<Product, Long> {
    boolean existsByNameIgnoreCase(String name);
    Page<Product> findByNameContainingIgnoreCase(String q, Pageable pageable);
}

// ===== dto: ProductRequest.java / ProductResponse.java ====================
public record ProductRequest(
        @NotBlank @Size(max = 80) String name,
        @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal price,
        @PositiveOrZero int stock,
        @NotNull Long categoryId) {}

public record ProductResponse(Long id, String name, BigDecimal price, int stock,
                              String category, Instant createdAt) {
    static ProductResponse from(Product p) {
        return new ProductResponse(p.getId(), p.getName(), p.getPrice(), p.getStock(),
                                   p.getCategory().getName(), p.getCreatedAt());
    }
}

// ===== ProductService.java ================================================
@Service
@Transactional(readOnly = true)
public class ProductService {
    private final ProductRepository products;
    private final CategoryRepository categories;

    public ProductService(ProductRepository products, CategoryRepository categories) {
        this.products = products;
        this.categories = categories;
    }

    public Page<ProductResponse> search(String q, Pageable pageable) {
        Page<Product> page = (q == null || q.isBlank())
                ? products.findAll(pageable)
                : products.findByNameContainingIgnoreCase(q, pageable);
        return page.map(ProductResponse::from);
    }

    public ProductResponse get(Long id) {
        return ProductResponse.from(find(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        if (products.existsByNameIgnoreCase(req.name())) {
            throw new DuplicateException("Product '" + req.name() + "' already exists");
        }
        Product saved = products.save(new Product(req.name(), req.price(), req.stock(), category(req.categoryId())));
        return ProductResponse.from(saved);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest req) {
        Product p = find(id);                      // managed entity: changes flush on commit
        p.setName(req.name());
        p.setPrice(req.price());
        p.setStock(req.stock());
        p.setCategory(category(req.categoryId()));
        return ProductResponse.from(p);
    }

    @Transactional
    public ProductResponse adjustStock(Long id, int delta) {
        Product p = find(id);
        if (p.getStock() + delta < 0) throw new BusinessRuleException("Stock cannot go below zero");
        p.setStock(p.getStock() + delta);
        return ProductResponse.from(p);
    }

    @Transactional
    public void delete(Long id) {
        products.delete(find(id));
    }

    private Product find(Long id) {
        return products.findById(id).orElseThrow(() -> new NotFoundException("Product " + id + " not found"));
    }

    private Category category(Long id) {
        return categories.findById(id).orElseThrow(() -> new NotFoundException("Category " + id + " not found"));
    }
}

// ===== ProductController.java ============================================
@RestController
@RequestMapping("/api/v1/products")
public class ProductController {
    private final ProductService service;

    public ProductController(ProductService service) { this.service = service; }

    @GetMapping
    public Page<ProductResponse> search(@RequestParam(required = false) String q,
                                        @PageableDefault(size = 20, sort = "name") Pageable pageable) {
        return service.search(q, pageable);
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductRequest req) {
        ProductResponse created = service.create(req);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);          // 201 + Location
    }

    @PutMapping("/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        return service.update(id, req);
    }

    public record StockChange(@NotNull Integer delta) {}

    @PatchMapping("/{id}/stock")
    public ProductResponse adjustStock(@PathVariable Long id, @Valid @RequestBody StockChange body) {
        return service.adjustStock(id, body.delta());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)                               // 204
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

// ===== GlobalExceptionHandler.java ======================================
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler(NotFoundException.class)
    ProblemDetail notFound(NotFoundException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(DuplicateException.class)
    ProblemDetail duplicate(DuplicateException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
    }

    @ExceptionHandler(BusinessRuleException.class)
    ProblemDetail rule(BusinessRuleException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_ENTITY, ex.getMessage());
    }

    @Override   // @Valid failures → 400 with a field → message map
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Validation failed");
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(e -> errors.put(e.getField(), e.getDefaultMessage()));
        pd.setProperty("errors", errors);
        return ResponseEntity.badRequest().body(pd);
    }
}

// Exceptions: plain RuntimeExceptions
public class NotFoundException extends RuntimeException { public NotFoundException(String m) { super(m); } }
public class DuplicateException extends RuntimeException { public DuplicateException(String m) { super(m); } }
public class BusinessRuleException extends RuntimeException { public BusinessRuleException(String m) { super(m); } }`,
    codeLabel: 'Entity → Repository → DTO → Service → Controller → Error handler',
    codeLanguage: 'java',
    examples: [
      {
        title: 'application.yml and data.sql seed data',
        language: 'yaml',
        explanation: '`data.sql` runs on start-up and gives you rows to query immediately. Keep `ddl-auto: update` for local development only — use Flyway or Liquibase migrations in real environments.',
        code: `# src/main/resources/application.yml
spring:
  datasource:
    url: jdbc:h2:mem:demo
  jpa:
    hibernate.ddl-auto: update
    defer-datasource-initialization: true   # run data.sql after tables exist
    open-in-view: false                     # no lazy loading in the web layer
  data:
    web:
      pageable:
        max-page-size: 100                  # protect against ?size=1000000

# --- PostgreSQL via profile: ./mvnw spring-boot:run -Dspring-boot.run.profiles=pg
---
spring:
  config.activate.on-profile: pg
  datasource:
    url: jdbc:postgresql://localhost:5432/shop
    username: shop
    password: \${DB_PASSWORD}

# src/main/resources/data.sql
# INSERT INTO category (id, name) VALUES (1, 'Books'), (2, 'Stationery');
# INSERT INTO products (name, price, stock, category_id, created_at)
# VALUES ('Notebook', 6.50, 40, 2, CURRENT_TIMESTAMP),
#        ('Fountain Pen', 24.90, 10, 2, CURRENT_TIMESTAMP),
#        ('Clean Code', 39.00, 5, 1, CURRENT_TIMESTAMP);`,
      },
      {
        title: 'Calling every endpoint with curl',
        language: 'bash',
        explanation: 'Use `-i` to see the status line and headers. On Windows PowerShell use `curl.exe` and escape the JSON quotes, or use Postman / the Swagger UI.',
        code: `# Create (201 Created + Location header)
curl -i -X POST http://localhost:8080/api/v1/products \\
     -H "Content-Type: application/json" \\
     -d '{"name":"Desk Lamp","price":29.99,"stock":8,"categoryId":2}'

# List, search, sort and page
curl "http://localhost:8080/api/v1/products?q=pen&sort=price,desc&page=0&size=5"

# Get one / 404
curl -i http://localhost:8080/api/v1/products/1
curl -i http://localhost:8080/api/v1/products/999

# Full update
curl -i -X PUT http://localhost:8080/api/v1/products/1 \\
     -H "Content-Type: application/json" \\
     -d '{"name":"Notebook A5","price":7.20,"stock":35,"categoryId":2}'

# Partial update
curl -i -X PATCH http://localhost:8080/api/v1/products/1/stock \\
     -H "Content-Type: application/json" -d '{"delta":-5}'

# Validation error (400)
curl -i -X POST http://localhost:8080/api/v1/products \\
     -H "Content-Type: application/json" -d '{"name":"","price":0}'

# Delete (204 No Content)
curl -i -X DELETE http://localhost:8080/api/v1/products/1`,
        output: `HTTP/1.1 201
Location: http://localhost:8080/api/v1/products/4
Content-Type: application/json

{"id":4,"name":"Desk Lamp","price":29.99,"stock":8,"category":"Stationery","createdAt":"2026-12-14T09:30:12.481Z"}`,
      },
      {
        title: 'Integration test for the API with MockMvc',
        language: 'java',
        explanation: '`@SpringBootTest` + `@AutoConfigureMockMvc` starts the full context with the H2 database and exercises the real controller, service, repository and error handler.',
        code: `@SpringBootTest
@AutoConfigureMockMvc
@Transactional                                   // roll back after each test
class ProductApiIT {

    @Autowired MockMvc mvc;

    @Test
    void createsAndFetchesAProduct() throws Exception {
        String location = mvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"name":"Stapler","price":12.50,"stock":3,"categoryId":2}
                            """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andReturn().getResponse().getHeader("Location");

        mvc.perform(get(location))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Stapler"))
                .andExpect(jsonPath("$.category").value("Stationery"));
    }

    @Test
    void rejectsInvalidInput() throws Exception {
        mvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\\"name\\":\\"\\",\\"price\\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.price").exists());
    }

    @Test
    void returns404ForUnknownId() throws Exception {
        mvc.perform(get("/api/v1/products/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Product 999 not found"));
    }
}`,
      },
    ],
    keyPoints: [
      'Build in layers: Entity → Repository → DTO records → Service → Controller → `@RestControllerAdvice`.',
      'Validate request DTOs with `@Valid`; map entities to response DTOs in the service.',
      'Return `ResponseEntity.created(location)` for POST and `@ResponseStatus(NO_CONTENT)` for DELETE.',
      'Throw domain exceptions from services and translate them to `ProblemDetail` in one place.',
      'Test the whole stack with `@SpringBootTest` + MockMvc and try endpoints with curl or Swagger UI.',
    ],
  },
  {
    title: 'API Documentation (OpenAPI), CORS & Versioning',
    after: 'Building a Complete REST API Step by Step',
    content: `Once the API works, three things make it usable by other teams: **documentation** they can try out, **CORS** so browser apps on other origins can call it, and a **versioning** strategy so you can evolve it safely.

### OpenAPI & Swagger UI with springdoc

Add \`org.springdoc:springdoc-openapi-starter-webmvc-ui\` and restart. Without any annotations you immediately get:

| URL | What |
|---|---|
| \`/swagger-ui.html\` | interactive docs: try every endpoint from the browser |
| \`/v3/api-docs\` | the OpenAPI 3 JSON (import into Postman, generate clients) |
| \`/v3/api-docs.yaml\` | the same as YAML |

Annotations such as \`@Tag\`, \`@Operation\`, \`@ApiResponse\` and \`@Schema\` add descriptions and examples. Disable the UI in production with \`springdoc.swagger-ui.enabled=false\` if the API is not public.

### CORS (Cross-Origin Resource Sharing)

A browser page served from \`http://localhost:5173\` (React/Angular dev server) may only call \`http://localhost:8080\` if the server answers with the right \`Access-Control-Allow-*\` headers. Configure them **globally** in a \`WebMvcConfigurer\` (or per controller with \`@CrossOrigin\`). With Spring Security you must also call \`http.cors(Customizer.withDefaults())\`. Never combine \`allowCredentials(true)\` with the \`*\` origin.

### Versioning strategies

| Strategy | Example | Notes |
|---|---|---|
| **URI path** | \`/api/v1/products\` | simplest, visible, cache-friendly — most common |
| Request header | \`X-API-Version: 2\` | clean URLs, harder to test in a browser |
| Media type | \`Accept: application/vnd.shop.v2+json\` | most "RESTful", most complex |
| Query param | \`?version=2\` | easy but mixes with filters |

Add a new version only for **breaking** changes (removed/renamed fields, changed meaning). Adding optional fields is backward compatible. Spring Framework 7 / Spring Boot 4 also add first-class API versioning (\`@GetMapping(version = "2")\`).

### Other production touches

- **Pagination limits:** \`spring.data.web.pageable.max-page-size\`.
- **Stable page JSON:** \`@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)\` returns \`{content, page}\` instead of serialising \`PageImpl\`.
- **Compression:** \`server.compression.enabled=true\`.
- **Security:** protect with Spring Security + JWT (see *Spring Security & JWT*), add rate limiting at the gateway.`,
    code: `<!-- pom.xml: springdoc 2.x targets Spring Boot 3, springdoc 3.x targets Spring Boot 4 (see springdoc.org) -->
<dependency>
  <groupId>org.springdoc</groupId>
  <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
  <version>2.8.6</version>
</dependency>

// ---- Global API info -------------------------------------------------
@Configuration
public class OpenApiConfig {
    @Bean
    OpenAPI shopApi() {
        return new OpenAPI()
            .info(new Info().title("Shop API").version("v1")
                  .description("Products, categories and orders"))
            .components(new Components().addSecuritySchemes("bearer",
                  new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
}

// ---- Documented controller --------------------------------------------
@Tag(name = "Products", description = "Manage the product catalog")
@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    @Operation(summary = "Get one product")
    @ApiResponse(responseCode = "200", description = "Found")
    @ApiResponse(responseCode = "404", description = "No product with this id",
                 content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    @GetMapping("/{id}")
    public ProductResponse get(@Parameter(description = "Product id", example = "7") @PathVariable Long id) {
        return service.get(id);
    }
}

public record ProductRequest(
    @Schema(example = "Fountain Pen") @NotBlank String name,
    @Schema(example = "24.90")        @NotNull @DecimalMin("0.01") BigDecimal price,
    @Schema(example = "10")           @PositiveOrZero int stock,
    @Schema(example = "2")            @NotNull Long categoryId) {}

// ---- Global CORS -------------------------------------------------------
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Value("\${app.cors.allowed-origins:http://localhost:5173}")
    private String[] allowedOrigins;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .exposedHeaders("Location")
                .allowCredentials(true)
                .maxAge(3600);
    }
}

// ---- Header-based versioning alongside path versioning ---------------------
@RestController
@RequestMapping("/api/products")
class ProductVersionedController {
    @GetMapping(value = "/{id}", headers = "X-API-Version=1")
    ProductResponse v1(@PathVariable Long id) { /* … */ return null; }

    @GetMapping(value = "/{id}", headers = "X-API-Version=2")
    ProductResponseV2 v2(@PathVariable Long id) { /* … */ return null; }
}`,
    codeLabel: 'springdoc OpenAPI, global CORS and header versioning',
    codeLanguage: 'java',
    keyPoints: [
      'springdoc gives Swagger UI at `/swagger-ui.html` and the spec at `/v3/api-docs` with zero code.',
      'Describe endpoints with `@Tag`, `@Operation`, `@ApiResponse` and `@Schema(example = …)`.',
      'Configure CORS globally with `WebMvcConfigurer.addCorsMappings`; enable `http.cors()` when using Spring Security.',
      'Version only breaking changes; URI versioning (`/api/v1`) is the simplest and most common.',
    ],
  },
  {
    title: 'File Upload & Download',
    after: 'API Documentation (OpenAPI), CORS & Versioning',
    content: `Both web pages and REST APIs often need to accept files (avatars, invoices, CSV imports) and send files back (reports, exports). Spring MVC handles **multipart/form-data** out of the box through \`MultipartFile\`.

### Upload

| Concern | How |
|---|---|
| Receive a file | \`@RequestParam("file") MultipartFile file\` (or \`@RequestPart\` when mixing JSON + file) |
| Size limits | \`spring.servlet.multipart.max-file-size=10MB\`, \`max-request-size=20MB\` |
| HTML form | \`<form method="post" enctype="multipart/form-data">\` with \`<input type="file" name="file">\` |
| Validate | check \`isEmpty()\`, size, **content type** and extension against an allow-list |
| Store | generate your own file name (UUID); never trust \`getOriginalFilename()\` for paths |
| Large files | store in object storage (S3, Azure Blob, GCS) and keep only metadata in the database |

### Download

Return a \`ResponseEntity<Resource>\` with \`Content-Type\` and \`Content-Disposition\`: \`attachment\` makes the browser download, \`inline\` displays PDFs and images in the tab. For generated content (CSV, Excel) write to a \`byte[]\` or stream with \`StreamingResponseBody\`.

### Security checklist

- Resolve the target path and verify it stays **inside** the upload directory (prevents \`../../etc/passwd\` path traversal).
- Allow-list file types; do not serve user uploads from the same origin as HTML without \`Content-Disposition: attachment\`.
- Scan for malware where uploads are shared with other users.`,
    code: `# application.yml
spring:
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 20MB
app:
  upload-dir: ./uploads

// ---- FileStorageService.java ---------------------------------------------
@Service
public class FileStorageService {
    private static final Set<String> ALLOWED = Set.of("image/png", "image/jpeg", "application/pdf");
    private final Path root;

    public FileStorageService(@Value("\${app.upload-dir}") String dir) throws IOException {
        this.root = Path.of(dir).toAbsolutePath().normalize();
        Files.createDirectories(root);
    }

    public String store(MultipartFile file) throws IOException {
        if (file.isEmpty()) throw new BusinessRuleException("File is empty");
        if (!ALLOWED.contains(file.getContentType())) throw new BusinessRuleException("Unsupported file type");

        String ext = StringUtils.getFilenameExtension(file.getOriginalFilename());
        String name = UUID.randomUUID() + (ext != null ? "." + ext.toLowerCase() : "");
        Path target = root.resolve(name).normalize();
        if (!target.startsWith(root)) throw new SecurityException("Invalid path");   // path traversal guard

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        }
        return name;
    }

    public Resource load(String name) {
        Path file = root.resolve(name).normalize();
        if (!file.startsWith(root) || !Files.exists(file)) throw new NotFoundException("File not found");
        return new FileSystemResource(file);
    }
}

// ---- REST endpoints ---------------------------------------------------------
@RestController
@RequestMapping("/api/v1/files")
public class FileController {
    private final FileStorageService storage;
    public FileController(FileStorageService storage) { this.storage = storage; }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> upload(@RequestParam("file") MultipartFile file) throws IOException {
        String id = storage.store(file);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(id).toUri();
        return ResponseEntity.created(location).body(Map.of("id", id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Resource> download(@PathVariable String id) throws IOException {
        Resource file = storage.load(id);
        String type = Files.probeContentType(file.getFile().toPath());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(type != null ? type : "application/octet-stream"))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(id).build().toString())
                .body(file);
    }

    // Generated CSV export
    @GetMapping(value = "/products.csv", produces = "text/csv")
    public ResponseEntity<byte[]> exportCsv() {
        String csv = "id,name,price\\n1,Notebook,6.50\\n2,Fountain Pen,24.90\\n";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\\"products.csv\\"")
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }
}`,
    codeLabel: 'Safe upload, download and CSV export',
    codeLanguage: 'java',
    examples: [
      {
        title: 'Upload form in a Thymeleaf page',
        language: 'html',
        explanation: 'The page controller receives the same `MultipartFile`, stores it and redirects back with a flash message.',
        code: `<!-- templates/files/upload.html -->
<form th:action="@{/files}" method="post" enctype="multipart/form-data">
  <input type="file" name="file" accept=".png,.jpg,.jpeg,.pdf" required>
  <button type="submit">Upload</button>
</form>
<p th:if="\${message}" th:text="\${message}"></p>

<!--
@PostMapping("/files")
public String upload(@RequestParam MultipartFile file, RedirectAttributes flash) throws IOException {
    String id = storage.store(file);
    flash.addFlashAttribute("message", "Uploaded as " + id);
    return "redirect:/files";
}
-->`,
      },
      {
        title: 'Upload and download with curl',
        language: 'bash',
        code: `# -F sends multipart/form-data; @ reads the file from disk
curl -i -F "file=@./invoice.pdf;type=application/pdf" http://localhost:8080/api/v1/files

# Save the download using the server-provided file name
curl -OJ http://localhost:8080/api/v1/files/3f1c…e9.pdf

# CSV export
curl -o products.csv http://localhost:8080/api/v1/files/products.csv`,
      },
    ],
    keyPoints: [
      'Receive uploads as `MultipartFile`; set `spring.servlet.multipart.max-file-size`.',
      'Generate server-side file names and guard against path traversal with `normalize()` + `startsWith(root)`.',
      'Allow-list content types and extensions.',
      'Return `ResponseEntity<Resource>` with `Content-Disposition` for downloads.',
    ],
  },
];
