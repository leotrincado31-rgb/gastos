# Gastos del Hogar · Guía de instalación

Son 5 pasos, unos 20 minutos en total. Todo es **gratis**.

| Paso | Qué hacés | Dónde |
|---|---|---|
| 1 | Crear la base de datos | supabase.com |
| 2 | Cargar las tablas | Supabase → SQL Editor |
| 3 | Conectar la app con la base | archivo `js/config.js` |
| 4 | Publicar la app en internet | github.com (GitHub Pages) |
| 5 | Instalarla en los dos celulares | Chrome / Safari |

> 💡 Antes de empezar podés probar la app en **modo demo**: si `js/config.js` está vacío, la app funciona con datos de ejemplo guardados solo en ese dispositivo.

---

## 1. Crear la base de datos (Supabase)

1. Entrá a **https://supabase.com** → **Start your project** y creá una cuenta (podés usar tu cuenta de Google o GitHub).
2. Tocá **New project**:
   - **Name:** `gastos-hogar`
   - **Database password:** elegí una contraseña y **guardala** (no la vas a usar en la app, pero no la pierdas).
   - **Region:** `South America (São Paulo)` (la más cercana).
3. Esperá 1 o 2 minutos a que el proyecto termine de crearse.

## 2. Cargar las tablas

1. En el menú de la izquierda, entrá a **SQL Editor** → **New query**.
2. Abrí el archivo [`supabase/schema.sql`](supabase/schema.sql), copiá **todo** el contenido y pegalo en el editor.
3. Tocá **Run**. Tiene que aparecer *"Success. No rows returned"*.

Con esto quedan creadas las tablas y las reglas de seguridad: **cada hogar solo puede ver sus propios datos**.

### Confirmación de email (recomendado: desactivarla)
Por defecto, Supabase manda un email de confirmación al crear una cuenta. Para simplificar:

- **Authentication** → **Sign In / Providers** → **Email** → desactivá **"Confirm email"** → **Save**.

(Si preferís dejarla activa, completá el paso 4 primero y después cargá la dirección de tu app en **Authentication → URL Configuration → Site URL**.)

## 3. Conectar la app con la base

1. En Supabase, entrá a **Project Settings** (el engranaje) → **Data API** / **API Keys**.
2. Copiá estos dos datos:
   - **Project URL** (algo como `https://abcdxyz.supabase.co`)
   - La clave **anon public** (o **publishable key**, que empieza con `sb_publishable_`)
3. Abrí [`js/config.js`](js/config.js) con el Bloc de notas y pegalos entre las comillas:

```js
window.APP_CONFIG = {
  SUPABASE_URL: "https://abcdxyz.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_xxxxxxxx"
};
```

> ⚠️ Usá **solo** la clave *anon / publishable*. **Nunca** pongas la *service_role* ni la *secret key*.

## 4. Publicar la app en internet (GitHub Pages)

1. Entrá a **https://github.com/new**:
   - **Repository name:** `gastos`
   - Dejalo en **Public**. GitHub Pages gratis lo necesita, y no expone nada privado: tus datos están en Supabase, protegidos con login.
   - Tocá **Create repository**.
2. En la página que aparece, tocá el link **"uploading an existing file"**.
3. Abrí la carpeta `app gastos` en el Explorador de Windows, seleccioná **todo su contenido** (`index.html`, `manifest.webmanifest`, `sw.js` y las carpetas `css`, `js`, `icons`, `supabase`) y **arrastralo** a la página. No arrastres la carpeta misma: `index.html` tiene que quedar arriba de todo.
4. Abajo, tocá **Commit changes**.
5. Andá a **Settings** → **Pages** (en el menú de la izquierda):
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` y carpeta `/ (root)` → **Save**.
6. Esperá 1 o 2 minutos y recargá esa página. Arriba va a aparecer tu dirección:
   **`https://TU-USUARIO.github.io/gastos/`**

**Para actualizar la app en el futuro:** en el repositorio tocá **Add file → Upload files**, arrastrá los archivos que cambiaron y confirmá con **Commit changes**.

## 5. Instalarla en los celulares

### Vos (primera persona)
1. Abrí la dirección de GitHub Pages en el celular.
2. Tocá **Crear cuenta** → completá nombre, email y contraseña.
3. Elegí **Crear hogar** y ponele un nombre (por ejemplo "Casa").
4. Entrá a **Ajustes** → vas a ver un **código de invitación**. Tocá **Compartir** y mandáselo a tu mujer por WhatsApp.

### Tu mujer
1. Abre el link y toca **Crear cuenta**.
2. Elige **Unirme a un hogar** y pega el código.
3. Listo: los dos ven lo mismo, y lo que carga uno le aparece al otro en el momento.

### Agregar el ícono a la pantalla de inicio
- **Android (Chrome):** menú **⋮** → **Instalar app** (o "Agregar a pantalla principal").
- **iPhone (Safari):** botón **Compartir** → **Agregar a pantalla de inicio**.

La app se abre en pantalla completa, con su propio ícono, como cualquier otra app.

---

## Cómo usarla en el día a día

1. **Una sola vez:** en **Servicios**, cargá todo lo que pagás cada mes (alquiler, luz, gas, internet, celulares, tarjeta, colegio…) con el monto aproximado y el día de vencimiento.
2. **Cuando cobran:** con el botón **+** → **Ingreso** → Sueldo.
3. **Cuando gastan:** con el botón **+** → monto → categoría → Guardar. Lleva 5 segundos.
4. **Cuando pagan un servicio:** tocan **Pagar**, ajustan el monto real si cambió, y listo. Queda en verde ✓.
5. **En Inicio** ven cuánto les queda disponible y cuánto les quedaría después de pagar lo pendiente.

Los servicios "se renuevan" solos: cada mes vuelven a aparecer como pendientes.

---

## Preguntas frecuentes

**¿Es seguro?** Sí. Cada persona entra con su email y contraseña, y la base de datos solo le muestra los datos de su hogar. La clave que va en `config.js` es pública por diseño; la seguridad la dan las reglas que cargaste en el paso 2.

**¿Cuesta algo?** No. Los planes gratuitos de Supabase y GitHub Pages sobran para el uso de una familia.

**⚠️ Ojo:** en el plan gratuito, Supabase **pausa el proyecto si pasa 7 días sin que nadie lo use**. Si la usan seguido, no pasa nada. Si se pausa, entrás a supabase.com y tocás **Restore project**: los datos no se pierden.

**¿Puedo exportar los datos?** Sí: en **Movimientos** está el botón **Exportar este mes**, que descarga un archivo que se abre en Excel.

**Me olvidé la contraseña.** Por ahora se resetea desde Supabase → **Authentication → Users** → el usuario → **Send password recovery**.
