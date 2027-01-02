# Stage 1: Build Spring Boot executable JAR with Maven & JDK 17
FROM maven:3.9.9-eclipse-temurin-17-alpine AS builder
WORKDIR /app

COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests -B

# Stage 2: Run only compiled JAR on lightweight JRE 17 Alpine (no src/ or Maven cache)
FROM eclipse-temurin:17-jre-alpine AS runner
WORKDIR /app

RUN addgroup -S spring && adduser -S spring -G spring && mkdir -p /app/storage && chown -R spring:spring /app/storage
COPY --from=builder /app/target/*.jar app.jar
USER spring:spring

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
