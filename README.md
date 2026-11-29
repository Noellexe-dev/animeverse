# ANIMEVERSE V7

Catálogo amplio de animes importado desde AniList + red social para fans, con fotos de perfil, portadas editables, chats, opiniones con estrellas, panel de administración y 8 estilos visuales. React + Vite + TypeScript + Tailwind + Supabase. Publicado en GitHub Pages en `/animeverse/`.

## Cambios de la V7

- **8 estilos para toda la página**: ANIMEVERSE, Retro, Pirata, Y2K, Frutiger Aero, Frutiger Eco, Frutiger Metro y Punk. Cambian colores, fuentes, esquinas y fondos de toda la app.
- **Cada estilo en 3 modos**: **Blanco**, **Negro** o **Sistema** (sigue el ajuste de tu dispositivo).
- **Dónde cambiarlo**: botón 🎨 en la barra superior (disponible también para visitantes) o en **⚙ Ajustes → Personaliza la página**.
- **Preferencia por navegador**: se guarda sola en este dispositivo. No pide cuenta, no necesita SQL nuevo y no muestra contadores.
- **App Android real (APK)**: en **Ajustes → Instalar ANIMEVERSE** y en la bienvenida hay un botón **Descargar app Android (APK)**. Enlace fijo: `https://github.com/Noellexe-dev/animeverse/releases/latest/download/animeverse.apk`. La primera vez Android pide permitir *instalar apps desconocidas*; después ya no.
- **Actualizaciones de la app**: cada subida a GitHub genera una versión nueva. Al abrir el APK aparece un aviso 🆕 en la campana 🔔 y una barra arriba: **Descargar**. Se abre el enlace del APK y se instala encima; tus datos se conservan porque la firma es siempre la misma.
- **También funciona como web/PWA**: si no quieres el APK, puedes instalar la web desde el menú del navegador → *Añadir a pantalla de inicio*. En ese caso el aviso dice **Actualizar** y aplica la versión nueva directamente.
- **Enlaces copiables**: en Ajustes puedes copiar el enlace de la web y el enlace del APK para enviarlos por WhatsApp o abrirlos en otro teléfono.
- **Sin tienda y sin claves personales**: no vas a Google Play y no se piden contraseñas ni tokens. Las actualizaciones se comprueban contra la web publicada, no usan notificaciones push del sistema.
- **Cómoda en el celular**: cabecera compacta, botones fáciles de tocar, pestañas que se deslizan, tarjetas más pequeñas, chats con lista de amigos horizontal y sin saltos raros al escribir. Respeta la zona segura del iPhone.

## Cambios de la V6

- **Catálogo extenso sin escribir anime por anime**: en **Ajustes → Gestionar catálogo → Traer animes desde AniList** puedes buscar por nombre, elegir **Más populares** o **Temporada actual**, marcar hasta 10 y agregarlos de una vez.
- **Sin repeticiones**: los animes que ya están se marcan como “Ya está en tu catálogo” y se omiten. Lo que editaste a mano nunca se sobrescribe.
- **Sinopsis en español**: se traducen al guardar y puedes corregirlas después en el panel. El traductor gratuito tiene límite diario; si se acaba, esa sinopsis queda en inglés y puedes intentarlo más tarde. Los géneros se guardan en español (Acción, Drama, Fantasía, Romance…).
- **Sin claves ni tokens**: AniList es público. Solo se guarda el resultado en tu Supabase para que no dependas de la página externa.

## Cambios de la V5

- **Avisos que se borran al abrirlos**: si abres un aviso de chat se borra solo ese chat; si abres uno de publicación se borra al verla. Si no lo abres, sigue esperando. Sin números, solo el punto rojo.
- **Foto de perfil propia**: en **Mi perfil → Editar perfil → Elegir foto**. Se ve en tu perfil, publicaciones, opiniones y chats. También puedes quitarla.
- **Portadas del catálogo**: la administradora o un mod puede subir una imagen para cada anime desde **Ajustes → Gestionar catálogo**.
- **Panel de catálogo solo para admin/mods**: agregar, editar y quitar animes. Nombre e imagen son obligatorios; rōmaji, japonés, inglés, estado (estrenado / al aire / por estrenar), año, capítulos, creador, géneros y sinopsis son opcionales y se pueden cambiar después.
- **Catálogo en Supabase**: al pulsar **Traer catálogo inicial** se copian los 43 animes y desde entonces se editan desde la web, sin tocar código.

