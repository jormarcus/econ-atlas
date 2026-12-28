# Econ Atlas

Follow the project workflow and data rules in [CLAUDE.md](CLAUDE.md).

Jordan assigned full product ownership to [product_owner](.codex/agents/product_owner.toml). For product work, involve that agent as the single decision maker for scope, priorities, page defaults, search, content quality and iteration. Reuse it within the session. If custom agents are unavailable, assume that role using its instructions. The product owner does not spawn another owner.

Start with [the decision record](docs/product/decisions.md). Bring the owner supporting data and technical constraints. Record the owner's decision and acceptance criteria before implementation, then check results against them. Jordan retains approval of implementation plans and merges.

## Local Resource & Cloud Offloading Rules

_Scope: Jordan's Mac only. If you are already in a cloud session (`CLAUDE_CODE_REMOTE=true`, or Codex Cloud), skip this section: run the checks where you are and do not dispatch again._

- **Environment Constraint:** This local machine has 16GB RAM. Never run heavy builds, full test suites, Playwright/E2E suites, or background dev servers (`next dev`, `vite`, etc.) locally unless explicitly requested.
- **Role of Local Agents:** Act as a lightweight planner, code reader, and dispatcher. Keep local execution limited to small targeted edits, quick type-checks, and writing task specs.
- **Primary Cloud Offload (Codex Cloud):** For large features, multi-file refactors, or heavy test runs, ensure local changes are pushed to git, then dispatch via CLI:

  `codex exec --cloud "<self-contained spec with file paths and verification steps>"`
- **Secondary Cloud Offload (Claude Cloud):** For parallel refactors or isolated debugging tasks, ensure the branch is pushed, then dispatch via CLI:

  `claude --cloud "<self-contained spec>"`
  Output the resulting `claude.ai/code/<session-id>` link. When asked to pull it back, run `claude --teleport <session-id>`.
- **Dispatch Protocol:** Before running a cloud command, write a concise 3–5 bullet specification and confirm whether to send it to `codex` or `claude` if not already specified.
