const { test } = require('@kmamal/testing')
const { isNear } = require('@kmamal/util/number/is-near')

const Num = require('@kmamal/numbers/js')
const Mat = require('../matrix').defineFor(Num)
const {
	ridge,
	ridgeViaNormalEquations,
} = require('./ridge').defineFor(Mat)
const {
	leastSquares,
	leastSquaresViaNormalEquations,
} = require('./least-squares').defineFor(Mat)

const isMatrixNear = (t, a, b) => {
	t.equal(a.length, b.length)
	for (let i = 0; i < a.length; i++) {
		t.ok(isNear(a[i], b[i], 1e-4), { actual: a[i], expected: b[i] })
	}
}

const inputs = [
	[ [ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ], 4, 4, [ 2, 3, 4, 5 ] ],
	[ [ 1, 2, 3, 4, 5, 6, 7, 8, 10, 10, 11, 13 ], 4, 3, [ 13, 14, 15, 16 ] ],
]

test('matrix.ridge', (t) => {
	for (const input of inputs) {
		isMatrixNear(t, ridge(...input, 0), leastSquares(...input))
	}
})

test('matrix.ridgeViaNormalEquations', (t) => {
	for (const input of inputs) {
		isMatrixNear(t, ridgeViaNormalEquations(...input, 0), leastSquaresViaNormalEquations(...input))
	}

	t.throws(() => {
		leastSquaresViaNormalEquations([ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 ], 4, 3, [ 13, 14, 15, 16 ])
	})
	ridgeViaNormalEquations([ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 ], 4, 3, [ 13, 14, 15, 16 ], 1)
})

test('matrix.ridge agrees across methods', (t) => {
	for (const lambda of [ 0.5, 1, 10 ]) {
		for (const input of inputs) {
			isMatrixNear(t, ridge(...input, lambda), ridgeViaNormalEquations(...input, lambda))
		}
	}
})

const Rat = require('@kmamal/numbers/rational')
const RMat = require('../matrix').defineFor(Rat)
const {
	ridge: rRidge,
	ridgeViaNormalEquations: rRidgeViaNormalEquations,
} = require('./ridge').defineFor(RMat)

test('matrix.ridge rational', (t) => {
	const [ a, M, N, b ] = inputs[1]
	const lambda = 1

	const expected = ridge(a, M, N, b, lambda)

	const rA = a.map(Rat.fromNumber)
	const rB = b.map(Rat.fromNumber)
	const rLambda = Rat.fromNumber(lambda)

	for (const rResult of [
		rRidge(rA, M, N, rB, rLambda),
		rRidgeViaNormalEquations(rA, M, N, rB, rLambda),
	]) {
		t.equal(rResult.length, expected.length)
		for (let i = 0; i < expected.length; i++) {
			const actual = Rat.toNumber(rResult[i])
			t.ok(isNear(actual, expected[i], 1e-4), { actual, expected: expected[i] })
		}
	}
})