## Cambios de la V4.2

- **Comentarios con autor**: cada respuesta muestra quién escribió y un enlace a su perfil. Esas respuestas también aparecen en el perfil de esa persona, dentro de la pestaña **Publicaciones → Respuestas en la comunidad**, con enlace a la publicación original.
- **Buscador en Comunidad**: busca por hashtags, palabras, nombre de anime, usuario o nombre visible. También filtra la lista de fans.
- **Perfil en 3 pestañas**: **Lista de animes**, **Opiniones y puntuaciones** y **Publicaciones**. Ya no están todas apiladas.
- **Chats a pantalla completa**: ocupan todo el espacio menos la barra superior (logo, Explorar, Comunidad, Mensajes, perfil). Scroll independiente y salto automático al último mensaje.
- **Regalos en chats**: botón 🎁 con 8 regalos (🌸 🍜 ⭐ 🎀 🍡 🐱 💫 🍰) con animación. Se guardan como mensajes y se borran a los 7 días igual que el resto.
- **Descripciones temporales**: los visitantes siempre ven los textos completos. Las cuentas registradas los ven solo durante **3 horas** desde su primera visita; después queda el título corto: **Explorar**, **Comunidad** y **Mensajes**.
- **Notificaciones**: campana 🔔 con avisos de nuevos seguidores, comentarios, likes, respuestas y mensajes. Punto rojo en la campana y en **Mensajes** (sin números). En V5 se borran al abrir el destino (ver cambios de la V5).
- **Extras**: al venir desde una notificación, la publicación se resalta y se desplaza hasta ella. No se muestra cantidad de seguidores.

## Cambios de la V4

- **Comunidad general**: ahora se ven **todas las publicaciones de todos los usuarios** y también las **opiniones con estrellas del explorador**, ordenadas por fecha.
- **Pestañas** en Comunidad: **General** (todo) y **Siguiendo** (solo cuentas que sigues).
- **Botón flotante +** abajo a la derecha para publicar. Se abre un panel para escribir o subir imagen. **Ya no aparece el banner grande ni el selector de anime**; puedes publicar sin elegir anime.
- **Perfiles completos**: sus publicaciones, sus opiniones con estrellas y el tag del anime (lleva al detalle en Explorar) y su lista Favorito / Viendo / Visto.
- **Perfil arreglado en celular**: deja de verse como columna incómoda.
- **Reportes discretos**: el botón 🚩 ahora está dentro de un menú **···** en publicaciones y perfiles.
- **Borrar cuenta** también está dentro de un menú **···**, y además en el nuevo **⚙ Ajustes**.
- **Chats tipo WhatsApp Web**: lista de amigos y conversación con scroll propio, la página no crece. Solo aparecen amigos mutuos. Se quitó el texto «Selecciona a un amigo…».
- **Ajustes (⚙)**: reportes y ayuda, panel de administración (si eres admin), cerrar sesión y borrar cuenta.
- **Visitantes**: solo pueden ver **Explorar** y **Comunidad** (detalle de anime, opiniones, puntuaciones y publicaciones incluidos).
- **Favoritos locales eliminados**: se acabaron los corazones guardados solo en el navegador. La lista **Favorito / Viendo / Visto** de cada cuenta sigue igual.

Se mantienen: bienvenida, entrada como visitante, catálogo inicial de 43 animes (ampliable desde AniList), opiniones con estrellas, comunidad con hashtags/me gusta únicos/comentarios, chats con mensajes de 7 días y panel de administración.

## Instalación en Supabase (solo una vez)

