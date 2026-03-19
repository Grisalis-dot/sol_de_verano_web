# Sol de Verano - Boutique Palomino

Este es el proyecto web para la tienda **Sol de Verano**, una boutique de moda playera y accesorios artesanales basada en Palomino, Colombia.

## Configuración de Git (Subir a GitHub)

Para subir este proyecto a tu repositorio de GitHub, ejecuta los siguientes comandos en tu terminal:

1. **Inicializar repositorio local:**
   ```bash
   git init
   ```

2. **Vincular con el repositorio remoto:**
   ```bash
   git remote add origin https://github.com/Grisalis-dot/sol_de_verano_web.git
   ```

3. **Agregar archivos al área de preparación:**
   ```bash
   git add .
   ```

4. **Crear el primer commit:**
   ```bash
   git commit -m "Initial commit - Sol de Verano Web"
   ```

5. **Asegurar la rama principal:**
   ```bash
   git branch -M main
   ```

6. **Subir los archivos:**
   ```bash
   git push -u origin main
   ```

## Stack Tecnológico

- **Framework**: Next.js 14 (App Router)
- **UI**: Shadcn/UI + Tailwind CSS
- **Base de Datos & Auth**: Firebase (Firestore, Auth, Storage)
- **Componentes**: Lucide React para iconos.

## Notas Importantes de Firebase

### Configuración de CORS
Si tienes problemas subiendo imágenes desde el editor, debes habilitar CORS en tu bucket de Google Cloud Storage:
1. Abre Cloud Shell en Google Cloud Console.
2. Crea `cors.json`: `echo '[{"origin": ["*"], "method": ["GET", "POST", "PUT", "DELETE"], "responseHeader": ["Content-Type"], "maxAgeSeconds": 3600}]' > cors.json`
3. Aplica: `gsutil cors set cors.json gs://studio-1549571208-abbf2.appspot.com`

---
Hecho con amor por el Prototipador de Apps en Firebase Studio.