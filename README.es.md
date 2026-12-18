<div align="center">

<img src="docs/assets/caligula-logo.png" alt="Logotipo de Caligula" width="140" />

# Caligula — tarjetas de citas estéticas para Obsidian

[![Obsidian](https://img.shields.io/badge/Obsidian-plugin-7C3AED)](https://obsidian.md/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6%2B-3178C6)](https://www.typescriptlang.org/)
[![Licencia: PolyForm Noncommercial](https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-blue)](LICENSE)

**Convierte bloques Markdown de citas en tarjetas con estilo dentro de tus notas.**  
*Elige un preset, añade atribución y previsualiza el resultado mientras escribes.*

<p><a href="README.md">English</a> | <strong>Español</strong></p>
<p>📖 <strong>Guía de usuario:</strong> <a href="docs/user-guide.en.md">English</a> • <a href="docs/user-guide.es.md">Español</a><br>💻 <strong>Guía de desarrollo:</strong> <a href="docs/developer-guide.en.md">English</a> • <a href="docs/developer-guide.es.md">Español</a></p>

</div>

## Tabla de contenido

- [Resumen](#resumen)
- [Qué lo distingue](#qué-lo-distingue)
- [Funciones](#funciones)
- [Privacidad y seguridad](#privacidad-y-seguridad)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Compilación y desarrollo](#compilación-y-desarrollo)
- [Ubicación de los datos](#ubicación-de-los-datos)
- [Estado y límites conocidos](#estado-y-límites-conocidos)
- [Documentación](#documentación)
- [Licencia](#licencia)
- [Agradecimientos](#agradecimientos)

## Resumen

Caligula es un plugin de Obsidian que renderiza bloques de código cercados `quote` y `caligula` como tarjetas de citas personalizables. Está escrito en TypeScript y usa el renderizador Markdown de Obsidian. Las notas y los ajustes permanecen en la bóveda; el plugin no tiene backend ni sistema de cuentas.

## Qué lo distingue

| Necesidad | Cita Markdown simple | Caligula |
| --- | --- | --- |
| Mantener la cita como texto de nota | Sí | Sí, dentro de un bloque cercado |
| Elegir un preset visual | Depende del tema | Nueve presets integrados |
| Guardar autor y fuente | Manualmente en el texto | Metadatos opcionales del bloque |
| Previsualizar al crear un bloque | Sin herramienta dedicada | Modal de inserción con vista previa en vivo |

## Funciones

### Tarjetas de citas

- Nueve presets: classic, neon, paper, minimal, magazine, parchment, glass, typewriter y terminal.
- Atribución opcional de autor y fuente, contenido Markdown, comillas decorativas y botón de copiar.
- El preset y el énfasis por bloque pueden reemplazar los valores predeterminados del plugin.

### Flujo de escritura

- Inserta una cita mediante el comando o el menú contextual del editor.
- Convierte una selección en cita y detecta una atribución final.
- Previsualiza antes de insertar y copia el texto de la tarjeta al portapapeles.

### Apariencia e idioma

- Elige tipografía heredada, serif o monoespaciada; texto normal, cursiva, negrita o negrita y cursiva.
- Define un color de acento hexadecimal opcional y configura los valores predeterminados.
- La interfaz puede seguir el idioma de Obsidian o configurarse en inglés o español.

## Privacidad y seguridad

El plugin guarda sus ajustes mediante la API de datos de plugins de Obsidian y renderiza el contenido localmente mediante Obsidian. El botón de copiar escribe el texto de la cita al portapapeles del sistema cuando el usuario lo pulsa. El código no incluye cliente de red, analítica, cuentas ni integración con servicios remotos. Obsidian y las dependencias instaladas tienen sus propias políticas y comportamientos.

## Requisitos

| Destino | Requisito |
| --- | --- |
| Obsidian | 1.8.7 o posterior (`manifest.json`) |
| Escritorio o móvil | `isDesktopOnly` es falso; el manifiesto no restringe ambas plataformas, pero aquí no se verifica específicamente el comportamiento móvil. |
| Compilar desde el código fuente | Node.js con npm; TypeScript y esbuild son dependencias de desarrollo del paquete. |

## Instalación

### Instalar un plugin empaquetado

Descarga `main.js`, `manifest.json` y `styles.css` de una versión publicada (si existe) en `<vault>/.obsidian/plugins/caligula/`. En Obsidian, abre **Ajustes → Plugins de la comunidad**, actualiza la vista si hace falta y activa **Caligula**. Este repositorio incluye código fuente y un `main.js` compilado; no se afirma que exista una página de versiones.

### Compilar desde el código fuente

1. Clona o descarga este repositorio.
2. Ejecuta `npm install`.
3. Ejecuta `npm run build`.
4. Copia `main.js`, `manifest.json` y `styles.css` a `<vault>/.obsidian/plugins/caligula/` y activa el plugin.

Para actualizar, reemplaza esos tres archivos por los de la nueva versión y recarga Obsidian. Si tienes modificaciones locales, respalda la bóveda antes de reemplazarlos.

## Compilación y desarrollo

| Comando | Propósito |
| --- | --- |
| `npm install` | Instala las dependencias de desarrollo. |
| `npm run dev` | Observa cambios y recompila `main.js`. |
| `npm run build` | Comprueba tipos y crea un `main.js` de producción minificado. |
| `npm run typecheck` | Ejecuta el comprobador de TypeScript. |
| `npm test` | Ejecuta pruebas del parser con el runner de Node. |

El bundle de producción deja fuera Obsidian y los módulos del editor que Obsidian proporciona en tiempo de ejecución. `styles.css` se mantiene por separado y se copia junto al bundle.

## Ubicación de los datos

| Ubicación | Contenido |
| --- | --- |
| `<vault>/.obsidian/plugins/caligula/data.json` | Ajustes del plugin administrados por Obsidian, incluidos idioma y apariencia. |
| Notas Markdown de la bóveda | Texto del bloque y sus metadatos. |
| Portapapeles del sistema | Recibe el texto de la cita solo cuando se pulsa el botón de copiar. |

## Estado y límites conocidos

La versión `1.0.4` está declarada en `manifest.json` y `package.json`. Hay pruebas del parser y scripts de compilación. El plugin no tiene pruebas automatizadas de interfaz ni de integración móvil. Los presets provienen de una lista fija; las claves de metadatos son `author`, `source`, `preset` y `emphasis`. La descripción del manifiesto es estática y no cambia de idioma con Obsidian; la interfaz del plugin sí admite modo automático, inglés y español.

## Documentación

| Documento | English | Español |
| --- | --- | --- |
| Guía de usuario | [User guide](docs/user-guide.en.md) | [Guía de usuario](docs/user-guide.es.md) |
| Guía de desarrollo | [Developer guide](docs/developer-guide.en.md) | [Guía para desarrolladores](docs/developer-guide.es.md) |

## Licencia

PolyForm Noncommercial License 1.0.0. Permite uso, modificación y distribución no comerciales conforme a sus términos. **Antes de cualquier uso comercial, debes solicitar y recibir autorización expresa del titular de los derechos, abismalmx.** Consulta [LICENSE](LICENSE). Es una licencia de código disponible, no una licencia open source aprobada por OSI.

## Agradecimientos

- [Obsidian](https://obsidian.md/) y su API para plugins.
- [esbuild](https://esbuild.github.io/) para empaquetar.
- [TypeScript](https://www.typescriptlang.org/) para tipado y lenguaje fuente.
