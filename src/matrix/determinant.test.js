const { test } = require('@kmamal/testing')
const { isNear } = require('@kmamal/util/number/is-near')

const Num = require('@kmamal/numbers/js')
const Mat = require('../matrix').defineFor(Num)
const {
	determinant,
	determinantViaCholesky,
} = require('./determinant').defineFor(Mat)

test("matrix.determinant", (t) => {
	t.equal(determinant([ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ], 4, 4), 0)
	t.equal(determinant([ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ], 4, 4), 1)
	t.equal(determinant([ 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0 ], 4, 4), 1)
	t.equal(determinant([ 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2 ], 4, 4), 16)
	t.ok(isNear(determinant([ 1, 3, 1, 4, 3, 9, 5, 15, 0, 2, 1, 1, 0, 4, 2, 3 ], 4, 4), -4))
})

test("matrix.determinantViaCholesky", (t) => {
	t.throws(() => { determinantViaCholesky([ 0, 0, 0, 0 ], 2, 2) })
	t.throws(() => { determinantViaCholesky([ 1, 2, 2, 1 ], 2, 2) })
	t.equal(determinantViaCholesky([ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ], 4, 4), 1)
	t.equal(determinantViaCholesky([ 4, 0, 0, 0, 0, 4, 0, 0, 0, 0, 4, 0, 0, 0, 0, 4 ], 4, 4), 256)
	t.equal(determinantViaCholesky([ 4, 12, -16, 12, 37, -43, -16, -43, 98 ], 3, 3), 36)
	t.ok(isNear(
		determinantViaCholesky([ 2, 1, 0, 1, 2, 1, 0, 1, 2 ], 3, 3),
		determinant([ 2, 1, 0, 1, 2, 1, 0, 1, 2 ], 3, 3),
	))
})

const Rat = require('@kmamal/numbers/rational')
const RMat = require('../matrix').defineFor(Rat)
const {
	determinantViaCholesky: rDeterminantViaCholesky,
} = require('./determinant').defineFor(RMat)

test("matrix.determinantViaCholesky rational", (t) => {
	const mat = [ 4, 12, -16, 12, 37, -43, -16, -43, 98 ].map(Rat.fromNumber)
	const det = rDeterminantViaCholesky(mat, 3, 3)
	t.ok(Rat.eq(det, Rat.fromNumber(36)))
})
