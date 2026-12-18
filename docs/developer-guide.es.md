# Guía para desarrolladores

**Cómo leer esta guía:** las secciones 1–7 cubren la arquitectura y el host Obsidian; las secciones 8–13 describen subsistemas concretos o explican su ausencia; las secciones 14–20 cubren seguridad, versiones, pruebas, licencia, contribuciones y diagnóstico. Las rutas son relativas a este repositorio.

## Tabla de contenido

1. [Orientación](#1-orientación) · 2. [Tecnología y repositorio](#2-tecnología-y-estructura-del-repositorio) · 3. [Compilación y pruebas](#3-compilar-ejecutar-y-probar) · 4. [Topología](#4-topología-de-ejecución) · 5. [Servicios](#5-backend-y-capa-de-servicios) · 6. [Modelo de datos](#6-modelo-de-datos) · 7. [Interfaz](#7-arquitectura-de-la-interfaz-principal) · 8. [Markdown](#8-integración-del-motor-principal) · 9. [Inserción](#9-subsistema-del-flujo-secundario) · 10. [Integraciones](#10-integraciones) · 11. [Red](#11-interior-del-subsistema-en-red) · 12. [Mantenimiento](#12-subsistema-en-segundo-plano-o-mantenimiento) · 13. [Ejecución alternativa](#13-ejecución-alternativa) · 14. [Seguridad](#14-modelo-de-seguridad) · 15. [Plataformas](#15-particularidades-de-plataforma) · 16. [Versión](#16-proceso-de-publicación) · 17. [Pruebas](#17-pruebas) · 18. [Licencia](#18-licencia-y-avisos) · 19. [Contribuir](#19-contribuciones) · 20. [Diagnóstico](#20-solución-de-problemas)

## 1. Orientación

Caligula es un plugin de Obsidian escrito en TypeScript. Obsidian administra el proceso, el editor, el renderizado Markdown, el almacenamiento de ajustes y el ciclo de vida; Caligula interpreta metadatos de citas, construye tarjetas DOM y ofrece la interfaz de ajustes e inserción. No hay servidor independiente. El diseño conserva las citas como Markdown y delega el renderizado al host.

## 2. Tecnología y estructura del repositorio

| Ruta | Responsabilidad |
| --- | --- |
| `src/main.ts` | Ciclo de vida del plugin, comandos, menú del editor, procesadores de bloques y validación de ajustes. |
| `src/parser.ts` | Análisis y serialización de bloques y atribución en selección. |
| `src/renderer.ts` | DOM de tarjetas, renderizado Markdown y acción de portapapeles. |
| `src/modal.ts` | Modal de inserción de citas y vista previa. |
| `src/settings.ts` | Pestaña de ajustes y vista previa. |
| `src/i18n.ts` | Cadenas inglés/español y resolución automática del idioma. |
| `src/types.ts` | Tipos de ajustes, citas, presets y estilos. |
| `src/assets/logo.png` | Logotipo de ajustes incluido en el bundle. |
| `styles.css` | Apariencia de tarjetas, modal y ajustes. |
| `esbuild.config.mjs` | Configuración de observación y bundle de producción. |
| `manifest.json` | Identidad del plugin, versión mínima, entrada y descripción. |
| `tests/parser.test.ts` | Pruebas del parser y serializador. |

Stack: TypeScript, API de Obsidian y esbuild. `package.json` declara herramientas de desarrollo; Obsidian se excluye del bundle de ejecución.

## 3. Compilar, ejecutar y probar

Se necesita Node.js y npm. No hay puerto de servidor.

| Comando | Efecto |
| --- | --- |
| `npm install` | Instala herramientas de desarrollo y tipos de Obsidian. |
| `npm run dev` | Inicia esbuild en modo observación y escribe `main.js`. |
| `npm run build` | Comprueba TypeScript y genera un `main.js` de producción minificado. |
| `npm run typecheck` | Ejecuta `tsc --noEmit`. |
| `npm test` | Ejecuta `tests/parser.test.ts` con el runner de Node y eliminación de tipos. |

Para probar en Obsidian, copia `main.js`, `manifest.json` y `styles.css` a `.obsidian/plugins/caligula/` de una bóveda de prueba y recarga el plugin. No hay un entorno de prueba dedicado ni middleware de desarrollo.

## 4. Topología de ejecución

```text
Proceso de Obsidian
├── CaligulaPlugin (src/main.ts)
│   ├── procesadores quote/caligula ── parseQuoteBlock ── renderQuoteCard
│   ├── comando/menú del editor ── QuoteInsertModal ── formatQuoteBlock
│   └── PluginSettingTab ── vista previa con renderQuoteCard
├── MarkdownRenderer, ciclo Component y API de ajustes de Obsidian
└── Portapapeles del sistema (solo al pulsar el botón de tarjeta)
```

Todos los componentes se ejecutan dentro del proceso del plugin de Obsidian. No hay IPC hacia un backend separado.

## 5. Backend y capa de servicios

No hay backend ni API HTTP. La superficie de API del host usada incluye ciclo de vida y registro de plugins, comandos y eventos del editor, procesamiento de bloques Markdown, renderizado Markdown, persistencia mediante `loadData`/`saveData`, primitivas de interfaz de modal y ajustes, iconos y avisos. Los errores se manejan localmente: los ajustes inválidos vuelven a sus valores predeterminados al cargar; el color inválido no se guarda; un error de portapapeles muestra un `Notice`.

## 6. Modelo de datos

`QuoteBlockData` contiene texto requerido `quote` y los campos opcionales `author`, `source`, `preset` y `emphasis`. Los presets y estilos admitidos son constantes en `src/types.ts`. El formato serializado usa `author:`, `source:`, `preset:`, `emphasis:`, luego `---` y después el texto de la cita. `CaligulaSettings` contiene valores predeterminados, interruptores, color de acento e `language` (`auto`, `en` o `es`). No hay una secuencia de migraciones; `loadSettings` combina los datos guardados con valores predeterminados y valida enumeraciones y colores.

Al extenderlo, mantén alineados la validación del parser, el formateo, los valores iniciales y las opciones de UI. Se ignoran claves desconocidas; los valores mal formados o ausentes no deben romper el renderizado.

## 7. Arquitectura de la interfaz principal

No hay frontend con rutas. `src/main.ts` registra las superficies administradas por Obsidian. `src/settings.ts` crea los ajustes con `Setting`; `src/modal.ts` crea el diálogo de inserción; `src/renderer.ts` crea elementos de tarjeta. `src/i18n.ts` resuelve la configuración regional de Obsidian para `auto` y usa inglés salvo que empiece con `es`. `styles.css` limita clases al prefijo `caligula-` y usa variables del tema de Obsidian cuando es práctico.

## 8. Integración del motor principal

`MarkdownRenderer.render` de Obsidian procesa Markdown y enlaces del cuerpo de cita usando la ruta de origen y un componente de renderizado. `MarkdownRenderChild` vincula los bloques con el ciclo de vida de componentes de Obsidian. Caligula no bifurca ni modifica el motor Markdown: envuelve el contenido renderizado en `figure`, `blockquote` y atribución opcional.

## 9. Subsistema del flujo secundario

El flujo de inserción captura la selección o cursor del editor, opcionalmente extrae una atribución final y abre `QuoteInsertModal`. El modal mantiene cita, autor, fuente, preset y énfasis; actualiza la vista previa con una demora de 80 ms. Al confirmar, `formatQuoteBlock` serializa el contenido y el editor reemplaza la selección o inserta en el cursor. Una cita vacía se rechaza con un aviso.

## 10. Integraciones

| Integración | Activación y datos |
| --- | --- |
| Renderizador Markdown de Obsidian | Cada render de tarjeta; recibe Markdown de cita, ruta de origen y componente. |
| API de ajustes de Obsidian | Carga/guardado del plugin; almacena ajustes en la bóveda. |
| Portapapeles del sistema | El usuario pulsa copiar; recibe texto simple de cita y autor/fuente disponibles. |
| API de idioma de Obsidian | Resolución de cadenas y modo automático. |

El código no contiene endpoints de red externos ni credenciales.

## 11. Interior del subsistema en red

No aplica: este plugin no tiene subsistema de red, cuentas, API remota, derivación de claves ni sincronización.

## 12. Subsistema en segundo plano o mantenimiento

No aplica: no hay tareas programadas, trabajos de indexación, políticas de retención, lógica de combinación ni proceso de copia de seguridad.

## 13. Ejecución alternativa

No hay vista previa en navegador, modo CLI ni ejecución independiente. Las vistas previas de ajustes y del modal son componentes del mismo proceso de Obsidian y usan el renderizador Markdown del host.

## 14. Modelo de seguridad

El código procesa Markdown escrito por el usuario y usa el renderizador de Obsidian en vez de interpolar el texto de la cita en HTML. Escribir al portapapeles requiere pulsar un botón. Los ajustes se cargan desde los datos del plugin de Obsidian y se validan enumeraciones y colores. No hay credenciales, cliente de red, manifiesto de permisos ni configuración de firma. Las fronteras de confianza incluyen el contenido de notas y el host Obsidian; el plugin no afirma aislar contenido malicioso de la bóveda más allá del comportamiento de renderizado del host.

Configuración pertinente: `manifest.json` declara la versión mínima de Obsidian y la restricción de escritorio; `esbuild.config.mjs` externaliza módulos provistos por el host; `package.json` lista dependencias de compilación. No incluyas bóvedas, secretos ni material de firma en commits.

## 15. Particularidades de plataforma

El manifiesto establece `isDesktopOnly` en `false`. La implementación usa APIs multiplataforma de Obsidian y la interfaz de portapapeles del navegador; el repositorio no tiene puente nativo, permisos de plataforma, firma de paquetes ni claves de firma móvil. Verifica el comportamiento en cada plataforma objetivo antes de afirmar soporte específico.

## 16. Proceso de publicación

1. Actualiza `version` en `manifest.json` y `package.json` a la vez; actualiza las versiones raíz de `package-lock.json` si cambia la metadata del paquete.
2. Ejecuta `npm run typecheck`, `npm test` y `npm run build`.
3. Empaqueta juntos `main.js`, `manifest.json` y `styles.css`. La compilación escribe `main.js` en la raíz del repositorio.
4. Publica el paquete por el canal elegido; este repositorio no define CI ni automatización de versiones.

El bundle generado es salida reproducible; la fuente de verdad está en `src/`, `styles.css` y la configuración de compilación.

## 17. Pruebas

| Capa | Cobertura | Fuera de cobertura |
| --- | --- | --- |
| Pruebas de parser Node (`tests/parser.test.ts`) | Análisis, serialización de ida y vuelta, metadatos inválidos y extracción de autor. | DOM, ciclo de Obsidian, idioma, portapapeles y apariencia. |
| Comprobación TypeScript | Consistencia estática de `src/**/*.ts`. | Comportamiento en ejecución. |
| Compilación de producción | Generación de bundle y configuración de módulos externos. | Instalación o interfaz dentro de Obsidian. |

Añade casos del parser junto a `tests/parser.test.ts`; la cobertura de integración requeriría un entorno de prueba de Obsidian que aún no está configurado.

## 18. Licencia y avisos

La copia preparada usa PolyForm Noncommercial 1.0.0 y reemplaza la declaración MIT de los metadatos originales del paquete. Conserva `LICENSE` y su aviso obligatorio al redistribuir. **Antes de cualquier uso comercial, se debe solicitar y recibir autorización expresa del titular de los derechos, abismalmx.** La licencia del proyecto no cambia las licencias independientes de la API de Obsidian ni las herramientas npm de desarrollo.

## 19. Contribuciones

Trabaja en una rama enfocada y describe cambios de comportamiento visibles para usuarios, especialmente cambios de sintaxis o compatibilidad de ajustes. Antes de proponer un cambio, ejecuta `npm run typecheck`, `npm test` y `npm run build`. No incluyas datos de bóvedas, estado `.obsidian`, credenciales, claves privadas, mapas de fuentes generados ni notas personales de prueba. Actualiza ambos idiomas al modificar textos de interfaz y ambas guías cuando cambien los flujos de usuario.

## 20. Solución de problemas

| Síntoma | Causa | Solución |
| --- | --- | --- |
| La compilación no encuentra Obsidian | No se instalaron dependencias de desarrollo | Ejecuta `npm install`; conserva Obsidian como módulo externo de esbuild. |
| `main.js` se ignora localmente | El `.gitignore` raíz excluye el bundle | En el repositorio curado incluye el distributivo explícitamente; no cambies la regla de fuente sin revisar la política del proyecto. |
| El plugin carga sin estilos | No se copió `styles.css` a la carpeta del plugin | Cópialo junto a `main.js` y `manifest.json`. |
| Las etiquetas de idioma parecen antiguas | Obsidian registró el comando al cargar el plugin | Recarga el plugin después de cambiar idioma. |
| Falla el portapapeles | API de portapapeles no disponible en el host/plataforma | Conserva el aviso de error y verifica el entorno objetivo de Obsidian. |
