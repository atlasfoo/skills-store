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

## Versionado

Cada skill tiene su propia versión [SemVer](https://semver.org/lang/es/), gestionada con [commitizen](https://commitizen-tools.github.io/commitizen/): el campo `version` de su `SKILL.md`, los tags `<skill>-vX.Y.Z` y su propio `CHANGELOG.md`.

El **scope** del commit decide qué skill sube, y debe ser el nombre de la carpeta:

| Commit | Efecto en `testing-taste` |
|---|---|
| `fix(testing-taste): …`, `perf(…)`, `refactor(…)` | PATCH |
| `feat(testing-taste): …` | MINOR |
| `feat(testing-taste)!: …` (cualquier tipo con `!`) | MAJOR |
| `docs`, `test`, `chore`, sin `!` | ninguno |

Un cambio incompatible se marca siempre con `!`; el footer `BREAKING CHANGE:` por sí solo no sube la versión. Si un cambio afecta a dos skills, haz un commit por skill. La CI de los pull requests comprueba estas reglas.

Al hacer push a `master`, [`bump.yml`](.github/workflows/bump.yml) sube las versiones, publica commits y tags y crea un GitHub Release por cada tag, con las notas del changelog. Después conviene hacer `git pull`.

Los commits de versión los firma la GitHub App `versbot` y terminan en `[skip-ci]`, la marca para que los pipelines los omitan. El workflow necesita la variable `RELEASE_APP_CLIENT_ID`, el secreto `RELEASE_APP_PRIVATE_KEY` y la App instalada en el repositorio.

Para validar los mensajes antes de subirlos:

```bash
uv tool install commitizen==4.18.1
cz check --rev-range origin/master..HEAD
scripts/check-commits.sh origin/master..HEAD
```

## Añadir una skill

1. Crea `skills/<nombre>/SKILL.md` con `name` y `description` en el frontmatter. El material de apoyo va en `references/`, `assets/` o `scripts/`, y las evaluaciones en `evals/`.
2. Añade `version: 1.0.0` al frontmatter y copia el `.cz.toml` de otra skill, cambiando el nombre en todas sus apariciones y dejando `version = "1.0.0"`.
3. Añádela a este índice, en su categoría, con una descripción y ejemplos de uso.
4. Comprueba que la CLI la detecta: `npx skills add . --list`.
