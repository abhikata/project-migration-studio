<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- The Aegis app UI lives in src/aegis (ported SPA, rendered client-only from src/routes/index.tsx) and its API is one catch-all server route src/routes/api/$.ts dispatching to src/server/aegis-api.ts — keeps original /api/* paths so client fetch calls stay unchanged.
- Aegis mounts only after account consent and uses account-keyed Cloud state for user observations; never initialize participant observations from mock history, because demo rows invalidate research data.
- Research export functions verify a protected user_roles row before privileged reads, include only nonwithdrawn study opt-ins, and use per-collection field allowlists with relative dates and opt-in exact dates; free text is not safely de-identified automatically.
- The versioned Aegis balance heuristic lives in a shared tested function and records boundary input; it must not be described as validated Laurent PRS.
- StudyGate resolves immutable database-assigned study arms before mounting the dashboard; Group A uses a separate non-AI slider screen and data policies restrict it to check-ins, including after withdrawal to avoid crossover.
- Home-screen support is manifest-only; do not add offline caches or service workers without an explicit offline request.
- The legacy same-origin API bridge attaches the current account bearer from AccountGate and validates identity plus study arm in dispatch, so Group A cannot invoke full-feature APIs by bypassing the screen.
