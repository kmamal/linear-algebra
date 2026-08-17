const { test } = require('@kmamal/testing')
const { isNear } = require('@kmamal/util/number/is-near')

const Num = require('@kmamal/numbers/js')
const Mat = require('../matrix').defineFor(Num)
const {
	inverse,
	inverseViaCholesky,
} = require('./inverse').defineFor(Mat)

test('matrix.inverse', (t) => {
	t.throws(() => { inverse([ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ], 4, 4) })
	t.equal(inverse([ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ], 4, 4), [ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ])
	t.equal(inverse([ 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0 ], 4, 4), [ 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0 ])
	t.equal(inverse([ 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2 ], 4, 4), [ 0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5 ])
	t.equal(inverse([ 1, 3, 1, 4, 3, 9, 5, 15, 0, 2, 1, 1, 0, 4, 2, 3 ], 4, 4), [ 1 / 4, 1 / 4, 5, -13 / 4, 3 / 4, -1 / 4, 0, 1 / 4, -3 / 2, 1 / 2, 3, -3 / 2, 0, 0, -2, 1 ])
})

test('matrix.inverseViaCholesky', (t) => {
	t.throws(() => { inverseViaCholesky([ 0, 0, 0, 0 ], 2, 2) })
	t.throws(() => { inverseViaCholesky([ 1, 2, 2, 1 ], 2, 2) })
	t.equal(inverseViaCholesky([ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ], 4, 4), [ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ])
	t.equal(inverseViaCholesky([ 4, 0, 0, 0, 0, 4, 0, 0, 0, 0, 4, 0, 0, 0, 0, 4 ], 4, 4), [ 0.25, 0, 0, 0, 0, 0.25, 0, 0, 0, 0, 0.25, 0, 0, 0, 0, 0.25 ])

	const mat = [ 4, 12, -16, 12, 37, -43, -16, -43, 98 ]
	const expected = inverse(mat, 3, 3)
	const actual = inverseViaCholesky(mat, 3, 3)
	for (let i = 0; i < 9; i++) {
		t.ok(isNear(actual[i], expected[i]), { actual: actual[i], expected: expected[i] })
	}
})

const Rat = require('@kmamal/numbers/rational')
const RMat = require('../matrix').defineFor(Rat)
const {
	inverse: rInverse,
	inverseViaCholesky: rInverseViaCholesky,
} = require('./inverse').defineFor(RMat)

test('matrix.inverseViaCholesky rational', (t) => {
	const mat = [ 4, 12, -16, 12, 37, -43, -16, -43, 98 ].map(Rat.fromNumber)
	const original = mat.map(Rat._clone)

	const expected = rInverse(mat.map(Rat._clone), 3, 3)
	const actual = rInverseViaCholesky(mat, 3, 3)

	t.equal(mat, original, "input must not be mutated")
	for (let i = 0; i < 9; i++) {
		t.ok(Rat.eq(actual[i], expected[i]))
	}
})
