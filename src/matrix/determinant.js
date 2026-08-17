const { memoize } = require('@kmamal/util/function/memoize')

const defineFor = memoize((Matrix) => {
	const {
		__info: { isPrimitive },
		eq: _eq,
		fromNumber: _fromNumber,
		_clone,
		_negTo,
		_mulTo,
	} = Matrix.Algebra

	const _ZERO = _fromNumber(0)

	const { decomposeLU } = require('./decompose-lu').defineFor(Matrix)
	const { decomposeCholesky } = require('./decompose-cholesky').defineFor(Matrix)

	const determinantFromLU = isPrimitive
		? ({ U, numSwaps }, M, N) => {
			if (M !== N) { throw new Error("not square") }

			let prod = U[0]
			if (prod === 0) { return 0 }
			for (let i = 1; i < N; i++) {
				const u = U[i * N + i]
				if (u === _ZERO) { return 0 }
				prod *= u
			}
			if (numSwaps % 2 === 1) { prod *= -1 }
			return prod
		}
		: ({ U, numSwaps }, M, N) => {
			if (M !== N) { throw new Error("not square") }

			const prod = _clone(U[0])
			if (_eq(prod, _ZERO)) { return _clone(_ZERO) }
			for (let i = 1; i < N; i++) {
				const u = U[i * N + i]
				if (_eq(u, _ZERO)) { return _clone(_ZERO) }
				_mulTo(prod, prod, u)
			}
			if (numSwaps % 2 === 1) { _negTo(prod, prod) }
			return prod
		}

	const determinant = (mat, M, N) => {
		const { length } = mat
		if (M * N !== length) { throw new Error("bad length") }
		if (M !== N) { throw new Error("not square") }

		const lu = decomposeLU(mat, M, N)
		return determinantFromLU(lu, M, N)
	}

	const determinantFromCholesky = isPrimitive
		? ({ L }, M, N) => {
			if (M !== N) { throw new Error("not square") }

			let prod = L[0]
			for (let i = 1; i < N; i++) {
				prod *= L[i * N + i]
			}
			return prod * prod
		}
		: ({ L }, M, N) => {
			if (M !== N) { throw new Error("not square") }

			const prod = _clone(L[0])
			for (let i = 1; i < N; i++) {
				_mulTo(prod, prod, L[i * N + i])
			}
			_mulTo(prod, prod, prod)
			return prod
		}

	const determinantViaCholesky = (mat, M, N) => {
		const { length } = mat
		if (M * N !== length) { throw new Error("bad length") }
		if (M !== N) { throw new Error("not square") }

		const cholesky = decomposeCholesky(mat, M, N)
		return determinantFromCholesky(cholesky, M, N)
	}

	return {
		determinantFromLU,
		determinant,
		determinantFromCholesky,
		determinantViaCholesky,
	}
})

module.exports = { defineFor }
