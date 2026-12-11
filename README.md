# Domora · Página comercial

Página en español basada en la identidad documentada de Domora en NMS: Manrope, `#1D3348`, `#087DA4` y `#06A9D1`. Usa los logotipos aprobados, la introducción GIF y los dos videos proporcionados. El contenido presenta funciones documentadas; las funciones pendientes de NMS no se anuncian como disponibles.

La presentación incluye ocho módulos desplegables con nueve capturas proporcionadas, un esquema de las tres apps en computadora, tablet y celular, e iconos SVG con volumen. Las pantallas de administración y vigilancia del esquema representan sus funciones, sin cifras ficticias; las capturas de residentes corresponden a la comunidad de demostración.

El infográfico utiliza la composición aprobada de ImageGen como fondo (`public/media/domora-connectivity-original-logo.png`) y el archivo original `public/brand/logo-horizontal.png` como capa independiente: ocupa la proporción áurea complementaria del 38.1966 % del ancho del gráfico y se centra exactamente en ambos ejes (50 % / 50 %). Conserva exactamente las letras del logotipo, sin base circular, sombras ni sustituciones tipográficas. La imagen de fondo conserva los dispositivos, rótulos y tarjetas aprobados. El último prompt de edición pidió eliminar solo el logo central de esa imagen para colocar el original encima, sin alterar ningún otro elemento.

Los símbolos de QR, registros, reservas, calendario, incidencias y eventos se desplazan por rutas SVG sobre la ilustración. Esta animación es explicativa y no representa tráfico de datos real. Se pausa fuera de pantalla, con la pestaña oculta o al abrir otros medios; respeta movimiento reducido. El gráfico se adapta al ancho disponible sin textos adicionales ni botón de ampliación.

Los videos se presentan en orden recorrido/concepto, con portadas extraídas de su primer fotograma, proporción vertical y ficha lateral. Solo se reproducen al pulsar play y se abren en un visor que ocupa la pantalla disponible. En móvil las fichas se apilan. El visor de capturas también permite ampliarlas y se cierra con su botón o Escape.

«Por qué Domora» usa `Domora_Por_Que_Final_Actualizado.mp4` (720 × 1280, 106.3 segundos) tanto en el fondo como en el reproductor. Se publica como `public/media/por-que-domora-final.mp4`, con nueva portada extraída del primer fotograma y duración visible de 1:46.

Solo en la portada, el ciclo repite la introducción de Domora y después el video desde el segundo 18 hasta el segundo 91 (1:31). Al llegar al corte, vuelve a comenzar la introducción. La reproducción del video espera a completar el salto al segundo 18 antes de mostrarse. El reproductor completo conserva el inicio y la duración originales.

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

`npm run dev` sirve la fuente; `npm start` sirve `dist` y la API en el puerto 3000. El build incluye los videos originales y requiere espacio suficiente. Build y Lint no requieren acceso a la base de datos. El formulario requiere la tabla de Supabase indicada abajo. La publicación depende del proveedor de alojamiento; una plataforma exclusivamente estática no puede ejecutar el envío SMTP. No se ha publicado ni enviado correo de prueba.

En Vercel, `vercel.json` declara el build `npm run build`, el preset Other (`framework: null`) y la salida `dist`. Esa carpeta contiene `index.html` y los recursos publicados. La carpeta `public` contiene los recursos fuente y no es la salida del sitio completo. Vercel ejecuta `api/demo.js` como función de servidor; `server.js` se utiliza para el entorno local o un alojamiento Node persistente.

## Solicitudes: Supabase y correo por Google Workspace

Copiar `.env.example` a `.env.local` y completar **solo en el servidor**. En producción usar el gestor de secretos del alojamiento. Ninguna variable SMTP debe tener prefijos públicos como `VITE_` o `NEXT_PUBLIC_`.

