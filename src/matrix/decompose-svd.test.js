const { test } = require('@kmamal/testing')
const { isNear } = require('@kmamal/util/number/is-near')

const Num = require('@kmamal/numbers/js')
const Mat = require('../matrix').defineFor(Num)
const {
	decomposeSVD,
	recoverOriginalFromSVD,
} = require('./decompose-svd').defineFor(Mat)

const isMatrixNear = (t, a, b) => {
	t.equal(a.length, b.length)
	for (let i = 0; i < a.length; i++) {
		t.ok(isNear(a[i], b[i], 1e-4))
	}
}

const checkSVD = (t, mat, M, N) => {
	const svd = decomposeSVD(mat, M, N)
	const { U, singularValues, Vt } = svd
	const R = singularValues.length

	t.ok(R <= N)
	t.ok(R <= M)
	for (let r = 0; r < R; r++) {
		t.ok(singularValues[r] > 0)
		if (r > 0) { t.ok(singularValues[r] <= singularValues[r - 1]) }
	}

	if (R > 0) {
		const Ut = Mat.transpose(U, M, R)
		const V = Mat.transpose(Vt, R, N)
		const UtU = Mat.mulMatMat(Ut, R, M, U, M, R)
		const VtV = Mat.mulMatMat(Vt, R, N, V, N, R)
		isMatrixNear(t, UtU, Mat.identity(R))
		isMatrixNear(t, VtV, Mat.identity(R))
	}

	const recovered = recoverOriginalFromSVD(svd, M, N)
	isMatrixNear(t, recovered, mat)

	return svd
}

test('matrix.decompose-svd', (t) => {
	const mat = [ 1, 3, 1, 4, 3, 9, 5, 15, 0, 2, 1, 1, 0, 4, 2, 3 ]
	checkSVD(t, mat, 4, 4)
})

test('matrix.decompose-svd.equal-column-norms', (t) => {
	checkSVD(t, [ 2, 1, 1, 2 ], 2, 2)
})

test('matrix.decompose-svd.rank-deficient', (t) => {
	const svd = checkSVD(t, [ 1, 2, 2, 4 ], 2, 2)
	t.equal(svd.singularValues.length, 1)
})

test('matrix.decompose-svd.zero-matrix', (t) => {
	const svd = checkSVD(t, [ 0, 0, 0, 0, 0, 0 ], 2, 3)
	t.equal(svd.singularValues.length, 0)
})

test('matrix.decompose-svd.tall', (t) => {
	checkSVD(t, [ 1, 2, 3, 4, 5, 6, 7, 9 ], 4, 2)
})

test('matrix.decompose-svd.wide', (t) => {
	checkSVD(t, [ 1, 2, 3, 4, 5, 6, 7, 9 ], 2, 4)
})

test('matrix.decompose-svd.truncated-recovery', (t) => {
	const mat = [ 1, 3, 1, 4, 3, 9, 5, 15, 0, 2, 1, 1, 0, 4, 2, 3 ]
	const M = 4
	const N = 4
	const svd = decomposeSVD(mat, M, N)
	const { U, singularValues, Vt } = svd
	const maxR = singularValues.length

	for (let R = 1; R <= maxR; R++) {
		const expected = new Array(M * N).fill(0)
		for (let r = 0; r < R; r++) {
			for (let m = 0; m < M; m++) {
				for (let n = 0; n < N; n++) {
					expected[m * N + n]
						+= singularValues[r] * U[m * maxR + r] * Vt[r * N + n]
				}
			}
		}
		isMatrixNear(t, recoverOriginalFromSVD(svd, M, N, R), expected)
	}
})

const Rat = require('@kmamal/numbers/rational')
const RMat = require('../matrix').defineFor(Rat)
const {
	decomposeSVD: rDecomposeSVD,
	recoverOriginalFromSVD: rRecoverOriginalFromSVD,
} = require('./decompose-svd').defineFor(RMat)

const rCheckSVD = (t, mat, M, N) => {
	const rMat = mat.map(Rat.fromNumber)
	const original = rMat.map(Rat._clone)

	const svd = rDecomposeSVD(rMat, M, N)
	const { singularValues } = svd
	const R = singularValues.length

	t.equal(rMat, original, "input must not be mutated")
	t.ok(R <= N)
	t.ok(R <= M)
	for (let r = 0; r < R; r++) {
		t.ok(Rat.toNumber(singularValues[r]) > 0)
		if (r > 0) { t.ok(Rat.lte(singularValues[r], singularValues[r - 1])) }
	}

	const recovered = rRecoverOriginalFromSVD(svd, M, N)
	for (let i = 0; i < M * N; i++) {
		const actual = Rat.toNumber(recovered[i])
		t.ok(isNear(actual, mat[i], 1e-4), { actual, expected: mat[i] })
	}

	return svd
}

test('matrix.decompose-svd rational', (t) => {
	rCheckSVD(t, [ 2, 1, 1, 2 ], 2, 2)
	rCheckSVD(t, [ 1, 3, 1, 4, 3, 9, 5, 15, 0, 2, 1, 1, 0, 4, 2, 3 ], 4, 4)
	rCheckSVD(t, [ 1, 2, 3, 4, 5, 6, 7, 9 ], 4, 2)
	rCheckSVD(t, [ 1, 2, 3, 4, 5, 6, 7, 9 ], 2, 4)
})

test('matrix.decompose-svd rational zero matrix', (t) => {
	const svd = rCheckSVD(t, [ 0, 0, 0, 0, 0, 0 ], 2, 3)
	t.equal(svd.singularValues.length, 0)
})
