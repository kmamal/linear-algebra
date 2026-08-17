const { memoize } = require('@kmamal/util/function/memoize')

const X = 0
const Y = 1
const Z = 2

const _tmp1 = {}
const _tmp2 = {}

const defineFor = memoize((Algebra) => {
	const {
		__info: { isPrimitive },
		isFinite: _isFinite,
		isNaN: _isNaN,
		_clone,
		_copy,
		neg: _neg,
		abs: _abs,
		add: _add,
		sub: _sub,
		mul: _mul,
		div: _div,
		eq: _eq,
		neq: _neq,
		sqrt: _sqrt,
		acos: _acos,
		max: _max,
		min: _min,
		fromNumber: _fromNumber,
		toNumber: _toNumber,
		_negTo,
		_absTo,
		_addTo,
		_subTo,
		_mulTo,
		_divTo,
		_inverseTo,
		_minTo,
		_maxTo,
	} = Algebra

	const _MINUS_ONE = _fromNumber(-1)
	const _ZERO = _fromNumber(0)
	const _ONE = _fromNumber(1)
	const _TWO = _fromNumber(2)

	const isFinite = ([ x, y, z ]) => true
		&& _isFinite(x)
		&& _isFinite(y)
		&& _isFinite(z)

	const isNaN = ([ x, y, z ]) => false
		|| _isNaN(x)
		|| _isNaN(y)
		|| _isNaN(z)

	const clone = isPrimitive
		? ([ x, y, z ]) => [
			x,
			y,
			z,
		]
		: ([ x, y, z ]) => [
			_clone(x),
			_clone(y),
			_clone(z),
		]
	const copy = isPrimitive
		? (dst, [ x, y, z ]) => {
			dst[X] = x
			dst[Y] = y
			dst[Z] = z
		}
		: (dst, [ x, y, z ]) => {
			_copy(dst[X], x)
			_copy(dst[Y], y)
			_copy(dst[Z], z)
		}

	const neg = isPrimitive
		? ([ x, y, z ]) => [
			-x,
			-y,
			-z,
		]
		: ([ x, y, z ]) => [
			_neg(x),
			_neg(y),
			_neg(z),
		]
	const negTo = isPrimitive
		? (dst, [ x, y, z ]) => {
			dst[X] = -x
			dst[Y] = -y
			dst[Z] = -z
			return dst
		}
		: (dst, [ x, y, z ]) => {
			_negTo(dst[X], x)
			_negTo(dst[Y], y)
			_negTo(dst[Z], z)
			return dst
		}
	const neg$$$ = isPrimitive
		? (v) => {
			const [ x, y, z ] = v
			v[X] = -x
			v[Y] = -y
			v[Z] = -z
			return v
		}
		: (v) => {
			const [ x, y, z ] = v
			_negTo(x, x)
			_negTo(y, y)
			_negTo(z, z)
			return v
		}
	neg.to = negTo
	neg.$$$ = neg$$$

	const abs = isPrimitive
		? ([ x, y, z ]) => [
			_abs(x),
			_abs(y),
			_abs(z),
		]
		: ([ x, y, z ]) => [
			_abs(x),
			_abs(y),
			_abs(z),
		]
	const absTo = isPrimitive
		? (dst, [ x, y, z ]) => {
			dst[X] = _abs(x)
			dst[Y] = _abs(y)
			dst[Z] = _abs(z)
			return dst
		}
		: (dst, [ x, y, z ]) => {
			_absTo(dst[X], x)
			_absTo(dst[Y], y)
			_absTo(dst[Z], z)
			return dst
		}
	const abs$$$ = isPrimitive
		? (v) => {
			const [ x, y, z ] = v
			v[X] = _abs(x)
			v[Y] = _abs(y)
			v[Z] = _abs(z)
			return v
		}
		: (v) => {
			const [ x, y, z ] = v
			_absTo(x, x)
			_absTo(y, y)
			_absTo(z, z)
			return v
		}
	abs.to = absTo
	abs.$$$ = abs$$$

	const add = isPrimitive
		? ([ ax, ay, az ], [ bx, by, bz ]) => [
			ax + bx,
			ay + by,
			az + bz,
		]
		: ([ ax, ay, az ], [ bx, by, bz ]) => [
			_add(ax, bx),
			_add(ay, by),
			_add(az, bz),
		]
	const addTo = isPrimitive
		? (dst, [ ax, ay, az ], [ bx, by, bz ]) => {
			dst[X] = ax + bx
			dst[Y] = ay + by
			dst[Z] = az + bz
			return dst
		}
		: (dst, [ ax, ay, az ], [ bx, by, bz ]) => {
			_addTo(dst[X], ax, bx)
			_addTo(dst[Y], ay, by)
			_addTo(dst[Z], az, bz)
			return dst
		}
	const add$$$ = isPrimitive
		? (a, [ bx, by, bz ]) => {
			a[X] += bx
			a[Y] += by
			a[Z] += bz
			return a
		}
		: (a, [ bx, by, bz ]) => {
			const [ ax, ay, az ] = a
			_addTo(ax, ax, bx)
			_addTo(ay, ay, by)
			_addTo(az, az, bz)
			return a
		}
	add.to = addTo
	add.$$$ = add$$$

	const sub = isPrimitive
		? ([ ax, ay, az ], [ bx, by, bz ]) => [
			ax - bx,
			ay - by,
			az - bz,
		]
		: ([ ax, ay, az ], [ bx, by, bz ]) => [
			_sub(ax, bx),
			_sub(ay, by),
			_sub(az, bz),
		]
	const subTo = isPrimitive
		? (dst, [ ax, ay, az ], [ bx, by, bz ]) => {
			dst[X] = ax - bx
			dst[Y] = ay - by
			dst[Z] = az - bz
			return dst
		}
		: (dst, [ ax, ay, az ], [ bx, by, bz ]) => {
			_subTo(dst[X], ax, bx)
			_subTo(dst[Y], ay, by)
			_subTo(dst[Z], az, bz)
			return dst
		}
	const sub$$$ = isPrimitive
		? (a, [ bx, by, bz ]) => {
			a[X] -= bx
			a[Y] -= by
			a[Z] -= bz
			return a
		}
		: (a, [ bx, by, bz ]) => {
			const [ ax, ay, az ] = a
			_subTo(ax, ax, bx)
			_subTo(ay, ay, by)
			_subTo(az, az, bz)
			return a
		}
	sub.to = subTo
	sub.$$$ = sub$$$

	const mul = isPrimitive
		? ([ ax, ay, az ], [ bx, by, bz ]) => [
			ax * bx,
			ay * by,
			az * bz,
		]
		: ([ ax, ay, az ], [ bx, by, bz ]) => [
			_mul(ax, bx),
			_mul(ay, by),
			_mul(az, bz),
		]
	const mulTo = isPrimitive
		? (dst, [ ax, ay, az ], [ bx, by, bz ]) => {
			dst[X] = ax * bx
			dst[Y] = ay * by
			dst[Z] = az * bz
			return dst
		}
		: (dst, [ ax, ay, az ], [ bx, by, bz ]) => {
			_mulTo(dst[X], ax, bx)
			_mulTo(dst[Y], ay, by)
			_mulTo(dst[Z], az, bz)
			return dst
		}
	const mul$$$ = isPrimitive
		? (a, [ bx, by, bz ]) => {
			a[X] *= bx
			a[Y] *= by
			a[Z] *= bz
			return a
		}
		: (a, [ bx, by, bz ]) => {
			const [ ax, ay, az ] = a
			_mulTo(ax, ax, bx)
			_mulTo(ay, ay, by)
			_mulTo(az, az, bz)
			return a
		}
	mul.to = mulTo
	mul.$$$ = mul$$$

	const div = isPrimitive
		? ([ ax, ay, az ], [ bx, by, bz ]) => [
			ax / bx,
			ay / by,
			az / bz,
		]
		: ([ ax, ay, az ], [ bx, by, bz ]) => [
			_div(ax, bx),
			_div(ay, by),
			_div(az, bz),
		]
	const divTo = isPrimitive
		? (dst, [ ax, ay, az ], [ bx, by, bz ]) => {
			dst[X] = ax / bx
			dst[Y] = ay / by
			dst[Z] = az / bz
			return dst
		}
		: (dst, [ ax, ay, az ], [ bx, by, bz ]) => {
			_divTo(dst[X], ax, bx)
			_divTo(dst[Y], ay, by)
			_divTo(dst[Z], az, bz)
			return dst
		}
	const div$$$ = isPrimitive
		? (a, [ bx, by, bz ]) => {
			a[X] /= bx
			a[Y] /= by
			a[Z] /= bz
			return a
		}
		: (a, [ bx, by, bz ]) => {
			const [ ax, ay, az ] = a
			_divTo(ax, ax, bx)
			_divTo(ay, ay, by)
			_divTo(az, az, bz)
			return a
		}
	div.to = divTo
	div.$$$ = div$$$

	const dot = isPrimitive
		? ([ ax, ay, az ], [ bx, by, bz ]) => _ZERO
			+ ax * bx
			+ ay * by
			+ az * bz
		: ([ ax, ay, az ], [ bx, by, bz ]) => {
			_mulTo(_tmp1, ax, bx)
			_mulTo(_tmp2, ay, by)
			_addTo(_tmp1, _tmp1, _tmp2)
			_mulTo(_tmp2, az, bz)
			return _add(_tmp1, _tmp2)
		}
	const dotTo = !isPrimitive
		? (dst, [ ax, ay, az ], [ bx, by, bz ]) => {
			_mulTo(_tmp1, ax, bx)
			_mulTo(_tmp2, ay, by)
			_addTo(_tmp1, _tmp1, _tmp2)
			_mulTo(_tmp2, az, bz)
			_addTo(dst, _tmp1, _tmp2)
			return dst
		}
		: null
	dot.to = dotTo

	const cross = isPrimitive
		? ([ ax, ay, az ], [ bx, by, bz ]) => [
			ay * bz - az * by,
			az * bx - ax * bz,
			ax * by - ay * bx,
		]
		: ([ ax, ay, az ], [ bx, by, bz ]) => {
			_mulTo(_tmp1, ay, bz)
			_mulTo(_tmp2, az, by)
			const x = _sub(_tmp1, _tmp2)
			_mulTo(_tmp1, az, bx)
			_mulTo(_tmp2, ax, bz)
			const y = _sub(_tmp1, _tmp2)
			_mulTo(_tmp1, ax, by)
			_mulTo(_tmp2, ay, bx)
			const z = _sub(_tmp1, _tmp2)
			return [ x, y, z ]
		}

	const angle2 = isPrimitive
		? (a, b) => {
			const cosa = dot(a, b) / (norm(a) * norm(b))
			return _acos(_min(_max(cosa, _MINUS_ONE), _ONE))
		}
		: (a, b) => {
			const normProd = {}
			normTo(_tmp1, a)
			normTo(normProd, b)
			_mulTo(normProd, normProd, _tmp1)
			dotTo(_tmp2, a, b)
			_divTo(_tmp2, _tmp2, normProd)
			_maxTo(_tmp2, _tmp2, _MINUS_ONE)
			_minTo(_tmp2, _tmp2, _ONE)
			return _acos(_tmp2)
		}

	const eq = isPrimitive
		? ([ ax, ay, az ], [ bx, by, bz ]) => true
			&& ax === bx
			&& ay === by
			&& az === bz
		: ([ ax, ay, az ], [ bx, by, bz ]) => true
			&& _eq(ax, bx)
			&& _eq(ay, by)
			&& _eq(az, bz)

	const neq = isPrimitive
		? ([ ax, ay, az ], [ bx, by, bz ]) => false
			|| ax !== bx
			|| ay !== by
			|| az !== bz
		: ([ ax, ay, az ], [ bx, by, bz ]) => false
			|| _neq(ax, bx)
			|| _neq(ay, by)
			|| _neq(az, bz)

	const scale = isPrimitive
		? ([ x, y, z ], s) => [
			x * s,
			y * s,
			z * s,
		]
		: ([ x, y, z ], s) => [
			_mul(x, s),
			_mul(y, s),
			_mul(z, s),
		]
	const scaleTo = isPrimitive
		? (dst, [ x, y, z ], s) => {
			dst[X] = x * s
			dst[Y] = y * s
			dst[Z] = z * s
			return dst
		}
		: (dst, [ x, y, z ], s) => {
			_mulTo(dst[X], x, s)
			_mulTo(dst[Y], y, s)
			_mulTo(dst[Z], z, s)
			return dst
		}
	const scale$$$ = isPrimitive
		? (v, s) => {
			v[X] *= s
			v[Y] *= s
			v[Z] *= s
			return v
		}
		: (v, s) => {
			const [ x, y, z ] = v
			_mulTo(x, x, s)
			_mulTo(y, y, s)
			_mulTo(z, z, s)
			return v
		}
	scale.to = scaleTo
	scale.$$$ = scale$$$

	const normSquared = isPrimitive
		? ([ x, y, z ]) => _ZERO
			+ x ** _TWO
			+ y ** _TWO
			+ z ** _TWO
		: (v) => dot(v, v)
	const normSquaredTo = !isPrimitive
		? (dst, v) => dotTo(dst, v, v)
		: null

	const norm = (v) => _sqrt(normSquared(v))
	const normTo = !isPrimitive
		? (dst, v) => {
			normSquaredTo(dst, v)
			_copy(dst, _sqrt(dst))
			return dst
		}
		: null

	const _inverseNormTo = !isPrimitive
		? (dst, v) => {
			normTo(dst, v)
			_inverseTo(dst, dst)
			return dst
		}
		: null

	const normalize = isPrimitive
		? (v) => scale(v, _ONE / norm(v))
		: (v) => scale(v, _inverseNormTo(_tmp1, v))
	const normalizeTo = isPrimitive
		? (dst, v) => scaleTo(dst, v, _ONE / norm(v))
		: (dst, v) => scaleTo(dst, v, _inverseNormTo(_tmp1, v))
	const normalize$$$ = isPrimitive
		? (v) => scale$$$(v, _ONE / norm(v))
		: (v) => scale$$$(v, _inverseNormTo(_tmp1, v))
	normalize.to = normalizeTo
	normalize.$$$ = normalize$$$

	const fromNumbers = (_x, _y, _z) => [
		_fromNumber(_x),
		_fromNumber(_y),
		_fromNumber(_z),
	]
	const toNumbers = ([ x, y, z ]) => [
		_toNumber(x),
		_toNumber(y),
		_toNumber(z),
	]

	return {
		Algebra,
		...{ X, Y, Z },
		...{ isFinite, isNaN },
		...{ clone, copy },
		...{ neg, abs, add, sub, mul, div },
		...{ dot, cross, angle2 },
		...{ eq, neq },
		...{ scale, norm, normSquared, normalize },
		...{ fromNumbers, toNumbers },
	}
})

module.exports = { defineFor }
