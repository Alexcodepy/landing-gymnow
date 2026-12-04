# GymNow · Manual de la web

Publicada en **https://alexcodepy.github.io/landing-gymnow/**
Repositorio: **https://github.com/Alexcodepy/landing-gymnow**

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
3. En `js/main.js`, pegarla en `const WEB3FORMS_KEY = '';` (línea 13).
4. Subir el sufijo de versión en `index.html`: `main.js?v=15` → `main.js?v=16`.
5. Enviar una prueba real desde la web y comprobar que llega el correo.

Mientras no haya clave, el formulario muestra «No se pudo enviar» con el correo como plan B.
La clave de Web3Forms es pública: va en el navegador y no es un secreto.

## 3. Publicar los cambios
La web está en **GitHub Pages**, servida desde la rama `main`. No hay nada que desplegar a mano: cada push republica sola en uno o dos minutos.

```bash
git add -A
git commit -m "fix: cambio que sea"
git push
```

Comprobar que la publicación terminó:
```bash
gh api repos/Alexcodepy/landing-gymnow/pages/builds/latest --jq .status
```
`built` es correcto; `building` es que sigue en marcha; `errored` es que falló.

Si tocas `css/main.css` o `js/main.js`, sube también el `?v=` en `index.html` (y en `privacidad.html` si es el CSS), o los navegadores seguirán con la versión vieja.

### Dominio propio
En **Settings → Pages → Custom domain** del repositorio, escribir el dominio y añadir en tu proveedor de DNS los registros que te indique GitHub. Deja marcado *Enforce HTTPS*.

### Lo que no se publica
`.originales/` (fotos en bruto y manual de marca) está en `.gitignore`: no sube al repositorio. `docs/` y este manual sí están en el repositorio, pero son archivos sueltos que nadie ve desde la web salvo que escriba la ruta exacta.

`firebase.json` y `.firebaserc` son de un intento anterior de publicar en Firebase. No se usan y se pueden borrar.

## 4. Qué puedes cambiar tú y qué me pides a mí
| Lo cambias tú | Me lo pides |
|---|---|
| Clave del formulario | Textos, precios o secciones nuevas |
| Correo de destino (en Web3Forms) | Fotos y animaciones |
| Publicar con `git push` | Venta online y pagos |

## 5. Pendiente antes de publicar
- Razón social, CIF y dirección en `privacidad.html` (marcados en azul).
- Confirmar si el precio de 2.595 € lleva IVA incluido y añadirlo junto al precio.
- Condiciones de garantía y devolución (la FAQ dice que se publicarán antes de la venta).
- Dominio y a nombre de quién está.
