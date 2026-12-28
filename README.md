# Dead Letter — Pier 13

Play at https://gok.github.io/dead-letter/ . Tap to fly, follow the arrows between three locations, and explore the skies for lost stamps. Select an item and then its target to use it. The eye reveals hotspots and the help menu offers two levels of hints.

Run the included build with `python3 -m http.server 3000 -d game` and visit http://localhost:3000. Use localhost or HTTPS for WebGPU. Without an adapter the game uses a lighter Canvas animation. Reduced motion uses a still background. game/sprites.js animates Pip’s vector artwork, drifting embers and lighthouse beam.

To rebuild, install Rust with rustup, run `rustup target add wasm32-unknown-unknown`, then `sh build.sh`. No crates or package manager needed.

main.rs contains the story, inventory, puzzle state and frame entry point. pier.wgsl provides the water and lighting effects. game/bridge.js binds browser input, HTML controls and WebGPU to Wasm. Fraunces and Nunito are licensed under the SIL OFL.
