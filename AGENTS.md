# Orrbi Project Rules

All LLMs and coding agents working in this repository MUST follow the rules in `.agents/rules/`:

- `.agents/rules/architecture-and-data-flow.md` — Mandatory Entity → Mapper → Store → UI order, existing parse/formatter helpers, `mapperGenericDropdownOption` for catalogs/roles/statuses, `useApiResult` in Pinia stores, and `docs/api/*.md` compliance.
- `.agents/rules/code-style-and-ui.md` — Strictly zero comments in code, Tailwind CSS v4 brand palette (`#003a99`, `#00b2e3`, `#f8f8f8`, `#ffffff`, `#969696`), Nuxt auto-imports, and build verification.
- `.agents/rules/graphify.md` — Query `graphify-out/` for codebase questions and run `graphify update .` after code changes.
- `docs/frontend-plans/CONTEXTO-LLM.md` — Full project context, implemented phases (01–22), UI/UX conventions, security/hierarchy rules, and known gotchas for seamless onboarding across sessions.
