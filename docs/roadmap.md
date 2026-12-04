# GymNow · Roadmap

1. **Lista de espera en Firestore** — guardar cada alta en una colección `listaEspera` (escritura abierta solo para crear, lectura cerrada) para exportarla y avisar a todos de golpe al abrir la venta. El envío está aislado en `enviarListaEspera()` de `js/main.js`: solo cambia esa función.
2. **Venta online** — Stripe Checkout o Payment Links con el precio de lanzamiento; la barra fija inferior y el CTA del hero ya están preparados para pasar de «Apuntarme» a «Comprar».
3. **Comparativa con fichas oficiales** — tabla con carga, relación de cable, alturas y precio de modelos equivalentes, enlazada y fechada.
4. **Vídeo corto del producto** (10–20 s, sin sonido, solo escritorio) junto al hero.
