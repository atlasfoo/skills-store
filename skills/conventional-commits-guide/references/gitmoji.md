# Gitmoji variant

[Gitmoji](https://gitmoji.dev) states the intention of a commit with an emoji. Use it only when the project already does (look at `git log`, `CONTRIBUTING` or a `.gitmojirc.json`) or the user asks for it.

Only the marker changes. Everything in `SKILL.md` about choosing by the diff, splitting commits, body, footers and real WIP still applies. 🚧 is the emoji form of `chore(wip)` and is overused in the same way: a finished step gets the emoji of what it does.

## Contents

- [Pick the format](#pick-the-format)
- [Pick the emoji](#pick-the-emoji)
- [Emoji or code](#emoji-or-code)
- [Full list by commit type](#full-list-by-commit-type)

## Pick the format

There are three in use. Follow the one in the history; don't mix them.

| Format | Example | Compatible with Conventional Commits |
|---|---|---|
| **Pure gitmoji**: `<emoji> [(scope):] <message>` | `✨ (auth): Add magic link login` | No. The emoji replaces the type |
| **Emoji inside the description** | `feat(auth): ✨ add magic link login` | Yes |
| **Emoji before the type** | `✨ feat(auth): add magic link login` | No. The specification requires the type to come first |

Pure gitmoji is what gitmoji's own specification defines. The other two are community combinations.

If the user wants "conventional commits with gitmoji" and the history doesn't settle it, use **the emoji inside the description**. It satisfies both conventions, and commitlint and release tools read it without changes. With the emoji first, commitlint's usual preset (`config-conventional`) rejects the message as having no type, so that format needs a custom parser. If the project already uses it, assume it has one and follow it.

Example with body and footers, which don't take emojis:

```
feat(export)!: 💥 write report dates in UTC

Offices in different time zones exported the same sale under different
days.

BREAKING CHANGE: the `date` column is now ISO 8601 in UTC.

Closes: #217
```

## Pick the emoji

1. Choose the conventional type first, with the table in `SKILL.md`.
2. Look in that type's group below for the most specific emoji. If none is clearly better, use the general one, which is the first of the group.
3. Use one emoji per commit. Needing two is a sign that the commit should be split.

The usual pairs cover most commits:

| Type | Emoji | | Type | Emoji |
|---|---|---|---|---|
| `feat` | ✨ | | `style` | 🎨 |
| `fix` | 🐛 | | `build` | ⬆️ ➕ ➖ 📦️ |
| `perf` | ⚡️ | | `ci` | 👷 (💚 if it repairs the pipeline) |
| `refactor` | ♻️ | | `revert` | ⏪️ |
| `test` | ✅ | | `chore` | 🔧 |
| `docs` | 📝 | | breaking change | 💥 |

💥 replaces the type's emoji, but not the `!` or the `BREAKING CHANGE:` footer, which are what conventional tools read.

## Emoji or code

Both `✨` and `:sparkles:` are valid. Follow the history. With no precedent, prefer the emoji itself: it is shorter and shows in `git log`, while codes only render on platforms that convert them, such as GitHub and GitLab. Copy it from the tables below, because some emojis carry an invisible variation selector that tools compare.

## Full list by commit type

The 75 official gitmojis, with gitmoji's descriptions. The grouping by type is this guide's and is only a starting point: the diff decides. 💄, for instance, is a `fix` when it repairs a broken layout.

The SemVer column is gitmoji's own suggestion and matters only for tools that release from emojis. In the combined formats the conventional type decides the version.

### `feat`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| ✨ | `:sparkles:` | Introduce new features | minor |
| 👔 | `:necktie:` | Add or update business logic | patch |
| 💄 | `:lipstick:` | Add or update the UI and style files | patch |
| 🚸 | `:children_crossing:` | Improve user experience / usability | patch |
| 📱 | `:iphone:` | Work on responsive design | patch |
| ♿️ | `:wheelchair:` | Improve accessibility | patch |
| 🌐 | `:globe_with_meridians:` | Internationalization and localization | patch |
| 💫 | `:dizzy:` | Add or update animations and transitions | patch |
| 💬 | `:speech_balloon:` | Add or update text and literals | patch |
| 📈 | `:chart_with_upwards_trend:` | Add or update analytics or track code | patch |
| 🔍️ | `:mag:` | Improve SEO | patch |
| 🛂 | `:passport_control:` | Work on code related to authorization, roles and permissions | patch |
| 🦺 | `:safety_vest:` | Add or update code related to validation | – |
| 🚩 | `:triangular_flag_on_post:` | Add, update, or remove feature flags | patch |
| ✈️ | `:airplane:` | Improve offline support | – |
| 🩺 | `:stethoscope:` | Add or update healthcheck | – |
| 🥚 | `:egg:` | Add or update an easter egg | patch |
| ⚗️ | `:alembic:` | Perform experiments | patch |

### `fix`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| 🐛 | `:bug:` | Fix a bug | patch |
| 🚑️ | `:ambulance:` | Critical hotfix | patch |
| 🩹 | `:adhesive_bandage:` | Simple fix for a non-critical issue | patch |
| 🔒️ | `:lock:` | Fix security or privacy issues | patch |
| 🥅 | `:goal_net:` | Catch errors | patch |
| 👽️ | `:alien:` | Update code due to external API changes | patch |
| ✏️ | `:pencil2:` | Fix typos | patch |
| 🦖 | `:t-rex:` | Code that adds backwards compatibility | – |

### `perf`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| ⚡️ | `:zap:` | Improve performance | patch |
| 🧵 | `:thread:` | Add or update code related to multithreading or concurrency | – |

### `refactor`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| ♻️ | `:recycle:` | Refactor code | – |
| 🏗️ | `:building_construction:` | Make architectural changes | – |
| 🚚 | `:truck:` | Move or rename resources (e.g.: files, paths, routes) | – |
| 🔥 | `:fire:` | Remove code or files | – |
| ⚰️ | `:coffin:` | Remove dead code | – |
| 🗑️ | `:wastebasket:` | Deprecate code that needs to be cleaned up | patch |
| 🏷️ | `:label:` | Add or update types | patch |
| 🔇 | `:mute:` | Remove logs | – |
| 💩 | `:poop:` | Write bad code that needs to be improved | – |
| 🍻 | `:beers:` | Write code drunkenly | – |

### `test`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| ✅ | `:white_check_mark:` | Add, update, or pass tests | – |
| 🧪 | `:test_tube:` | Add a failing test | – |
| 📸 | `:camera_flash:` | Add or update snapshots | – |
| 🤡 | `:clown_face:` | Mock things | – |

### `docs`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| 📝 | `:memo:` | Add or update documentation | – |
| 💡 | `:bulb:` | Add or update comments in source code | – |
| 📄 | `:page_facing_up:` | Add or update license | – |
| 👥 | `:busts_in_silhouette:` | Add or update contributor(s) | – |

### `style`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| 🎨 | `:art:` | Improve structure / format of the code | – |
| 🚨 | `:rotating_light:` | Fix compiler / linter warnings | – |

### `build`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| ⬆️ | `:arrow_up:` | Upgrade dependencies | patch |
| ⬇️ | `:arrow_down:` | Downgrade dependencies | patch |
| 📌 | `:pushpin:` | Pin dependencies to specific versions | patch |
| ➕ | `:heavy_plus_sign:` | Add a dependency | patch |
| ➖ | `:heavy_minus_sign:` | Remove a dependency | patch |
| 📦️ | `:package:` | Add or update compiled files or packages | patch |

### `ci`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| 👷 | `:construction_worker:` | Add or update CI build system | – |
| 💚 | `:green_heart:` | Fix CI Build | – |
| 🚀 | `:rocket:` | Deploy stuff | – |
| 🧱 | `:bricks:` | Infrastructure related changes | – |

### `revert`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| ⏪️ | `:rewind:` | Revert changes | patch |

### `chore`

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| 🔧 | `:wrench:` | Add or update configuration files | patch |
| 🔨 | `:hammer:` | Add or update development scripts | – |
| 🧑‍💻 | `:technologist:` | Improve developer experience | – |
| 🙈 | `:see_no_evil:` | Add or update a .gitignore file | – |
| 🍱 | `:bento:` | Add or update assets | patch |
| 🗃️ | `:card_file_box:` | Perform database related changes | patch |
| 🌱 | `:seedling:` | Add or update seed files | – |
| 🔐 | `:closed_lock_with_key:` | Add or update secrets | – |
| 🔖 | `:bookmark:` | Release / Version tags | – |
| 🎉 | `:tada:` | Begin a project | – |
| 🔀 | `:twisted_rightwards_arrows:` | Merge branches | – |
| 🔊 | `:loud_sound:` | Add or update logs | – |
| 🧐 | `:monocle_face:` | Data exploration/inspection | – |
| 💸 | `:money_with_wings:` | Add sponsorships or money related infrastructure | – |

### Any type

| Emoji | Code | Meaning | SemVer |
|---|---|---|---|
| 💥 | `:boom:` | Introduce breaking changes | major |
| 🚧 | `:construction:` | Work in progress | – |
