# Sitio web oficial de GU3ST CHAT

Sitio estático (HTML, CSS y JavaScript, sin compilación). La descarga, la versión,
el tamaño, la fecha y las novedades salen de **GitHub Releases** de este repositorio.
Mientras no haya un Release con un `.apk`, el botón queda desactivado.

| Archivo | Para qué |
|---|---|
| index.html | Contenido de la página |
| styles.css | Diseño |
| app.js | Descarga, versiones, menú y animaciones |
| config.js | Repositorio, logo, contacto y capturas |
| logo.svg | Logo (el mismo de la app) |
| firebase.json | Opcional, para Firebase Hosting |

## Publicar en GitHub Pages (gratis, con HTTPS)
1. Crear un repositorio **público** llamado `gu3st-chat-web` y subir estos archivos.
2. Settings > Pages > Source: *Deploy from a branch* > `main` / `(root)` > Save.
3. La dirección es `https://USUARIO.github.io/gu3st-chat-web/`.

No subas acá el código de la app ni claves.

## Publicar una versión
1. Descargá el APK compilado y ponele un nombre como `GU3ST-CHAT-1.1.0.apk`.
2. En el repositorio: Releases > Draft a new release.
3. Tag: `v1.1.0`. Adjuntá el APK y esperá a que termine de subir.
4. En la descripción usá este formato y tocá **Publish release**:

```
## Nuevas funciones
- ...
## Cambios
- ...
## Errores corregidos
- ...
```

Para las siguientes versiones repetí los pasos con otro número (también hay que
subir `versionCode` y `versionName` en la app).

## Personalizar
- Logo: subí tu archivo y cambiá `logo` en `config.js`.
- Contacto: completá `email` o `whatsapp` (quedan visibles para todos).
  El enlace a GitHub Issues requiere cuenta de GitHub.
- Capturas: agregalas en `capturas`, sin datos de otras personas.

## Firebase Hosting (opcional)
`firebase deploy --only hosting --project TU_PROYECTO`. El plan gratuito (Spark)
no permite alojar archivos .apk, por eso el APK va en GitHub Releases.
`config.js` debe tener el `owner` y `repo` correctos.

## Antes de distribuir
- El APK actual está firmado con la clave de pruebas; conviene crear una clave
  propia antes de compartirlo con mucha gente. Cambiarla obliga a reinstalar y
  registrar las nuevas huellas SHA en Firebase.
- Con App Check sin aplicar, alguien podría usar tu cuota de IA con datos del APK.
