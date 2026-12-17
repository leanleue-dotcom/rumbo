# Rumbo

Agenda personal con voz: metas, hábitos, plata, físico (peso, GPS, agua, sueño), ánimo, foco y logros.
Un mismo `index.html` sirve para la web (GitHub Pages) y para la **app Android**.

## App Android (mide con el celu bloqueado)
Cada vez que subís cambios a `main`, GitHub arma el APK solo (pestaña **Actions → App Android**) y lo publica en **Releases → Rumbo para Android**.
1. En el celu abrí `https://github.com/leanleue-dotcom/rumbo/releases` y bajá **Rumbo.apk**.
2. Abrilo. Si Android avisa, permití “instalar apps de esta fuente” para Chrome o Archivos.
3. Al actualizar, bajás el APK nuevo y lo instalás encima: tus datos quedan.
4. La primera vez aceptá ubicación (“Permitir siempre” o “mientras se usa”), micrófono y notificaciones.

## Web (GitHub Pages)
Settings → Pages → rama `main`, carpeta `/ (root)`. Se abre en `https://leanleue-dotcom.github.io/rumbo/`.

## Datos
- Se guardan en el celu (clave `rumbo.v1`). Web y app Android tienen datos separados.
- ⋯ → Exportar copia de seguridad (en Android se comparte a Drive, WhatsApp o mail) e Importar.

## Firma del APK
`keystore/rumbo.p12` firma la app para que se pueda actualizar encima. Para usar una clave privada propia: cargá los secretos `KEYSTORE_BASE64` y `KEYSTORE_PASSWORD` en Settings → Secrets → Actions (alias `rumbo`).
