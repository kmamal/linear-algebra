const { test } = require('@kmamal/testing')
const { isNear } = require('@kmamal/util/number/is-near')

const Num = require('@kmamal/numbers/js')
const Mat = require('../matrix').defineFor(Num)
const {
	weightedGramMatrix,
	weightedLeastSquares,
	weightedLeastSquaresViaNormalEquations,
} = require('./weighted-least-squares').defineFor(Mat)
const {
	gramMatrix,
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

const makeUnitWeights = (M) => new Array(M).fill(1)

const makeIntegerWeights = (M) => {
	const weights = new Array(M)
	for (let m = 0; m < M; m++) {
		weights[m] = m + 1
	}
	return weights
}

const repeatRows = (a, M, N, b, weights) => {
	const expandedA = []
	const expandedB = []
	for (let m = 0; m < M; m++) {
		for (let k = 0; k < weights[m]; k++) {
			for (let n = 0; n < N; n++) {
				expandedA.push(a[m * N + n])
			}
			expandedB.push(b[m])
		}
	}
	return [ expandedA, expandedB.length, N, expandedB ]
}

test('matrix.weightedGramMatrix', (t) => {
	for (const [ a, M, N ] of inputs) {
		isMatrixNear(t, weightedGramMatrix(a, M, N, makeUnitWeights(M)), gramMatrix(a, M, N))
	}
})

test('matrix.weightedLeastSquares', (t) => {
	for (const input of inputs) {
		const [ a, M, N, b ] = input
		isMatrixNear(t, weightedLeastSquares(a, M, N, b, makeUnitWeights(M)), leastSquares(...input))

		const weights = makeIntegerWeights(M)
		const expanded = repeatRows(a, M, N, b, weights)
		isMatrixNear(t, weightedLeastSquares(a, M, N, b, weights), leastSquares(...expanded))
	}

	t.throws(() => {
		weightedLeastSquares([ 1, 2, 3, 4 ], 2, 2, [ 5, 6 ], [ 1 ])
	})
})

test('matrix.weightedLeastSquaresViaNormalEquations', (t) => {
	for (const input of inputs) {
		const [ a, M, N, b ] = input
		isMatrixNear(t, weightedLeastSquaresViaNormalEquations(a, M, N, b, makeUnitWeights(M)), leastSquaresViaNormalEquations(...input))

		const weights = makeIntegerWeights(M)
		const expanded = repeatRows(a, M, N, b, weights)
		isMatrixNear(t, weightedLeastSquaresViaNormalEquations(a, M, N, b, weights), leastSquaresViaNormalEquations(...expanded))
	}

	t.throws(() => {
		weightedLeastSquaresViaNormalEquations([ 1, 2, 3, 4 ], 2, 2, [ 5, 6 ], [ 1 ])
	})
})

const Rat = require('@kmamal/numbers/rational')
const RMat = require('../matrix').defineFor(Rat)
const {
	weightedLeastSquares: rWeightedLeastSquares,
	weightedLeastSquaresViaNormalEquations: rWeightedLeastSquaresViaNormalEquations,
} = require('./weighted-least-squares').defineFor(RMat)

test('matrix.weightedLeastSquares rational', (t) => {
	const [ a, M, N, b ] = inputs[1]
	const weights = makeIntegerWeights(M)

	const expected = weightedLeastSquares(a, M, N, b, weights)

	const rA = a.map(Rat.fromNumber)
	const rB = b.map(Rat.fromNumber)
	const rWeights = weights.map(Rat.fromNumber)

	for (const rResult of [
		rWeightedLeastSquares(rA, M, N, rB, rWeights),
		rWeightedLeastSquaresViaNormalEquations(rA, M, N, rB, rWeights),
	]) {
		t.equal(rResult.length, expected.length)
		for (let i = 0; i < expected.length; i++) {
			const actual = Rat.toNumber(rResult[i])
			t.ok(isNear(actual, expected[i], 1e-4), { actual, expected: expected[i] })
		}
	}
})
