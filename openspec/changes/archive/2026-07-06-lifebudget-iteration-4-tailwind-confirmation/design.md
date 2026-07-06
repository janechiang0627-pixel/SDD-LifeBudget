## Context

LifeBudget already has working budgeting, persistence, and analytics. The remaining gap is presentation quality and accidental destructive actions. This iteration focuses on perceived polish and guardrails rather than new business behavior.

## Goals / Non-Goals

**Goals:**
- Refresh the UI with Tailwind utility classes loaded from CDN.
- Make the warning and overspend states immediately recognizable.
- Require explicit confirmation for monthly budget changes and clear-data actions.
- Preserve the existing data and calculation logic.

**Non-Goals:**
- Reworking the underlying store shape or business rules.
- Introducing a Tailwind build toolchain or component library.
- Adding new financial calculations or new persistence semantics.

## Decisions

- Load Tailwind via CDN rather than a local build pipeline.
  - Rationale: the requirement explicitly favors simplicity and avoids adding compile-time CSS tooling.
  - Alternative considered: install Tailwind as a build dependency.
  - Why not: that would add more setup than needed for a cosmetic iteration.

- Keep the current Vue application architecture and restyle the existing views.
  - Rationale: the user-facing changes are visual and interaction-based, not structural.
  - Alternative considered: rewrite the view layer.
  - Why not: unnecessary risk for a UI-only iteration.

- Use `window.confirm()` for confirmation dialogs.
  - Rationale: the requirement prefers a simple browser-native confirmation.
  - Alternative considered: custom modal dialog.
  - Why not: custom modal adds complexity and state without improving the functional requirement.

- Gate only the two risky actions behind confirmation.
  - Rationale: budget updates and month clearing are the only operations that overwrite or destroy meaningful user data.
  - Alternative considered: confirm every mutating action.
  - Why not: that would add friction without clear benefit.

- Encode warning states directly in the Tailwind class choices.
  - Rationale: the UI should communicate risk without relying only on text.
  - Alternative considered: keep the existing neutral card styling.
  - Why not: it is less discoverable and weaker at signaling urgency.

## Risks / Trade-offs

- [Risk] CDN availability could affect local styling -> [Mitigation] Keep Tailwind CDN reference minimal and accept that the app is dev-first for this iteration.
- [Risk] `window.confirm()` is basic and not branded -> [Mitigation] Accept the browser-native prompt for this iteration to keep the implementation simple.
- [Risk] Tailwind classes can become verbose in Vue templates -> [Mitigation] Limit structural complexity and keep the class usage focused on the main shell.
- [Risk] Confirmation dialogs could frustrate repeated edits -> [Mitigation] Restrict confirmation only to overwrite/reset actions, not routine expense CRUD.
