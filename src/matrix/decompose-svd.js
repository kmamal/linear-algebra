const { memoize } = require('@kmamal/util/function/memoize')
const { create } = require('@kmamal/util/array/create')
const { swap } = require('@kmamal/util/array/swap')

const swap$$$ = swap.$$$

const defineFor = memoize((Matrix) => {
	const _tmp1 = {}
	const _tmp2 = {}

	const {
		mulMatMat,
		transpose,
	} = Matrix

	const {
		__info: { isPrimitive },
		roundTo: _roundToBits,
		eq: _eq,
		lt: _lt,
		lte: _lte,
		gt: _gt,
		mul: _mul,
		sub: _sub,
		div: _div,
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
	const _ONE = _fromNumber(1)

	// Exact algebras (e.g. rationals) grow without bound through the Jacobi
	// rotations, so round intermediates back down when the algebra supports it.
	const _PRECISION_BITS = 128
	const _round = _roundToBits
		? (x) => _roundToBits(x, _PRECISION_BITS)
		: (x) => x

	const Vector = require('../vector').defineFor(Matrix.Algebra)

	const _decomposeSVDPrimitive = (mat, M, N) => {
		const columnsOfUS = create(N, () => new Array(M))
		const squaredNorms = new Array(N).fill(0)
		let frobeniusNormSquared = 0
		for (let m = 0; m < M; m++) {
			for (let n = 0; n < N; n++) {
				const x = mat[m * N + n]
				columnsOfUS[n][m] = x
				squaredNorms[n] += x * x
				frobeniusNormSquared += x * x
			}
		}
		const rowsOfVt = create(N, (i) => Vector.unit(N, i))

		const toleranceSquared = 64 * M * Number.EPSILON * Number.EPSILON

		const zeroTolerance = toleranceSquared * frobeniusNormSquared

		let rank = N
		let sweepsLeft = 100
		for (;;) {
			if (sweepsLeft-- === 0) { throw new Error("did not converge") }
			let didRotate = false

			for (let i = 0; i < rank - 1; i++) {
				let largest = i
				for (let j = i + 1; j < rank; j++) {
					if (squaredNorms[j] > squaredNorms[largest]) { largest = j }
				}

				if (squaredNorms[largest] <= zeroTolerance) {
					rank = i
					break
				}

				if (largest !== i) {
					swap$$$(columnsOfUS, i, largest)
					swap$$$(squaredNorms, i, largest)
					swap$$$(rowsOfVt, i, largest)
				}

				for (let j = i + 1; j < rank; j++) {
					if (squaredNorms[j] <= zeroTolerance) { continue }

					const dot = Vector.dot(columnsOfUS[i], columnsOfUS[j])

					if (dot * dot < toleranceSquared * squaredNorms[i] * squaredNorms[j]) {
						continue
					}

					const b = (squaredNorms[i] - squaredNorms[j]) / (2 * dot)
					const t = b === 0 ? 1
						: Math.sign(b) / (Math.abs(b) + Math.sqrt(1 + b * b))
					const c = 1 / Math.sqrt(1 + t * t)
					const s = c * t

					squaredNorms[i] = 0
					squaredNorms[j] = 0
					for (let k = 0; k < M; k++) {
						const xi = c * columnsOfUS[i][k] + s * columnsOfUS[j][k]
						const xj = c * columnsOfUS[j][k] - s * columnsOfUS[i][k]
						columnsOfUS[i][k] = xi
						columnsOfUS[j][k] = xj
						squaredNorms[i] += xi * xi
						squaredNorms[j] += xj * xj
					}
					for (let k = 0; k < N; k++) {
						const yi = c * rowsOfVt[i][k] + s * rowsOfVt[j][k]
						const yj = c * rowsOfVt[j][k] - s * rowsOfVt[i][k]
						rowsOfVt[i][k] = yi
						rowsOfVt[j][k] = yj
					}

					if (squaredNorms[i] < squaredNorms[j]) {
						swap$$$(columnsOfUS, i, j)
						swap$$$(squaredNorms, i, j)
						swap$$$(rowsOfVt, i, j)
					}

					didRotate = true
				}
			}

			if (!didRotate) { break }
		}

		while (rank > 0 && squaredNorms[rank - 1] <= zeroTolerance) { rank-- }

		const U = new Array(M * rank)
		const singularValues = new Array(rank)
		const Vt = new Array(rank * N)

		for (let r = 0; r < rank; r++) {
			for (let n = 0; n < N; n++) {
				Vt[r * N + n] = rowsOfVt[r][n]
			}

			const norm = Math.sqrt(squaredNorms[r])
			singularValues[r] = norm

			for (let m = 0; m < M; m++) {
				U[m * rank + r] = columnsOfUS[r][m] / norm
			}
		}

		return { U, singularValues, Vt }
	}

	const _decomposeSVDGeneric = (mat, M, N) => {
		const columnsOfUS = create(N, () => new Array(M))
		const squaredNorms = create(N, () => _clone(_ZERO))
		const frobeniusNormSquared = _clone(_ZERO)
		for (let m = 0; m < M; m++) {
			for (let n = 0; n < N; n++) {
				const x = mat[m * N + n]
				columnsOfUS[n][m] = _clone(x)
				_mulTo(_tmp1, x, x)
				_addTo(squaredNorms[n], squaredNorms[n], _tmp1)
				_addTo(frobeniusNormSquared, frobeniusNormSquared, _tmp1)
			}
		}
		const rowsOfVt = create(N, (i) => Vector.unit(N, i))

		const toleranceSquared = _fromNumber(64 * M * Number.EPSILON * Number.EPSILON)

		const zeroTolerance = _mul(toleranceSquared, frobeniusNormSquared)

		let rank = N
		let sweepsLeft = 100
		for (;;) {
			if (sweepsLeft-- === 0) { throw new Error("did not converge") }
			let didRotate = false

			for (let i = 0; i < rank - 1; i++) {
				let largest = i
				for (let j = i + 1; j < rank; j++) {
					if (_gt(squaredNorms[j], squaredNorms[largest])) { largest = j }
				}

				if (_lte(squaredNorms[largest], zeroTolerance)) {
					rank = i
					break
				}

				if (largest !== i) {
					swap$$$(columnsOfUS, i, largest)
					swap$$$(squaredNorms, i, largest)
					swap$$$(rowsOfVt, i, largest)
				}

				for (let j = i + 1; j < rank; j++) {
					if (_lte(squaredNorms[j], zeroTolerance)) { continue }

					const dot = Vector.dot(columnsOfUS[i], columnsOfUS[j])

					_mulTo(_tmp1, dot, dot)
					_mulTo(_tmp2, toleranceSquared, squaredNorms[i])
					_mulTo(_tmp2, _tmp2, squaredNorms[j])
					if (_lt(_tmp1, _tmp2)) { continue }

					const b = _sub(squaredNorms[i], squaredNorms[j])
					_addTo(_tmp1, dot, dot)
					_divTo(b, b, _tmp1)

					let t
					if (_eq(b, _ZERO)) {
						t = _clone(_ONE)
					}
					else {
						_mulTo(_tmp1, b, b)
						_addTo(_tmp1, _tmp1, _ONE)
						const denom = _sqrt(_tmp1)
						if (_gt(b, _ZERO)) {
							_addTo(denom, denom, b)
						}
						else {
							_subTo(denom, b, denom)
						}
						t = _div(_ONE, denom)
					}
					_mulTo(_tmp1, t, t)
					_addTo(_tmp1, _tmp1, _ONE)
					const c = _div(_ONE, _sqrt(_tmp1))
					const s = _mul(c, t)

					_copy(squaredNorms[i], _ZERO)
					_copy(squaredNorms[j], _ZERO)
					const coli = columnsOfUS[i]
					const colj = columnsOfUS[j]
					for (let k = 0; k < M; k++) {
						const xi = _mul(c, coli[k])
						_mulTo(_tmp1, s, colj[k])
						_addTo(xi, xi, _tmp1)

						const xj = _mul(c, colj[k])
						_mulTo(_tmp1, s, coli[k])
						_subTo(xj, xj, _tmp1)

						coli[k] = _round(xi)
						colj[k] = _round(xj)

						_mulTo(_tmp1, coli[k], coli[k])
						_addTo(squaredNorms[i], squaredNorms[i], _tmp1)
						_mulTo(_tmp1, colj[k], colj[k])
						_addTo(squaredNorms[j], squaredNorms[j], _tmp1)
					}
					const rowi = rowsOfVt[i]
					const rowj = rowsOfVt[j]
					for (let k = 0; k < N; k++) {
						const yi = _mul(c, rowi[k])
						_mulTo(_tmp1, s, rowj[k])
						_addTo(yi, yi, _tmp1)

						const yj = _mul(c, rowj[k])
						_mulTo(_tmp1, s, rowi[k])
						_subTo(yj, yj, _tmp1)

						rowi[k] = _round(yi)
						rowj[k] = _round(yj)
					}

					if (_lt(squaredNorms[i], squaredNorms[j])) {
						swap$$$(columnsOfUS, i, j)
						swap$$$(squaredNorms, i, j)
						swap$$$(rowsOfVt, i, j)
					}

					didRotate = true
				}
			}

			if (!didRotate) { break }
		}

		while (rank > 0 && _lte(squaredNorms[rank - 1], zeroTolerance)) { rank-- }

		const U = new Array(M * rank)
		const singularValues = new Array(rank)
		const Vt = new Array(rank * N)

		for (let r = 0; r < rank; r++) {
			for (let n = 0; n < N; n++) {
				Vt[r * N + n] = rowsOfVt[r][n]
			}

			const norm = _sqrt(squaredNorms[r])
			singularValues[r] = norm

			for (let m = 0; m < M; m++) {
				U[m * rank + r] = _div(columnsOfUS[r][m], norm)
			}
		}

		return { U, singularValues, Vt }
	}

	const _decomposeSVD = isPrimitive
		? _decomposeSVDPrimitive
		: _decomposeSVDGeneric

	const decomposeSVD = (mat, M, N) => {
		if (M * N !== mat.length) { throw new Error("bad length") }
		if (N <= M) { return _decomposeSVD(mat, M, N) }

		const svd = _decomposeSVD(transpose(mat, M, N), N, M)
		const rank = svd.singularValues.length
		return {
			U: transpose(svd.Vt, rank, M),
			singularValues: svd.singularValues,
			Vt: transpose(svd.U, N, rank),
		}
	}

	const recoverOriginalFromSVD = isPrimitive
		? ({ U, singularValues, Vt }, M, N, _R) => {
			const maxR = singularValues.length
			const R = _R ? Math.min(maxR, _R) : maxR
			if (R === 0) { return new Array(M * N).fill(0) }

			const US = new Array(M * R)
			for (let m = 0; m < M; m++) {
				for (let r = 0; r < R; r++) {
					US[m * R + r] = U[m * maxR + r] * singularValues[r]
				}
			}
			const truncatedVt = R === maxR ? Vt : Vt.slice(0, R * N)
			return mulMatMat(US, M, R, truncatedVt, R, N)
		}
		: ({ U, singularValues, Vt }, M, N, _R) => {
			const maxR = singularValues.length
			const R = _R ? Math.min(maxR, _R) : maxR
			if (R === 0) { return create(M * N, () => _clone(_ZERO)) }

			const US = new Array(M * R)
			for (let m = 0; m < M; m++) {
				for (let r = 0; r < R; r++) {
					US[m * R + r] = _mul(U[m * maxR + r], singularValues[r])
				}
			}
			const truncatedVt = R === maxR ? Vt : Vt.slice(0, R * N)
			return mulMatMat(US, M, R, truncatedVt, R, N)
		}

	return {
		decomposeSVD,
		recoverOriginalFromSVD,
	}
})

module.exports = { defineFor }
