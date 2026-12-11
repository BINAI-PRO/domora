# Domora · Página comercial

Página en español basada en la identidad documentada de Domora en NMS: Manrope, `#1D3348`, `#087DA4` y `#06A9D1`. Usa los logotipos aprobados, la introducción GIF y los dos videos proporcionados. El contenido presenta funciones documentadas; las funciones pendientes de NMS no se anuncian como disponibles.

La presentación incluye ocho módulos desplegables con nueve capturas proporcionadas, un esquema de las tres apps en computadora, tablet y celular, e iconos SVG con volumen. Las pantallas de administración y vigilancia del esquema representan sus funciones, sin cifras ficticias; las capturas de residentes corresponden a la comunidad de demostración.

El infográfico utiliza la composición aprobada de ImageGen como fondo (`public/media/domora-connectivity-original-logo.png`) y el archivo original `public/brand/logo-horizontal.png` como capa independiente: ocupa la proporción áurea complementaria del 38.1966 % del ancho del gráfico y se centra exactamente en ambos ejes (50 % / 50 %). Conserva exactamente las letras del logotipo, sin base circular, sombras ni sustituciones tipográficas. La imagen de fondo conserva los dispositivos, rótulos y tarjetas aprobados. El último prompt de edición pidió eliminar solo el logo central de esa imagen para colocar el original encima, sin alterar ningún otro elemento.

Los símbolos de QR, registros, reservas, calendario, incidencias y eventos se desplazan por rutas SVG sobre la ilustración. Esta animación es explicativa y no representa tráfico de datos real. Se pausa fuera de pantalla, con la pestaña oculta o al abrir otros medios; respeta movimiento reducido. El gráfico se adapta al ancho disponible sin textos adicionales ni botón de ampliación.

Los videos se presentan en orden recorrido/concepto, con portadas extraídas de su primer fotograma, proporción vertical y ficha lateral. Solo se reproducen al pulsar play y se abren en un visor que ocupa la pantalla disponible. En móvil las fichas se apilan. El visor de capturas también permite ampliarlas y se cierra con su botón o Escape.

«Por qué Domora» usa `Domora_Por_Que_Final.mp4` (720 × 1280, 104.5 segundos) tanto en el fondo como en el reproductor. Se publica como `public/media/por-que-domora-final.mp4`, con nueva portada extraída del primer fotograma y duración visible de 1:45.

Solo en la portada, el video comienza en el segundo 16 y regresa a ese punto al terminar. La reproducción espera a completar ese salto antes de mostrarse. El reproductor completo conserva el inicio original.

El GIF original se conserva. La introducción usa una versión MP4 a 30 fps con interpolación y velocidad 1.1×; al terminar se funde con el video de fondo. Respeta la preferencia de movimiento reducido y se pausa fuera de vista, con la pestaña oculta o al abrir el visor.

Para regenerar los derivados de los materiales originales: instalar `imageio-ffmpeg` en Python y ejecutar `python scripts/prepare-media.py C:/Users/f_mat/Downloads`. Para regenerar los SVG y sus vistas de trabajo: instalar `resvg-py` y ejecutar `python scripts/create-icons.py`. Estas herramientas no son dependencias del sitio publicado.

## Desarrollo y verificación

Requiere Node.js 22.13 o posterior.

```sh
npm install
npm run dev
npm run lint
npm run build
npm start
```

`npm run dev` sirve la fuente; `npm start` sirve `dist` y la API en el puerto 3000. El build incluye los videos originales y requiere espacio suficiente. No se requieren migraciones ni acceso a la base de datos. La publicación depende del proveedor de alojamiento; una plataforma exclusivamente estática no puede ejecutar el envío SMTP. No se ha publicado ni enviado correo de prueba.

En Vercel, `vercel.json` declara el build `npm run build`, el preset Other (`framework: null`) y la salida `dist`. Esa carpeta contiene `index.html` y los recursos publicados. La carpeta `public` contiene los recursos fuente y no es la salida del sitio completo. Vercel ejecuta `api/demo.js` como función de servidor; `server.js` se utiliza para el entorno local o un alojamiento Node persistente.

## Correo Zoho: configuración pendiente

Copiar `.env.example` a `.env.local` y completar **solo en el servidor**. En producción usar el gestor de secretos del alojamiento. Ninguna variable SMTP debe tener prefijos públicos como `VITE_` o `NEXT_PUBLIC_`.

| Variable | Configuración |
| --- | --- |
| `SMTP_HOST` | Servidor indicado en la cuenta de Zoho, según región y plan. Para organizaciones de pago en el centro .com suele ser `smtppro.zoho.com`. |
| `SMTP_PORT` | `465` con SSL o `587` con STARTTLS. |
| `SMTP_SECURE` | `true` para 465; `false` para 587. STARTTLS es obligatorio con 587. |
| `SMTP_USER` | Correo completo del buzón principal que posee el alias. |
| `SMTP_PASSWORD` | Contraseña SMTP o contraseña específica de aplicación, según la cuenta. |
| `MAIL_FROM` | `contacto@domora.cc`, después de habilitarlo como alias/remitente de ese buzón. |
| `DEMO_TO` | `gestion@bisalom.com`. |
| `DEMO_CC` | `contacto@binai.pro`. |
| `SITE_ORIGIN` | Origen exacto del sitio, por defecto `https://www.domora.cc`. |

[Configuración oficial de Zoho](https://www.zoho.com/mail/help/zoho-smtp.html). No usar la contraseña del alias: autenticar con el buzón propietario. Reiniciar el servidor después de modificar el entorno. Confirmar SPF y DKIM del dominio en Zoho antes de habilitar el formulario públicamente.

La API valida los datos y envía primero la solicitud interna, con Reply-To del interesado, y después la confirmación al interesado. Solo confirma el registro cuando SMTP acepta al destinatario principal; esto no garantiza la entrega final al buzón. Si falla únicamente la confirmación, la página informa que la solicitud sí fue recibida. Sin credenciales devuelve estado 503 y conserva los datos del formulario.

Incluye un campo trampa, comprobación del origen, límite de tamaño y un límite temporal en memoria. Para múltiples instancias o funciones serverless se debe adaptar el límite a un almacenamiento compartido al definir el alojamiento. No guarda solicitudes en una base de datos. Las credenciales y datos del interesado no se imprimen en los logs.

## Referencias

- `C:/dev/nms-binai/docs/domora-branding.md`
- `C:/dev/nms-binai/docs/Domora_Compendio_Integral.md`
- Recursos de marca: `apps/user/public/domora` de NMS.

Los archivos del proyecto NMS se consultaron sin modificarlos. No se ejecutaron migraciones, navegadores ni pruebas de correo.

El visor de videos utiliza la imagen aérea de la comunidad (`media/intro-poster.jpg`) extendida con desenfoque CSS y una capa de contraste. En video se muestra solo la × de cierre; el título sigue disponible para lectores de pantalla. El visor de capturas conserva sus títulos y controles.
