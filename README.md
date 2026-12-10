# Portafolio · Tamara Martínez

Sitio estático (HTML, CSS y JavaScript, sin dependencias ni proceso de compilación).

## Estructura
- `index.html`: página base.
- `styles.css`: estilos (vidrio, blanco/negro/gris, tipografía Manrope).
- `data.js`: **todos los textos en español e inglés**. Para cambiar un texto, edítalo aquí.
- `app.js`: navegación, idioma, efecto de lectura en "Sobre mí" y formulario.
- `assets/img`: fotos y capturas. `assets/docs`: CV en PDF.

## Ver en local
```
python3 -m http.server 8000
```
Abre http://localhost:8000

## Publicar
Funciona tal cual en Vercel, Netlify o GitHub Pages (sin configuración de build).

## Formulario de contacto
En `app.js`, la constante `FORM_ENDPOINT` está vacía: el formulario abre el correo con el mensaje ya escrito.
Si pegas ahí la URL de un webhook de Make, los datos se envían a Make (por ejemplo, a Google Sheets y WhatsApp).

## Navegación
Cada sección tiene su enlace (`#about`, `#portfolio`, `#notion`, `#sheets`, `#web`, `#contact`, `#cv`)
y funciona el gesto de deslizar para regresar en iPhone y el botón atrás de Android.
