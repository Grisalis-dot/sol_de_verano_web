# Sol de Verano - Boutique Palomino

Este es el proyecto web oficial de **Sol de Verano**, una boutique exclusiva de moda playera y accesorios artesanales inspirada en la magia de Palomino, La Guajira, Colombia.

## 🛠️ Stack Tecnológico

- **Frontend**: [Next.js 14](https://nextjs.org/) (App Router) con TypeScript.
- **UI/UX**: [Tailwind CSS](https://tailwindcss.com/) + [Shadcn/UI](https://ui.shadcn.com/) para un diseño elegante y responsivo.
- **Iconografía**: [Lucide React](https://lucide.dev/).
- **Backend & Base de Datos**: [Firebase](https://firebase.google.com/) (Firestore para datos, Auth para clientes/admin, Storage para multimedia).
- **Gestión de Estado**: React Hooks (Context API para Carrito y Autenticación).

## 🔐 Panel Administrativo
El panel administrativo permite:
- Gestionar el inventario (imágenes, videos, tallas y colores).
- Recibir notificaciones de stock bajo y nuevos pedidos.
- Configurar la imagen hero y el logo de la tienda.
- Registrar pagos a proveedores.

## 💻 Ejecución en Local

1. **Instalar Dependencias**:
   ```bash
   npm install
   ```

2. **Iniciar Servidor de Desarrollo**:
   Asegúrate de tener configurado tu archivo `.env.local` con las credenciales de Firebase.
   ```bash
   npm run dev
   ```
   Luego abre http://localhost:3000 en tu navegador.

## � Guía para subir a GitHub

Si el terminal dice "working tree clean", significa que ya has guardado los cambios. Sigue estos pasos para subirlos a tu cuenta de GitHub:

1. **Vincular el Repositorio Remoto** (solo la primera vez):
   ```bash
   git remote add origin https://github.com/Grisalis-dot/sol_de_verano_web.git
   ```

2. **Preparar y Guardar Cambios Actualizados**:
   ```bash
   git add .
   git commit -m "Actualización: Documentación y mejoras en panel admin"
   ```

3. **Subir Código**:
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
_Última actualización: Marzo 2024_