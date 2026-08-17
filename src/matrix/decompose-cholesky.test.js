const { test } = require('@kmamal/testing')

const Num = require('@kmamal/numbers/js')
const Mat = require('../matrix').defineFor(Num)
const {
	decomposeCholesky,
	recoverOriginalFromCholesky,
} = require('./decompose-cholesky').defineFor(Mat)

const checkLowerTriangular = (t, { L }, N) => {
	for (let m = 0; m < N; m++) {
		for (let n = m + 1; n < N; n++) {
			t.equal(L[m * N + n], 0)
		}
	}

	for (let m = 0; m < N; m++) {
		t.ok(L[m * N + m] > 0)
	}
}

test('matrix.decompose-cholesky', (t) => {
	const mat = [ 4, 12, -16, 12, 37, -43, -16, -43, 98 ]
	const N = 3

	const cholesky = decomposeCholesky(mat, N, N)
	checkLowerTriangular(t, cholesky, N)
	t.equal(cholesky.L, [ 2, 0, 0, 6, 1, 0, -8, 5, 3 ])

	const recovered = recoverOriginalFromCholesky(cholesky, N)
	t.equal(recovered, mat)
})

test('matrix.decompose-cholesky identity', (t) => {
	const mat = [ 1, 0, 0, 0, 1, 0, 0, 0, 1 ]
	const N = 3

	const cholesky = decomposeCholesky(mat, N, N)
	t.equal(cholesky.L, mat)

	const recovered = recoverOriginalFromCholesky(cholesky, N)
	t.equal(recovered, mat)
})

test('matrix.decompose-cholesky inexact', (t) => {
	const mat = [ 2, 1, 0, 1, 2, 1, 0, 1, 2 ]
	const N = 3

	const cholesky = decomposeCholesky(mat, N, N)
	checkLowerTriangular(t, cholesky, N)

	const recovered = recoverOriginalFromCholesky(cholesky, N)
	for (let i = 0; i < N * N; i++) {
		t.ok(Math.abs(recovered[i] - mat[i]) < 1e-12)
	}
})

test('matrix.decompose-cholesky not positive definite', (t) => {
	t.throws(() => { decomposeCholesky([ 1, 2, 2, 1 ], 2, 2) })
	t.throws(() => { decomposeCholesky([ -1, 0, 0, -1 ], 2, 2) })
	t.throws(() => { decomposeCholesky([ 0, 0, 0, 0 ], 2, 2) })
	t.throws(() => { decomposeCholesky([ 1, 1, 1, 1 ], 2, 2) })
})

test('matrix.decompose-cholesky errors', (t) => {
	t.throws(() => { decomposeCholesky([ 1, 2, 3 ], 2, 2) })
	t.throws(() => { decomposeCholesky([ 1, 2, 3, 4, 5, 6 ], 2, 3) })
})

const Rat = require('@kmamal/numbers/rational')
const RMat = require('../matrix').defineFor(Rat)
const {
	decomposeCholesky: rDecomposeCholesky,
	recoverOriginalFromCholesky: rRecoverOriginalFromCholesky,
} = require('./decompose-cholesky').defineFor(RMat)

test('matrix.decompose-cholesky rational', (t) => {
	const mat = [ 4, 12, -16, 12, 37, -43, -16, -43, 98 ]
		.map(Rat.fromNumber)
	const original = mat.map(Rat._clone)
	const N = 3

	const cholesky = rDecomposeCholesky(mat, N, N)
	const { L } = cholesky

	t.equal(mat, original, "input must not be mutated")

	const expected = [ 2, 0, 0, 6, 1, 0, -8, 5, 3 ].map(Rat.fromNumber)
	for (let i = 0; i < N * N; i++) {
		t.ok(Rat.eq(L[i], expected[i]))
	}

	const recovered = rRecoverOriginalFromCholesky(cholesky, N)
	for (let i = 0; i < N * N; i++) {
		t.ok(Rat.eq(recovered[i], mat[i]))
	}
})

test('matrix.decompose-cholesky rational not positive definite', (t) => {
	t.throws(() => {
		rDecomposeCholesky([ 1, 2, 2, 1 ].map(Rat.fromNumber), 2, 2)
	})
})
