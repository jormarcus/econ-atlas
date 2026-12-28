# Econ Atlas

Follow the project workflow and data rules in [CLAUDE.md](CLAUDE.md).

Jordan assigned full product ownership to [product_owner](.codex/agents/product_owner.toml). For product work, involve that agent as the single decision maker for scope, priorities, page defaults, search, content quality and iteration. Reuse it within the session. If custom agents are unavailable, assume that role using its instructions. The product owner does not spawn another owner.

Start with [the decision record](docs/product/decisions.md). Bring the owner supporting data and technical constraints. Record the owner's decision and acceptance criteria before implementation, then check results against them. Jordan retains approval of implementation plans and merges.

## Delivery team

Reuse the owner above. Load the matching instructions from [.codex/agents](.codex/agents) into a T3 delegation when named roles are unavailable. The lead owns integration, the [delivery queue](docs/plans/README.md), PRs and process cleanup. Assign only the roles needed for the increment, with explicit file boundaries. Run independent QA read-only against a pinned revision. Jordan approves plan changes and merges.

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

### Precedence and dispatch notes

- **This section wins on the Mac.** Where another rule in this repo asks for a heavy check locally, run that check in a cloud session on the pushed branch and put its output in the PR. If the cloud cannot run it, say so in the PR and ask Jordan; do not fall back to running it locally.
- **Dev server exception:** a local dev server is allowed only to capture PR screenshots or clips. Stop it as soon as they are captured.
- **Here that means:** lint and typecheck stay local. Builds and test suites run in the cloud.
- **Codex starts on `main`, not your pushed branch.** Begin every Codex spec with `git fetch origin <branch> && git checkout --detach FETCH_HEAD`, and have it report `git rev-parse HEAD`. If `codex` is not on PATH, use the newest `~/.t3/tools/codex/*/bin/codex`. Add `< /dev/null` when running it from an agent shell.
- **Claude needs a real terminal.** `claude --cloud` refuses to run from an agent shell. Push the branch, then give Jordan the full command to paste into a terminal.