1. Abre tu proyecto en **https://supabase.com**.
2. **SQL Editor → New query** → pega `SUPABASE-SETUP-V2.sql` → **Run** → **Success** (si ya lo corriste, omítelo).
3. **SQL Editor → New query** → pega `SUPABASE-ADMIN-V3.sql` → **Run** → **Success**.
4. **SQL Editor → New query** → pega `SUPABASE-CATALOG-V5.sql` → **Run** → **Success**.
5. **SQL Editor → New query** → pega `SUPABASE-CATALOG-V6.sql` → **Run** → **Success**. (Si V2, V3 o V5 ya dieron Success, no los repitas.)
6. Abre directamente **https://supabase.com/dashboard/project/ewvqsovfnokdsatadaud/auth/providers**.
7. Clic en **Email** → apaga **Confirm email** → **Save**. Esto evita el error `email rate limit exceeded`.
8. En **Authentication → Settings**, deja activado **Allow new users to sign up**.
9. Para ser administradora: entra a la web con tu cuenta y en `#/panel` pulsa **Reclamar administración**. Si ya existe una admin, en **Table Editor → profiles → tu fila → `role` = `admin`** (visual, sin código).

> La Project URL y la publishable key ya están escritas en `src/lib/supabase.ts`. No hay secretos nuevos.

### Arreglo de la V4.1 (publicar sin anime y ver opiniones)

La web ya viene corregida: si tu base es antigua y `anime_id` sigue siendo obligatorio, el botón **+** guarda la publicación de todos modos. Además, las opiniones se leen directamente de la tabla y los nombres de usuario se cargan aparte, así que ya no aparece el mensaje «¡Opinión publicada!» sin que se vea nada.

Opcional: si quieres arreglar también la base de datos, ejecuta `SUPABASE-FIX-V4.sql` en **SQL Editor → New query → Run**. No es obligatorio para que la web funcione.

## Subir a GitHub

1. Abre la carpeta `ANIMEVERSE-V4-LISTO` (al mismo nivel que esta). Ya trae los SQL de la V2 a la V6.
2. GitHub → tu repo `Noellexe-dev/animeverse` → **Add file → Upload files**.
3. Arrastra **todo el contenido** de esa carpeta. Incluye las carpetas nuevas **`scripts`**, **`public`** y la carpeta oculta **`.github`** (tiene el workflow que genera el APK). **No hay carpeta `android` que subir**: GitHub Actions la crea sola. Si te pesa subir todo junto, hazlo en varios lotes: primero los archivos sueltos de la raíz, luego `src/`, luego `public/` y `scripts/`, y al final `.github/`. Cada lote se sube con **Add file → Upload files**.
4. Mensaje: `ANIMEVERSE V7: app Android APK con actualizaciones`.
5. **Commit changes**.
6. Si todavía están en el repo, **Delete file** (en la web de GitHub) en estos 3 archivos que ya no se usan:
   - `src/pages/Favorites.tsx`
   - `src/context/FavoritesContext.tsx`
   - `src/hooks/useFavorites.ts`
   (Entra a `https://github.com/Noellexe-dev/animeverse/blob/main/src/pages/Favorites.tsx` y pulsa el icono de basura; repite para los otros dos. Si ya los borraste, salta este paso.)
7. **Actions** → espera los ✔ de **Deploy ANIMEVERSE a GitHub Pages** y **APK Android de ANIMEVERSE**. Si el de Android sale rojo, vuelve a abrirlo y mira el paso que falló.
8. Abre `https://noellexe-dev.github.io/animeverse/` y recarga con **Ctrl + Mayús + R**.
9. En tu Android abre **Ajustes → Instalar ANIMEVERSE → Descargar app Android (APK)** (o el enlace fijo de arriba). Android preguntará si quieres instalar una app desconocida: acepta. Ya tienes la app real.

## Desarrollo local

```bash
npm install
npm run dev
```

Vite sirve en `http://localhost:5173/`.

## Build

```bash
npm run build
```

Genera `dist/`. `scripts/prepare.mjs` crea el número de versión, y `scripts/stamp.mjs` escribe `version.json` y rellena el `sw.js`. No hay que editar esos archivos a mano: cada subida a GitHub produce una versión nueva y la app avisa sola.

Para probar el APK en local hace falta Android Studio o el SDK de Android. En GitHub Actions no: el workflow `apk.yml` instala Java, crea el proyecto Android, compila y publica el APK automáticamente. Por eso no hace falta subir la carpeta `android`.
