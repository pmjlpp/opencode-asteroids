---
description: Crea un git worktree en .worktrees/ a partir del argumento
---

Crea un worktree de git.

Argumento: $ARGUMENTS

Reglas (síguelas tal cual):
- Analiza el argumento y deriva un nombre corto y seguro para el worktree en kebab-case (sin espacios, sin acentos, sin caracteres especiales; usa `-` como separador).
- Ejecuta **únicamente** este comando, desde el directorio actual (no hagas `cd`):
  `git worktree add .worktrees/<nombre-derivado>`
- No ejecutes nada más, no cambies de directorio, no hagas acciones adicionales. No borres ni modifiques otros worktrees.
