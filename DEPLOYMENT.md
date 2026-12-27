# Cloudflare Pages

GitHub Actions builds the Rust game and publishes only the contents of `game/` to Cloudflare Pages using Wrangler Direct Upload. The game is public by default. The repository can stay private. Leave GitHub Pages disabled.

## One-time setup

1. In Cloudflare, copy your account ID. Create an API token with **Account → Cloudflare Pages → Edit**, limited to the intended account.
2. In [Actions secrets](https://github.com/gok/dead-letter/settings/secrets/actions), add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Keep both out of source control.
3. The workflow creates or updates the Direct Upload project named `dead-letter`. If that name already belongs to another project in your account, set the repository variable `CLOUDFLARE_PAGES_PROJECT` to a new name before publishing. Use lowercase letters, digits and hyphens. No separate Cloudflare Git integration is needed.
4. Commit the game source at the repository root with `main.rs`, `pier.wgsl`, `build.sh` and the whole `game/` directory. If using a ZIP, extract it before uploading. Keep the bundled font licenses.

## Releases

Push game changes to `main`, or select **Run workflow** on [the deployment workflow](https://github.com/gok/dead-letter/actions/workflows/pages.yml) with branch `main`. Only the deployment job gets the Cloudflare credentials. It runs after the build succeeds.

Open the production URL from the workflow summary. Check that the title appears, tapping the sardines adds one to the inventory, and rotating the screen keeps the item. The production URL can differ from the project name if the default subdomain was taken.
