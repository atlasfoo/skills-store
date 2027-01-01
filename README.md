# skills-store

Colección de skills para agentes de código (Claude Code, Codex, Cursor, OpenCode y otros compatibles).

## Instalación

Se instalan con la [CLI `skills`](https://github.com/vercel-labs/skills), que se ejecuta con `npx` (requiere Node.js).

```bash
# Ver las skills disponibles sin instalar nada
npx skills add atlasfoo/skills-store --list

# Instalación interactiva: eliges skills y agentes
npx skills add atlasfoo/skills-store

# Una skill concreta
npx skills add atlasfoo/skills-store --skill testing-taste

# Global (para todos tus proyectos) y para un agente concreto
npx skills add atlasfoo/skills-store --skill conventional-commits-guide -g -a claude-code

# Todas las skills, en todos los agentes, sin preguntas
npx skills add atlasfoo/skills-store --all
```

Por defecto la instalación es local al proyecto actual; con `-g` queda disponible a nivel de usuario.

Para actualizar o desinstalar:

```bash
npx skills update
npx skills remove testing-taste
```

## Índice de skills

- [Reglas](#reglas)
  - [Generales](#generales): [`testing-taste`](#testing-taste)
  - [Por lenguaje o framework](#por-lenguaje-o-framework)
- [Uso de herramientas](#uso-de-herramientas): [`conventional-commits-guide`](#conventional-commits-guide)
- [Comportamiento del agente](#comportamiento-del-agente)

Cada skill se activa sola cuando la petición coincide con su descripción. También puedes nombrarla explícitamente, o invocarla como `/nombre-de-la-skill` en los agentes que lo permiten.

## Reglas

Criterios que el agente debe respetar al producir código y otros artefactos.

### Generales

Aplican a cualquier lenguaje o framework.

#### `testing-taste`

Reglas estrictas para escribir, planear y limpiar tests automatizados: suites pequeñas, integración primero, caja negra y legibles como documentación del producto. [Ver la skill](skills/testing-taste/SKILL.md).

Ejemplos de uso:

```text
Implementa la regla "solo las cuentas activas pueden pedir un préstamo", con sus tests.
```

```text
Define una estrategia de testing para este proyecto.
```

```text
La suite tarda demasiado y está llena de mocks. Audítala y límpiala.
```

```text
Cambié el texto de un botón y se rompieron 12 tests, arréglalo.
```

### Por lenguaje o framework

Reglas que solo aplican a un stack concreto.

_Todavía no hay skills en esta categoría._

## Uso de herramientas

Cómo usar correctamente herramientas, CLIs y convenciones asociadas.

#### `conventional-commits-guide`

Cómo elegir tipo, scope, cuerpo y footers de un commit según Conventional Commits 1.0.0, cuándo algo es realmente _work in progress_ y cómo usar gitmoji. [Ver la skill](skills/conventional-commits-guide/SKILL.md).

Ejemplos de uso:

```text
Commitea los cambios.
```

```text
Cerramos la fase 2 del plan, guarda el progreso.
```

```text
Este cambio rompe la API de exportación. Propón el mensaje del commit y no commitees todavía.
```

```text
Haz el commit con gitmoji y referencia el issue #217.
```

## Comportamiento del agente

Cómo planifica, se comunica y toma decisiones el agente.

_Todavía no hay skills en esta categoría._

## Añadir una skill

1. Crea `skills/<nombre>/SKILL.md` con `name` y `description` en el frontmatter. El material de apoyo va en `references/`, `assets/` o `scripts/`, y las evaluaciones en `evals/`.
2. Añádela a este índice, en su categoría, con una descripción y ejemplos de uso.
3. Comprueba que la CLI la detecta: `npx skills add . --list`.
