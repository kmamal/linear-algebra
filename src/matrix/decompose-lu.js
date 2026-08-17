const { memoize } = require('@kmamal/util/function/memoize')
const { create } = require('@kmamal/util/array/create')
const { swap } = require('@kmamal/util/array/swap')

const swap$$$ = swap.$$$

const defineFor = memoize((Matrix) => {
	const _tmp1 = {}
	const _tmpMat = []

	const {
		identity,
		transpose,
	} = Matrix

	const transposeTo = transpose.to

	const {
		__info: { isPrimitive },
		eq: _eq,
		mul: _mul,
		div: _div,
		fromNumber: _fromNumber,
		_clone,
		_copy,
		_addTo,
		_subTo,
		_mulTo,
	} = Matrix.Algebra

	const _ZERO = _fromNumber(0)

	const _testDecomposeLengths = (mat, M, N) => {
		const { length } = mat
		if (M * N !== length) { throw new Error(`bad length: expected ${M * N}, got ${length}`) }
	}

	const decomposeLU = isPrimitive
		? (mat, M, N) => {
			_testDecomposeLengths(mat, M, N)

			const upper = Array.from(mat)
			const lower = identity(M)
			const swaps = create(M, (i) => i)
			let numSwaps = 0

			let maxAbs = 0
			for (let i = 0; i < upper.length; i++) {
				const a = Math.abs(upper[i])
				if (a > maxAbs) { maxAbs = a }
			}
			const tolerance = maxAbs * Math.max(M, N) * Number.EPSILON

			let row = 0
			let col = 0
			while (row < M && col < N) {
				let pivotRow = row
				let pivotAbs = Math.abs(upper[row * N + col])
				for (let m = row + 1; m < M; m++) {
					const p = Math.abs(upper[m * N + col])
					if (p > pivotAbs) {
						pivotAbs = p
						pivotRow = m
					}
				}

				if (pivotAbs <= tolerance) {
					for (let m = row; m < M; m++) {
						upper[m * N + col] = _ZERO
					}
					col++
					continue
				}

				if (pivotRow !== row) {
					for (let n = 0; n < row; n++) {
						swap$$$(lower, row * M + n, pivotRow * M + n)
					}
					for (let n = col; n < N; n++) {
						swap$$$(upper, row * N + n, pivotRow * N + n)
					}
					swap$$$(swaps, row, pivotRow)
					numSwaps++
				}

				const pivot = upper[row * N + col]
				for (let m = row + 1; m < M; m++) {
					const q = upper[m * N + col]
					if (q === _ZERO) { continue }

					const s = q / pivot
					upper[m * N + col] = _ZERO
					for (let n = col + 1; n < N; n++) {
						upper[m * N + n] -= s * upper[row * N + n]
					}
					lower[m * M + row] = s
				}

				row++
				col++
			}

			return {
				U: upper,
				L: lower,
				swaps,
				numSwaps,
				rank: row,
			}
		}
		: (mat, M, N) => {
			_testDecomposeLengths(mat, M, N)

			const upper = Array.from(mat, _clone)
			const lower = identity(M)
			const swaps = create(M, (i) => i)
			let numSwaps = 0

			let row = 0
			let col = 0
			while (row < M && col < N) {
				let pivot = upper[row * N + col]
				if (_eq(pivot, _ZERO)) {
					for (let m = row + 1; m < M; m++) {
						const p = upper[m * N + col]
						if (_eq(p, _ZERO)) { continue }

						pivot = p
						for (let n = 0; n < row; n++) {
							swap$$$(lower, row * M + n, m * M + n)
						}
						for (let n = col; n < N; n++) {
							swap$$$(upper, row * N + n, m * N + n)
						}
						swap$$$(swaps, row, m)
						numSwaps++

						break
					}

					if (_eq(pivot, _ZERO)) {
						col++
						continue
					}
				}

				for (let m = row + 1; m < M; m++) {
					const q = upper[m * N + col]
					if (_eq(q, _ZERO)) { continue }

					const s = _div(q, pivot)
					_copy(upper[m * N + col], _ZERO)
					for (let n = col + 1; n < N; n++) {
						const cell = upper[m * N + n]
						_mulTo(_tmp1, s, upper[row * N + n])
						_subTo(cell, cell, _tmp1)
					}
					lower[m * M + row] = s
				}

				row++
				col++
			}

			return {
				U: upper,
				L: lower,
				swaps,
				numSwaps,
				rank: row,
			}
		}


	const _testRecoverLengths = (L, U, swaps, M, N) => {
		if (M * M !== L.length) { throw new Error(`bad L length: expected ${M * M}, got ${L.length}`) }
		if (M * N !== U.length) { throw new Error(`bad U length: expected ${M * N}, got ${U.length}`) }
		if (M !== swaps.length) { throw new Error(`bad swaps length: expected ${M}, got ${swaps.length}`) }
	}

	const recoverOriginalFromLUTo = isPrimitive
		? (dst, { L, U, swaps }, M, N) => {
			_testRecoverLengths(L, U, swaps, M, N)

			dst.length = M * N
			const Ut = transposeTo(_tmpMat, U, M, N)

			for (let m = 0; m < M; m++) {
				const pm = swaps[m]
				for (let n = 0; n < N; n++) {
					let dot = L[m * M] * Ut[n * M]
					const mnMax = Math.min(m, n) + 1
					for (let i = 1; i < mnMax; i++) {
						dot += L[m * M + i] * Ut[n * M + i]
					}
					dst[pm * N + n] = dot
				}
			}

			return dst
		}
		: (dst, { L, U, swaps }, M, N) => {
			_testRecoverLengths(L, U, swaps, M, N)

			dst.length = M * N

			for (let m = 0; m < M; m++) {
				const pm = swaps[m]
				for (let n = 0; n < N; n++) {
					let cell = dst[pm * N + n]
					if (cell === undefined) {
						cell = _mul(L[m * M], U[n])
						dst[pm * N + n] = cell
					}
					else {
						_mulTo(cell, L[m * M], U[n])
					}

					const mnMax = Math.min(m, n) + 1
					for (let i = 1; i < mnMax; i++) {
						_mulTo(_tmp1, L[m * M + i], U[i * N + n])
						_addTo(cell, cell, _tmp1)
					}
				}
			}

			return dst
		}

	const recoverOriginalFromLU = (lu, M, N) =>
		recoverOriginalFromLUTo(new Array(M * N), lu, M, N)

	recoverOriginalFromLU.to = recoverOriginalFromLUTo


	return {
		decomposeLU,
		recoverOriginalFromLU,
	}
})

module.exports = { defineFor }
