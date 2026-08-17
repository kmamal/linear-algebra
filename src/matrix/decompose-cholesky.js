const { memoize } = require('@kmamal/util/function/memoize')

const defineFor = memoize((Matrix) => {
	const _tmp1 = {}

	const {
		__info: { isPrimitive },
		lte: _lte,
		mul: _mul,
		sqrt: _sqrt,
		fromNumber: _fromNumber,
		_clone,
		_copy,
		_addTo,
		_subTo,
		_mulTo,
		_divTo,
	} = Matrix.Algebra

	const _ZERO = _fromNumber(0)

	const _testDecomposeLengths = (mat, M, N) => {
		const { length } = mat
		if (M * N !== length) { throw new Error(`bad length: expected ${M * N}, got ${length}`) }
		if (M !== N) { throw new Error("not square") }
	}

	// Reads only the lower triangle of `mat`; the matrix is assumed symmetric.
	const decomposeCholesky = isPrimitive
		? (mat, M, N) => {
			_testDecomposeLengths(mat, M, N)

			const L = new Array(N * N).fill(_ZERO)

			for (let j = 0; j < N; j++) {
				let d = mat[j * N + j]
				for (let k = 0; k < j; k++) {
					d -= L[j * N + k] ** 2
				}
				if (d <= 0) { throw new Error("not positive definite") }

				const diag = Math.sqrt(d)
				L[j * N + j] = diag

				for (let i = j + 1; i < N; i++) {
					let q = mat[i * N + j]
					for (let k = 0; k < j; k++) {
						q -= L[i * N + k] * L[j * N + k]
					}
					L[i * N + j] = q / diag
				}
			}

			return { L }
		}
		: (mat, M, N) => {
			_testDecomposeLengths(mat, M, N)

			const L = new Array(N * N).fill(_ZERO)

			for (let j = 0; j < N; j++) {
				const d = _clone(mat[j * N + j])
				for (let k = 0; k < j; k++) {
					const cell = L[j * N + k]
					_mulTo(_tmp1, cell, cell)
					_subTo(d, d, _tmp1)
				}
				if (_lte(d, _ZERO)) { throw new Error("not positive definite") }

				const diag = _sqrt(d)
				L[j * N + j] = diag

				for (let i = j + 1; i < N; i++) {
					const q = _clone(mat[i * N + j])
					for (let k = 0; k < j; k++) {
						_mulTo(_tmp1, L[i * N + k], L[j * N + k])
						_subTo(q, q, _tmp1)
					}
					_divTo(q, q, diag)
					L[i * N + j] = q
				}
			}

			return { L }
		}


	const _testRecoverLengths = (L, N) => {
		if (N * N !== L.length) { throw new Error(`bad L length: expected ${N * N}, got ${L.length}`) }
	}

	const recoverOriginalFromCholeskyTo = isPrimitive
		? (dst, { L }, N) => {
			_testRecoverLengths(L, N)

			dst.length = N * N

			for (let i = 0; i < N; i++) {
				for (let j = 0; j <= i; j++) {
					let dot = L[i * N] * L[j * N]
					for (let k = 1; k <= j; k++) {
						dot += L[i * N + k] * L[j * N + k]
					}
					dst[i * N + j] = dot
					dst[j * N + i] = dot
				}
			}

			return dst
		}
		: (dst, { L }, N) => {
			_testRecoverLengths(L, N)

			dst.length = N * N

			for (let i = 0; i < N; i++) {
				for (let j = 0; j <= i; j++) {
					let cell = dst[i * N + j]
					if (cell === undefined) {
						cell = _mul(L[i * N], L[j * N])
						dst[i * N + j] = cell
					}
					else {
						_mulTo(cell, L[i * N], L[j * N])
					}

					for (let k = 1; k <= j; k++) {
						_mulTo(_tmp1, L[i * N + k], L[j * N + k])
						_addTo(cell, cell, _tmp1)
					}

					if (i !== j) {
						const mirror = dst[j * N + i]
						if (mirror === undefined) {
							dst[j * N + i] = _clone(cell)
						}
						else {
							_copy(mirror, cell)
						}
					}
				}
			}

			return dst
		}

	const recoverOriginalFromCholesky = (cholesky, N) =>
		recoverOriginalFromCholeskyTo(new Array(N * N), cholesky, N)

	recoverOriginalFromCholesky.to = recoverOriginalFromCholeskyTo


	return {
		decomposeCholesky,
		recoverOriginalFromCholesky,
	}
})

module.exports = { defineFor }
