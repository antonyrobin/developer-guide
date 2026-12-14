/*
 * Spring Boot — getting started: install tools, create, run and structure a
 * project. Merged into the Spring Boot course via course-extensions/spring-boot.js.
 */

export default [
  {
    title: 'Installing Tools & Running the App',
    after: 'Project Setup',
    image: '/images/springboot/springboot-run-options.svg',
    content: `Before you write any code you need a **JDK**, a way to create the project and a way to **run** it. Spring Boot projects ship with a *build wrapper* (\`mvnw\` / \`gradlew\`), so you do **not** have to install Maven or Gradle yourself.

### 1. Install the prerequisites

| Tool | Version | Check | Notes |
|---|---|---|---|
| **JDK** | 17+ (21 LTS recommended) | \`java -version\` | Spring Boot 3.x and 4.x need Java 17 or newer. Eclipse Temurin, Amazon Corretto, Oracle JDK all work |
| **JAVA_HOME** | points at the JDK | \`echo $JAVA_HOME\` / \`echo %JAVA_HOME%\` | The wrapper scripts use it to find Java |
| Maven / Gradle | optional | \`mvn -v\` / \`gradle -v\` | Not needed — use \`./mvnw\` or \`./gradlew\` from the project |
| IDE | any | — | IntelliJ IDEA, VS Code + *Extension Pack for Java* + *Spring Boot Extension Pack*, Eclipse / Spring Tools |
| curl / Postman | any | \`curl --version\` | To call your REST endpoints |

### 2. Create the project

- **Website:** open [start.spring.io](https://start.spring.io), pick *Maven*, *Java*, the latest stable Spring Boot, Java **21**, then add dependencies such as **Spring Web**, **Thymeleaf**, **Spring Data JPA**, **H2 Database**, **Validation** and **Spring Boot DevTools**. Click **Generate**, unzip, open the folder in your IDE.
- **Command line:** the same Initializr service answers \`curl\` (see the code below).
- **IDE wizard:** IntelliJ *New Project → Spring Boot*, or VS Code *Spring Initializr: Create a Maven Project*.

### 3. Run the application

| How | Command (macOS / Linux) | Windows |
|---|---|---|
| Maven wrapper | \`./mvnw spring-boot:run\` | \`mvnw.cmd spring-boot:run\` |
| Gradle wrapper | \`./gradlew bootRun\` | \`gradlew.bat bootRun\` |
| IDE | Run ▶ the \`main()\` method of the \`@SpringBootApplication\` class | same |
| Executable JAR | \`./mvnw clean package\` then \`java -jar target/demo-0.0.1-SNAPSHOT.jar\` | \`mvnw.cmd clean package\` then \`java -jar target\\demo-0.0.1-SNAPSHOT.jar\` |
| Gradle JAR | \`./gradlew bootJar\` then \`java -jar build/libs/demo-0.0.1-SNAPSHOT.jar\` | \`gradlew.bat bootJar\` |

When the app is up the log ends with lines like:

~~~text
Tomcat started on port 8080 (http) with context path '/'
Started DemoApplication in 2.315 seconds (process running for 2.6)
~~~

Open **http://localhost:8080** in the browser (or \`curl\` it) and stop the app with **Ctrl + C**.

### 4. Pass options when running

| Goal | Maven | Gradle | JAR |
|---|---|---|---|
| Change port | \`./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=9090\` | \`./gradlew bootRun --args='--server.port=9090'\` | \`java -jar app.jar --server.port=9090\` |
| Activate a profile | \`./mvnw spring-boot:run -Dspring-boot.run.profiles=dev\` | \`./gradlew bootRun --args='--spring.profiles.active=dev'\` | \`java -jar app.jar --spring.profiles.active=prod\` |
| JVM memory / flags | \`-Dspring-boot.run.jvmArguments="-Xmx512m"\` | \`bootRun { jvmArgs = ['-Xmx512m'] }\` | \`java -Xmx512m -jar app.jar\` |
| Environment variable | \`SERVER_PORT=9090 ./mvnw spring-boot:run\` | \`SERVER_PORT=9090 ./gradlew bootRun\` | \`SERVER_PORT=9090 java -jar app.jar\` |
| Debug report of auto-config | \`--debug\` argument | \`--args='--debug'\` | \`java -jar app.jar --debug\` |

### 5. Live reload with DevTools

Add \`spring-boot-devtools\` and the app **restarts automatically** whenever compiled classes change (IntelliJ: *Build → Build Project* or enable *Build project automatically*; VS Code compiles on save). Templates and static files reload without a restart. DevTools is disabled automatically in a packaged JAR, so it never reaches production.

### 6. Common start-up problems

| Error | Cause | Fix |
|---|---|---|
| \`Port 8080 was already in use\` | another process owns the port | stop it (\`lsof -i :8080\` / \`netstat -ano \\| findstr :8080\`) or run with \`--server.port=8081\` |
| \`Failed to configure a DataSource: 'url' attribute is not specified\` | JPA is on the classpath but no database is set | add the **H2** dependency or set \`spring.datasource.url\` |
| \`./mvnw: Permission denied\` | wrapper not executable | \`chmod +x mvnw\` |
| \`release version 21 not supported\` | JDK older than the project's \`java.version\` | install JDK 21 or lower \`<java.version>\` in \`pom.xml\` |
| *Whitelabel Error Page* (404) | no controller maps that URL, or the controller is outside the main class package | check the mapping and keep classes under the main package |`,
    code: `# --- 1. Check Java ------------------------------------------------
java -version                 # openjdk version "21.0.x" ...

# --- 2. Create a project from the command line ---------------------
curl https://start.spring.io/starter.zip \\
     -d type=maven-project -d language=java -d javaVersion=21 \\
     -d groupId=com.example -d artifactId=demo -d name=demo \\
     -d packageName=com.example.demo \\
     -d dependencies=web,thymeleaf,data-jpa,h2,validation,devtools,actuator \\
     -o demo.zip
unzip demo.zip -d demo && cd demo

# --- 3. Run in development ------------------------------------------
./mvnw spring-boot:run                                   # macOS / Linux
mvnw.cmd spring-boot:run                                 # Windows
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev    # with a profile
./mvnw spring-boot:run -Dspring-boot.run.arguments="--server.port=9090"

# Gradle projects
./gradlew bootRun
./gradlew bootRun --args='--spring.profiles.active=dev --server.port=9090'

# --- 4. Build and run the executable JAR ----------------------------
./mvnw clean package              # runs tests, creates target/demo-0.0.1-SNAPSHOT.jar
./mvnw clean package -DskipTests  # faster, skips tests
java -jar target/demo-0.0.1-SNAPSHOT.jar --spring.profiles.active=prod

# --- 5. Remote debugging on port 5005 --------------------------------
./mvnw spring-boot:run \\
  -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"
java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005 -jar target/demo-0.0.1-SNAPSHOT.jar

# --- 6. Useful Maven commands ----------------------------------------
./mvnw test                       # run tests only
./mvnw dependency:tree            # see where a library comes from
./mvnw spring-boot:build-image    # build an OCI/Docker image with Buildpacks

# --- 7. Check it is running ------------------------------------------
curl http://localhost:8080/hello
curl http://localhost:8080/actuator/health     # {"status":"UP"}`,
    codeLabel: 'Create, run, build and debug from the terminal',
    codeLanguage: 'bash',
    examples: [
      {
        title: 'Hello World: prove the app runs',
        language: 'java',
        explanation: 'Put this class next to `DemoApplication` (same package or a sub-package so component scanning finds it), run `./mvnw spring-boot:run` and open http://localhost:8080/hello?name=Spring.',
        code: `package com.example.demo;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/hello")
    public String hello(@RequestParam(defaultValue = "World") String name) {
        return "Hello, " + name + "!";
    }
}`,
        output: `$ curl "http://localhost:8080/hello?name=Spring"
Hello, Spring!`,
      },
      {
        title: 'Running from IntelliJ IDEA and VS Code',
        language: 'text',
        explanation: 'IDE runs use the same `main()` method; profiles and arguments go into the run configuration instead of the command line.',
        code: `IntelliJ IDEA
  1. File → Open → select the project folder (pom.xml) → "Open as Project".
  2. Wait for Maven import, then open DemoApplication.java.
  3. Click the green ▶ next to "public static void main" → Run 'DemoApplication'.
  4. Run → Edit Configurations… →
       Active profiles:   dev
       Program arguments: --server.port=9090
       Environment vars:  DB_PASSWORD=secret
  5. Debug instead of Run (🐞) to stop at breakpoints.

VS Code
  1. Install "Extension Pack for Java" and "Spring Boot Extension Pack".
  2. Open the folder; the "Spring Boot Dashboard" view lists the app.
  3. Click ▶ (run) or 🐞 (debug) next to the app.
  4. Arguments / profiles: .vscode/launch.json
       "args": "--spring.profiles.active=dev",
       "env":  { "SERVER_PORT": "9090" }`,
      },
      {
        title: 'Run with Docker (no local JDK needed)',
        language: 'bash',
        explanation: 'Spring Boot can build a production-ready image with Cloud Native Buildpacks — no Dockerfile required. Docker must be running.',
        code: `# Build an image named demo:0.0.1-SNAPSHOT
./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=demo:latest

# Run it, mapping container port 8080 to host port 8080
docker run --rm -p 8080:8080 -e SPRING_PROFILES_ACTIVE=prod demo:latest

# Or run the JAR inside a plain JRE image
docker run --rm -p 8080:8080 -v "$PWD/target:/app" eclipse-temurin:21-jre \\
       java -jar /app/demo-0.0.1-SNAPSHOT.jar`,
      },
    ],
    keyPoints: [
      'Spring Boot 3.x and 4.x need JDK 17+; use the bundled `mvnw` / `gradlew` wrappers instead of installing Maven or Gradle.',
      'Run in development with `./mvnw spring-boot:run` (or `./gradlew bootRun`, or ▶ in the IDE).',
      'Package with `./mvnw clean package` and run anywhere with `java -jar target/<app>.jar`.',
      'Pass `--server.port`, `--spring.profiles.active` and other properties as arguments or environment variables.',
      'DevTools gives automatic restarts while coding and is excluded from packaged JARs.',
    ],
  },
  {
    title: 'Project Structure & Starters',
    after: 'Installing Tools & Running the App',
    image: '/images/springboot/springboot-project-structure.svg',
    content: `A generated project follows the standard **Maven layout**. Knowing what lives where makes every later topic easier.

| Path | Purpose |
|---|---|
| \`pom.xml\` (or \`build.gradle\`) | dependencies, Java version, plugins |
| \`mvnw\`, \`mvnw.cmd\`, \`.mvn/\` | Maven wrapper — commit these |
| \`src/main/java/…/DemoApplication.java\` | entry point with \`@SpringBootApplication\` |
| \`src/main/resources/application.yml\` | configuration (port, database, logging) |
| \`src/main/resources/templates/\` | Thymeleaf HTML pages (server-side views) |
| \`src/main/resources/static/\` | CSS, JS, images served as-is at \`/\` |
| \`src/test/java/\` | tests (JUnit 5, Spring Boot Test) |
| \`target/\` or \`build/\` | compiled output and the executable JAR — do not commit |

### Package by layer or by feature

Keep **every class in the main class's package or below it**: \`@SpringBootApplication\` scans that package for \`@Component\`, \`@Controller\`, \`@Service\` and \`@Repository\` classes. Small apps often use *package-by-layer* (\`controller\`, \`service\`, \`repository\`). Larger apps scale better with *package-by-feature* (\`product\`, \`order\`, \`customer\`), each containing its own controller, service and repository.

### Starters

A **starter** is a single dependency that brings a tested set of libraries plus auto-configuration. Spring Boot's parent POM manages their versions, so you omit \`<version>\`.

| Starter | Gives you |
|---|---|
| \`spring-boot-starter-web\` | Spring MVC, embedded Tomcat, Jackson (JSON) — web pages **and** REST APIs |
| \`spring-boot-starter-thymeleaf\` | Thymeleaf template engine for HTML pages |
| \`spring-boot-starter-data-jpa\` | Hibernate, Spring Data repositories, transactions |
| \`spring-boot-starter-validation\` | Jakarta Bean Validation (\`@NotBlank\`, \`@Email\`, \`@Valid\`) |
| \`spring-boot-starter-security\` | authentication, authorisation, CSRF protection |
| \`spring-boot-starter-actuator\` | health, metrics and info endpoints |
| \`spring-boot-starter-test\` | JUnit 5, Mockito, AssertJ, MockMvc |
| \`spring-boot-devtools\` | auto restart and live reload in development |
| \`com.h2database:h2\` | in-memory database, ideal for learning and tests |

### application.properties vs application.yml

Both work; pick one. YAML avoids repeating prefixes, properties files are simpler to grep. Both support profiles (\`application-dev.yml\`).`,
    code: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>

  <!-- Inherit plugin config and dependency versions from Spring Boot -->
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.5.0</version> <!-- use the current release from start.spring.io -->
  </parent>

  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>0.0.1-SNAPSHOT</version>

  <properties>
    <java.version>21</java.version>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-thymeleaf</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>com.h2database</groupId>
      <artifactId>h2</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-devtools</artifactId>
      <scope>runtime</scope>
      <optional>true</optional>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <!-- Adds spring-boot:run and repackages the JAR as executable -->
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>`,
    codeLabel: 'pom.xml for a web app + REST API with JPA',
    codeLanguage: 'xml',
    examples: [
      {
        title: 'application.yml for local development',
        language: 'yaml',
        explanation: 'An in-memory H2 database, SQL logging and the H2 web console at http://localhost:8080/h2-console (JDBC URL `jdbc:h2:mem:demo`).',
        code: `server:
  port: 8080

spring:
  application:
    name: demo
  datasource:
    url: jdbc:h2:mem:demo
    username: sa
    password:
  jpa:
    hibernate:
      ddl-auto: update      # create/alter tables from @Entity classes (dev only!)
    show-sql: true
    properties:
      hibernate.format_sql: true
  h2:
    console:
      enabled: true
  thymeleaf:
    cache: false            # see template edits without restarting

logging:
  level:
    com.example.demo: DEBUG`,
      },
      {
        title: 'Package-by-feature layout',
        language: 'text',
        code: `src/main/java/com/example/shop/
├── ShopApplication.java
├── product/
│   ├── Product.java               (@Entity)
│   ├── ProductRepository.java     (JpaRepository)
│   ├── ProductService.java        (@Service)
│   ├── ProductApiController.java  (@RestController  → /api/products)
│   ├── ProductPageController.java (@Controller      → /products HTML)
│   └── dto/ProductRequest.java, ProductResponse.java
├── order/
│   └── …
└── common/
    ├── GlobalExceptionHandler.java
    └── WebConfig.java`,
        explanation: 'Everything about one feature sits together, so a change rarely touches more than one package.',
      },
    ],
    keyPoints: [
      'Keep all classes in or below the package of the `@SpringBootApplication` class so they are scanned.',
      '`templates/` holds Thymeleaf pages; `static/` holds CSS, JS and images served directly.',
      'Starters bundle libraries + auto-configuration; the parent POM manages their versions.',
      'Commit the build wrapper; never commit `target/` or `build/`.',
    ],
  },
];
