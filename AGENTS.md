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

- Food recognition calls the external FastAPI server directly from `src/lib/api.ts`; extra scalar response details are displayed without synthesizing nutrition values.
- There is no sign-in: profile name and calorie goal are on-device display data in `src/lib/profile.ts`, never used for access control.
- `/` redirects to `/home`; app pages use `AppShell` without an auth gate.
