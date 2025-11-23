# Lambda TODO - API REST Serverless

API REST para gestión de tareas (TODO) con AWS Lambda, API Gateway y DynamoDB usando TypeScript.

## 📋 Descripción

Endpoint REST que permite:
- **GET /todos**: Listar todas las tareas
- **POST /todos**: Crear o actualizar una tarea

### Modelo de Datos

```typescript
{
  id: string;          // UUID v4 (generado automáticamente si no se provee)
  titulo: string;      // Título de la tarea (requerido)
  completada: boolean; // Estado de completitud (default: false)
}
```

---

## 🏗️ Arquitectura

### Estructura del Proyecto

```
lambda-todo/
├── src/
│   ├── handler.ts    # Handler principal de Lambda (GET/POST)
│   ├── dynamo.ts     # Operaciones de DynamoDB
│   └── types.ts      # Interfaces TypeScript
├── dist/             # Código compilado (generado por tsc)
├── template.yaml     # Infraestructura AWS SAM
├── package.json
├── tsconfig.json
└── README.md
```

### Componentes AWS

```
Cliente HTTP
    ↓
API Gateway (REST API)
    ↓
Lambda Function (Node.js 20.x)
    ↓
DynamoDB Table (tec-practicantes-todo)
```

---

## 📦 Requisitos Previos

1. **Node.js** (v18 o superior)
2. **AWS CLI** - [Descargar](https://awscli.amazonaws.com/AWSCLIV2.msi)
3. **AWS SAM CLI** - [Descargar](https://github.com/aws/aws-sam-cli/releases/latest/download/AWS_SAM_CLI_64_PY3.msi)
4. **Cuenta AWS** con credenciales configuradas

### Configurar Credenciales AWS

```bash
aws configure
```

Ingresa:
- **AWS Access Key ID**: Tu access key
- **AWS Secret Access Key**: Tu secret key
- **Default region name**: `us-east-1`
- **Default output format**: `json`

> **Nota**: Cada persona necesita su propia cuenta AWS y credenciales. No se pueden compartir.

---

## 🚀 Despliegue

### 1. Instalar dependencias

```bash
npm install
```

### 2. Compilar TypeScript

```bash
npm run build
```

### 3. Preparar dependencias para Lambda

```powershell
Copy-Item package.json dist/
cd dist
npm install --omit=dev
cd ..
```

### 4. Desplegar con SAM

```bash
sam build
sam deploy --guided
```

**Configuración del deploy:**
- Stack Name: `lambda-todo-stack`
- AWS Region: `us-east-1`
- Confirm changes before deploy: `Y`
- Allow SAM CLI IAM role creation: `Y`
- Disable rollback: `N`
- TodoFunction may not have authorization defined: `Y`
- Save arguments to configuration file: `Y`
- SAM configuration file: `Presiona Enter (acepta el default)`
- SAM configuration environment: `Presiona Enter (acepta el default)`

### 5. Obtener URL del API

Al finalizar, SAM mostrará:
```
TodoApi: https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/Prod/todos
```

---

## 🖥️ Despliegue Manual (Consola AWS)

Si prefieres desplegar manualmente sin SAM:

### 1. Compilar el proyecto

```bash
npm install
npm run build
```

### 2. Preparar paquete para Lambda

```powershell
Copy-Item package.json dist/
cd dist
npm install --omit=dev
```

### 3. Crear archivo ZIP

Comprime **todo el contenido** de la carpeta `dist/` en un archivo `lambda-todo.zip`.

> **Importante**: Comprime el contenido de `dist/`, no la carpeta `dist/` misma.

### 4. Crear tabla DynamoDB

1. Ve a **AWS Console** → **DynamoDB** → **Tables** → **Create table**
2. Configuración:
   - **Table name**: `tec-practicantes-todo`
   - **Partition key**: `id` (String)
   - **Table settings**: Default settings
3. Clic en **Create table**

### 5. Crear función Lambda

1. Ve a **AWS Console** → **Lambda** → **Create function**
2. Configuración:
   - **Function name**: `TodoFunction`
   - **Runtime**: Node.js 20.x
   - **Architecture**: x86_64
3. Clic en **Create function**
4. En **Code source**, clic en **Upload from** → **.zip file**
5. Sube el archivo `lambda-todo.zip`
6. En **Runtime settings**, clic en **Edit**:
   - **Handler**: `handler.handler`
7. En **Configuration** → **Environment variables**, agrega:
   - Key: `TABLE_NAME`
   - Value: `tec-practicantes-todo`
8. En **Configuration** → **Permissions**, edita el rol de ejecución:
   - Agrega la política: `AmazonDynamoDBFullAccess`

### 6. Crear API Gateway

1. Ve a **AWS Console** → **API Gateway** → **Create API**
2. Selecciona **REST API** → **Build**
3. Configuración:
   - **API name**: `TodoAPI`
   - **Endpoint Type**: Regional
4. Crea un recurso:
   - **Resource Name**: `todos`
   - **Resource Path**: `/todos`
5. Crea método **GET**:
   - **Integration type**: Lambda Function
   - **Lambda Function**: `TodoFunction`
   - Habilita **Lambda Proxy integration**
6. Crea método **POST** (misma configuración)
7. **Deploy API**:
   - **Stage name**: `Prod`
8. Copia la **Invoke URL**

---

## 🧪 Probar el API

### Opción 1: Postman (Recomendado)

#### GET - Listar tareas
- **Método**: GET
- **URL**: `https://YOUR_API_URL/todos`

#### POST - Crear tarea
- **Método**: POST
- **URL**: `https://YOUR_API_URL/todos`
- **Headers**: `Content-Type: application/json`
- **Body**:
```json
{
  "titulo": "Completar prueba técnica"
}
```

**Respuesta:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "titulo": "Completar prueba técnica",
  "completada": false
}
```

#### POST - Actualizar tarea (upsert)
- **Método**: POST
- **URL**: `https://YOUR_API_URL/todos`
- **Headers**: `Content-Type: application/json`
- **Body**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "titulo": "Tarea completada",
  "completada": true
}
```

### Opción 2: CMD (Windows)

```bash
# Listar tareas
curl https://YOUR_API_URL/todos

# Crear tarea
curl -X POST https://YOUR_API_URL/todos -H "Content-Type: application/json" -d "{\"titulo\": \"Mi tarea\"}"
```

> **Nota**: No usar PowerShell para curl, usar CMD.

---

## ⚠️ Validaciones

El API valida:
- ✅ `titulo` es requerido y debe ser string
- ✅ `titulo` no puede estar vacío

**Errores (400):**
```json
{ "error": "el titulo es requerido y de tipo string" }
{ "error": "el titulo no puede estar vacío" }
```

---

## 🔧 Solución de Problemas

### Error: "Cannot find module './dynamo'"

**Solución:**
```powershell
Copy-Item package.json dist/
cd dist
npm install --omit=dev
cd ..
sam build
sam deploy
```

### Error: "sam: command not found"

**Solución:** Cierra y abre una nueva terminal después de instalar SAM CLI.

---

## 🧹 Eliminar Recursos

Para eliminar todos los recursos de AWS:

```bash
sam delete
```

---

## 🛠️ Tecnologías

- TypeScript 5.7
- Node.js 20.x
- AWS Lambda
- API Gateway
- DynamoDB
- AWS SAM
