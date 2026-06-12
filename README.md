# 🌊 VibeRaft

**VibeRaft** es una plataforma minimalista de streaming de música diseñada bajo una arquitectura ligera y eficiente, optimizada para funcionar con un costo de infraestructura de **$0 USD**. 

El proyecto separa completamente el Backend (API REST) del Frontend (Single Page Application), permitiendo una carga instantánea de la música y un control total de los archivos mediante almacenamiento de objetos.

---

## 🛠️ Arquitectura del Sistema

El ecosistema de **VibeRaft** está compuesto por las siguientes tecnologías:

*   **Frontend:** HTML5, CSS3 (Modo Oscuro OLED) y JavaScript Vanila (SPA). Alojado de forma gratuita en **Cloudflare Pages**.
*   **Backend (API):** Python con **Flask** y **Flask-CORS**, alojado en el plan gratuito de **PythonAnywhere**.
*   **Almacenamiento de Audio:** **Cloudflare R2** (Object Storage compatible con S3), ofreciendo hasta 10 GB de almacenamiento gratuito con ancho de banda ilimitado.
*   **Base de Datos:** **SQLite**, una base de datos relacional ligera integrada directamente como archivo local en el servidor.

---

## 📂 Estructura del Proyecto

```text
viberaft/
├── README.md               # Documentación del proyecto
├── .gitignore              # Archivos excluidos de Git (credenciales, venv)
├── backend/                # API REST en Python
│   ├── app.py              # Servidor Flask y rutas de la API
│   ├── database.db         # Base de datos SQLite (Local)
│   ├── .env                # Variables de entorno secretas (R2 Keys)
│   ├── requirements.txt    # Dependencias del backend
│   └── venv/               # Entorno virtual de Python
└── frontend/               # Cliente Web (Estatico)
    ├── index.html          # Estructura de la SPA y Reproductor
    ├── style.css           # Diseño minimalista tipo cómic/OLED
    └── app.js              # Lógica de reproducción y consumo de API
