# Guía de usuario

**Cómo leer esta guía:** las etiquetas de interfaz aparecen en **negrita**; las rutas y el código, en `monoespaciado`. La guía de desarrollo explica la implementación. Los procedimientos terminan con el resultado esperado.

## Tabla de contenido

1. [Qué es Caligula](#1-qué-es-y-qué-no-es-caligula) · 2. [Glosario](#2-glosario) · 3. [Antes de empezar](#3-antes-de-empezar) · 4. [Instalación](#4-instalación) · 5. [Primer inicio](#5-primer-inicio) · 6. [Tarjetas de citas](#6-tarjetas-de-citas) · 7. [Flujo diario](#7-flujo-de-trabajo-diario) · 8. [Escritura](#8-escritura-y-notas) · 9. [Funciones avanzadas](#9-funciones-avanzadas) · 10. [Red](#10-funciones-en-red) · 11. [Copia y restauración](#11-copia-de-seguridad-y-restauración) · 12. [Ajustes](#12-ajustes) · 13. [Datos](#13-dónde-se-guardan-tus-datos) · 14. [Atajos](#14-atajos-de-teclado) · 15. [Preguntas](#15-preguntas-frecuentes) · 16. [Solución de problemas](#16-solución-de-problemas) · 17. [Límites](#17-límites-conocidos) · 18. [Documentación](#18-documentos-relacionados)

## 1. Qué es y qué no es Caligula

Piensa en un bloque de cita como una pequeña receta de diseño dentro de una nota. Caligula lee esa receta y muestra la cita como una tarjeta. No publica notas, sincroniza bóvedas ni administra una biblioteca separada de citas.

## 2. Glosario

| Término | Significado |
| --- | --- |
| Bloque de código cercado | Contenido Markdown encerrado entre tres acentos graves. |
| Preset | Uno de los estilos visuales integrados para las tarjetas. |
| Metadatos | Líneas opcionales `author`, `source`, `preset` o `emphasis` antes de `---`. |
| Énfasis | Estilo normal, cursiva, negrita o negrita y cursiva, por defecto o por bloque. |
| Vista previa en vivo | Muestra renderizada que se actualiza mientras editas el modal. |

## 3. Antes de empezar

- Instala Obsidian 1.5.0 o posterior.
- Guarda la cita en una nota Markdown de tu bóveda.
- Para compilar desde el código fuente, necesitas Node.js y npm.

| Plataforma | Evidencia de soporte |
| --- | --- |
| Escritorio | API de plugins de Obsidian; no hay código nativo específico de plataforma. |
| Móvil | El manifiesto no restringe la plataforma; esta guía no verifica por separado el comportamiento móvil. |

## 4. Instalación

1. Obtén `main.js`, `manifest.json` y `styles.css` de un paquete publicado o compílalos con las instrucciones del README.
2. Crea `<vault>/.obsidian/plugins/caligula/` si hace falta y coloca allí los tres archivos.
3. Abre **Ajustes → Plugins de la comunidad** y activa **Caligula**.
4. Abre una nota que contenga un bloque de código `quote`.

**Resultado esperado:** el bloque aparece como una tarjeta con estilo. Si no aparece, comprueba que los tres archivos estén en la carpeta `caligula` y recarga Obsidian.

## 5. Primer inicio

El plugin no tiene una pantalla de inicio independiente. Sus superficies principales son la tarjeta renderizada, el modal de inserción y **Ajustes → Caligula**. La página de ajustes contiene controles visuales, selector de idioma y vista previa en vivo. El menú contextual del editor y la paleta de comandos abren el flujo de inserción.

## 6. Tarjetas de citas

La tarjeta se genera desde el texto de una nota. Ejemplo:

~~~~markdown
```quote
author: Marco Aurelio
source: Meditaciones, Libro IV
preset: parchment
---
La felicidad de tu vida depende de la calidad de tus pensamientos.
```
~~~~

Usa exactamente las claves `author`, `source`, `preset` y `emphasis`. La línea `---` separa metadatos del texto. Sin metadatos, todo el bloque se considera texto de la cita. Para quitar una tarjeta, edita o elimina su bloque cercado de la nota.

## 7. Flujo de trabajo diario

1. En una nota, selecciona un pasaje o coloca el cursor donde quieras insertar el bloque.
2. Abre la paleta de comandos y ejecuta **Insertar cita estética**, o elige **Insertar cita (Caligula)** en el menú contextual del editor.
3. Escribe la cita; si quieres, añade autor y fuente y selecciona un preset y formato de texto.
4. Revisa la vista previa y elige **Insertar cita**.

**Resultado esperado:** se inserta un bloque `quote` en el cursor o se reemplaza el pasaje seleccionado. Una línea final de atribución que empiece con raya puede extraerse como autor. Después puedes copiar texto con el botón de la tarjeta si está activado.

## 8. Escritura y notas

El campo de cita del modal admite Markdown, incluidas negritas, cursivas y enlaces de Obsidian. También puedes editar directamente el bloque cercado. El plugin no exporta una imagen ni otro documento: el bloque permanece como texto de la nota y puedes copiarlo con las herramientas habituales de tu bóveda.

## 9. Funciones avanzadas

- `preset` por bloque reemplaza el preset visual predeterminado.
- `emphasis` acepta `normal`, `italic`, `bold` o `bold-italic`.
- El botón de copiar copia texto simple de la cita y sus atribuciones; no copia una imagen renderizada.
- El análisis de selección reconoce una última línea que empiece con `—`, `–` o `--` como posible autor.

## 10. Funciones en red

Caligula no tiene cuentas, búsquedas en línea, sincronización ni funciones de red que configurar. Obsidian Sync, si lo usas, es un servicio independiente de Obsidian.

## 11. Copia de seguridad y restauración

Caligula no tiene un sistema propio de copia o retención. Respalda la bóveda con tu método habitual de Obsidian o del sistema de archivos. Los bloques son texto de notas; los ajustes viven en el archivo de datos del plugin de Obsidian. Para migrar, restaura las notas y, si corresponde, `.obsidian/plugins/caligula/`; reinstala los archivos del plugin si faltan.

## 12. Ajustes

| Ajuste | Qué controla |
| --- | --- |
| Preset visual por defecto | Estilo de bloques sin metadatos `preset`. |
| Tipografía de las citas | Heredada del tema, serif editorial o monoespaciada. |
| Formato de texto por defecto | Normal, cursiva, negrita o negrita y cursiva. |
| Comillas decorativas | Activa las comillas en presets compatibles. |
| Botón de copiar | Muestra u oculta el botón del portapapeles en las tarjetas. |
| Color de acento personalizado | Color hexadecimal; vacío usa el color del tema. |
| Idioma | Automático (Obsidian), inglés o español. |

## 13. Dónde se guardan tus datos

| Datos | Ubicación |
| --- | --- |
| Cita, autor, fuente y opciones del bloque | La nota Markdown que contiene el bloque. |
| Ajustes del plugin | `<vault>/.obsidian/plugins/caligula/data.json`, administrado por Obsidian. |
| Cita copiada | Portapapeles del sistema, solo después de pulsar copiar. |

## 14. Atajos de teclado

| Acción | Atajo |
| --- | --- |
| Insertar cita | No hay tecla predeterminada. Asigna una a **Insertar cita estética** en **Teclas rápidas** de Obsidian. |
| Otras acciones de Caligula | No hay acciones registradas. |

## 15. Preguntas frecuentes

**¿Puedo crear un bloque sin metadatos?** Sí. Escribe la cita directamente dentro del bloque cercado.

**¿Qué nombre de bloque debo usar?** `quote` o `caligula`.

**¿Puedo usar Markdown?** Sí. Obsidian renderiza el cuerpo de la cita como Markdown.

**¿Puedo cambiar el estilo de una sola tarjeta?** Sí. Añade una línea `preset` válida.

**¿Es obligatorio incluir autor?** No. Autor y fuente son opcionales.

**¿El botón copia el diseño de la tarjeta?** No. Copia texto simple de la cita y su atribución.

**¿Dónde se guardan los ajustes?** En los datos del plugin de Obsidian para la bóveda.

**¿Por qué la vista previa no está en inglés?** Elige **Idioma → Inglés**; **Automático** sigue el idioma actual de Obsidian.

## 16. Solución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| El bloque sigue viéndose como código | Plugin desactivado, faltan archivos o el nombre de bloque no se reconoce | Activa Caligula, revisa los archivos y usa `quote` o `caligula`. |
| Se ignora el preset | Valor mal escrito o no admitido | Usa un nombre disponible en Ajustes y en la guía de desarrollo. |
| No se copia el texto | Permiso del portapapeles o restricción de plataforma | Inténtalo de nuevo en Obsidian; el acceso ocurre al pulsar el botón. |
| La vista previa de ajustes está vacía | Se cerró la vista antes de terminar de renderizar | Vuelve a abrir los ajustes. |
| El idioma no cambió en la paleta | Obsidian registró el texto del comando al cargar el plugin | Recarga el plugin o reinicia Obsidian. |

## 17. Límites conocidos

No hay exportación de imágenes, administrador de citas, integración de red ni copias de seguridad propias. La descripción del manifiesto que aparece en la lista de plugins es estática; solo la interfaz del plugin sigue el idioma elegido. Las pruebas automatizadas no cubren la interfaz ni la integración móvil. Antes de usarlo comercialmente, debes solicitar y recibir autorización expresa del titular de los derechos, abismalmx; consulta la [licencia](../LICENSE).

## 18. Documentos relacionados

- [README](../README.es.md)
- [Guía para desarrolladores](developer-guide.es.md)
- [Licencia](../LICENSE)
