/*
 * Spring Boot — server-side web page development with Spring MVC + Thymeleaf.
 * Merged into the Spring Boot course via course-extensions/spring-boot.js.
 * Note: Thymeleaf expressions are written as \${...} because this is a JS template literal.
 */

export default [
  {
    title: 'Web Pages with Spring MVC & Thymeleaf',
    after: 'Configuration, Profiles & Properties',
    image: '/images/springboot/springboot-mvc-thymeleaf.svg',
    content: `Spring Boot can build **server-rendered web pages** as well as JSON APIs. The browser asks for a URL, a \`@Controller\` puts data in a **Model**, and a template engine — usually **Thymeleaf** — turns an HTML template plus that model into the final page. Add \`spring-boot-starter-web\` and \`spring-boot-starter-thymeleaf\`; no other setup is needed.

### @Controller vs @RestController

| | \`@Controller\` | \`@RestController\` |
|---|---|---|
| Returns | a **view name** (\`"products/list"\`) | the **object itself**, written as JSON |
| Rendered by | Thymeleaf → \`templates/products/list.html\` | Jackson → \`{"id":1,…}\` |
| Used for | websites, admin panels, forms | SPAs, mobile apps, other services |
| Data passed via | \`Model\` / \`ModelAndView\` | the return value / \`ResponseEntity\` |

Both can live in the same application — for example \`/products\` for HTML and \`/api/products\` for JSON — and share the same service layer.

### Where files go

| File | Location | URL |
|---|---|---|
| Template | \`src/main/resources/templates/products/list.html\` | returned as \`"products/list"\` |
| Stylesheet | \`src/main/resources/static/css/app.css\` | \`/css/app.css\` |
| Image | \`src/main/resources/static/images/logo.png\` | \`/images/logo.png\` |
| Static page | \`src/main/resources/static/index.html\` | \`/\` (if no controller maps \`/\`) |
| Custom error page | \`src/main/resources/templates/error/404.html\` | shown for any 404 |

### Thymeleaf essentials

Thymeleaf templates are **valid HTML**: \`th:*\` attributes replace placeholder content at render time, so designers can open the file directly in a browser.

| Attribute / syntax | Purpose | Example |
|---|---|---|
| \`\${...}\` | read a model attribute | \`th:text="\${product.name}"\` |
| \`*{...}\` | field of the \`th:object\` (forms) | \`th:field="*{price}"\` |
| \`@{...}\` | build a URL (adds context path) | \`th:href="@{/products/{id}(id=\${p.id})}"\` |
| \`#{...}\` | message from \`messages.properties\` (i18n) | \`th:text="#{app.title}"\` |
| \`th:text\` / \`th:utext\` | set escaped / unescaped text | always prefer \`th:text\` (XSS-safe) |
| \`th:each\` | loop | \`th:each="p, stat : \${products}"\` |
| \`th:if\` / \`th:unless\` | conditional block | \`th:if="\${#lists.isEmpty(products)}"\` |
| \`th:classappend\` | add CSS class | \`th:classappend="\${p.stock == 0} ? 'out'"\` |
| \`th:fragment\` / \`th:replace\` | reusable layout pieces | header, footer, navigation |
| Utility objects | formatting helpers | \`\${#numbers.formatDecimal(p.price, 1, 2)}\`, \`\${#temporals.format(d, 'dd MMM yyyy')}\` |

### Page request flow

1. Browser sends \`GET /products\`.
2. \`DispatcherServlet\` finds the \`@GetMapping("/products")\` method.
3. The controller calls the service and stores results with \`model.addAttribute(...)\`.
4. It returns the view name \`"products/list"\`.
5. Thymeleaf renders \`templates/products/list.html\` and the HTML goes back to the browser.`,
    code: `// src/main/java/com/example/demo/product/ProductPageController.java
@Controller                       // NOT @RestController — methods return view names
@RequestMapping("/products")
public class ProductPageController {

    private final ProductService service;

    public ProductPageController(ProductService service) {
        this.service = service;
    }

    // GET /products?q=pen  → templates/products/list.html
    @GetMapping
    public String list(@RequestParam(required = false) String q, Model model) {
        model.addAttribute("products", service.search(q));
        model.addAttribute("q", q);
        return "products/list";
    }

    // GET /products/7  → templates/products/detail.html
    @GetMapping("/{id}")
    public String detail(@PathVariable Long id, Model model) {
        model.addAttribute("product", service.get(id));
        return "products/detail";
    }
}

<!-- src/main/resources/templates/products/list.html -->
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org" lang="en">
<head>
  <meta charset="UTF-8">
  <title>Products</title>
  <link rel="stylesheet" th:href="@{/css/app.css}">
</head>
<body>
  <h1>Products</h1>

  <form th:action="@{/products}" method="get">
    <input type="search" name="q" th:value="\${q}" placeholder="Search…">
    <button>Search</button>
  </form>

  <p th:if="\${#lists.isEmpty(products)}">No products found.</p>

  <table th:unless="\${#lists.isEmpty(products)}">
    <thead><tr><th>#</th><th>Name</th><th>Price</th><th>Stock</th></tr></thead>
    <tbody>
      <tr th:each="p, stat : \${products}" th:classappend="\${p.stock == 0} ? 'sold-out'">
        <td th:text="\${stat.count}">1</td>
        <td><a th:href="@{/products/{id}(id=\${p.id})}" th:text="\${p.name}">Pen</a></td>
        <td th:text="\${#numbers.formatDecimal(p.price, 1, 2)}">2.50</td>
        <td th:text="\${p.stock > 0} ? \${p.stock} : 'Sold out'">10</td>
      </tr>
    </tbody>
  </table>

  <a th:href="@{/products/new}">+ Add product</a>
</body>
</html>`,
    codeLabel: 'Page controller + Thymeleaf list template',
    codeLanguage: 'java',
    examples: [
      {
        title: 'Shared layout with fragments (header, nav, footer)',
        language: 'html',
        explanation: 'Define fragments once in `templates/fragments/layout.html` and include them with `th:replace`. Parameterised fragments (like `head(title)`) let each page set its own title.',
        code: `<!-- templates/fragments/layout.html -->
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org">
<head th:fragment="head(title)">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title th:text="\${title} + ' | Demo Shop'">Demo Shop</title>
  <link rel="stylesheet" th:href="@{/css/app.css}">
</head>
<body>
  <nav th:fragment="nav">
    <a th:href="@{/}">Home</a>
    <a th:href="@{/products}">Products</a>
    <a th:href="@{/orders}">Orders</a>
  </nav>

  <footer th:fragment="footer">
    <p>&copy; <span th:text="\${#temporals.year(#temporals.createNow())}">2026</span> Demo Shop</p>
    <script th:src="@{/js/app.js}"></script>
  </footer>
</body>
</html>

<!-- templates/home.html -->
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org">
<head th:replace="~{fragments/layout :: head('Home')}"></head>
<body>
  <nav th:replace="~{fragments/layout :: nav}"></nav>

  <main>
    <h1>Welcome, <span th:text="\${user}">guest</span>!</h1>
    <div th:if="\${message}" class="alert" th:text="\${message}"></div>
  </main>

  <footer th:replace="~{fragments/layout :: footer}"></footer>
</body>
</html>`,
      },
      {
        title: 'Home page, view controllers and custom error pages',
        language: 'java',
        explanation: 'Simple pages without logic can be mapped in a `WebMvcConfigurer`. Spring Boot automatically uses `templates/error/404.html`, `error/500.html` or `error/4xx.html` instead of the Whitelabel page; they can show `${status}`, `${error}` and `${path}`.',
        code: `@Controller
public class HomeController {
    @GetMapping("/")
    public String home(Model model, Principal principal) {
        model.addAttribute("user", principal != null ? principal.getName() : "guest");
        return "home";
    }
}

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/about").setViewName("about");   // templates/about.html
        registry.addViewController("/login").setViewName("login");
    }
}

/* templates/error/404.html
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org">
<body>
  <h1>Page not found</h1>
  <p>Nothing lives at <code th:text="\${path}">/missing</code>.</p>
  <a th:href="@{/}">Back to home</a>
</body>
</html>
*/`,
      },
      {
        title: 'Adding a page that calls the REST API with fetch()',
        language: 'html',
        explanation: 'A static page in `src/main/resources/static/catalog.html` (served at `/catalog.html`) can use JavaScript to call your own REST endpoints — a common mix of server-rendered and client-rendered UI.',
        code: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Catalog</title></head>
<body>
  <h1>Catalog</h1>
  <ul id="list"></ul>

  <script>
    async function load() {
      const res = await fetch('/api/products?size=50');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const page = await res.json();            // Spring Data Page → { content: [...] }
      document.getElementById('list').innerHTML = page.content
        .map(p => \`<li>\${p.name} — €\${p.price.toFixed(2)}</li>\`)
        .join('');
    }
    load().catch(err => alert(err.message));
  </script>
</body>
</html>`,
      },
    ],
    keyPoints: [
      '`@Controller` methods return a view name; Thymeleaf renders `templates/<name>.html` with the model.',
      'Put CSS/JS/images in `static/`; reference them with `th:href="@{/css/app.css}"`.',
      'Use `${}` for model data, `*{}` for form fields, `@{}` for URLs and `#{}` for messages.',
      'Prefer `th:text` (HTML-escaped) over `th:utext` to avoid XSS.',
      'Reuse headers, navigation and footers with `th:fragment` + `th:replace`.',
    ],
  },
  {
    title: 'Forms, Validation & CRUD Pages',
    after: 'Web Pages with Spring MVC & Thymeleaf',
    image: '/images/springboot/springboot-form-prg.svg',
    content: `Most web applications are **CRUD screens**: a list, a "new" form, an "edit" form and a delete button. Spring MVC binds HTML form fields to a Java object, validates it with Bean Validation and re-displays the form with error messages when something is wrong.

### The building blocks

| Piece | What it does |
|---|---|
| **Form object** (class or record) | holds the fields of the form, with \`@NotBlank\`, \`@Size\`, \`@Positive\`… |
| \`th:object="\${form}"\` + \`th:field="*{name}"\` | binds inputs to the object (sets \`name\`, \`id\` and \`value\`) |
| \`@Valid @ModelAttribute("form")\` | binds the POSTed fields and runs validation |
| \`BindingResult\` | **must come right after** the validated parameter; holds the errors |
| \`th:errors="*{name}"\` / \`#fields.hasErrors('name')\` | show the messages next to each field |
| \`RedirectAttributes.addFlashAttribute\` | one-time message that survives a redirect |

### Post / Redirect / Get (PRG)

After a **successful** POST, always \`return "redirect:/products"\`. The browser then performs a GET, so pressing *Refresh* does not resubmit the form and create duplicates. When validation **fails**, return the form view directly (no redirect) so the user keeps their input and sees the errors.

### HTML forms only send GET and POST

To delete or update from a page, either use \`POST /products/{id}/delete\` (simple and explicit) or enable \`spring.mvc.hiddenmethod.filter.enabled=true\` and add \`<input type="hidden" name="_method" value="delete">\` to map the form to \`@DeleteMapping\`.

### CSRF

With Spring Security on the classpath every POST form needs a CSRF token. Thymeleaf adds it **automatically** to any form that uses \`th:action\` — another reason to always write \`th:action="@{...}"\` instead of a plain \`action\`.

### Routes for a full CRUD screen

| Method | URL | Controller returns |
|---|---|---|
| GET | \`/products\` | list page |
| GET | \`/products/new\` | empty form |
| POST | \`/products\` | redirect to list **or** form with errors |
| GET | \`/products/{id}/edit\` | pre-filled form |
| POST | \`/products/{id}\` | redirect to list **or** form with errors |
| POST | \`/products/{id}/delete\` | redirect to list |`,
    code: `// ---- Form object with validation rules ------------------------------
public class ProductForm {
    @NotBlank(message = "Name is required")
    @Size(max = 80, message = "Name must be at most 80 characters")
    private String name;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than 0")
    private BigDecimal price;

    @PositiveOrZero
    private int stock;

    @NotNull(message = "Choose a category")
    private Long categoryId;

    private boolean active = true;
    // getters and setters (Thymeleaf binding needs them)
}

// ---- Controller --------------------------------------------------------
@Controller
@RequestMapping("/products")
public class ProductPageController {
    private final ProductService service;
    private final CategoryService categories;

    public ProductPageController(ProductService service, CategoryService categories) {
        this.service = service;
        this.categories = categories;
    }

    // Added to the model of every handler in this controller (dropdown data)
    @ModelAttribute("categories")
    List<Category> categories() { return categories.findAll(); }

    @GetMapping
    public String list(Model model) {
        model.addAttribute("products", service.findAll());
        return "products/list";
    }

    @GetMapping("/new")
    public String createForm(Model model) {
        model.addAttribute("form", new ProductForm());
        model.addAttribute("mode", "create");
        return "products/form";
    }

    @PostMapping
    public String create(@Valid @ModelAttribute("form") ProductForm form,
                         BindingResult result,           // must follow the @Valid param
                         Model model,
                         RedirectAttributes flash) {
        if (service.nameExists(form.getName())) {
            result.rejectValue("name", "duplicate", "A product with this name already exists");
        }
        if (result.hasErrors()) {
            model.addAttribute("mode", "create");
            return "products/form";                    // re-render, keep user input
        }
        Product saved = service.create(form);
        flash.addFlashAttribute("message", "Product '" + saved.getName() + "' created");
        return "redirect:/products";                   // PRG
    }

    @GetMapping("/{id}/edit")
    public String editForm(@PathVariable Long id, Model model) {
        model.addAttribute("form", service.toForm(id));
        model.addAttribute("id", id);
        model.addAttribute("mode", "edit");
        return "products/form";
    }

    @PostMapping("/{id}")
    public String update(@PathVariable Long id,
                         @Valid @ModelAttribute("form") ProductForm form,
                         BindingResult result, Model model, RedirectAttributes flash) {
        if (result.hasErrors()) {
            model.addAttribute("id", id);
            model.addAttribute("mode", "edit");
            return "products/form";
        }
        service.update(id, form);
        flash.addFlashAttribute("message", "Product updated");
        return "redirect:/products";
    }

    @PostMapping("/{id}/delete")
    public String delete(@PathVariable Long id, RedirectAttributes flash) {
        service.delete(id);
        flash.addFlashAttribute("message", "Product deleted");
        return "redirect:/products";
    }
}`,
    codeLabel: 'Form object + CRUD page controller (PRG pattern)',
    codeLanguage: 'java',
    examples: [
      {
        title: 'The create / edit form template',
        language: 'html',
        explanation: 'One template serves both create and edit. `th:field` fills `name`, `id` and `value`; `th:errors` prints the validation messages; `th:action` adds the CSRF token when Spring Security is active.',
        code: `<!-- templates/products/form.html -->
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org">
<head><title th:text="\${mode == 'edit'} ? 'Edit product' : 'New product'">Product</title></head>
<body>
<h1 th:text="\${mode == 'edit'} ? 'Edit product' : 'New product'">Product</h1>

<form th:object="\${form}" method="post"
      th:action="\${mode == 'edit'} ? @{/products/{id}(id=\${id})} : @{/products}">

  <!-- global (object-level) errors -->
  <div class="alert" th:if="\${#fields.hasGlobalErrors()}">
    <p th:each="err : \${#fields.globalErrors()}" th:text="\${err}"></p>
  </div>

  <label for="name">Name</label>
  <input type="text" th:field="*{name}" th:classappend="\${#fields.hasErrors('name')} ? 'is-invalid'">
  <small class="error" th:if="\${#fields.hasErrors('name')}" th:errors="*{name}">Name error</small>

  <label for="price">Price</label>
  <input type="number" step="0.01" th:field="*{price}">
  <small class="error" th:errors="*{price}"></small>

  <label for="stock">Stock</label>
  <input type="number" th:field="*{stock}">
  <small class="error" th:errors="*{stock}"></small>

  <label for="categoryId">Category</label>
  <select th:field="*{categoryId}">
    <option value="">-- choose --</option>
    <option th:each="c : \${categories}" th:value="\${c.id}" th:text="\${c.name}">Books</option>
  </select>
  <small class="error" th:errors="*{categoryId}"></small>

  <label><input type="checkbox" th:field="*{active}"> Active</label>

  <button type="submit">Save</button>
  <a th:href="@{/products}">Cancel</a>
</form>
</body>
</html>`,
      },
      {
        title: 'List page with flash message, edit link and delete button',
        language: 'html',
        code: `<!-- templates/products/list.html (body) -->
<div class="alert success" th:if="\${message}" th:text="\${message}">Saved!</div>

<table>
  <tr th:each="p : \${products}">
    <td th:text="\${p.name}">Pen</td>
    <td th:text="\${#numbers.formatCurrency(p.price)}">€2.50</td>
    <td>
      <a th:href="@{/products/{id}/edit(id=\${p.id})}">Edit</a>

      <!-- delete must be a POST (never a GET link) -->
      <form th:action="@{/products/{id}/delete(id=\${p.id})}" method="post" style="display:inline"
            onsubmit="return confirm('Delete this product?');">
        <button type="submit">Delete</button>
      </form>
    </td>
  </tr>
</table>
<a th:href="@{/products/new}">+ New product</a>`,
        explanation: 'Flash attributes added before the redirect appear in the model of the next request exactly once.',
      },
      {
        title: 'Paging and sorting on a web page',
        language: 'java',
        explanation: 'Spring Data `Pageable` is resolved from `?page=0&size=10&sort=name,asc`. Render page links with Thymeleaf `#numbers.sequence`.',
        code: `@GetMapping
public String list(@PageableDefault(size = 10, sort = "name") Pageable pageable, Model model) {
    Page<Product> page = service.findAll(pageable);
    model.addAttribute("page", page);
    return "products/list";
}

/* In the template:
<tr th:each="p : \${page.content}"> … </tr>

<nav th:if="\${page.totalPages > 1}">
  <a th:if="\${page.hasPrevious()}" th:href="@{/products(page=\${page.number - 1})}">« Prev</a>
  <a th:each="i : \${#numbers.sequence(0, page.totalPages - 1)}"
     th:href="@{/products(page=\${i})}" th:text="\${i + 1}"
     th:classappend="\${i == page.number} ? 'active'">1</a>
  <a th:if="\${page.hasNext()}" th:href="@{/products(page=\${page.number + 1})}">Next »</a>
</nav>
*/`,
      },
    ],
    keyPoints: [
      'Bind forms with `th:object` + `th:field`, validate with `@Valid @ModelAttribute` and a following `BindingResult`.',
      'On errors return the form view; on success `redirect:` (Post/Redirect/Get) to avoid duplicate submissions.',
      'Use `RedirectAttributes.addFlashAttribute` for one-time success messages.',
      'Delete and update with POST forms (or the hidden `_method` filter) — never with GET links.',
      'Always use `th:action` so Spring Security\'s CSRF token is included automatically.',
    ],
  },
];
