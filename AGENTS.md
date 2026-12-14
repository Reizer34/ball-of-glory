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

- Country selectors use a bundled Spanish ISO catalog and emoji flags, keeping suggestions available without network requests; stored simulation values remain country-name strings for compatibility.
- Render country flags through CountryFlag; British subdivision flags use image assets because subdivision emoji rendering varies across devices.
- National simulations keep the existing podium fields and store additional team/position results separately; shared placement helpers drive round labels and validation so editing, histories and points stay consistent.
- Official editions remain immutable shared data; private edits load their existing fields and replace matching years through a shared merge helper, preventing double-counting historical editions.
- Champion badges derive from the same merged tournament history as country results; a shared format classifier distinguishes league titles, two-leg finals and simulations without inferring unrecorded scores.
- All simulation inclusion switches use the shared persistent hook so navigation and reloads preserve a consistent choice.
- Initial auth reads cannot override newer auth events or update an unmounted provider, preventing stale session flicker without suppressing genuine sign-out.
- Google recovery retries managed OAuth with account selection and confirms a session before navigation; it never clears user storage or claims to resume hosted Cloud, preserving drafts and keeping infrastructure controls out of the public app.
- Simulation drafts use validated, account-scoped browser storage and restore only after authentication; form values and edit identity recover together after reloads without crossing accounts.
- Team names pass through canonicalTeam, which maps successors, accents and catalog aliases to the official data spelling, so simulations and official results share one table row.
- Match views list only the user's own matches (official finals are no longer merged in); replays are a flag on a match of the same round so the replayed result decides the tie; two-legged ties store leg 1/2 on each match and are resolved by aggregate (second-leg penalties) in the shared decided() helper; and an optional second group stage is stored beside the first one in the setup.
- Reads of user tables that can exceed 1000 rows (e.g. tournament_matches) must page with .range(); the API silently caps responses at 1000 rows.
