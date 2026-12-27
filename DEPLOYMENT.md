# GitHub Pages

1. In [Settings → Pages](https://github.com/gok/dead-letter/settings/pages), choose **GitHub Actions** under **Build and deployment → Source**. Private personal repositories require a GitHub plan that supports Pages, such as GitHub Pro. The published site is public even though the source repository is private.
2. [Upload the game](https://github.com/gok/dead-letter/upload/main) to the root of `main`. You can upload the original `Dead-Letter.zip` directly. For development, commit the extracted `game/` folder, `main.rs`, `pier.wgsl` and `build.sh` instead. The workflow prefers extracted source when `main.rs` is present.
3. Check [the Pages workflow](https://github.com/gok/dead-letter/actions/workflows/pages.yml). Game changes on `main` trigger a build. To retry after a settings change, select **Run workflow** on `main`.

The build compiles Rust to WebAssembly, checks the game assets, and uploads only the contents of `game/`. The deployment job uses GitHub's built-in Pages credentials. No external API tokens are needed.

After deployment, use the URL in the deployment job or open [Dead Letter](https://gok.github.io/dead-letter/). Tap the sardines and rotate the device to check that the inventory persists.
