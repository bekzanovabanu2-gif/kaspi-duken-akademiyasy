<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Academy editor
- Keep content editing in academy components with pure validation and mutations in the editor library so browser storage stays atomic and rules remain testable.
- Treat missing publication flags on legacy modules and materials as published; use shared visibility helpers to hide unpublished modules and their lessons consistently.
- Shared content uses an RLS-filtered snapshot and version-checked transactional database save; preserve legacy browser backups before hydration to prevent lost content.
- Serve stored media through the same-origin endpoint that rechecks current publication, student assignment, or admin role on every request; never expose reusable signed storage URLs to browsers, so revocation takes effect immediately while private storage remains usable.
- Defer auth-dependent calls out of auth change callbacks and hydrate the admin snapshot before mounting the editor to avoid auth locks and incomplete replacement saves.
- Use the official Netlify Vite adapter only when NETLIFY=true, with Nitro disabled there; retain the managed adapter for Lovable preview builds so both environments remain supported.
- Derive the student cookie encryption password from the configured session secret in a server-only helper; this satisfies the session library's minimum key length without exposing or replacing credentials.
- Redact configured credentials from student-portal server errors and return actionable, non-sensitive client messages so diagnostics never disclose secrets.
