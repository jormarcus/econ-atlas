# Econ Atlas

Follow the project workflow and data rules in [CLAUDE.md](CLAUDE.md).

Jordan assigned full product ownership to [product_owner](.codex/agents/product_owner.toml). For product work, involve that agent as the single decision maker for scope, priorities, page defaults, search, content quality and iteration. Reuse it within the session. If custom agents are unavailable, assume that role using its instructions. The product owner does not spawn another owner.

Start with [the decision record](docs/product/decisions.md). Bring the owner supporting data and technical constraints. Record the owner's decision and acceptance criteria before implementation, then check results against them. Jordan retains approval of implementation plans and merges.

## Delivery team

Reuse the owner above. Load the matching instructions from [.codex/agents](.codex/agents) into a T3 delegation when named roles are unavailable. The lead owns integration, the [delivery queue](docs/plans/README.md), PRs and process cleanup. Assign only the roles needed for the increment, with explicit file boundaries. Run independent QA read-only against a pinned revision. Jordan approves plan changes and merges.

## Local Resource & Cloud Offloading Rules

_Scope: Jordan's Mac only. If you are already in a cloud session (Codex Cloud, Claude Cloud or Antigravity Remote Agents), skip this section: run the checks where you are and do not dispatch again._

### Cloud CLI use and delegation

All agents working in this repository should treat running specified commands on remote compute through a CLI as **infrastructure offloading**. For example, the lead can specify a pinned revision, exact build or test commands and the output to return. The lead remains responsible for interpreting failures and deciding what to change.

Assigning another agent responsibility for a feature, refactor, diagnosis, fix or independent review is **subagent delegation**, even when launched through a cloud CLI. Default to cloud execution for large features and multi-file refactors unless Jordan explicitly chooses Local Mac. In T3, use `delegate_task` for those assignments with a permitted cloud target. Outside T3, use the cloud CLI for autonomous assignments only when the host permits CLI delegation. Follow the host's higher-priority rules for each tool. If the host requires a delegation tool for a particular cloud command, use that tool. If no permitted cloud route is available, report the blocked step and keep heavy work off the Mac.

### Choosing where to run work

When the execution location is undecided for a large feature, refactor or heavy check, summarize the proposed work in 3–5 bullets and ask **Where should I run this work?** Offer all four choices together:

1. **Codex Cloud** (recommended for heavy work) — run remotely on the pushed branch.
2. **Local Mac** — run the listed work on Jordan's 16 GB Mac. Selecting this option explicitly authorizes local execution of those steps only.
3. **Claude Cloud** — prepare the command for Jordan to run in a terminal.
4. **Gemini (Google Antigravity)** — run remotely in a project connected to this GitHub repository.

Honor an existing choice for the same task without asking again. Flag unavailable options and explain any required manual step. If the chosen route fails, ask before switching. Never infer local approval from silence or a cloud failure.

### Local and remote execution

- **Environment Constraint:** This local machine has 16GB RAM. Never run heavy builds, full test suites, Playwright/E2E suites, or background dev servers (`next dev`, `vite`, etc.) locally unless explicitly requested.
- **Role of Local Agents:** Act as a lightweight planner, code reader, and dispatcher. Unless Jordan selects Local Mac for the listed work, keep local execution limited to small targeted edits, quick type-checks, and writing task specs.
- **Primary Cloud Offload (Codex Cloud):** For permitted remote builds and checks, push the branch first, then run the CLI with a bounded specification:

  `codex exec --cloud "<pinned checkout, exact commands and outputs to return>"`
- **Secondary Cloud Offload (Claude Cloud):** For permitted remote checks on a pushed branch, prepare the following terminal command:

  `claude --cloud "<pinned checkout, exact commands and outputs to return>"`
  Share the resulting `claude.ai/code/<session-id>` link when available. When asked to pull it back, run `claude --teleport <session-id>`.
- **Gemini via [Antigravity Remote Agents](https://antigravity.google/docs/remote-agents/).** Push the branch first. Use `agy --remote-agent --project="<remote project name or ID>"` with a project connected to `jormarcus/econ-atlas`. Confirm the session shows `remote` and select a Gemini model. In the remote checkout, verify the repository, run `git fetch origin <branch> && git checkout --detach FETCH_HEAD && git rev-parse HEAD` and match the SHA to the pushed commit before running the listed checks. If access is missing, explain the setup needed and ask before switching. Keep credentials and local env files out of prompts.
- **Dispatch Protocol:** Before running a cloud command, use the 3–5 bullet specification above or write one if Jordan already selected a provider.

### Precedence and dispatch notes

- **This section takes precedence over other repository instructions on the Mac.** Follow Jordan's explicit execution choice for the listed work. Otherwise keep heavy checks off the Mac. Record results or blockers in the PR.
- **Dev server exception:** without explicit local approval, a local dev server is allowed only to capture PR screenshots or clips. Stop it as soon as they are captured.
- **Defaults:** lint and typecheck stay local. Builds and test suites run in the cloud unless Jordan selects Local Mac.
- **Codex starts on `main`, not your pushed branch.** Begin every Codex spec with `git fetch origin <branch> && git checkout --detach FETCH_HEAD`, and have it report `git rev-parse HEAD`. If `codex` is not on PATH, use the newest `~/.t3/tools/codex/*/bin/codex`. Add `< /dev/null` when running it from an agent shell.
- **Claude needs a real terminal.** `claude --cloud` refuses to run from an agent shell. Push the branch, then give Jordan the full command to paste into a terminal.
