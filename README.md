# 📷 Galería de Imágenes — Lab S3

> **Desarrollo de Soluciones en la Nube** · Laboratorio 09 · Cloud Storage (S3)  
> Yamile Ochoa · 5 C24

Aplicación web para subir, listar, previsualizar y eliminar imágenes almacenadas en **Amazon S3**, implementando el patrón de **Presigned URLs** para mantener el bucket completamente privado.

---

## 🏗️ Arquitectura

```
Navegador          Backend (Express)        Amazon S3
   │                      │                     │
   │── POST /upload-url ──▶│                     │
   │◀─ presigned URL ──────│                     │
   │                       │                     │
   │── PUT imagen ─────────────────────────────▶│
   │                       │                     │
   │── GET /api/images ───▶│                     │
   │◀─ lista con URLs ─────│                     │
```

El archivo viaja **directamente del navegador a S3**, sin pasar por el backend. El backend solo emite URLs prefirmadas de corta duración.

---

## 📁 Estructura del proyecto

```
lab-s3-app/
├── backend/
│   ├── server.js        # API REST con Express
│   ├── package.json
│   ├── .env             # ⚠️ Credenciales (NO subir a Git)
│   └── .gitignore
└── frontend/
    ├── index.html       # Interfaz de usuario
    ├── app.js           # Lógica del frontend
    └── styles.css       # Estilos
```

---

## ⚙️ Requisitos previos

- Node.js 18+
- Cuenta de AWS activa
- Bucket S3 creado con **Block all public access** activado
- Usuario IAM con permisos mínimos sobre el bucket

---

## 🚀 Instalación y uso

### 1. Clonar el repositorio

```bash
git clone https://github.com/YamileOchoa/lab-s3-app.git
cd lab-s3-app
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` dentro de `backend/` con tus datos:

```env
AWS_REGION=us-east-1
S3_BUCKET=lab-imagenes-<apellido>-<fecha>
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
PORT=3000
```

> ⚠️ **Nunca subas el archivo `.env` a Git.** Está incluido en `.gitignore`.

### 4. Configurar CORS en el bucket S3

En la consola de AWS → tu bucket → Permisos → CORS:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["PUT", "GET"],
    "AllowedOrigins": [
      "http://localhost:3000",
      "http://localhost:5500",
      "http://127.0.0.1:5500"
    ],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

### 5. Ejecutar el backend

```bash
cd backend
node server.js
# API escuchando en :3000
```

### 6. Abrir el frontend

Abre `frontend/index.html` con Live Server en VS Code o directamente en el navegador.

---

## 🔌 Endpoints de la API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/upload-url` | Genera presigned URL para subir imagen (válida 5 min) |
| `GET` | `/api/images` | Lista imágenes con presigned URLs de visualización (válidas 15 min) |
| `DELETE` | `/api/images/:key` | Elimina una imagen del bucket |

---

## 🛡️ Seguridad implementada

- ✅ Bucket completamente privado (Block all public access)
- ✅ Credenciales solo en el backend, nunca en el frontend
- ✅ Presigned URLs de corta duración (5 min subida, 15 min visualización)
- ✅ Validación de tipo MIME en frontend y backend
- ✅ Validación de tamaño máximo (5 MB) en frontend y backend
- ✅ Sanitización de nombres de archivo
- ✅ Cifrado en reposo con SSE-S3 (AES-256)
- ✅ HTTPS forzado mediante política de bucket

---

## ✅ Funcionalidades

- Subir imágenes JPG, PNG y WEBP (máx. 5 MB)
- Galería con previsualización en tiempo real
- Eliminar imágenes individualmente
- Contador de archivos almacenados
- Validaciones en frontend y backend

---

## 📦 Tecnologías

| Capa | Tecnología |
|------|-----------|
| Backend | Node.js + Express 4 |
| AWS SDK | @aws-sdk/client-s3 v3 |
| Presigned URLs | @aws-sdk/s3-request-presigner |
| Frontend | HTML + CSS + JavaScript vanilla |
| Almacenamiento | Amazon S3 |

---

## 🧹 Limpieza de recursos AWS

Al finalizar, ejecuta estos comandos para evitar costos:

```bash
# Vaciar el bucket
aws s3 rm s3://lab-imagenes-<apellido>-<fecha> --recursive

# Eliminar el bucket
aws s3 rb s3://lab-imagenes-<apellido>-<fecha>
```

Y en la consola de IAM: deshabilitar el usuario `app-imagenes-user` y eliminar sus claves de acceso.

---

> **Curso:** Desarrollo de Soluciones en la Nube · 5 C24  
> **Laboratorio:** 09 — Cloud Storage (S3)