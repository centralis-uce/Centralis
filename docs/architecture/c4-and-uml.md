# Centralis - Arquitectura C4 y Diagramas UML (Sprint 3)

## 1. Diagrama C4 - Nivel 1: Contexto del Sistema

```mermaid
flowchart TB
    Student["Estudiante UCE (@uce.edu.ec - Rol STUDENT)"]
    Admin["Administrador (Rol ADMIN)"]
    ExternalPipeline["Pipeline Externo / Indexador (Webhook HMAC-SHA256)"]
    LegacySystem["Sistema Institucional Legado (Cliente SOAP 1.1)"]
    Centralis["Sistema Centralis (Plataforma Academica Multiplataforma)"]

    Student -->|"Gestiona materias, sube PDFs y recibe alertas"| Centralis
    Admin -->|"Administra usuarios y roles RBAC"| Centralis
    ExternalPipeline -->|"Notifica eventos firmados (POST /api/webhooks/documents)"| Centralis
    LegacySystem -->|"Consulta cuota en XML (POST /api/soap/quota)"| Centralis
```

## 2. Diagrama C4 - Nivel 2: Contenedores

```mermaid
flowchart TB
    subgraph Clients["Clientes Multiplataforma"]
        WebApp["Web SPA (React + Vite)"]
        MobileApp["App Movil / Desktop (Capacitor / Tauri)"]
    end

    subgraph DockerHost["Docker Compose Network (centralis)"]
        Api["centralis-api (Spring Boot 3.5 / Java 17)"]
        Db["centralis-postgres (PostgreSQL 15 + RLS + Auditoria)"]
        Storage[("Volumen Local /app/storage (PDFs)")]
    end

    WebApp -->|"HTTPS / REST / GraphQL / WS"| Api
    MobileApp -->|"HTTPS / REST / GraphQL / WS"| Api
    Api -->|"JDBC + SET LOCAL app.current_user_id"| Db
    Api -->|"Lectura / Escritura binaria %PDF-"| Storage
```

## 3. Diagrama C4 - Nivel 3: Componentes de centralis-api

```mermaid
flowchart LR
    Filter["SwaggerSecurityFilter (QA abierto / Prod protegido)"]
    AuthCtrl["AuthController & AdminController (Token + RBAC)"]
    DocCtrl["DocumentController & SubjectController (CRUD + Soft Delete)"]
    ProtoCtrl["CentralisGraphqlController & QuotaSoapEndpoint"]
    WebhookCtrl["WebhookController (Verificacion HmacSHA256)"]
    WsHandler["NotificationWebSocketHandler (/ws/notifications)"]
    DocSvc["DocumentService (Validacion PDF + Cuota + Eventos)"]
    JdbcRepo["JdbcDocumentRepository & UserScopedJdbc (RLS)"]

    Filter --> AuthCtrl
    Filter --> DocCtrl
    Filter --> ProtoCtrl
    AuthCtrl --> JdbcRepo
    DocCtrl --> DocSvc
    ProtoCtrl --> DocSvc
    DocSvc --> JdbcRepo
    DocSvc --> WsHandler
    WebhookCtrl --> WsHandler
```

## 4. Diagrama UML de Secuencia: Subida de PDF con Cuota, RLS y Notificacion Tiempo Real

```mermaid
sequenceDiagram
    actor U as Estudiante (@uce.edu.ec)
    participant API as DocumentController
    participant SVC as DocumentService
    participant DB as PostgreSQL 15 (RLS)
    participant WS as NotificationBroadcaster

    U->>API: POST /api/documents (Bearer token, PDF, subjectId)
    API->>SVC: upload(userId, file, title, subjectId)
    SVC->>SVC: Valida cabecera %PDF- y guarda archivo
    SVC->>DB: BEGIN; SET LOCAL app.current_user_id = userId
    DB->>DB: Verifica cuota (<= 20 docs, <= 100 MB) e INSERT
    DB-->>SVC: COMMIT (registro con audit fields)
    SVC->>WS: broadcast("DOCUMENT_UPLOADED", metadata)
    WS-->>U: Frame JSON en /ws/notifications
    SVC-->>API: DocumentRecord
    API-->>U: 201 Created (DocumentResponse)
```

## 5. Diagrama UML de Clases del Dominio

```mermaid
classDiagram
    class UserAccount {
        +UUID id
        +String email
        +String fullName
        +String passwordHash
        +String role
    }

    class Subject {
        +UUID id
        +UUID ownerId
        +String name
        +String code
        +String status
        +UUID createdBy
        +Instant createdAt
        +UUID updatedBy
        +Instant updatedAt
        +Instant deletedAt
    }

    class DocumentRecord {
        +UUID id
        +UUID ownerId
        +UUID subjectId
        +String title
        +String fileName
        +long sizeBytes
        +String status
        +UUID createdBy
        +Instant createdAt
        +UUID updatedBy
        +Instant updatedAt
        +Instant deletedAt
    }

    class QuotaStatus {
        +long maxDocuments
        +long usedDocuments
        +long maxBytes
        +long usedBytes
    }

    UserAccount "1" --> "0..*" Subject : owns
    UserAccount "1" --> "0..*" DocumentRecord : owns
    UserAccount "1" --> "1" QuotaStatus : has
    Subject "0..1" --> "0..*" DocumentRecord : categorizes
```