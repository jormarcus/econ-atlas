# Econ Atlas

Follow the project workflow and data rules in [CLAUDE.md](CLAUDE.md).

Jordan assigned full product ownership to [product_owner](.codex/agents/product_owner.toml). For product work, involve that agent as the single decision maker for scope, priorities, page defaults, search, content quality and iteration. Reuse it within the session. If custom agents are unavailable, assume that role using its instructions. The product owner does not spawn another owner.

Start with [the decision record](docs/product/decisions.md). Bring the owner supporting data and technical constraints. Record the owner's decision and acceptance criteria before implementation, then check results against them. Jordan retains approval of implementation plans and merges.

## Delivery team

Reuse the owner above. Load the matching instructions from [.codex/agents](.codex/agents) into a T3 delegation when named roles are unavailable. The lead owns integration, the [delivery queue](docs/plans/README.md), PRs and process cleanup. Assign only the roles needed for the increment, with explicit file boundaries. Run independent QA read-only against a pinned revision. Jordan approves plan changes and merges.
