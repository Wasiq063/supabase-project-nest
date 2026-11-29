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

## protogo ordering architecture

- Keep plan exploration and demo review public, and gate account and admin pages through a pathless authenticated route. Demo completion stays in the browser tab. Any future transactional flow must use authenticated Supabase functions with account-scoped data.
