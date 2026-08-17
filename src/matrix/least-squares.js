const { memoize } = require('@kmamal/util/function/memoize')

const defineFor = memoize((Matrix) => {
	const _tmp = {}
	const _tmpMat = []

	const {
		transpose,
		mulVecMat,
	} = Matrix

	const transposeTo = transpose.to

	const {
		__info: { isPrimitive },
		mul: _mul,
		_clone,
		_addTo,
		_mulTo,
		_divTo,
	} = Matrix.Algebra

	const { solveViaCholesky } = require('./solve').defineFor(Matrix)

	const { decomposeSVD } = require('./decompose-svd').defineFor(Matrix)

	const gramMatrix = isPrimitive
		? (mat, M, N) => {
			const { length } = mat
			if (M * N !== length) { throw new Error("bad length") }

			const matT = transposeTo(_tmpMat, mat, M, N)

			const res = new Array(N * N)
			for (let i = 0; i < N; i++) {
				for (let j = i; j < N; j++) {
					let dot = matT[i * M] * matT[j * M]
					for (let m = 1; m < M; m++) {
						dot += matT[i * M + m] * matT[j * M + m]
					}
					res[i * N + j] = dot
				}
			}

			for (let i = 1; i < N; i++) {
				for (let j = 0; j < i; j++) {
					res[i * N + j] = res[j * N + i]
				}
			}

			return res
		}
		: (mat, M, N) => {
			const { length } = mat
			if (M * N !== length) { throw new Error("bad length") }

			const matT = transpose(mat, M, N)

			const res = new Array(N * N)
			for (let i = 0; i < N; i++) {
				for (let j = i; j < N; j++) {
					const dot = _mul(matT[i * M], matT[j * M])
					for (let m = 1; m < M; m++) {
						_mulTo(_tmp, matT[i * M + m], matT[j * M + m])
						_addTo(dot, dot, _tmp)
					}
					res[i * N + j] = dot
				}
			}

			for (let i = 1; i < N; i++) {
				for (let j = 0; j < i; j++) {
					res[i * N + j] = _clone(res[j * N + i])
				}
			}

			return res
		}

	const leastSquaresViaNormalEquations = (a, M, N, b) => {
		const { length } = a
		if (M * N !== length) { throw new Error("bad length") }
		if (b.length !== M) { throw new Error("bad length") }

		const aTa = gramMatrix(a, M, N)
		const aTb = mulVecMat(b, a, M, N)
		return solveViaCholesky(aTa, N, N, aTb)
	}

	const leastSquaresFromSVD = isPrimitive
		? ({ U, singularValues, Vt }, M, N, b) => {
			if (b.length !== M) { throw new Error("bad length") }

			const R = singularValues.length

			const c = mulVecMat(b, U, M, R)
			for (let r = 0; r < R; r++) {
				c[r] /= singularValues[r]
			}
			return mulVecMat(c, Vt, R, N)
		}
		: ({ U, singularValues, Vt }, M, N, b) => {
			if (b.length !== M) { throw new Error("bad length") }

			const R = singularValues.length

			const c = mulVecMat(b, U, M, R)
			for (let r = 0; r < R; r++) {
				_divTo(c[r], c[r], singularValues[r])
			}
			return mulVecMat(c, Vt, R, N)
		}

	const leastSquares = (a, M, N, b) => {
		const { length } = a
		if (M * N !== length) { throw new Error("bad length") }
		if (b.length !== M) { throw new Error("bad length") }

		const svd = decomposeSVD(a, M, N)
		return leastSquaresFromSVD(svd, M, N, b)
	}

	return {
		gramMatrix,
		leastSquaresViaNormalEquations,
		leastSquaresFromSVD,
		leastSquares,
	}
})

module.exports = { defineFor }
