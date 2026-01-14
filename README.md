# Generador de Recibos - Avícola Río Primero

Aplicación web para generar recibos PDF desde el celular. Los recibos se guardan automáticamente en la nube con numeración secuencial sincronizada entre dispositivos.

## 📱 Características

- ✅ Interfaz responsive optimizada para móvil
- ✅ Formulario con validación
- ✅ Tabla de items dinámica con cálculos automáticos
- ✅ Generación de PDF en blanco y negro
- ✅ Números de recibo secuenciales (sincronizados entre dispositivos)
- ✅ Backup automático de PDFs en la nube
- ✅ Historial de recibos en base de datos
- ✅ HTTPS con CloudFront

## 🏗️ Arquitectura

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   CloudFront    │     │   API Gateway   │     │     Lambda      │
│    (HTTPS)      │     │                 │     │                 │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                       │
         ▼                       │                       ▼
┌─────────────────┐              │              ┌─────────────────┐
│   S3 Frontend   │              │              │    DynamoDB     │
│   (sitio web)   │              │              │  (contador +    │
│                 │              │              │   historial)    │
└─────────────────┘              │              └─────────────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │    S3 PDFs      │
                        │   (backup)      │
                        └─────────────────┘
```

## 🛠️ Stack Tecnológico

| Componente | Tecnología |
|------------|------------|
| Frontend | React 19 + TypeScript + Vite |
| Estilos | Tailwind CSS v4 |
| PDF | @react-pdf/renderer |
| Backend | AWS Lambda (Node.js 20) |
| Base de datos | DynamoDB (on-demand) |
| Almacenamiento | S3 |
| CDN/HTTPS | CloudFront |
| API | API Gateway HTTP |

## 📁 Estructura del Proyecto

```
recibo-avicola/
├── frontend/                    # Aplicación React
│   ├── src/
│   │   ├── assets/             # Logo, QR
│   │   ├── components/         # Componentes React
│   │   │   ├── ui/             # Componentes reutilizables
│   │   │   ├── ReciboForm.tsx  # Formulario principal
│   │   │   ├── ReciboPDF.tsx   # Template del PDF
│   │   │   ├── ItemRow.tsx     # Fila de item
│   │   │   └── ItemsTable.tsx  # Tabla de items
│   │   ├── hooks/              # Custom hooks
│   │   ├── services/           # Servicios API
│   │   ├── types/              # Tipos TypeScript
│   │   ├── utils/              # Utilidades
│   │   └── constants/          # Constantes
│   ├── public/                 # Archivos estáticos
│   └── package.json
│
├── backend/                     # Funciones Lambda
│   ├── lambda/
│   │   ├── getNextNumber.js    # Obtener siguiente número
│   │   ├── saveRecibo.js       # Guardar recibo
│   │   └── health.js           # Health check
│   └── package.json
│
└── README.md
```

## 🚀 Desarrollo Local

### Prerrequisitos

- Node.js 18+
- npm

### Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend estará en `http://localhost:5173`

> Sin backend configurado, usa localStorage para el contador de recibos.

## ☁️ Recursos AWS

### Recursos necesarios

| Servicio | Recurso | Propósito |
|----------|---------|-----------|
| S3 | Bucket frontend | Hosting del sitio web |
| S3 | Bucket PDFs | Almacenamiento de recibos |
| DynamoDB | Tabla contador | Numeración secuencial |
| DynamoDB | Tabla historial | Registro de recibos |
| Lambda | getNextNumber | Obtener siguiente número |
| Lambda | saveRecibo | Guardar recibo |
| API Gateway | HTTP API | Exponer endpoints |
| CloudFront | Distribución | CDN + HTTPS |
| IAM | Rol Lambda | Permisos para Lambda |

### Permisos IAM necesarios

El usuario/rol que haga el deploy necesita:
- `AmazonS3FullAccess`
- `AmazonDynamoDBFullAccess`
- `AWSLambda_FullAccess`
- `AmazonAPIGatewayAdministrator`
- `IAMFullAccess`
- `CloudFrontFullAccess`

## 📝 Endpoints API

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/recibo/next-number` | Obtiene el siguiente número (sin incrementar) |
| POST | `/recibo/save` | Guarda el recibo e incrementa el contador |

## 💰 Costos Estimados

Para uso típico (~100-200 recibos/mes):

| Servicio | Costo estimado |
|----------|----------------|
| S3 | ~$0.02/mes |
| DynamoDB | ~$0.01/mes |
| Lambda | Free tier |
| API Gateway | Free tier |
| CloudFront | ~$0.10/mes |
| **Total** | **~$0.15/mes** |

> Con AWS Free Tier (primer año): prácticamente $0.00/mes

## 🔧 Variables de Entorno

### Frontend (.env)

```env
VITE_API_URL=https://tu-api-gateway-url.execute-api.us-east-1.amazonaws.com/prod
```

### Lambda (configuradas en AWS)

| Variable | Descripción |
|----------|-------------|
| `COUNTER_TABLE` | Nombre tabla DynamoDB contador |
| `HISTORIAL_TABLE` | Nombre tabla DynamoDB historial |
| `PDF_BUCKET` | Nombre bucket S3 para PDFs |
| `CORS_ORIGIN` | Origen permitido para CORS |

## 📱 Uso

1. Acceder desde el celular a la URL de CloudFront
2. Completar los datos del cliente
3. Agregar items (productos/servicios)
4. Click en "Generar Recibo PDF"
5. El PDF se descarga y se guarda automáticamente en la nube

## 🔍 Comandos Útiles

### Ver PDFs guardados
```bash
aws s3 ls s3://tu-bucket-pdfs/recibos/ --recursive
```

### Ver historial de recibos
```bash
aws dynamodb scan --table-name tu-tabla-historial --region us-east-1
```

### Invalidar cache de CloudFront
```bash
aws cloudfront create-invalidation --distribution-id TU_ID --paths "/*"
```

### Actualizar frontend
```bash
cd frontend
npm run build
aws s3 sync dist/ s3://tu-bucket-frontend/ --delete
```

