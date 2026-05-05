//@ts-expect-error
import { readFile } from "node:fs/promises";

/** @typedef {number} State */
/** @typedef {number} RandomNo */

/** @typedef {function(State): [RandomNo, State]} PurePrng */

/**
 * @typedef {object} TestResult
 * @property {readonly number[]} counts
 * @property {readonly number[]} deviations
 * @property {number} expected
 * @property {number} iterations
 * @property {number} finalState
 */

/**
 * @param {PurePrng} prngFn
 * @param {number} initState
 * @param {number} [itMax=1_048_576]
 * @returns {TestResult}
 */
const testPrng = (prngFn, initState, itMax = 1_048_576) => {
	/** @type {number[]} */
	const counts = new Array(16).fill(0);

	/** @type {number} */
	let currState = initState;

	for (let i = 0; i < itMax; i++) {
		const [_, next] = prngFn(currState);
		currState = next;

		/** @type {number} */
		const bktIx = next & 0x0f;

		counts[bktIx]++;
	}

	/** @type {number} */
	const expected = itMax / 16;

	/** @type {number[]} */
	const dev = counts.map((cnt) =>
		Number((((cnt - expected) / expected) * 100).toFixed(2)),
	);

	return Object.freeze({
		counts,
		deviations: dev,
		expected,
		iterations: itMax,
		finalState: currState,
	});
};

/** @type {function(number): [number, number]} */
const xos32js = (state) => {
	/** @type {number} */
	const s0 = state >>> 0;

	/** @type {number} */
	const s1 = 0 === s0 ? 1 : s0;

	const s2 = s1 ^ (s1 << 13);
	const s3 = s2 ^ (s2 >>> 17);
	const s4 = s3 ^ (s3 << 5);

	const next = s4 >>> 0;

	return [s4, next];
};

(async () => {
	/** @type {string} */
	const wasm = "./xorshift32.wasm";

	const pbytes = readFile(wasm);
	const pwasm = pbytes.then(WebAssembly.instantiate);

	const { instance } = await pwasm;
	const { exports } = instance;
	const { xorshift32 } = exports;

	/** @type {boolean} */
	const useJs = false;

	const rslt = testPrng(
		useJs
			? xos32js
			: (state) => {
					const next = xorshift32(state);
					return [next, next];
				},
		299792458,
		1048576,
	);

	console.info(rslt);
})();
