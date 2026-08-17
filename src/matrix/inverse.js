const { memoize } = require('@kmamal/util/function/memoize')

const defineFor = memoize((Matrix) => {
	const _tmp1 = {}
	const _tmp2 = {}

	const {
		__info: { isPrimitive },
		eq: _eq,
		mul: _mul,
		inverse: _inverse,
		fromNumber: _fromNumber,
		_clone,
		_copy,
		_addTo,
		_subTo,
		_mulTo,
		_divTo,
		_negTo,
	} = Matrix.Algebra

	const _ZERO = _fromNumber(0)
	const _ONE = _fromNumber(1)

	const { _gaussianElimination } = require('./gaussian-elimination').defineFor(Matrix)
	const { decomposeCholesky } = require('./decompose-cholesky').defineFor(Matrix)

	const _jordanElimination = isPrimitive
		? (mat, M, N) => {
			for (let row = M - 1; row >= 0; row--) {
				const col = row

				const pivot = mat[row * N + col]

				for (let m = row - 1; m >= 0; m--) {
					const p = mat[m * N + col]
					if (p === _ZERO) { continue }

					const s = p / pivot
					for (let n = col; n < N; n++) {
						mat[m * N + n] -= s * mat[row * N + n]
					}
				}

				mat[row * N + col] = _ONE
				for (let n = col + 1; n < N; n++) {
					mat[row * N + n] /= pivot
				}
			}
		}
		: (mat, M, N) => {
			for (let row = M - 1; row >= 0; row--) {
				const col = row

				const pivot = mat[row * N + col]

				for (let m = row - 1; m >= 0; m--) {
					const p = mat[m * N + col]
					if (_eq(p, _ZERO)) { continue }

					const s = _tmp1
					_divTo(s, p, pivot)
					for (let n = col; n < N; n++) {
						const cell = mat[m * N + n]
						_mulTo(_tmp2, s, mat[row * N + n])
						_subTo(cell, cell, _tmp2)
					}
				}

				for (let n = col + 1; n < N; n++) {
					const cell = mat[row * N + n]
					_divTo(cell, cell, pivot)
				}
				_copy(mat[row * N + col], _ONE)
			}
		}

	const inverse = isPrimitive
		? (mat, M, N) => {
			const { length } = mat
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== N) { throw new Error("not square") }
			const N2 = N * 2

			const augmented = new Array(M * N2)
			for (let m = 0; m < M; m++) {
				for (let n = 0; n < N; n++) {
					augmented[m * N2 + n] = mat[m * N + n]
				}
				for (let n = N; n < N2; n++) {
					augmented[m * N2 + n] = _ZERO
				}
				augmented[m * N2 + N + m] = _ONE
			}

			const success = _gaussianElimination(augmented, M, N2, true)
			if (!success) { throw new Error("singular matrix") }

			_jordanElimination(augmented, M, N2)

			for (let m = 0; m < M; m++) {
				for (let n = 0; n < N; n++) {
					augmented[m * N + n] = augmented[m * N2 + N + n]
				}
			}
			augmented.length = length
			return augmented
		}
		: (mat, M, N) => {
			const { length } = mat
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== N) { throw new Error("not square") }
			const N2 = N * 2

			const augmented = new Array(M * N2)
			for (let m = 0; m < M; m++) {
				for (let n = 0; n < N; n++) {
					augmented[m * N2 + n] = _clone(mat[m * N + n])
				}
				for (let n = N; n < N2; n++) {
					augmented[m * N2 + n] = _clone(_ZERO)
				}
				_copy(augmented[m * N2 + N + m], _ONE)
			}

			const success = _gaussianElimination(augmented, M, N2, true)
			if (!success) { throw new Error("singular matrix") }

			_jordanElimination(augmented, M, N2)

			for (let m = 0; m < M; m++) {
				for (let n = 0; n < N; n++) {
					_copy(augmented[m * N + n], augmented[m * N2 + N + n])
				}
			}
			augmented.length = length
			return augmented
		}

	const inverseViaCholesky = isPrimitive
		? (mat, M, N) => {
			const { length } = mat
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== N) { throw new Error("not square") }

			const { L } = decomposeCholesky(mat, M, N)

			const K = new Array(N * N).fill(_ZERO)
			for (let j = 0; j < N; j++) {
				K[j * N + j] = 1 / L[j * N + j]
				for (let i = j + 1; i < N; i++) {
					let q = L[i * N + j] * K[j * N + j]
					for (let k = j + 1; k < i; k++) {
						q += L[i * N + k] * K[k * N + j]
					}
					K[i * N + j] = -q / L[i * N + i]
				}
			}

			const res = new Array(N * N)
			for (let i = 0; i < N; i++) {
				for (let j = i; j < N; j++) {
					let dot = K[j * N + i] * K[j * N + j]
					for (let k = j + 1; k < N; k++) {
						dot += K[k * N + i] * K[k * N + j]
					}
					res[i * N + j] = dot
					res[j * N + i] = dot
				}
			}

			return res
		}
		: (mat, M, N) => {
			const { length } = mat
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== N) { throw new Error("not square") }

			const { L } = decomposeCholesky(mat, M, N)

			const K = new Array(N * N).fill(_ZERO)
			for (let j = 0; j < N; j++) {
				K[j * N + j] = _inverse(L[j * N + j])
				for (let i = j + 1; i < N; i++) {
					const q = _mul(L[i * N + j], K[j * N + j])
					for (let k = j + 1; k < i; k++) {
						_mulTo(_tmp1, L[i * N + k], K[k * N + j])
						_addTo(q, q, _tmp1)
					}
					_divTo(q, q, L[i * N + i])
					_negTo(q, q)
					K[i * N + j] = q
				}
			}

			const res = new Array(N * N)
			for (let i = 0; i < N; i++) {
				for (let j = i; j < N; j++) {
					const dot = _mul(K[j * N + i], K[j * N + j])
					for (let k = j + 1; k < N; k++) {
						_mulTo(_tmp1, K[k * N + i], K[k * N + j])
						_addTo(dot, dot, _tmp1)
					}
					res[i * N + j] = dot
					res[j * N + i] = i === j ? dot : _clone(dot)
				}
			}

			return res
		}

	return {
		inverse,
		inverseViaCholesky,
	}
})

module.exports = { defineFor }
