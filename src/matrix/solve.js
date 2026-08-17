const { memoize } = require('@kmamal/util/function/memoize')

const defineFor = memoize((Matrix) => {
	const _tmp1 = {}
	const _tmp2 = {}

	const {
		transpose,
		mulMatVec,
	} = Matrix

	const {
		__info: { isPrimitive },
		div: _div,
		_copy,
		_subTo,
		_mulTo,
	} = Matrix.Algebra

	const { inverse } = require('./inverse').defineFor(Matrix)
	const { decomposeLU } = require('./decompose-lu').defineFor(Matrix)
	const { decomposeCholesky } = require('./decompose-cholesky').defineFor(Matrix)

	const solveViaInverse = (a, M, N, b) => {
		const { length } = a
		if (M * N !== length) { throw new Error("bad length") }
		if (M !== N) { throw new Error("not square") }
		if (b.length !== M) { throw new Error("bad length") }

		const ai = inverse(a, M, N)
		return mulMatVec(ai, M, N, b)
	}

	const solveUpperTriangular = isPrimitive
		? (a, M, N, b) => {
			const { length } = a
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== N) { throw new Error("not square") }
			if (b.length !== M) { throw new Error("bad length") }

			const x = new Array(N)
			for (let m = N - 1; m >= 0; m--) {
				let q = b[m]
				for (let n = m + 1; n < N; n++) {
					q -= a[m * N + n] * x[n]
				}
				x[m] = q / a[m * N + m]
			}
			return x
		}
		: (a, M, N, b) => {
			const { length } = a
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== N) { throw new Error("not square") }
			if (b.length !== M) { throw new Error("bad length") }

			const x = new Array(N)
			for (let m = N - 1; m >= 0; m--) {
				const q = _tmp1
				_copy(q, b[m])
				for (let n = m + 1; n < N; n++) {
					_mulTo(_tmp2, a[m * N + n], x[n])
					_subTo(q, q, _tmp2)
				}
				x[m] = _div(q, a[m * N + m])
			}
			return x
		}

	const solveLowerTriangular = isPrimitive
		? (a, M, N, b) => {
			const { length } = a
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== N) { throw new Error("not square") }
			if (b.length !== M) { throw new Error("bad length") }

			const x = new Array(N)
			for (let m = 0; m < M; m++) {
				let q = b[m]
				for (let n = 0; n < m; n++) {
					q -= a[m * N + n] * x[n]
				}
				x[m] = q / a[m * N + m]
			}
			return x
		}
		: (a, M, N, b) => {
			const { length } = a
			if (M * N !== length) { throw new Error("bad length") }
			if (M !== N) { throw new Error("not square") }
			if (b.length !== M) { throw new Error("bad length") }

			const x = new Array(N)
			for (let m = 0; m < M; m++) {
				const q = _tmp1
				_copy(q, b[m])
				for (let n = 0; n < m; n++) {
					_mulTo(_tmp2, a[m * N + n], x[n])
					_subTo(q, q, _tmp2)
				}
				x[m] = _div(q, a[m * N + m])
			}
			return x
		}

	const solveFromLU = ({ L, U, swaps }, M, N, b) => {
		if (M !== N) { throw new Error("not square") }
		if (b.length !== M) { throw new Error("bad length") }

		const pb = new Array(M)
		for (let i = 0; i < M; i++) {
			pb[i] = b[swaps[i]]

			if (U[i * N + i] === 0) { throw new Error("singular") }
		}

		const y = solveLowerTriangular(L, M, N, pb)
		return solveUpperTriangular(U, M, N, y)
	}

	const solveFromCholesky = ({ L }, M, N, b) => {
		if (M !== N) { throw new Error("not square") }
		if (b.length !== M) { throw new Error("bad length") }

		const y = solveLowerTriangular(L, M, N, b)
		const Lt = transpose(L, M, N)
		return solveUpperTriangular(Lt, M, N, y)
	}

	const solveViaCholesky = (a, M, N, b) => {
		const { length } = a
		if (M * N !== length) { throw new Error("bad length") }
		if (M !== N) { throw new Error("not square") }
		if (b.length !== M) { throw new Error("bad length") }

		const cholesky = decomposeCholesky(a, M, N)
		return solveFromCholesky(cholesky, M, N, b)
	}

	const solve = (a, M, N, b) => {
		const { length } = a
		if (M * N !== length) { throw new Error("bad length") }
		if (M !== N) { throw new Error("not square") }
		if (b.length !== M) { throw new Error("bad length") }

		const lu = decomposeLU(a, M, N)
		return solveFromLU(lu, M, N, b)
	}

	return {
		solveViaInverse,
		solveUpperTriangular,
		solveLowerTriangular,
		solveFromLU,
		solveFromCholesky,
		solveViaCholesky,
		solve,
	}
})

module.exports = { defineFor }
