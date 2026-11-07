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
- Account identity uses Lovable Cloud Auth, and user-facing profile fields live in owner-scoped `public.profiles`; browser storage is not an authentication source.
- Login and registration share `PhoneAuthForm` with client-only validation and temporary photo previews; they do not call Auth, save credentials, or grant access to protected account data.
