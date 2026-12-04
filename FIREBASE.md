# GymNow · Manual de la web

## 1. Ver la web en local
La web se abre por servidor, no con doble clic:

```bash
cd "landing-gymnow"
python3 -m http.server 8742
```
Abrir `http://localhost:8742`.

## 2. Activar el formulario de lista de espera (5 minutos)
1. Entrar en **web3forms.com** → escribir `gymnow@gmail.com` en **Create your Access Key**.
2. Abrir el correo que llega y copiar la **Access Key**.
3. En `js/main.js`, pegarla en `const WEB3FORMS_KEY = '';`.
4. Subir el sufijo de versión en `index.html`: `main.js?v=3` → `main.js?v=4`.
5. Enviar una prueba real desde la web y comprobar que llega el correo.

Mientras no haya clave, el formulario muestra «No se pudo enviar» con el correo como plan B.
La clave de Web3Forms es pública: va en el navegador y no es un secreto.

## 3. Publicar en Firebase Hosting
1. **console.firebase.google.com** → **Agregar proyecto** → nombre `gymnow-web`, Analytics desactivado.
2. Si el ID final no es `gymnow-web`, cambiarlo en `.firebaserc` (en los dos sitios).
3. En la terminal:
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting:landing
```
4. Dominio propio: **Hosting** → **Agregar dominio personalizado** y seguir los pasos de DNS.

`docs/`, `.originales/` y este manual no se publican (lista `ignore` de `firebase.json`).

## 4. Qué puedes cambiar tú y qué me pides a mí
| Lo cambias tú | Me lo pides |
|---|---|
| Clave del formulario | Textos, precios o secciones nuevas |
| Correo de destino (en Web3Forms) | Fotos y animaciones |
| Publicar con `firebase deploy` | Venta online y pagos |

## 5. Pendiente antes de publicar
- Razón social, CIF y dirección en `privacidad.html` (marcados en azul).
- Confirmar si el precio de 2.595 € lleva IVA incluido y añadirlo junto al precio.
- Condiciones de garantía y devolución (la FAQ dice que se publicarán antes de la venta).
- Dominio y a nombre de quién está.
