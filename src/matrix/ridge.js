const { memoize } = require('@kmamal/util/function/memoize')

const defineFor = memoize((Matrix) => {
	const {
		mulVecMat,
	} = Matrix

	const {
		__info: { isPrimitive },
		div: _div,
		_addTo,
	} = Matrix.Algebra

	const { solveViaCholesky } = require('./solve').defineFor(Matrix)

	const {
		gramMatrix,
		leastSquaresFromSVD,
	} = require('./least-squares').defineFor(Matrix)
	const { decomposeSVD } = require('./decompose-svd').defineFor(Matrix)

	const gramMatrixPlusRidge = isPrimitive
		? (mat, M, N, lambda) => {
			const gram = gramMatrix(mat, M, N)
			for (let i = 0; i < N; i++) {
				gram[i * N + i] += lambda
			}
			return gram
		}
		: (mat, M, N, lambda) => {
			const gram = gramMatrix(mat, M, N)
			for (let i = 0; i < N; i++) {
				const cell = gram[i * N + i]
				_addTo(cell, cell, lambda)
			}
			return gram
		}

	const ridgeViaNormalEquations = (a, M, N, b, lambda) => {
		const { length } = a
		if (M * N !== length) { throw new Error("bad length") }
		if (b.length !== M) { throw new Error("bad length") }

		const aTa = gramMatrixPlusRidge(a, M, N, lambda)
		const aTb = mulVecMat(b, a, M, N)
		return solveViaCholesky(aTa, N, N, aTb)
	}

	const ridgeFromSVD = isPrimitive
		? (svd, M, N, b, lambda) => {
			const { singularValues, ...rest } = svd
			const R = singularValues.length
			const ridgedValues = new Array(R)
			for (let i = 0; i < R; i++) {
				const sigma = singularValues[i]
				ridgedValues[i] = sigma + lambda / sigma
			}
			const ridgedSvd = { ...rest, singularValues: ridgedValues }

			return leastSquaresFromSVD(ridgedSvd, M, N, b)
		}
		: (svd, M, N, b, lambda) => {
			const { singularValues, ...rest } = svd
			const R = singularValues.length
			const ridgedValues = new Array(R)
			for (let i = 0; i < R; i++) {
				const sigma = singularValues[i]
				const ridged = _div(lambda, sigma)
				_addTo(ridged, ridged, sigma)
				ridgedValues[i] = ridged
			}
			const ridgedSvd = { ...rest, singularValues: ridgedValues }

			return leastSquaresFromSVD(ridgedSvd, M, N, b)
		}

	const ridge = (a, M, N, b, lambda) => {
		const { length } = a
		if (M * N !== length) { throw new Error("bad length") }
		if (b.length !== M) { throw new Error("bad length") }

		const svd = decomposeSVD(a, M, N)
		return ridgeFromSVD(svd, M, N, b, lambda)
	}

	return {
		gramMatrixPlusRidge,
		ridgeViaNormalEquations,
		ridgeFromSVD,
		ridge,
	}
})

module.exports = { defineFor }
