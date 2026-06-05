# KARGO MetaBet Feeds POC

UI ligera (HTML + CSS + JavaScript vanilla, sin build) para explorar los feeds
de MetaBet por deporte/liga y rango de fechas, con una referencia de costos
siempre visible.

## Mejoras incluidas

- **Nombres de liga legibles**: las tarjetas muestran el nombre completo de la
  liga (p. ej. _National Football League_) en lugar del código (`NFL`, `BMM`,
  `RACNS`...). El código original queda disponible en el tooltip.
- **Selector de deporte buscable y agrupado**: reemplaza el `<select>` plano por
  un combobox con búsqueda y agrupación por categoría; se genera desde un único
  catálogo de datos. Al elegir un deporte se actualizan los resultados.
- **UI más guiada**: bloque "Cómo funciona", explicación de Display vs CTV,
  barra de resultados con contador, búsqueda dentro de resultados y orden, más
  estados claros de carga (skeletons), vacío y error con reintento.
- **Referencia de costos en drawer**: como la tabla es grande, _Estimated Cost
  Reference_ se abre en un panel deslizable (boton "Cost reference" en el
  header), dejando los resultados a todo el ancho; en CTV atenúa las filas de
  odds. Se cierra con la X, el fondo o la tecla Escape.
- **Lógica intacta**: filtros, tabs (Display/CTV) y llamadas reales al API se
  conservan.
- **Listo para Vercel**: incluye un proxy serverless (`api/metabet.js`) y
  `vercel.json`.
- **Base de analytics**: `src/analytics.js` expone `trackEvent()` y registra
  eventos clave (búsquedas, cambios de tab, selección de deporte, errores),
  listos para Vercel Web Analytics o cualquier otro backend.

## Arquitectura

Vanilla JS con **ES Modules nativos** (sin build), una sola fuente de datos,
estado central con pub/sub y componentes reutilizables.

```
index.html              # Shell + montaje de componentes (type="module")
styles.css              # Estilos por secciones
src/
  app.js                # Orquestador: estado <-> componentes, fetch, eventos
  config.js             # Configuración en runtime (apiBase, etc.)
  analytics.js          # Base de analytics (trackEvent)
  api.js                # buildUrl + fetchGames + fallback
  state.js              # Store observable (pub/sub)
  dom.js                # Helper para construir nodos (el/mount)
  data/
    leagues.js          # Catálogo de deportes/ligas + nombres legibles
    costs.js            # Tabla de costos
    feeds.js            # Reglas de disponibilidad de feeds
    fixtures.js         # Datos mock de respaldo
  components/
    sportPicker.js      # Combobox buscable/agrupado
    eventCard.js        # Tarjeta de evento
    costsDrawer.js      # Panel deslizable con la tabla de costos
    resultsToolbar.js   # Contador + búsqueda + orden
    stateView.js        # Estados loading/empty/error
api/metabet.js          # Proxy serverless (Vercel) hacia la API upstream
vercel.json             # Configuración de despliegue
```

> Al usar ES Modules, sirve los archivos con un servidor (no abras `index.html`
> como `file://`).

## API

Por defecto la UI llama **directamente** al upstream definido en
[src/config.js](src/config.js):

```
https://ad-tools.kargo.com/apip/metabet?campaign=...&key=...&endpoint=games&sport=...&startDate=...&endDate=...
```

Si el navegador bloquea la petición por CORS, la UI muestra datos de ejemplo
(fallback) para no quedar en blanco. Para evitar CORS y no exponer la `key`,
puedes enrutar por el proxy serverless: pon `useProxy: true` en `src/config.js`
y la UI llamará a `/api/metabet` (el proxy inyecta `campaign` + `key` del lado
del servidor).

## Desarrollo local

```bash
python3 -m http.server 8000   # o cualquier servidor estático
```

Abre `http://localhost:8000`. Para probar también la función serverless del
proxy:

```bash
npm install -g vercel   # una sola vez
vercel dev              # levanta UI + /api/metabet
```

## Despliegue en Vercel

1. Sube el proyecto a un repositorio Git e impórtalo en Vercel (o usa
   `vercel deploy --prod`). No requiere configuración de build: es estático con
   funciones serverless.
2. (Opcional, recomendado) Pon `useProxy: true` en `src/config.js` y define en
   **Project Settings → Environment Variables**:
   - `METABET_API_KEY`
   - `METABET_CAMPAIGN`
   (Ver `.env.example`.)
3. Activa **Web Analytics** en el panel de Vercel para empezar a recibir los
   eventos que ya emite `trackEvent`.
