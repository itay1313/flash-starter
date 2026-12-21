# Claude Code in this project

<!-- flash:generated:start -->
@AGENTS.md

## Claude Code

- A hook in `.claude/settings.json` runs `flash check` on every file you write or edit. When it reports a finding, fix it in the same turn with the suggested token or component.
- Skills: `/compose-page` composes a page from the Genome's world, `/review-design` critiques and improves one that exists, `/new-section` builds one band from Genome components.
- Flash's MCP is not set up: this project uses the built-in Genome. After `pnpm flash pull --genome <id>`, the Flash connector or `npx @flashdsm/genome` serves the same Genome live.
<!-- flash:generated:end -->

## Notes from the team

Add your own guidance here. `pnpm flash generate` keeps everything outside the generated block.
