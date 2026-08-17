const { memoize } = require('@kmamal/util/function/memoize')

const defineFor = memoize((Matrix) => {
	const _tmp = {}
	const _tmpMat = []
	const _tmpRow = []
	const _tmpVec = []

	const {
		transpose,
		mulVecMat,
	} = Matrix

	const transposeTo = transpose.to

	const {
		__info: { isPrimitive },
		mul: _mul,
		sqrt: _sqrt,
		_clone,
		_addTo,
		_mulTo,
	} = Matrix.Algebra

	const {
		mul: vecMul,
	} = require('../vector').defineFor(Matrix.Algebra)

	const vecMulTo = vecMul.to

	const { solveViaCholesky } = require('./solve').defineFor(Matrix)

	const { leastSquares } = require('./least-squares').defineFor(Matrix)

	const weightedGramMatrix = isPrimitive
		? (mat, M, N, weights) => {
			const { length } = mat
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== weights.length) { throw new Error("bad length") }

			const matT = transposeTo(_tmpMat, mat, M, N)

			const res = new Array(N * N)
			for (let i = 0; i < N; i++) {
				for (let m = 0; m < M; m++) {
					_tmpRow[m] = matT[i * M + m] * weights[m]
				}
				for (let j = i; j < N; j++) {
					let dot = _tmpRow[0] * matT[j * M]
					for (let m = 1; m < M; m++) {
						dot += _tmpRow[m] * matT[j * M + m]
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
		: (mat, M, N, weights) => {
			const { length } = mat
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== weights.length) { throw new Error("bad length") }

			const matT = transpose(mat, M, N)

			const res = new Array(N * N)
			for (let i = 0; i < N; i++) {
				for (let m = 0; m < M; m++) {
					let w = _tmpRow[m]
					if (w === undefined) {
						w = {}
						_tmpRow[m] = w
					}
					_mulTo(w, matT[i * M + m], weights[m])
				}
				for (let j = i; j < N; j++) {
					const dot = _mul(_tmpRow[0], matT[j * M])
					for (let m = 1; m < M; m++) {
						_mulTo(_tmp, _tmpRow[m], matT[j * M + m])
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

	const weightVec = isPrimitive
		? (b, weights) => vecMulTo(_tmpVec, b, weights)
		: vecMul

	const weightedLeastSquaresViaNormalEquations = (a, M, N, b, weights) => {
		const { length } = a
		if (M * N !== length) { throw new Error("bad length") }
		if (b.length !== M) { throw new Error("bad length") }
		if (weights.length !== M) { throw new Error("bad length") }

		const aTWa = weightedGramMatrix(a, M, N, weights)
		const aTWb = mulVecMat(weightVec(b, weights), a, M, N)
		return solveViaCholesky(aTWa, N, N, aTWb)
	}

	const weightedLeastSquares = isPrimitive
		? (a, M, N, b, weights) => {
			const { length } = a
			if (M * N !== length) { throw new Error("bad length") }
			if (b.length !== M) { throw new Error("bad length") }
			if (weights.length !== M) { throw new Error("bad length") }

			const scaledA = new Array(length)
			const scaledB = new Array(M)
			for (let m = 0; m < M; m++) {
				const scale = Math.sqrt(weights[m])
				for (let n = 0; n < N; n++) {
					const index = m * N + n
					scaledA[index] = a[index] * scale
				}
				scaledB[m] = b[m] * scale
			}

			return leastSquares(scaledA, M, N, scaledB)
		}
		: (a, M, N, b, weights) => {
			const { length } = a
			if (M * N !== length) { throw new Error("bad length") }
			if (b.length !== M) { throw new Error("bad length") }
			if (weights.length !== M) { throw new Error("bad length") }

			const scaledA = new Array(length)
			const scaledB = new Array(M)
			for (let m = 0; m < M; m++) {
				const scale = _sqrt(weights[m])
				for (let n = 0; n < N; n++) {
					const index = m * N + n
					scaledA[index] = _mul(a[index], scale)
				}
				scaledB[m] = _mul(b[m], scale)
			}

			return leastSquares(scaledA, M, N, scaledB)
		}

	return {
		weightedGramMatrix,
		weightedLeastSquaresViaNormalEquations,
		weightedLeastSquares,
	}
})

module.exports = { defineFor }