| Variable | Configuración |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto Supabase NMS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave privada `service_role`, exclusiva del servidor. |
| `SMTP_HOST` | `smtp.gmail.com`. |
| `SMTP_PORT` | `465` con SSL o `587` con STARTTLS. |
| `SMTP_SECURE` | `true` para 465; `false` para 587. STARTTLS es obligatorio con 587. |
| `SMTP_USER` | Correo completo de la cuenta de Google Workspace que enviará los mensajes. |
| `SMTP_PASSWORD` | Contraseña de aplicación de Google, sin espacios. |
| `MAIL_FROM` | La misma cuenta SMTP o un remitente autorizado en esa cuenta. |
| `DEMO_TO` | `gestion@bisalom.com`. |
| `DEMO_CC` | `contacto@domora.cc,contacto@binai.pro`. |
| `SITE_ORIGIN` | Origen exacto del sitio, por defecto `https://www.domora.cc`. |

[Contraseñas de aplicaciones de Google](https://support.google.com/accounts/answer/185833?hl=es). Requiere verificación en dos pasos y que la organización permita esas contraseñas. No requiere un proyecto de Google Cloud. Reiniciar el servidor local o volver a desplegar en Vercel después de modificar las variables. Para migrar posteriormente a Zoho, sustituir la configuración SMTP y usar un remitente autorizado por ese proveedor.

### Crear la tabla manualmente

1. Abrir el SQL Editor del proyecto NMS en Supabase.
2. Ejecutar manualmente `docs/sql/20261210_domora_demo_requests.sql`, disponible en este equipo y excluido de Git mediante las reglas existentes `docs/sql/` y `*.sql`. Ese archivo no viajará con un clon o despliegue del repositorio.
3. Configurar las variables anteriores en Vercel para el entorno publicado y volver a desplegar.

El SQL crea únicamente `public.domora_demo_requests`, habilita RLS, revoca el acceso público y concede SELECT, INSERT y UPDATE a `service_role`. No modifica tablas existentes de NMS. El esquema `public` debe estar expuesto en la Data API del proyecto para que el servidor pueda acceder a esta tabla; las restricciones anteriores impiden el acceso de `anon` y `authenticated`.

La API valida los datos y guarda nombre, empresa/residencial, correo, teléfono, preferencia y notas, junto con una referencia UUID y fecha de creación. Solo después intenta el correo interno con Reply-To del interesado y la confirmación al solicitante. Ambos envíos son independientes: un error en el interno no impide intentar la confirmación. La conexión a Supabase usa la Data API desde el servidor; no se necesitan variables `NEXT_PUBLIC_SUPABASE_*` ni una clave `anon`.

La tabla registra `internal_email_status` y `confirmation_email_status`: `pending` mientras no haya un resultado registrado, `accepted` cuando SMTP acepta los destinatarios y `failed` cuando falla. El envío interno admite también `partial` si solo acepta algunos destinatarios. La aceptación SMTP no garantiza la entrega final al buzón. Si falla la actualización de los estados, se conserva la solicitud y se registra `demo_email_status_update_failed` con su referencia; los estados pueden permanecer en `pending`. No hay reintentos automáticos de correo.

Sin variables de Supabase, la API devuelve 503. Si no logra guardar, no envía correos y conserva los datos del formulario. Una vez guardada la solicitud, devuelve éxito aunque fallen los correos; si falla la confirmación, lo informa al visitante para que no repita la solicitud. La solicitud también se conserva si faltan las credenciales SMTP.

Incluye un campo trampa, comprobación del origen, límite de tamaño y un límite temporal en memoria. Para múltiples instancias o funciones serverless se debe adaptar el límite a un almacenamiento compartido al definir el alojamiento. Las credenciales y datos del interesado no se imprimen en los logs. Guardar secretos en `.env.local` y en Vercel; `.env.example` solo debe contener ejemplos sin credenciales.

## Referencias

- `C:/dev/nms-binai/docs/domora-branding.md`
- `C:/dev/nms-binai/docs/Domora_Compendio_Integral.md`
- Recursos de marca: `apps/user/public/domora` de NMS.

Los archivos del proyecto NMS se consultaron sin modificarlos. No se ejecutaron migraciones, navegadores ni pruebas de correo.

El visor de videos utiliza la imagen aérea de la comunidad (`media/intro-poster.jpg`) extendida con desenfoque CSS y una capa de contraste. En video se muestra solo la × de cierre; el título sigue disponible para lectores de pantalla. El visor de capturas conserva sus títulos y controles.
