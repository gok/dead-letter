#!/bin/sh
set -eu
if [ -x scratch/cargo/bin/rustc ]; then
 export RUSTUP_HOME=$PWD/scratch/rust CARGO_HOME=$PWD/scratch/cargo PATH=$PWD/scratch/cargo/bin:$PATH
fi
rustc --edition=2021 --target wasm32-unknown-unknown --crate-type=cdylib -O -C strip=symbols main.rs -o game/story.wasm
