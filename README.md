# MiniBank Frontend

[![MiniBank Frontend CI](https://github.com/MatiasEmDelgado/minibankfront/actions/workflows/ci.yml/badge.svg)](https://github.com/MatiasEmDelgado/minibankfront/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?logo=vite&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-1.27--Alpine-009639?logo=nginx&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?logo=docker&logoColor=white)

Aplicación web SPA para la plataforma bancaria **MiniBank**, construida con **React, TypeScript y Vite**, empaquetada mediante un `Dockerfile` multi-etapa y servida en producción sobre **Nginx Alpine**.

Backend asociado: **[MatiasEmDelgado/minibankback](https://github.com/MatiasEmDelgado/minibankback)**

---

## Funcionalidades Principales

- **Autenticación JWT:** Registro e inicio de sesión de usuarios con gestión centralizada de sesión mediante `AuthContext` y adjunción automática del token `Bearer` en las peticiones.
- **Panel de Cuentas:** Visualización de cajas de ahorro en pesos (`ARS`) y dólares (`USD`) con saldos actualizados en tiempo real.
- **Operaciones Bancarias Idempotentes:** Envío de transferencias entre cuentas y depósitos generando automáticamente una cabecera `Idempotency-Key` (UUID v4) por operación.
- **Historial y Comprobantes PDF:** Consulta de movimientos por cuenta y descarga directa de comprobantes de transferencia/depósito en formato PDF generados en el cliente.
- **Servidor SPA con Nginx:** Configuración personalizada (`nginx.conf`) con compresión `gzip` y enrutamiento `try_files` para soportar navegación directa en rutas de React sin errores `404`.

---

## Requisitos Previos

- **Backend activo:** El servicio `minibankback` corriendo en `http://localhost:8080` (o la URL configurada en `VITE_API_URL`).
- **Docker** y **Docker Compose** (para ejecución contenedorizada con Nginx).
- Opcional (desarrollo local): **Node.js 20+** y **npm**.

---

## Configuración de Variables de Entorno

Copiá `.env.example` a `.env` en la raíz del proyecto:

```bash
cp .env.example .env