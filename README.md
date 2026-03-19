# Sol de Verano - Boutique Palomino

Este es el proyecto web oficial de **Sol de Verano**, una boutique exclusiva de moda playera y accesorios artesanales inspirada en la magia de Palomino, La Guajira, Colombia.

## 🛠️ Stack Tecnológico

- **Frontend**: [Next.js 14](https://nextjs.org/) (App Router) con TypeScript.
- **UI/UX**: [Tailwind CSS](https://tailwindcss.com/) + [Shadcn/UI](https://ui.shadcn.com/) para un diseño elegante y responsivo.
- **Iconografía**: [Lucide React](https://lucide.dev/).
- **Backend & Base de Datos**: [Firebase](https://firebase.google.com/) (Firestore para datos, Auth para clientes/admin, Storage para multimedia).
- **Gestión de Estado**: React Hooks (Context API para Carrito y Autenticación).

## 🚀 Guía para subir a GitHub

Sigue estos pasos en tu terminal local para guardar tu proyecto:

1. **Inicializar Git**:
   ```bash
   git init
   ```
2. **Vincular Repositorio**:
   ```bash
   git remote add origin https://github.com/Grisalis-dot/sol_de_verano_web.git
   ```
3. **Preparar y Guardar Cambios**:
   ```bash
   git add .
   git commit -m "Primer commit: Estructura completa Sol de Verano Web"
   ```
4. **Subir Código**:
   ```bash
   git branch -M main
   git push -u origin main
   ```

## ⚠️ Configuración Crítica de Firebase

### Habilitar Subida de Imágenes y Videos (CORS)
Es **obligatorio** configurar las políticas de CORS en el bucket de Storage para que el administrador pueda subir archivos multimedia:

1. Abre [Google Cloud Console](https://console.cloud.google.com/).
2. Activa el **Cloud Shell** (icono `>_` arriba a la derecha).
3. Ejecuta:
   ```bash
   echo '[{"origin": ["*"], "method": ["GET", "POST", "PUT", "DELETE"], "responseHeader": ["Content-Type"], "maxAgeSeconds": 3600}]' > cors.json
   gsutil cors set cors.json gs://studio-1549571208-abbf2.appspot.com
   ```

---
Desarrollado con ❤️ para Sol de Verano - Boutique Palomino.