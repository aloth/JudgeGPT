# JudgeGPT - Evaluación de Noticias (Falsas)

JudgeGPT es una plataforma empírica de investigación dedicada a evaluar cómo perciben las personas las noticias generadas por IA frente al periodismo escrito por humanos. Los participantes evalúan fragmentos de noticias en dos ejes (origen: humano frente a máquina; autenticidad: real frente a falso) y reciben retroalimentación inmediata sobre el modelo utilizado.

La plataforma en vivo **JudgeGPT 2.0** está disponible en [https://judgegpt.alexloth.com/](https://judgegpt.alexloth.com/). La documentación completa en inglés (incluidos los DOI de los conjuntos de datos, citas y detalles de arquitectura) se encuentra en el [README en inglés](../../README.md).

## Resumen del Proyecto

JudgeGPT 2.0 implementa la aplicación web pública en `web/` con **Next.js 15** (React 19, TypeScript, Tailwind CSS v4), manteniendo intacto el esquema compartido de MongoDB y el instrumento científico de evaluación. Incluye cuestionarios diarios de 5 fragmentos (Daily Quiz), rachas, enlaces de desafío compartibles y tarjetas de vista previa `/api/og` generadas en el servidor.

El proyecto complementa al proyecto hermano [RogueGPT](https://github.com/aloth/RogueGPT), encargado de la generación controlada y multilingüe de fragmentos de noticias con múltiples modelos de lenguaje.

Para la reproducción exacta de los artículos publicados en 2026, la versión original en Streamlit permanece congelada en la rama [`v1-streamlit`](https://github.com/aloth/JudgeGPT/tree/v1-streamlit) (etiqueta [`v1.3.3`](https://github.com/aloth/JudgeGPT/releases/tag/v1.3.3)).

## Sobre el Nombre: JudgeGPT

El nombre JudgeGPT refleja el objetivo principal del proyecto. El término "GPT" se emplea de forma *pars pro toto* para abarcar un amplio espectro de grandes modelos de lenguaje (LLM) de distintos proveedores, no solo modelos de OpenAI. La palabra "Judge" alude directamente a la tarea de los participantes al juzgar el origen y la autenticidad de cada fragmento.

### Componentes Clave

- `web/`: La aplicación web actual JudgeGPT 2.0 (Next.js 15, React 19, TypeScript), con Daily Quiz, modo desafío, tarjetas `/api/og` y `web/Dockerfile`.
- `data_analysis/`: Herramientas para exportar y analizar los datos de participantes, fragmentos y respuestas almacenados en MongoDB.
- Rama `v1-streamlit` (`v1.3.3`): Instrumento congelado en Streamlit (`app.py`, `requirements.txt`) para reproducir los estudios publicados en 2026.

## Instalación

### JudgeGPT 2.0 (Next.js 15, recomendado)

```bash
git clone https://github.com/aloth/JudgeGPT.git
cd JudgeGPT/web
npm ci
# Configurar MONGODB_URI en web/.env.local
npm run dev
```

También es posible compilar y ejecutar el contenedor con Docker:

```bash
docker build -t judgegpt-web ./web
docker run -p 3000:3000 -e MONGODB_URI="mongodb+srv://..." judgegpt-web
```

### Versión congelada del estudio de 2026 (`v1-streamlit` / `v1.3.3`)

Las instrucciones de configuración de la aplicación Streamlit original se detallan en el [README en inglés](../../README.md) y en la rama [`v1-streamlit`](https://github.com/aloth/JudgeGPT/tree/v1-streamlit).

## Uso

En [https://judgegpt.alexloth.com/](https://judgegpt.alexloth.com/), los participantes reciben una serie de fragmentos de noticias extraídos de MongoDB y:

1. leen cada fragmento de noticia,
2. valoran en escalas de 7 puntos el origen (humano frente a máquina), la veracidad (real frente a falso) y la familiaridad con el tema,
3. envían su respuesta, ven al instante la solución (incluido el modelo) y contribuyen al conjunto de datos abierto de investigación.

### Soporte de Idiomas y Parámetros de URL

JudgeGPT detecta automáticamente el idioma del navegador y permite cambiarlo manualmente en la interfaz o mediante parámetros de URL, por ejemplo [https://judgegpt.alexloth.com/?language=es](https://judgegpt.alexloth.com/?language=es) para español o [https://judgegpt.alexloth.com/?language=de](https://judgegpt.alexloth.com/?language=de) para alemán.

Idiomas admitidos actualmente:
- Inglés (`en`)
- Alemán (`de`)
- Francés (`fr`)
- Español (`es`)

## Conjuntos de Datos y Publicaciones

Los datos de percepción humana (539 participantes, 2.546 evaluaciones) y el corpus de estímulos de RogueGPT están archivados en Zenodo:

- JudgeGPT Human Perception Data: [doi:10.5281/zenodo.18703384](https://doi.org/10.5281/zenodo.18703384) (v1.2.1: `10.5281/zenodo.23054089`)
- RogueGPT Stimulus Corpus: [doi:10.5281/zenodo.18703137](https://doi.org/10.5281/zenodo.18703137) (v1.2.1: `10.5281/zenodo.23053786`)

Las entradas BibTeX completas y los enlaces a los artículos publicados (WWW '26 Companion, WebSci '26 Companion, INFORMATIK 2026) están disponibles en el [README en inglés](../../README.md#citation).

## Contribuir

Las contribuciones a JudgeGPT son bienvenidas, ya sean mejoras de código, traducciones o herramientas de análisis. Bifurque el repositorio y abra una solicitud de extracción (Pull Request).

## Licencia

JudgeGPT es software de código abierto bajo la licencia GNU GPLv3. Consulte el archivo [`LICENSE`](../../LICENSE) para más detalles.

## Descargo de Responsabilidad

JudgeGPT es un proyecto de investigación independiente y no está afiliado ni respaldado por OpenAI. El uso de "GPT" en el nombre tiene carácter puramente descriptivo como *pars pro toto* para modelos generativos de lenguaje preentrenados.
