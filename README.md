# Sol de Verano - Boutique Palomino

Este es el proyecto web oficial de **Sol de Verano**, una boutique exclusiva de moda playera y accesorios artesanales inspirada en la magia de Palomino, La Guajira, Colombia.

## 🚀 Guía de Inicio Rápido (Subir a GitHub)

Para vincular este proyecto con tu repositorio remoto y asegurar tu código, ejecuta los siguientes comandos en tu terminal local:

1. **Inicializar el repositorio local:**
   ```bash
   git init
   ```

2. **Vincular con el repositorio de GitHub:**
   ```bash
   git remote add origin https://github.com/Grisalis-dot/sol_de_verano_web.git
   ```

3. **Preparar los archivos para el commit:**
   ```bash
   git add .
   ```

4. **Crear el primer commit descriptivo:**
   ```bash
   git commit -m "Initial commit - Estructura completa Sol de Verano Web"
   ```

5. **Asegurar la rama principal (main):**
   ```bash
   git branch -M main
   ```

6. **Subir los archivos a GitHub:**
   ```bash
   git push -u origin main
   ```

## 🛠️ Stack Tecnológico

- **Frontend**: [Next.js 14](https://nextjs.org/) (App Router) con TypeScript.
- **UI/UX**: [Tailwind CSS](https://tailwindcss.com/) + [Shadcn/UI](https://ui.shadcn.com/) para un diseño elegante y responsivo.
- **Iconografía**: [Lucide React](https://lucide.dev/).
- **Backend & Base de Datos**: [Firebase](https://firebase.google.com/) (Firestore para datos, Auth para clientes/admin, Storage para multimedia).
- **Gestión de Estado**: React Hooks (Context API para Carrito y Autenticación).

## ✨ Características Principales

- **Catálogo Dinámico**: Filtrado por categorías (Ropa de Playa, Sombreros, Accesorios).
- **Gestión de Variantes**: Soporte para múltiples tallas, colores y control de stock individual.
- **Panel Administrativo Robusto**:
    - Gestión de inventario (Crear, Editar, Eliminar productos).
    - Subida de múltiples imágenes y videos por producto.
    - Notificaciones de stock bajo y nuevos pedidos.
    - Registro de pagos a proveedores y control de egresos.
- **Experiencia de Usuario**: Carrito de compras persistente, perfil de usuario con historial de pedidos y actualización de datos personales.

## ⚠️ Configuración Crítica de Firebase

### Habilitar Subida de Imágenes (CORS)
Para que el administrador pueda subir imágenes y videos desde el editor, es **obligatorio** configurar las políticas de CORS en el bucket de Google Cloud Storage:

1. Abre [Google Cloud Console](https://console.cloud.google.com/).
2. Activa el **Cloud Shell** (icono `>_` arriba a la derecha).
3. Crea el archivo de configuración:
   ```bash
   echo '[{"origin": ["*"], "method": ["GET", "POST", "PUT", "DELETE"], "responseHeader": ["Content-Type"], "maxAgeSeconds": 3600}]' > cors.json
   ```
4. Aplica la configuración a tu bucket:
   ```bash
   gsutil cors set cors.json gs://studio-1549571208-abbf2.appspot.com
   ```

---
Desarrollado con ❤️ para Sol de Verano - Boutique Palomino.
