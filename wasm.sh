#!/bin/sh

src="./xorshift32.c"
dst="./xorshift32.wasm"
fun="xorshift32"
fun2="u2f"

zig \
	cc \
	-target wasm32-freestanding \
	-nostdlib \
	-O3 \
	-Wl,--strip-all \
	-fno-sanitize=undefined \
	-Wl,--no-entry \
	-Wl,--export="${fun}" \
	-Wl,--export="${fun2}" \
	-o "${dst}" \
	"${src}"
