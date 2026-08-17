const { test } = require('@kmamal/testing')

const Num = require('@kmamal/numbers/js')
const Mat = require('../matrix').defineFor(Num)
const {
	decomposeLU,
	recoverOriginalFromLU,
} = require('./decompose-lu').defineFor(Mat)

const checkTriangular = (t, { L, U }, M, N) => {
	for (let m = 0; m < M; m++) {
		for (let n = m + 1; n < M; n++) {
			t.equal(L[m * M + n], 0)
		}
	}

	for (let m = 0; m < M; m++) {
		const nMax = Math.min(m, N)
		for (let n = 0; n < nMax; n++) {
			t.equal(U[m * N + n], 0)
		}
	}
}

test('matrix.decompose-lu', (t) => {
	const mat = [ 1, 3, 1, 4, 3, 9, 5, 15, 0, 2, 1, 1, 0, 4, 2, 3 ]
	const M = 4
	const N = 4

	const lu = decomposeLU(mat, M, N)
	checkTriangular(t, lu, M, N)
	t.equal(lu.rank, 4)

	const recovered = recoverOriginalFromLU(lu, M, N)
	t.equal(recovered, mat)
})

test('matrix.decompose-lu with swaps', (t) => {
	const mat = [ 0, 1, 1, 0 ]
	const M = 2
	const N = 2

	const lu = decomposeLU(mat, M, N)
	checkTriangular(t, lu, M, N)
	t.equal(lu.numSwaps, 1)
	t.equal(lu.rank, 2)

	const recovered = recoverOriginalFromLU(lu, M, N)
	t.equal(recovered, mat)
})

test('matrix.decompose-lu rank-deficient', (t) => {
	const mat = [ 1, 2, 3, 2, 4, 6, 1, 1, 1 ]
	const M = 3
	const N = 3

	const lu = decomposeLU(mat, M, N)
	checkTriangular(t, lu, M, N)
	t.equal(lu.rank, 2)

	const recovered = recoverOriginalFromLU(lu, M, N)
	for (let i = 0; i < M * N; i++) {
		t.ok(Math.abs(recovered[i] - mat[i]) < 1e-12)
	}
})

test('matrix.decompose-lu wide', (t) => {
	const mat = [ 0, 2, 1, 4, 3, 9, 5, 15, 1, 3, 1, 4 ]
	const M = 3
	const N = 4

	const lu = decomposeLU(mat, M, N)
	checkTriangular(t, lu, M, N)
	t.equal(lu.rank, 3)

	const recovered = recoverOriginalFromLU(lu, M, N)
	for (let i = 0; i < M * N; i++) {
		t.ok(Math.abs(recovered[i] - mat[i]) < 1e-12)
	}
})

test('matrix.decompose-lu tall', (t) => {
	const mat = [ 1, 2, 3, 4, 5, 6, 7, 9 ]
	const M = 4
	const N = 2

	const lu = decomposeLU(mat, M, N)
	checkTriangular(t, lu, M, N)
	t.equal(lu.rank, 2)

	const recovered = recoverOriginalFromLU(lu, M, N)
	for (let i = 0; i < M * N; i++) {
		t.ok(Math.abs(recovered[i] - mat[i]) < 1e-12)
	}
})

test('matrix.decompose-lu zero matrix', (t) => {
	const mat = [ 0, 0, 0, 0 ]
	const M = 2
	const N = 2

	const lu = decomposeLU(mat, M, N)
	checkTriangular(t, lu, M, N)
	t.equal(lu.rank, 0)

	const recovered = recoverOriginalFromLU(lu, M, N)
	t.equal(recovered, mat)
})

test('matrix.decompose-lu small scale', (t) => {
	const mat = [ 2e-6, 1e-6, 1e-6, 3e-6 ]
	const M = 2
	const N = 2

	const lu = decomposeLU(mat, M, N)
	checkTriangular(t, lu, M, N)
	t.ok(lu.U[0] !== 0)
	t.ok(lu.U[3] !== 0)

	const recovered = recoverOriginalFromLU(lu, M, N)
	for (let i = 0; i < M * N; i++) {
		t.ok(Math.abs(recovered[i] - mat[i]) < 1e-18)
	}
})

test('matrix.decompose-lu bounded multipliers', (t) => {
	const mat = [ 1e-4, 1, 1, 1 ]
	const M = 2
	const N = 2

	const { L } = decomposeLU(mat, M, N)
	for (let i = 0; i < M * N; i++) {
		t.ok(Math.abs(L[i]) <= 1)
	}
})

test('matrix.decompose-lu errors', (t) => {
	t.throws(() => { decomposeLU([ 1, 2, 3 ], 2, 2) })
	t.throws(() => { decomposeLU([ 1, 2, 3, 4, 5 ], 2, 3) })
})

const Rat = require('@kmamal/numbers/rational')
const RMat = require('../matrix').defineFor(Rat)
const {
	decomposeLU: rDecomposeLU,
	recoverOriginalFromLU: rRecoverOriginalFromLU,
} = require('./decompose-lu').defineFor(RMat)

test('matrix.decompose-lu rational', (t) => {
	const mat = [ 1, 3, 1, 4, 3, 9, 5, 15, 0, 2, 1, 1, 0, 4, 2, 3 ]
		.map(Rat.fromNumber)
	const original = mat.map(Rat._clone)
	const M = 4
	const N = 4

	const lu = rDecomposeLU(mat, M, N)
	const { L, U } = lu

	t.equal(mat, original, "input must not be mutated")
	t.equal(lu.rank, 4)

	const ZERO = Rat.fromNumber(0)
	for (let m = 0; m < M; m++) {
		for (let n = m + 1; n < N; n++) {
			t.ok(Rat.eq(L[m * N + n], ZERO))
		}
	}
	for (let m = 0; m < M; m++) {
		for (let n = 0; n < m; n++) {
			t.ok(Rat.eq(U[m * N + n], ZERO))
		}
	}

	const recovered = rRecoverOriginalFromLU(lu, M, N)
	for (let i = 0; i < M * N; i++) {
		t.ok(Rat.eq(recovered[i], mat[i]))
	}
})
