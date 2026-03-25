// @__NO_SIDE_EFFECTS__
function mi(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const Te = {}, on = [], gt = () => {
}, Uo = () => !1, ds = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), gi = (e) => e.startsWith("onUpdate:"), Be = Object.assign, vi = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, wl = Object.prototype.hasOwnProperty, ye = (e, t) => wl.call(e, t), re = Array.isArray, rn = (e) => Ln(e) === "[object Map]", jo = (e) => Ln(e) === "[object Set]", Vi = (e) => Ln(e) === "[object Date]", fe = (e) => typeof e == "function", Me = (e) => typeof e == "string", yt = (e) => typeof e == "symbol", _e = (e) => e !== null && typeof e == "object", Vo = (e) => (_e(e) || fe(e)) && fe(e.then) && fe(e.catch), qo = Object.prototype.toString, Ln = (e) => qo.call(e), Sl = (e) => Ln(e).slice(8, -1), Wo = (e) => Ln(e) === "[object Object]", hs = (e) => Me(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, yn = /* @__PURE__ */ mi(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), ps = (e) => {
  const t = /* @__PURE__ */ Object.create(null);
  return ((n) => t[n] || (t[n] = e(n)));
}, Cl = /-\w/g, nt = ps(
  (e) => e.replace(Cl, (t) => t.slice(1).toUpperCase())
), Tl = /\B([A-Z])/g, Qt = ps(
  (e) => e.replace(Tl, "-$1").toLowerCase()
), Ko = ps((e) => e.charAt(0).toUpperCase() + e.slice(1)), Ms = ps(
  (e) => e ? `on${Ko(e)}` : ""
), mt = (e, t) => !Object.is(e, t), zn = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, zo = (e, t, n, s = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: s,
    value: n
  });
}, yi = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
}, xl = (e) => {
  const t = Me(e) ? Number(e) : NaN;
  return isNaN(t) ? e : t;
};
let qi;
const ms = () => qi || (qi = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function et(e) {
  if (re(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const s = e[n], i = Me(s) ? Ml(s) : et(s);
      if (i)
        for (const o in i)
          t[o] = i[o];
    }
    return t;
  } else if (Me(e) || _e(e))
    return e;
}
const kl = /;(?![^(]*\))/g, El = /:([^]+)/, Al = /\/\*[^]*?\*\//g;
function Ml(e) {
  const t = {};
  return e.replace(Al, "").split(kl).forEach((n) => {
    if (n) {
      const s = n.split(El);
      s.length > 1 && (t[s[0].trim()] = s[1].trim());
    }
  }), t;
}
function Ee(e) {
  let t = "";
  if (Me(e))
    t = e;
  else if (re(e))
    for (let n = 0; n < e.length; n++) {
      const s = Ee(e[n]);
      s && (t += s + " ");
    }
  else if (_e(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const Il = "itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,readonly", $l = /* @__PURE__ */ mi(Il);
function Yo(e) {
  return !!e || e === "";
}
function Rl(e, t) {
  if (e.length !== t.length) return !1;
  let n = !0;
  for (let s = 0; n && s < e.length; s++)
    n = _i(e[s], t[s]);
  return n;
}
function _i(e, t) {
  if (e === t) return !0;
  let n = Vi(e), s = Vi(t);
  if (n || s)
    return n && s ? e.getTime() === t.getTime() : !1;
  if (n = yt(e), s = yt(t), n || s)
    return e === t;
  if (n = re(e), s = re(t), n || s)
    return n && s ? Rl(e, t) : !1;
  if (n = _e(e), s = _e(t), n || s) {
    if (!n || !s)
      return !1;
    const i = Object.keys(e).length, o = Object.keys(t).length;
    if (i !== o)
      return !1;
    for (const r in e) {
      const l = e.hasOwnProperty(r), a = t.hasOwnProperty(r);
      if (l && !a || !l && a || !_i(e[r], t[r]))
        return !1;
    }
  }
  return String(e) === String(t);
}
const Jo = (e) => !!(e && e.__v_isRef === !0), ee = (e) => Me(e) ? e : e == null ? "" : re(e) || _e(e) && (e.toString === qo || !fe(e.toString)) ? Jo(e) ? ee(e.value) : JSON.stringify(e, Xo, 2) : String(e), Xo = (e, t) => Jo(t) ? Xo(e, t.value) : rn(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [s, i], o) => (n[Is(s, o) + " =>"] = i, n),
    {}
  )
} : jo(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Is(n))
} : yt(t) ? Is(t) : _e(t) && !re(t) && !Wo(t) ? String(t) : t, Is = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    yt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
let Fe;
class Go {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this.__v_skip = !0, this.parent = Fe, !t && Fe && (this.index = (Fe.scopes || (Fe.scopes = [])).push(
      this
    ) - 1);
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, n;
      if (this.scopes)
        for (t = 0, n = this.scopes.length; t < n; t++)
          this.scopes[t].pause();
      for (t = 0, n = this.effects.length; t < n; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, n;
      if (this.scopes)
        for (t = 0, n = this.scopes.length; t < n; t++)
          this.scopes[t].resume();
      for (t = 0, n = this.effects.length; t < n; t++)
        this.effects[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = Fe;
      try {
        return Fe = this, t();
      } finally {
        Fe = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Fe, Fe = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    this._on > 0 && --this._on === 0 && (Fe = this.prevScope, this.prevScope = void 0);
  }
  stop(t) {
    if (this._active) {
      this._active = !1;
      let n, s;
      for (n = 0, s = this.effects.length; n < s; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, s = this.cleanups.length; n < s; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        for (n = 0, s = this.scopes.length; n < s; n++)
          this.scopes[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const i = this.parent.scopes.pop();
        i && i !== this && (this.parent.scopes[this.index] = i, i.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function Qo(e) {
  return new Go(e);
}
function Zo() {
  return Fe;
}
function Pl(e, t = !1) {
  Fe && Fe.cleanups.push(e);
}
let ke;
const $s = /* @__PURE__ */ new WeakSet();
class er {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Fe && Fe.active && Fe.effects.push(this);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, $s.has(this) && ($s.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || nr(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Wi(this), sr(this);
    const t = ke, n = st;
    ke = this, st = !0;
    try {
      return this.fn();
    } finally {
      ir(this), ke = t, st = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Si(t);
      this.deps = this.depsTail = void 0, Wi(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? $s.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    zs(this) && this.run();
  }
  get dirty() {
    return zs(this);
  }
}
let tr = 0, _n, bn;
function nr(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = bn, bn = e;
    return;
  }
  e.next = _n, _n = e;
}
function bi() {
  tr++;
}
function wi() {
  if (--tr > 0)
    return;
  if (bn) {
    let t = bn;
    for (bn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; _n; ) {
    let t = _n;
    for (_n = void 0; t; ) {
      const n = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (s) {
          e || (e = s);
        }
      t = n;
    }
  }
  if (e) throw e;
}
function sr(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function ir(e) {
  let t, n = e.depsTail, s = n;
  for (; s; ) {
    const i = s.prevDep;
    s.version === -1 ? (s === n && (n = i), Si(s), Ol(s)) : t = s, s.dep.activeLink = s.prevActiveLink, s.prevActiveLink = void 0, s = i;
  }
  e.deps = t, e.depsTail = n;
}
function zs(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (or(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function or(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === En) || (e.globalVersion = En, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !zs(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = ke, s = st;
  ke = e, st = !0;
  try {
    sr(e);
    const i = e.fn(e._value);
    (t.version === 0 || mt(i, e._value)) && (e.flags |= 128, e._value = i, t.version++);
  } catch (i) {
    throw t.version++, i;
  } finally {
    ke = n, st = s, ir(e), e.flags &= -3;
  }
}
function Si(e, t = !1) {
  const { dep: n, prevSub: s, nextSub: i } = e;
  if (s && (s.nextSub = i, e.prevSub = void 0), i && (i.prevSub = s, e.nextSub = void 0), n.subs === e && (n.subs = s, !s && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      Si(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ol(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let st = !0;
const rr = [];
function $t() {
  rr.push(st), st = !1;
}
function Rt() {
  const e = rr.pop();
  st = e === void 0 ? !0 : e;
}
function Wi(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = ke;
    ke = void 0;
    try {
      t();
    } finally {
      ke = n;
    }
  }
}
let En = 0;
class Ll {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Ci {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!ke || !st || ke === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== ke)
      n = this.activeLink = new Ll(ke, this), ke.deps ? (n.prevDep = ke.depsTail, ke.depsTail.nextDep = n, ke.depsTail = n) : ke.deps = ke.depsTail = n, lr(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const s = n.nextDep;
      s.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = s), n.prevDep = ke.depsTail, n.nextDep = void 0, ke.depsTail.nextDep = n, ke.depsTail = n, ke.deps === n && (ke.deps = s);
    }
    return n;
  }
  trigger(t) {
    this.version++, En++, this.notify(t);
  }
  notify(t) {
    bi();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      wi();
    }
  }
}
function lr(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let s = t.deps; s; s = s.nextDep)
        lr(s);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const ns = /* @__PURE__ */ new WeakMap(), Jt = /* @__PURE__ */ Symbol(
  ""
), Ys = /* @__PURE__ */ Symbol(
  ""
), An = /* @__PURE__ */ Symbol(
  ""
);
function He(e, t, n) {
  if (st && ke) {
    let s = ns.get(e);
    s || ns.set(e, s = /* @__PURE__ */ new Map());
    let i = s.get(n);
    i || (s.set(n, i = new Ci()), i.map = s, i.key = n), i.track();
  }
}
function Et(e, t, n, s, i, o) {
  const r = ns.get(e);
  if (!r) {
    En++;
    return;
  }
  const l = (a) => {
    a && a.trigger();
  };
  if (bi(), t === "clear")
    r.forEach(l);
  else {
    const a = re(e), u = a && hs(n);
    if (a && n === "length") {
      const c = Number(s);
      r.forEach((d, m) => {
        (m === "length" || m === An || !yt(m) && m >= c) && l(d);
      });
    } else
      switch ((n !== void 0 || r.has(void 0)) && l(r.get(n)), u && l(r.get(An)), t) {
        case "add":
          a ? u && l(r.get("length")) : (l(r.get(Jt)), rn(e) && l(r.get(Ys)));
          break;
        case "delete":
          a || (l(r.get(Jt)), rn(e) && l(r.get(Ys)));
          break;
        case "set":
          rn(e) && l(r.get(Jt));
          break;
      }
  }
  wi();
}
function Bl(e, t) {
  const n = ns.get(e);
  return n && n.get(t);
}
function Zt(e) {
  const t = /* @__PURE__ */ me(e);
  return t === e ? t : (He(t, "iterate", An), /* @__PURE__ */ Xe(e) ? t : t.map(it));
}
function gs(e) {
  return He(e = /* @__PURE__ */ me(e), "iterate", An), e;
}
function ht(e, t) {
  return /* @__PURE__ */ Pt(e) ? an(/* @__PURE__ */ Mt(e) ? it(t) : t) : it(t);
}
const Nl = {
  __proto__: null,
  [Symbol.iterator]() {
    return Rs(this, Symbol.iterator, (e) => ht(this, e));
  },
  concat(...e) {
    return Zt(this).concat(
      ...e.map((t) => re(t) ? Zt(t) : t)
    );
  },
  entries() {
    return Rs(this, "entries", (e) => (e[1] = ht(this, e[1]), e));
  },
  every(e, t) {
    return St(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return St(
      this,
      "filter",
      e,
      t,
      (n) => n.map((s) => ht(this, s)),
      arguments
    );
  },
  find(e, t) {
    return St(
      this,
      "find",
      e,
      t,
      (n) => ht(this, n),
      arguments
    );
  },
  findIndex(e, t) {
    return St(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return St(
      this,
      "findLast",
      e,
      t,
      (n) => ht(this, n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return St(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return St(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Ps(this, "includes", e);
  },
  indexOf(...e) {
    return Ps(this, "indexOf", e);
  },
  join(e) {
    return Zt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Ps(this, "lastIndexOf", e);
  },
  map(e, t) {
    return St(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return fn(this, "pop");
  },
  push(...e) {
    return fn(this, "push", e);
  },
  reduce(e, ...t) {
    return Ki(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Ki(this, "reduceRight", e, t);
  },
  shift() {
    return fn(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return St(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return fn(this, "splice", e);
  },
  toReversed() {
    return Zt(this).toReversed();
  },
  toSorted(e) {
    return Zt(this).toSorted(e);
  },
  toSpliced(...e) {
    return Zt(this).toSpliced(...e);
  },
  unshift(...e) {
    return fn(this, "unshift", e);
  },
  values() {
    return Rs(this, "values", (e) => ht(this, e));
  }
};
function Rs(e, t, n) {
  const s = gs(e), i = s[t]();
  return s !== e && !/* @__PURE__ */ Xe(e) && (i._next = i.next, i.next = () => {
    const o = i._next();
    return o.done || (o.value = n(o.value)), o;
  }), i;
}
const Dl = Array.prototype;
function St(e, t, n, s, i, o) {
  const r = gs(e), l = r !== e && !/* @__PURE__ */ Xe(e), a = r[t];
  if (a !== Dl[t]) {
    const d = a.apply(e, o);
    return l ? it(d) : d;
  }
  let u = n;
  r !== e && (l ? u = function(d, m) {
    return n.call(this, ht(e, d), m, e);
  } : n.length > 2 && (u = function(d, m) {
    return n.call(this, d, m, e);
  }));
  const c = a.call(r, u, s);
  return l && i ? i(c) : c;
}
function Ki(e, t, n, s) {
  const i = gs(e), o = i !== e && !/* @__PURE__ */ Xe(e);
  let r = n, l = !1;
  i !== e && (o ? (l = s.length === 0, r = function(u, c, d) {
    return l && (l = !1, u = ht(e, u)), n.call(this, u, ht(e, c), d, e);
  }) : n.length > 3 && (r = function(u, c, d) {
    return n.call(this, u, c, d, e);
  }));
  const a = i[t](r, ...s);
  return l ? ht(e, a) : a;
}
function Ps(e, t, n) {
  const s = /* @__PURE__ */ me(e);
  He(s, "iterate", An);
  const i = s[t](...n);
  return (i === -1 || i === !1) && /* @__PURE__ */ vs(n[0]) ? (n[0] = /* @__PURE__ */ me(n[0]), s[t](...n)) : i;
}
function fn(e, t, n = []) {
  $t(), bi();
  const s = (/* @__PURE__ */ me(e))[t].apply(e, n);
  return wi(), Rt(), s;
}
const Fl = /* @__PURE__ */ mi("__proto__,__v_isRef,__isVue"), ar = new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(yt)
);
function Hl(e) {
  yt(e) || (e = String(e));
  const t = /* @__PURE__ */ me(this);
  return He(t, "has", e), t.hasOwnProperty(e);
}
class cr {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, s) {
    if (n === "__v_skip") return t.__v_skip;
    const i = this._isReadonly, o = this._isShallow;
    if (n === "__v_isReactive")
      return !i;
    if (n === "__v_isReadonly")
      return i;
    if (n === "__v_isShallow")
      return o;
    if (n === "__v_raw")
      return s === (i ? o ? Xl : hr : o ? dr : fr).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(s) ? t : void 0;
    const r = re(t);
    if (!i) {
      let a;
      if (r && (a = Nl[n]))
        return a;
      if (n === "hasOwnProperty")
        return Hl;
    }
    const l = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Ae(t) ? t : s
    );
    if ((yt(n) ? ar.has(n) : Fl(n)) || (i || He(t, "get", n), o))
      return l;
    if (/* @__PURE__ */ Ae(l)) {
      const a = r && hs(n) ? l : l.value;
      return i && _e(a) ? /* @__PURE__ */ Xs(a) : a;
    }
    return _e(l) ? i ? /* @__PURE__ */ Xs(l) : /* @__PURE__ */ Bn(l) : l;
  }
}
class ur extends cr {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, s, i) {
    let o = t[n];
    const r = re(t) && hs(n);
    if (!this._isShallow) {
      const u = /* @__PURE__ */ Pt(o);
      if (!/* @__PURE__ */ Xe(s) && !/* @__PURE__ */ Pt(s) && (o = /* @__PURE__ */ me(o), s = /* @__PURE__ */ me(s)), !r && /* @__PURE__ */ Ae(o) && !/* @__PURE__ */ Ae(s))
        return u || (o.value = s), !0;
    }
    const l = r ? Number(n) < t.length : ye(t, n), a = Reflect.set(
      t,
      n,
      s,
      /* @__PURE__ */ Ae(t) ? t : i
    );
    return t === /* @__PURE__ */ me(i) && (l ? mt(s, o) && Et(t, "set", n, s) : Et(t, "add", n, s)), a;
  }
  deleteProperty(t, n) {
    const s = ye(t, n);
    t[n];
    const i = Reflect.deleteProperty(t, n);
    return i && s && Et(t, "delete", n, void 0), i;
  }
  has(t, n) {
    const s = Reflect.has(t, n);
    return (!yt(n) || !ar.has(n)) && He(t, "has", n), s;
  }
  ownKeys(t) {
    return He(
      t,
      "iterate",
      re(t) ? "length" : Jt
    ), Reflect.ownKeys(t);
  }
}
class Ul extends cr {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, n) {
    return !0;
  }
  deleteProperty(t, n) {
    return !0;
  }
}
const jl = /* @__PURE__ */ new ur(), Vl = /* @__PURE__ */ new Ul(), ql = /* @__PURE__ */ new ur(!0);
const Js = (e) => e, Fn = (e) => Reflect.getPrototypeOf(e);
function Wl(e, t, n) {
  return function(...s) {
    const i = this.__v_raw, o = /* @__PURE__ */ me(i), r = rn(o), l = e === "entries" || e === Symbol.iterator && r, a = e === "keys" && r, u = i[e](...s), c = n ? Js : t ? an : it;
    return !t && He(
      o,
      "iterate",
      a ? Ys : Jt
    ), Be(
      // inheriting all iterator properties
      Object.create(u),
      {
        // iterator protocol
        next() {
          const { value: d, done: m } = u.next();
          return m ? { value: d, done: m } : {
            value: l ? [c(d[0]), c(d[1])] : c(d),
            done: m
          };
        }
      }
    );
  };
}
function Hn(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Kl(e, t) {
  const n = {
    get(i) {
      const o = this.__v_raw, r = /* @__PURE__ */ me(o), l = /* @__PURE__ */ me(i);
      e || (mt(i, l) && He(r, "get", i), He(r, "get", l));
      const { has: a } = Fn(r), u = t ? Js : e ? an : it;
      if (a.call(r, i))
        return u(o.get(i));
      if (a.call(r, l))
        return u(o.get(l));
      o !== r && o.get(i);
    },
    get size() {
      const i = this.__v_raw;
      return !e && He(/* @__PURE__ */ me(i), "iterate", Jt), i.size;
    },
    has(i) {
      const o = this.__v_raw, r = /* @__PURE__ */ me(o), l = /* @__PURE__ */ me(i);
      return e || (mt(i, l) && He(r, "has", i), He(r, "has", l)), i === l ? o.has(i) : o.has(i) || o.has(l);
    },
    forEach(i, o) {
      const r = this, l = r.__v_raw, a = /* @__PURE__ */ me(l), u = t ? Js : e ? an : it;
      return !e && He(a, "iterate", Jt), l.forEach((c, d) => i.call(o, u(c), u(d), r));
    }
  };
  return Be(
    n,
    e ? {
      add: Hn("add"),
      set: Hn("set"),
      delete: Hn("delete"),
      clear: Hn("clear")
    } : {
      add(i) {
        const o = /* @__PURE__ */ me(this), r = Fn(o), l = /* @__PURE__ */ me(i), a = !t && !/* @__PURE__ */ Xe(i) && !/* @__PURE__ */ Pt(i) ? l : i;
        return r.has.call(o, a) || mt(i, a) && r.has.call(o, i) || mt(l, a) && r.has.call(o, l) || (o.add(a), Et(o, "add", a, a)), this;
      },
      set(i, o) {
        !t && !/* @__PURE__ */ Xe(o) && !/* @__PURE__ */ Pt(o) && (o = /* @__PURE__ */ me(o));
        const r = /* @__PURE__ */ me(this), { has: l, get: a } = Fn(r);
        let u = l.call(r, i);
        u || (i = /* @__PURE__ */ me(i), u = l.call(r, i));
        const c = a.call(r, i);
        return r.set(i, o), u ? mt(o, c) && Et(r, "set", i, o) : Et(r, "add", i, o), this;
      },
      delete(i) {
        const o = /* @__PURE__ */ me(this), { has: r, get: l } = Fn(o);
        let a = r.call(o, i);
        a || (i = /* @__PURE__ */ me(i), a = r.call(o, i)), l && l.call(o, i);
        const u = o.delete(i);
        return a && Et(o, "delete", i, void 0), u;
      },
      clear() {
        const i = /* @__PURE__ */ me(this), o = i.size !== 0, r = i.clear();
        return o && Et(
          i,
          "clear",
          void 0,
          void 0
        ), r;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((i) => {
    n[i] = Wl(i, e, t);
  }), n;
}
function Ti(e, t) {
  const n = Kl(e, t);
  return (s, i, o) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_raw" ? s : Reflect.get(
    ye(n, i) && i in s ? n : s,
    i,
    o
  );
}
const zl = {
  get: /* @__PURE__ */ Ti(!1, !1)
}, Yl = {
  get: /* @__PURE__ */ Ti(!1, !0)
}, Jl = {
  get: /* @__PURE__ */ Ti(!0, !1)
};
const fr = /* @__PURE__ */ new WeakMap(), dr = /* @__PURE__ */ new WeakMap(), hr = /* @__PURE__ */ new WeakMap(), Xl = /* @__PURE__ */ new WeakMap();
function Gl(e) {
  switch (e) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
function Ql(e) {
  return e.__v_skip || !Object.isExtensible(e) ? 0 : Gl(Sl(e));
}
// @__NO_SIDE_EFFECTS__
function Bn(e) {
  return /* @__PURE__ */ Pt(e) ? e : xi(
    e,
    !1,
    jl,
    zl,
    fr
  );
}
// @__NO_SIDE_EFFECTS__
function Zl(e) {
  return xi(
    e,
    !1,
    ql,
    Yl,
    dr
  );
}
// @__NO_SIDE_EFFECTS__
function Xs(e) {
  return xi(
    e,
    !0,
    Vl,
    Jl,
    hr
  );
}
function xi(e, t, n, s, i) {
  if (!_e(e) || e.__v_raw && !(t && e.__v_isReactive))
    return e;
  const o = Ql(e);
  if (o === 0)
    return e;
  const r = i.get(e);
  if (r)
    return r;
  const l = new Proxy(
    e,
    o === 2 ? s : n
  );
  return i.set(e, l), l;
}
// @__NO_SIDE_EFFECTS__
function Mt(e) {
  return /* @__PURE__ */ Pt(e) ? /* @__PURE__ */ Mt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Pt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Xe(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function vs(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function me(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ me(t) : e;
}
function ki(e) {
  return !ye(e, "__v_skip") && Object.isExtensible(e) && zo(e, "__v_skip", !0), e;
}
const it = (e) => _e(e) ? /* @__PURE__ */ Bn(e) : e, an = (e) => _e(e) ? /* @__PURE__ */ Xs(e) : e;
// @__NO_SIDE_EFFECTS__
function Ae(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function L(e) {
  return pr(e, !1);
}
// @__NO_SIDE_EFFECTS__
function ea(e) {
  return pr(e, !0);
}
function pr(e, t) {
  return /* @__PURE__ */ Ae(e) ? e : new ta(e, t);
}
class ta {
  constructor(t, n) {
    this.dep = new Ci(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ me(t), this._value = n ? t : it(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, s = this.__v_isShallow || /* @__PURE__ */ Xe(t) || /* @__PURE__ */ Pt(t);
    t = s ? t : /* @__PURE__ */ me(t), mt(t, n) && (this._rawValue = t, this._value = s ? t : it(t), this.dep.trigger());
  }
}
function G(e) {
  return /* @__PURE__ */ Ae(e) ? e.value : e;
}
const na = {
  get: (e, t, n) => t === "__v_raw" ? e : G(Reflect.get(e, t, n)),
  set: (e, t, n, s) => {
    const i = e[t];
    return /* @__PURE__ */ Ae(i) && !/* @__PURE__ */ Ae(n) ? (i.value = n, !0) : Reflect.set(e, t, n, s);
  }
};
function mr(e) {
  return /* @__PURE__ */ Mt(e) ? e : new Proxy(e, na);
}
// @__NO_SIDE_EFFECTS__
function sa(e) {
  const t = re(e) ? new Array(e.length) : {};
  for (const n in e)
    t[n] = oa(e, n);
  return t;
}
class ia {
  constructor(t, n, s) {
    this._object = t, this._key = n, this._defaultValue = s, this.__v_isRef = !0, this._value = void 0, this._raw = /* @__PURE__ */ me(t);
    let i = !0, o = t;
    if (!re(t) || !hs(String(n)))
      do
        i = !/* @__PURE__ */ vs(o) || /* @__PURE__ */ Xe(o);
      while (i && (o = o.__v_raw));
    this._shallow = i;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = G(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ Ae(this._raw[this._key])) {
      const n = this._object[this._key];
      if (/* @__PURE__ */ Ae(n)) {
        n.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return Bl(this._raw, this._key);
  }
}
function oa(e, t, n) {
  return new ia(e, t, n);
}
class ra {
  constructor(t, n, s) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ci(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = En - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = s;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    ke !== this)
      return nr(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return or(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function la(e, t, n = !1) {
  let s, i;
  return fe(e) ? s = e : (s = e.get, i = e.set), new ra(s, i, n);
}
const Un = {}, ss = /* @__PURE__ */ new WeakMap();
let zt;
function aa(e, t = !1, n = zt) {
  if (n) {
    let s = ss.get(n);
    s || ss.set(n, s = []), s.push(e);
  }
}
function ca(e, t, n = Te) {
  const { immediate: s, deep: i, once: o, scheduler: r, augmentJob: l, call: a } = n, u = (E) => i ? E : /* @__PURE__ */ Xe(E) || i === !1 || i === 0 ? At(E, 1) : At(E);
  let c, d, m, y, _ = !1, v = !1;
  if (/* @__PURE__ */ Ae(e) ? (d = () => e.value, _ = /* @__PURE__ */ Xe(e)) : /* @__PURE__ */ Mt(e) ? (d = () => u(e), _ = !0) : re(e) ? (v = !0, _ = e.some((E) => /* @__PURE__ */ Mt(E) || /* @__PURE__ */ Xe(E)), d = () => e.map((E) => {
    if (/* @__PURE__ */ Ae(E))
      return E.value;
    if (/* @__PURE__ */ Mt(E))
      return u(E);
    if (fe(E))
      return a ? a(E, 2) : E();
  })) : fe(e) ? t ? d = a ? () => a(e, 2) : e : d = () => {
    if (m) {
      $t();
      try {
        m();
      } finally {
        Rt();
      }
    }
    const E = zt;
    zt = c;
    try {
      return a ? a(e, 3, [y]) : e(y);
    } finally {
      zt = E;
    }
  } : d = gt, t && i) {
    const E = d, M = i === !0 ? 1 / 0 : i;
    d = () => At(E(), M);
  }
  const T = Zo(), x = () => {
    c.stop(), T && T.active && vi(T.effects, c);
  };
  if (o && t) {
    const E = t;
    t = (...M) => {
      E(...M), x();
    };
  }
  let g = v ? new Array(e.length).fill(Un) : Un;
  const N = (E) => {
    if (!(!(c.flags & 1) || !c.dirty && !E))
      if (t) {
        const M = c.run();
        if (i || _ || (v ? M.some((V, Q) => mt(V, g[Q])) : mt(M, g))) {
          m && m();
          const V = zt;
          zt = c;
          try {
            const Q = [
              M,
              // pass undefined as the old value when it's changed for the first time
              g === Un ? void 0 : v && g[0] === Un ? [] : g,
              y
            ];
            g = M, a ? a(t, 3, Q) : (
              // @ts-expect-error
              t(...Q)
            );
          } finally {
            zt = V;
          }
        }
      } else
        c.run();
  };
  return l && l(N), c = new er(d), c.scheduler = r ? () => r(N, !1) : N, y = (E) => aa(E, !1, c), m = c.onStop = () => {
    const E = ss.get(c);
    if (E) {
      if (a)
        a(E, 4);
      else
        for (const M of E) M();
      ss.delete(c);
    }
  }, t ? s ? N(!0) : g = c.run() : r ? r(N.bind(null, !0), !0) : c.run(), x.pause = c.pause.bind(c), x.resume = c.resume.bind(c), x.stop = x, x;
}
function At(e, t = 1 / 0, n) {
  if (t <= 0 || !_e(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Ae(e))
    At(e.value, t, n);
  else if (re(e))
    for (let s = 0; s < e.length; s++)
      At(e[s], t, n);
  else if (jo(e) || rn(e))
    e.forEach((s) => {
      At(s, t, n);
    });
  else if (Wo(e)) {
    for (const s in e)
      At(e[s], t, n);
    for (const s of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, s) && At(e[s], t, n);
  }
  return e;
}
function Nn(e, t, n, s) {
  try {
    return s ? e(...s) : e();
  } catch (i) {
    ys(i, t, n);
  }
}
function ot(e, t, n, s) {
  if (fe(e)) {
    const i = Nn(e, t, n, s);
    return i && Vo(i) && i.catch((o) => {
      ys(o, t, n);
    }), i;
  }
  if (re(e)) {
    const i = [];
    for (let o = 0; o < e.length; o++)
      i.push(ot(e[o], t, n, s));
    return i;
  }
}
function ys(e, t, n, s = !0) {
  const i = t ? t.vnode : null, { errorHandler: o, throwUnhandledErrorInProduction: r } = t && t.appContext.config || Te;
  if (t) {
    let l = t.parent;
    const a = t.proxy, u = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const c = l.ec;
      if (c) {
        for (let d = 0; d < c.length; d++)
          if (c[d](e, a, u) === !1)
            return;
      }
      l = l.parent;
    }
    if (o) {
      $t(), Nn(o, null, 10, [
        e,
        a,
        u
      ]), Rt();
      return;
    }
  }
  ua(e, n, i, s, r);
}
function ua(e, t, n, s = !0, i = !1) {
  if (i)
    throw e;
  console.error(e);
}
const je = [];
let ft = -1;
const ln = [];
let Dt = null, tn = 0;
const gr = /* @__PURE__ */ Promise.resolve();
let is = null;
function Gt(e) {
  const t = is || gr;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function fa(e) {
  let t = ft + 1, n = je.length;
  for (; t < n; ) {
    const s = t + n >>> 1, i = je[s], o = Mn(i);
    o < e || o === e && i.flags & 2 ? t = s + 1 : n = s;
  }
  return t;
}
function Ei(e) {
  if (!(e.flags & 1)) {
    const t = Mn(e), n = je[je.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Mn(n) ? je.push(e) : je.splice(fa(t), 0, e), e.flags |= 1, vr();
  }
}
function vr() {
  is || (is = gr.then(_r));
}
function da(e) {
  re(e) ? ln.push(...e) : Dt && e.id === -1 ? Dt.splice(tn + 1, 0, e) : e.flags & 1 || (ln.push(e), e.flags |= 1), vr();
}
function zi(e, t, n = ft + 1) {
  for (; n < je.length; n++) {
    const s = je[n];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid)
        continue;
      je.splice(n, 1), n--, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function yr(e) {
  if (ln.length) {
    const t = [...new Set(ln)].sort(
      (n, s) => Mn(n) - Mn(s)
    );
    if (ln.length = 0, Dt) {
      Dt.push(...t);
      return;
    }
    for (Dt = t, tn = 0; tn < Dt.length; tn++) {
      const n = Dt[tn];
      n.flags & 4 && (n.flags &= -2), n.flags & 8 || n(), n.flags &= -2;
    }
    Dt = null, tn = 0;
  }
}
const Mn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function _r(e) {
  try {
    for (ft = 0; ft < je.length; ft++) {
      const t = je[ft];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Nn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; ft < je.length; ft++) {
      const t = je[ft];
      t && (t.flags &= -2);
    }
    ft = -1, je.length = 0, yr(), is = null, (je.length || ln.length) && _r();
  }
}
let Ze = null, br = null;
function os(e) {
  const t = Ze;
  return Ze = e, br = e && e.type.__scopeId || null, t;
}
function _t(e, t = Ze, n) {
  if (!t || e._n)
    return e;
  const s = (...i) => {
    s._d && as(-1);
    const o = os(t);
    let r;
    try {
      r = e(...i);
    } finally {
      os(o), s._d && as(1);
    }
    return r;
  };
  return s._n = !0, s._c = !0, s._d = !0, s;
}
function _s(e, t) {
  if (Ze === null)
    return e;
  const n = xs(Ze), s = e.dirs || (e.dirs = []);
  for (let i = 0; i < t.length; i++) {
    let [o, r, l, a = Te] = t[i];
    o && (fe(o) && (o = {
      mounted: o,
      updated: o
    }), o.deep && At(r), s.push({
      dir: o,
      instance: n,
      value: r,
      oldValue: void 0,
      arg: l,
      modifiers: a
    }));
  }
  return e;
}
function jt(e, t, n, s) {
  const i = e.dirs, o = t && t.dirs;
  for (let r = 0; r < i.length; r++) {
    const l = i[r];
    o && (l.oldValue = o[r].value);
    let a = l.dir[s];
    a && ($t(), ot(a, n, 8, [
      e.el,
      l,
      e,
      t
    ]), Rt());
  }
}
function nn(e, t) {
  if (qe) {
    let n = qe.provides;
    const s = qe.parent && qe.parent.provides;
    s === n && (n = qe.provides = Object.create(s)), n[e] = t;
  }
}
function It(e, t, n = !1) {
  const s = Pi();
  if (s || Xt) {
    let i = Xt ? Xt._context.provides : s ? s.parent == null || s.ce ? s.vnode.appContext && s.vnode.appContext.provides : s.parent.provides : void 0;
    if (i && e in i)
      return i[e];
    if (arguments.length > 1)
      return n && fe(t) ? t.call(s && s.proxy) : t;
  }
}
function ha() {
  return !!(Pi() || Xt);
}
const pa = /* @__PURE__ */ Symbol.for("v-scx"), ma = () => It(pa);
function Pe(e, t, n) {
  return wr(e, t, n);
}
function wr(e, t, n = Te) {
  const { immediate: s, deep: i, flush: o, once: r } = n, l = Be({}, n), a = t && s || !t && o !== "post";
  let u;
  if (Pn) {
    if (o === "sync") {
      const y = ma();
      u = y.__watcherHandles || (y.__watcherHandles = []);
    } else if (!a) {
      const y = () => {
      };
      return y.stop = gt, y.resume = gt, y.pause = gt, y;
    }
  }
  const c = qe;
  l.call = (y, _, v) => ot(y, c, _, v);
  let d = !1;
  o === "post" ? l.scheduler = (y) => {
    De(y, c && c.suspense);
  } : o !== "sync" && (d = !0, l.scheduler = (y, _) => {
    _ ? y() : Ei(y);
  }), l.augmentJob = (y) => {
    t && (y.flags |= 4), d && (y.flags |= 2, c && (y.id = c.uid, y.i = c));
  };
  const m = ca(e, t, l);
  return Pn && (u ? u.push(m) : a && m()), m;
}
function ga(e, t, n) {
  const s = this.proxy, i = Me(e) ? e.includes(".") ? Sr(s, e) : () => s[e] : e.bind(s, s);
  let o;
  fe(t) ? o = t : (o = t.handler, n = t);
  const r = Dn(this), l = wr(i, o.bind(s), n);
  return r(), l;
}
function Sr(e, t) {
  const n = t.split(".");
  return () => {
    let s = e;
    for (let i = 0; i < n.length && s; i++)
      s = s[n[i]];
    return s;
  };
}
const Cr = /* @__PURE__ */ Symbol("_vte"), Tr = (e) => e.__isTeleport, wn = (e) => e && (e.disabled || e.disabled === ""), Yi = (e) => e && (e.defer || e.defer === ""), Ji = (e) => typeof SVGElement < "u" && e instanceof SVGElement, Xi = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Gs = (e, t) => {
  const n = e && e.to;
  return Me(n) ? t ? t(n) : null : n;
}, xr = {
  name: "Teleport",
  __isTeleport: !0,
  process(e, t, n, s, i, o, r, l, a, u) {
    const {
      mc: c,
      pc: d,
      pbc: m,
      o: { insert: y, querySelector: _, createText: v, createComment: T }
    } = u, x = wn(t.props);
    let { shapeFlag: g, children: N, dynamicChildren: E } = t;
    if (e == null) {
      const M = t.el = v(""), V = t.anchor = v("");
      y(M, n, s), y(V, n, s);
      const Q = (A, Z) => {
        g & 16 && c(
          N,
          A,
          Z,
          i,
          o,
          r,
          l,
          a
        );
      }, U = () => {
        const A = t.target = Gs(t.props, _), Z = Qs(A, t, v, y);
        A && (r !== "svg" && Ji(A) ? r = "svg" : r !== "mathml" && Xi(A) && (r = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(A), x || (Q(A, Z), Yn(t, !1)));
      };
      x && (Q(n, V), Yn(t, !0)), Yi(t.props) ? (t.el.__isMounted = !1, De(() => {
        U(), delete t.el.__isMounted;
      }, o)) : U();
    } else {
      if (Yi(t.props) && e.el.__isMounted === !1) {
        De(() => {
          xr.process(
            e,
            t,
            n,
            s,
            i,
            o,
            r,
            l,
            a,
            u
          );
        }, o);
        return;
      }
      t.el = e.el, t.targetStart = e.targetStart;
      const M = t.anchor = e.anchor, V = t.target = e.target, Q = t.targetAnchor = e.targetAnchor, U = wn(e.props), A = U ? n : V, Z = U ? M : Q;
      if (r === "svg" || Ji(V) ? r = "svg" : (r === "mathml" || Xi(V)) && (r = "mathml"), E ? (m(
        e.dynamicChildren,
        E,
        A,
        i,
        o,
        r,
        l
      ), $i(e, t, !0)) : a || d(
        e,
        t,
        A,
        Z,
        i,
        o,
        r,
        l,
        !1
      ), x)
        U ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : jn(
          t,
          n,
          M,
          u,
          1
        );
      else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
        const H = t.target = Gs(
          t.props,
          _
        );
        H && jn(
          t,
          H,
          null,
          u,
          0
        );
      } else U && jn(
        t,
        V,
        Q,
        u,
        1
      );
      Yn(t, x);
    }
  },
  remove(e, t, n, { um: s, o: { remove: i } }, o) {
    const {
      shapeFlag: r,
      children: l,
      anchor: a,
      targetStart: u,
      targetAnchor: c,
      target: d,
      props: m
    } = e;
    if (d && (i(u), i(c)), o && i(a), r & 16) {
      const y = o || !wn(m);
      for (let _ = 0; _ < l.length; _++) {
        const v = l[_];
        s(
          v,
          t,
          n,
          y,
          !!v.dynamicChildren
        );
      }
    }
  },
  move: jn,
  hydrate: va
};
function jn(e, t, n, { o: { insert: s }, m: i }, o = 2) {
  o === 0 && s(e.targetAnchor, t, n);
  const { el: r, anchor: l, shapeFlag: a, children: u, props: c } = e, d = o === 2;
  if (d && s(r, t, n), (!d || wn(c)) && a & 16)
    for (let m = 0; m < u.length; m++)
      i(
        u[m],
        t,
        n,
        2
      );
  d && s(l, t, n);
}
function va(e, t, n, s, i, o, {
  o: { nextSibling: r, parentNode: l, querySelector: a, insert: u, createText: c }
}, d) {
  function m(T, x) {
    let g = x;
    for (; g; ) {
      if (g && g.nodeType === 8) {
        if (g.data === "teleport start anchor")
          t.targetStart = g;
        else if (g.data === "teleport anchor") {
          t.targetAnchor = g, T._lpa = t.targetAnchor && r(t.targetAnchor);
          break;
        }
      }
      g = r(g);
    }
  }
  function y(T, x) {
    x.anchor = d(
      r(T),
      x,
      l(T),
      n,
      s,
      i,
      o
    );
  }
  const _ = t.target = Gs(
    t.props,
    a
  ), v = wn(t.props);
  if (_) {
    const T = _._lpa || _.firstChild;
    t.shapeFlag & 16 && (v ? (y(e, t), m(_, T), t.targetAnchor || Qs(
      _,
      t,
      c,
      u,
      // if target is the same as the main view, insert anchors before current node
      // to avoid hydrating mismatch
      l(e) === _ ? e : null
    )) : (t.anchor = r(e), m(_, T), t.targetAnchor || Qs(_, t, c, u), d(
      T && r(T),
      t,
      _,
      n,
      s,
      i,
      o
    ))), Yn(t, v);
  } else v && t.shapeFlag & 16 && (y(e, t), t.targetStart = e, t.targetAnchor = r(e));
  return t.anchor && r(t.anchor);
}
const Ai = xr;
function Yn(e, t) {
  const n = e.ctx;
  if (n && n.ut) {
    let s, i;
    for (t ? (s = e.el, i = e.anchor) : (s = e.targetStart, i = e.targetAnchor); s && s !== i; )
      s.nodeType === 1 && s.setAttribute("data-v-owner", n.uid), s = s.nextSibling;
    n.ut();
  }
}
function Qs(e, t, n, s, i = null) {
  const o = t.targetStart = n(""), r = t.targetAnchor = n("");
  return o[Cr] = r, e && (s(o, e, i), s(r, e, i)), r;
}
const dt = /* @__PURE__ */ Symbol("_leaveCb"), dn = /* @__PURE__ */ Symbol("_enterCb");
function ya() {
  const e = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return Ut(() => {
    e.isMounted = !0;
  }), Ss(() => {
    e.isUnmounting = !0;
  }), e;
}
const Ge = [Function, Array], kr = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: Ge,
  onEnter: Ge,
  onAfterEnter: Ge,
  onEnterCancelled: Ge,
  // leave
  onBeforeLeave: Ge,
  onLeave: Ge,
  onAfterLeave: Ge,
  onLeaveCancelled: Ge,
  // appear
  onBeforeAppear: Ge,
  onAppear: Ge,
  onAfterAppear: Ge,
  onAppearCancelled: Ge
}, Er = (e) => {
  const t = e.subTree;
  return t.component ? Er(t.component) : t;
}, _a = {
  name: "BaseTransition",
  props: kr,
  setup(e, { slots: t }) {
    const n = Pi(), s = ya();
    return () => {
      const i = t.default && Ir(t.default(), !0);
      if (!i || !i.length)
        return;
      const o = Ar(i), r = /* @__PURE__ */ me(e), { mode: l } = r;
      if (s.isLeaving)
        return Os(o);
      const a = Gi(o);
      if (!a)
        return Os(o);
      let u = Zs(
        a,
        r,
        s,
        n,
        // #11061, ensure enterHooks is fresh after clone
        (d) => u = d
      );
      a.type !== Ve && In(a, u);
      let c = n.subTree && Gi(n.subTree);
      if (c && c.type !== Ve && !Yt(c, a) && Er(n).type !== Ve) {
        let d = Zs(
          c,
          r,
          s,
          n
        );
        if (In(c, d), l === "out-in" && a.type !== Ve)
          return s.isLeaving = !0, d.afterLeave = () => {
            s.isLeaving = !1, n.job.flags & 8 || n.update(), delete d.afterLeave, c = void 0;
          }, Os(o);
        l === "in-out" && a.type !== Ve ? d.delayLeave = (m, y, _) => {
          const v = Mr(
            s,
            c
          );
          v[String(c.key)] = c, m[dt] = () => {
            y(), m[dt] = void 0, delete u.delayedLeave, c = void 0;
          }, u.delayedLeave = () => {
            _(), delete u.delayedLeave, c = void 0;
          };
        } : c = void 0;
      } else c && (c = void 0);
      return o;
    };
  }
};
function Ar(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Ve) {
        t = n;
        break;
      }
  }
  return t;
}
const ba = _a;
function Mr(e, t) {
  const { leavingVNodes: n } = e;
  let s = n.get(t.type);
  return s || (s = /* @__PURE__ */ Object.create(null), n.set(t.type, s)), s;
}
function Zs(e, t, n, s, i) {
  const {
    appear: o,
    mode: r,
    persisted: l = !1,
    onBeforeEnter: a,
    onEnter: u,
    onAfterEnter: c,
    onEnterCancelled: d,
    onBeforeLeave: m,
    onLeave: y,
    onAfterLeave: _,
    onLeaveCancelled: v,
    onBeforeAppear: T,
    onAppear: x,
    onAfterAppear: g,
    onAppearCancelled: N
  } = t, E = String(e.key), M = Mr(n, e), V = (A, Z) => {
    A && ot(
      A,
      s,
      9,
      Z
    );
  }, Q = (A, Z) => {
    const H = Z[1];
    V(A, Z), re(A) ? A.every((S) => S.length <= 1) && H() : A.length <= 1 && H();
  }, U = {
    mode: r,
    persisted: l,
    beforeEnter(A) {
      let Z = a;
      if (!n.isMounted)
        if (o)
          Z = T || a;
        else
          return;
      A[dt] && A[dt](
        !0
        /* cancelled */
      );
      const H = M[E];
      H && Yt(e, H) && H.el[dt] && H.el[dt](), V(Z, [A]);
    },
    enter(A) {
      if (M[E] === e) return;
      let Z = u, H = c, S = d;
      if (!n.isMounted)
        if (o)
          Z = x || u, H = g || c, S = N || d;
        else
          return;
      let J = !1;
      A[dn] = (ce) => {
        J || (J = !0, ce ? V(S, [A]) : V(H, [A]), U.delayedLeave && U.delayedLeave(), A[dn] = void 0);
      };
      const ae = A[dn].bind(null, !1);
      Z ? Q(Z, [A, ae]) : ae();
    },
    leave(A, Z) {
      const H = String(e.key);
      if (A[dn] && A[dn](
        !0
        /* cancelled */
      ), n.isUnmounting)
        return Z();
      V(m, [A]);
      let S = !1;
      A[dt] = (ae) => {
        S || (S = !0, Z(), ae ? V(v, [A]) : V(_, [A]), A[dt] = void 0, M[H] === e && delete M[H]);
      };
      const J = A[dt].bind(null, !1);
      M[H] = e, y ? Q(y, [A, J]) : J();
    },
    clone(A) {
      const Z = Zs(
        A,
        t,
        n,
        s,
        i
      );
      return i && i(Z), Z;
    }
  };
  return U;
}
function Os(e) {
  if (bs(e))
    return e = Ht(e), e.children = null, e;
}
function Gi(e) {
  if (!bs(e))
    return Tr(e.type) && e.children ? Ar(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && fe(n.default))
      return n.default();
  }
}
function In(e, t) {
  e.shapeFlag & 6 && e.component ? (e.transition = t, In(e.component.subTree, t)) : e.shapeFlag & 128 ? (e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback)) : e.transition = t;
}
function Ir(e, t = !1, n) {
  let s = [], i = 0;
  for (let o = 0; o < e.length; o++) {
    let r = e[o];
    const l = n == null ? r.key : String(n) + String(r.key != null ? r.key : o);
    r.type === ge ? (r.patchFlag & 128 && i++, s = s.concat(
      Ir(r.children, t, l)
    )) : (t || r.type !== Ve) && s.push(l != null ? Ht(r, { key: l }) : r);
  }
  if (i > 1)
    for (let o = 0; o < s.length; o++)
      s[o].patchFlag = -2;
  return s;
}
// @__NO_SIDE_EFFECTS__
function Ie(e, t) {
  return fe(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Be({ name: e.name }, t, { setup: e })
  ) : e;
}
function $r(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Qi(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const rs = /* @__PURE__ */ new WeakMap();
function Sn(e, t, n, s, i = !1) {
  if (re(e)) {
    e.forEach(
      (v, T) => Sn(
        v,
        t && (re(t) ? t[T] : t),
        n,
        s,
        i
      )
    );
    return;
  }
  if (Cn(s) && !i) {
    s.shapeFlag & 512 && s.type.__asyncResolved && s.component.subTree.component && Sn(e, t, n, s.component.subTree);
    return;
  }
  const o = s.shapeFlag & 4 ? xs(s.component) : s.el, r = i ? null : o, { i: l, r: a } = e, u = t && t.r, c = l.refs === Te ? l.refs = {} : l.refs, d = l.setupState, m = /* @__PURE__ */ me(d), y = d === Te ? Uo : (v) => Qi(c, v) ? !1 : ye(m, v), _ = (v, T) => !(T && Qi(c, T));
  if (u != null && u !== a) {
    if (Zi(t), Me(u))
      c[u] = null, y(u) && (d[u] = null);
    else if (/* @__PURE__ */ Ae(u)) {
      const v = t;
      _(u, v.k) && (u.value = null), v.k && (c[v.k] = null);
    }
  }
  if (fe(a))
    Nn(a, l, 12, [r, c]);
  else {
    const v = Me(a), T = /* @__PURE__ */ Ae(a);
    if (v || T) {
      const x = () => {
        if (e.f) {
          const g = v ? y(a) ? d[a] : c[a] : _() || !e.k ? a.value : c[e.k];
          if (i)
            re(g) && vi(g, o);
          else if (re(g))
            g.includes(o) || g.push(o);
          else if (v)
            c[a] = [o], y(a) && (d[a] = c[a]);
          else {
            const N = [o];
            _(a, e.k) && (a.value = N), e.k && (c[e.k] = N);
          }
        } else v ? (c[a] = r, y(a) && (d[a] = r)) : T && (_(a, e.k) && (a.value = r), e.k && (c[e.k] = r));
      };
      if (r) {
        const g = () => {
          x(), rs.delete(e);
        };
        g.id = -1, rs.set(e, g), De(g, n);
      } else
        Zi(e), x();
    }
  }
}
function Zi(e) {
  const t = rs.get(e);
  t && (t.flags |= 8, rs.delete(e));
}
ms().requestIdleCallback;
ms().cancelIdleCallback;
const Cn = (e) => !!e.type.__asyncLoader, bs = (e) => e.type.__isKeepAlive;
function wa(e, t) {
  Rr(e, "a", t);
}
function Sa(e, t) {
  Rr(e, "da", t);
}
function Rr(e, t, n = qe) {
  const s = e.__wdc || (e.__wdc = () => {
    let i = n;
    for (; i; ) {
      if (i.isDeactivated)
        return;
      i = i.parent;
    }
    return e();
  });
  if (ws(t, s, n), n) {
    let i = n.parent;
    for (; i && i.parent; )
      bs(i.parent.vnode) && Ca(s, t, n, i), i = i.parent;
  }
}
function Ca(e, t, n, s) {
  const i = ws(
    t,
    e,
    s,
    !0
    /* prepend */
  );
  rt(() => {
    vi(s[t], i);
  }, n);
}
function ws(e, t, n = qe, s = !1) {
  if (n) {
    const i = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...r) => {
      $t();
      const l = Dn(n), a = ot(t, n, e, r);
      return l(), Rt(), a;
    });
    return s ? i.unshift(o) : i.push(o), o;
  }
}
const Lt = (e) => (t, n = qe) => {
  (!Pn || e === "sp") && ws(e, (...s) => t(...s), n);
}, Ta = Lt("bm"), Ut = Lt("m"), xa = Lt(
  "bu"
), ka = Lt("u"), Ss = Lt(
  "bum"
), rt = Lt("um"), Ea = Lt(
  "sp"
), Aa = Lt("rtg"), Ma = Lt("rtc");
function Ia(e, t = qe) {
  ws("ec", e, t);
}
const $a = /* @__PURE__ */ Symbol.for("v-ndc");
function ze(e, t, n, s) {
  let i;
  const o = n, r = re(e);
  if (r || Me(e)) {
    const l = r && /* @__PURE__ */ Mt(e);
    let a = !1, u = !1;
    l && (a = !/* @__PURE__ */ Xe(e), u = /* @__PURE__ */ Pt(e), e = gs(e)), i = new Array(e.length);
    for (let c = 0, d = e.length; c < d; c++)
      i[c] = t(
        a ? u ? an(it(e[c])) : it(e[c]) : e[c],
        c,
        void 0,
        o
      );
  } else if (typeof e == "number") {
    i = new Array(e);
    for (let l = 0; l < e; l++)
      i[l] = t(l + 1, l, void 0, o);
  } else if (_e(e))
    if (e[Symbol.iterator])
      i = Array.from(
        e,
        (l, a) => t(l, a, void 0, o)
      );
    else {
      const l = Object.keys(e);
      i = new Array(l.length);
      for (let a = 0, u = l.length; a < u; a++) {
        const c = l[a];
        i[a] = t(e[c], c, a, o);
      }
    }
  else
    i = [];
  return i;
}
const ei = (e) => e ? Gr(e) ? xs(e) : ei(e.parent) : null, Tn = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Be(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => ei(e.parent),
    $root: (e) => ei(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Or(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Ei(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Gt.bind(e.proxy)),
    $watch: (e) => ga.bind(e)
  })
), Ls = (e, t) => e !== Te && !e.__isScriptSetup && ye(e, t), Ra = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: s, data: i, props: o, accessCache: r, type: l, appContext: a } = e;
    if (t[0] !== "$") {
      const m = r[t];
      if (m !== void 0)
        switch (m) {
          case 1:
            return s[t];
          case 2:
            return i[t];
          case 4:
            return n[t];
          case 3:
            return o[t];
        }
      else {
        if (Ls(s, t))
          return r[t] = 1, s[t];
        if (i !== Te && ye(i, t))
          return r[t] = 2, i[t];
        if (ye(o, t))
          return r[t] = 3, o[t];
        if (n !== Te && ye(n, t))
          return r[t] = 4, n[t];
        ti && (r[t] = 0);
      }
    }
    const u = Tn[t];
    let c, d;
    if (u)
      return t === "$attrs" && He(e.attrs, "get", ""), u(e);
    if (
      // css module (injected by vue-loader)
      (c = l.__cssModules) && (c = c[t])
    )
      return c;
    if (n !== Te && ye(n, t))
      return r[t] = 4, n[t];
    if (
      // global properties
      d = a.config.globalProperties, ye(d, t)
    )
      return d[t];
  },
  set({ _: e }, t, n) {
    const { data: s, setupState: i, ctx: o } = e;
    return Ls(i, t) ? (i[t] = n, !0) : s !== Te && ye(s, t) ? (s[t] = n, !0) : ye(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: s, appContext: i, props: o, type: r }
  }, l) {
    let a;
    return !!(n[l] || e !== Te && l[0] !== "$" && ye(e, l) || Ls(t, l) || ye(o, l) || ye(s, l) || ye(Tn, l) || ye(i.config.globalProperties, l) || (a = r.__cssModules) && a[l]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ye(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function eo(e) {
  return re(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let ti = !0;
function Pa(e) {
  const t = Or(e), n = e.proxy, s = e.ctx;
  ti = !1, t.beforeCreate && to(t.beforeCreate, e, "bc");
  const {
    // state
    data: i,
    computed: o,
    methods: r,
    watch: l,
    provide: a,
    inject: u,
    // lifecycle
    created: c,
    beforeMount: d,
    mounted: m,
    beforeUpdate: y,
    updated: _,
    activated: v,
    deactivated: T,
    beforeDestroy: x,
    beforeUnmount: g,
    destroyed: N,
    unmounted: E,
    render: M,
    renderTracked: V,
    renderTriggered: Q,
    errorCaptured: U,
    serverPrefetch: A,
    // public API
    expose: Z,
    inheritAttrs: H,
    // assets
    components: S,
    directives: J,
    filters: ae
  } = t;
  if (u && Oa(u, s, null), r)
    for (const O in r) {
      const X = r[O];
      fe(X) && (s[O] = X.bind(n));
    }
  if (i) {
    const O = i.call(n, n);
    _e(O) && (e.data = /* @__PURE__ */ Bn(O));
  }
  if (ti = !0, o)
    for (const O in o) {
      const X = o[O], k = fe(X) ? X.bind(n, n) : fe(X.get) ? X.get.bind(n, n) : gt, D = !fe(X) && fe(X.set) ? X.set.bind(n) : gt, oe = Y({
        get: k,
        set: D
      });
      Object.defineProperty(s, O, {
        enumerable: !0,
        configurable: !0,
        get: () => oe.value,
        set: (B) => oe.value = B
      });
    }
  if (l)
    for (const O in l)
      Pr(l[O], s, n, O);
  if (a) {
    const O = fe(a) ? a.call(n) : a;
    Reflect.ownKeys(O).forEach((X) => {
      nn(X, O[X]);
    });
  }
  c && to(c, e, "c");
  function he(O, X) {
    re(X) ? X.forEach((k) => O(k.bind(n))) : X && O(X.bind(n));
  }
  if (he(Ta, d), he(Ut, m), he(xa, y), he(ka, _), he(wa, v), he(Sa, T), he(Ia, U), he(Ma, V), he(Aa, Q), he(Ss, g), he(rt, E), he(Ea, A), re(Z))
    if (Z.length) {
      const O = e.exposed || (e.exposed = {});
      Z.forEach((X) => {
        Object.defineProperty(O, X, {
          get: () => n[X],
          set: (k) => n[X] = k,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  M && e.render === gt && (e.render = M), H != null && (e.inheritAttrs = H), S && (e.components = S), J && (e.directives = J), A && $r(e);
}
function Oa(e, t, n = gt) {
  re(e) && (e = ni(e));
  for (const s in e) {
    const i = e[s];
    let o;
    _e(i) ? "default" in i ? o = It(
      i.from || s,
      i.default,
      !0
    ) : o = It(i.from || s) : o = It(i), /* @__PURE__ */ Ae(o) ? Object.defineProperty(t, s, {
      enumerable: !0,
      configurable: !0,
      get: () => o.value,
      set: (r) => o.value = r
    }) : t[s] = o;
  }
}
function to(e, t, n) {
  ot(
    re(e) ? e.map((s) => s.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function Pr(e, t, n, s) {
  let i = s.includes(".") ? Sr(n, s) : () => n[s];
  if (Me(e)) {
    const o = t[e];
    fe(o) && Pe(i, o);
  } else if (fe(e))
    Pe(i, e.bind(n));
  else if (_e(e))
    if (re(e))
      e.forEach((o) => Pr(o, t, n, s));
    else {
      const o = fe(e.handler) ? e.handler.bind(n) : t[e.handler];
      fe(o) && Pe(i, o, e);
    }
}
function Or(e) {
  const t = e.type, { mixins: n, extends: s } = t, {
    mixins: i,
    optionsCache: o,
    config: { optionMergeStrategies: r }
  } = e.appContext, l = o.get(t);
  let a;
  return l ? a = l : !i.length && !n && !s ? a = t : (a = {}, i.length && i.forEach(
    (u) => ls(a, u, r, !0)
  ), ls(a, t, r)), _e(t) && o.set(t, a), a;
}
function ls(e, t, n, s = !1) {
  const { mixins: i, extends: o } = t;
  o && ls(e, o, n, !0), i && i.forEach(
    (r) => ls(e, r, n, !0)
  );
  for (const r in t)
    if (!(s && r === "expose")) {
      const l = La[r] || n && n[r];
      e[r] = l ? l(e[r], t[r]) : t[r];
    }
  return e;
}
const La = {
  data: no,
  props: so,
  emits: so,
  // objects
  methods: gn,
  computed: gn,
  // lifecycle
  beforeCreate: Ue,
  created: Ue,
  beforeMount: Ue,
  mounted: Ue,
  beforeUpdate: Ue,
  updated: Ue,
  beforeDestroy: Ue,
  beforeUnmount: Ue,
  destroyed: Ue,
  unmounted: Ue,
  activated: Ue,
  deactivated: Ue,
  errorCaptured: Ue,
  serverPrefetch: Ue,
  // assets
  components: gn,
  directives: gn,
  // watch
  watch: Na,
  // provide / inject
  provide: no,
  inject: Ba
};
function no(e, t) {
  return t ? e ? function() {
    return Be(
      fe(e) ? e.call(this, this) : e,
      fe(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Ba(e, t) {
  return gn(ni(e), ni(t));
}
function ni(e) {
  if (re(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function Ue(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function gn(e, t) {
  return e ? Be(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function so(e, t) {
  return e ? re(e) && re(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Be(
    /* @__PURE__ */ Object.create(null),
    eo(e),
    eo(t ?? {})
  ) : t;
}
function Na(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Be(/* @__PURE__ */ Object.create(null), e);
  for (const s in t)
    n[s] = Ue(e[s], t[s]);
  return n;
}
function Lr() {
  return {
    app: null,
    config: {
      isNativeTag: Uo,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let Da = 0;
function Fa(e, t) {
  return function(s, i = null) {
    fe(s) || (s = Be({}, s)), i != null && !_e(i) && (i = null);
    const o = Lr(), r = /* @__PURE__ */ new WeakSet(), l = [];
    let a = !1;
    const u = o.app = {
      _uid: Da++,
      _component: s,
      _props: i,
      _container: null,
      _context: o,
      _instance: null,
      version: yc,
      get config() {
        return o.config;
      },
      set config(c) {
      },
      use(c, ...d) {
        return r.has(c) || (c && fe(c.install) ? (r.add(c), c.install(u, ...d)) : fe(c) && (r.add(c), c(u, ...d))), u;
      },
      mixin(c) {
        return o.mixins.includes(c) || o.mixins.push(c), u;
      },
      component(c, d) {
        return d ? (o.components[c] = d, u) : o.components[c];
      },
      directive(c, d) {
        return d ? (o.directives[c] = d, u) : o.directives[c];
      },
      mount(c, d, m) {
        if (!a) {
          const y = u._ceVNode || we(s, i);
          return y.appContext = o, m === !0 ? m = "svg" : m === !1 && (m = void 0), e(y, c, m), a = !0, u._container = c, c.__vue_app__ = u, xs(y.component);
        }
      },
      onUnmount(c) {
        l.push(c);
      },
      unmount() {
        a && (ot(
          l,
          u._instance,
          16
        ), e(null, u._container), delete u._container.__vue_app__);
      },
      provide(c, d) {
        return o.provides[c] = d, u;
      },
      runWithContext(c) {
        const d = Xt;
        Xt = u;
        try {
          return c();
        } finally {
          Xt = d;
        }
      }
    };
    return u;
  };
}
let Xt = null;
const Ha = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${nt(t)}Modifiers`] || e[`${Qt(t)}Modifiers`];
function Ua(e, t, ...n) {
  if (e.isUnmounted) return;
  const s = e.vnode.props || Te;
  let i = n;
  const o = t.startsWith("update:"), r = o && Ha(s, t.slice(7));
  r && (r.trim && (i = n.map((c) => Me(c) ? c.trim() : c)), r.number && (i = n.map(yi)));
  let l, a = s[l = Ms(t)] || // also try camelCase event handler (#2249)
  s[l = Ms(nt(t))];
  !a && o && (a = s[l = Ms(Qt(t))]), a && ot(
    a,
    e,
    6,
    i
  );
  const u = s[l + "Once"];
  if (u) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[l])
      return;
    e.emitted[l] = !0, ot(
      u,
      e,
      6,
      i
    );
  }
}
const ja = /* @__PURE__ */ new WeakMap();
function Br(e, t, n = !1) {
  const s = n ? ja : t.emitsCache, i = s.get(e);
  if (i !== void 0)
    return i;
  const o = e.emits;
  let r = {}, l = !1;
  if (!fe(e)) {
    const a = (u) => {
      const c = Br(u, t, !0);
      c && (l = !0, Be(r, c));
    };
    !n && t.mixins.length && t.mixins.forEach(a), e.extends && a(e.extends), e.mixins && e.mixins.forEach(a);
  }
  return !o && !l ? (_e(e) && s.set(e, null), null) : (re(o) ? o.forEach((a) => r[a] = null) : Be(r, o), _e(e) && s.set(e, r), r);
}
function Cs(e, t) {
  return !e || !ds(t) ? !1 : (t = t.slice(2).replace(/Once$/, ""), ye(e, t[0].toLowerCase() + t.slice(1)) || ye(e, Qt(t)) || ye(e, t));
}
function io(e) {
  const {
    type: t,
    vnode: n,
    proxy: s,
    withProxy: i,
    propsOptions: [o],
    slots: r,
    attrs: l,
    emit: a,
    render: u,
    renderCache: c,
    props: d,
    data: m,
    setupState: y,
    ctx: _,
    inheritAttrs: v
  } = e, T = os(e);
  let x, g;
  try {
    if (n.shapeFlag & 4) {
      const E = i || s, M = E;
      x = pt(
        u.call(
          M,
          E,
          c,
          d,
          y,
          m,
          _
        )
      ), g = l;
    } else {
      const E = t;
      x = pt(
        E.length > 1 ? E(
          d,
          { attrs: l, slots: r, emit: a }
        ) : E(
          d,
          null
        )
      ), g = t.props ? l : Va(l);
    }
  } catch (E) {
    xn.length = 0, ys(E, e, 1), x = we(Ve);
  }
  let N = x;
  if (g && v !== !1) {
    const E = Object.keys(g), { shapeFlag: M } = N;
    E.length && M & 7 && (o && E.some(gi) && (g = qa(
      g,
      o
    )), N = Ht(N, g, !1, !0));
  }
  return n.dirs && (N = Ht(N, null, !1, !0), N.dirs = N.dirs ? N.dirs.concat(n.dirs) : n.dirs), n.transition && In(N, n.transition), x = N, os(T), x;
}
const Va = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || ds(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, qa = (e, t) => {
  const n = {};
  for (const s in e)
    (!gi(s) || !(s.slice(9) in t)) && (n[s] = e[s]);
  return n;
};
function Wa(e, t, n) {
  const { props: s, children: i, component: o } = e, { props: r, children: l, patchFlag: a } = t, u = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && a >= 0) {
    if (a & 1024)
      return !0;
    if (a & 16)
      return s ? oo(s, r, u) : !!r;
    if (a & 8) {
      const c = t.dynamicProps;
      for (let d = 0; d < c.length; d++) {
        const m = c[d];
        if (Nr(r, s, m) && !Cs(u, m))
          return !0;
      }
    }
  } else
    return (i || l) && (!l || !l.$stable) ? !0 : s === r ? !1 : s ? r ? oo(s, r, u) : !0 : !!r;
  return !1;
}
function oo(e, t, n) {
  const s = Object.keys(t);
  if (s.length !== Object.keys(e).length)
    return !0;
  for (let i = 0; i < s.length; i++) {
    const o = s[i];
    if (Nr(t, e, o) && !Cs(n, o))
      return !0;
  }
  return !1;
}
function Nr(e, t, n) {
  const s = e[n], i = t[n];
  return n === "style" && _e(s) && _e(i) ? !_i(s, i) : s !== i;
}
function Ka({ vnode: e, parent: t }, n) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.el = e.el), s === e)
      (e = t.vnode).el = n, t = t.parent;
    else
      break;
  }
}
const Dr = {}, Fr = () => Object.create(Dr), Hr = (e) => Object.getPrototypeOf(e) === Dr;
function za(e, t, n, s = !1) {
  const i = {}, o = Fr();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Ur(e, t, i, o);
  for (const r in e.propsOptions[0])
    r in i || (i[r] = void 0);
  n ? e.props = s ? i : /* @__PURE__ */ Zl(i) : e.type.props ? e.props = i : e.props = o, e.attrs = o;
}
function Ya(e, t, n, s) {
  const {
    props: i,
    attrs: o,
    vnode: { patchFlag: r }
  } = e, l = /* @__PURE__ */ me(i), [a] = e.propsOptions;
  let u = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (s || r > 0) && !(r & 16)
  ) {
    if (r & 8) {
      const c = e.vnode.dynamicProps;
      for (let d = 0; d < c.length; d++) {
        let m = c[d];
        if (Cs(e.emitsOptions, m))
          continue;
        const y = t[m];
        if (a)
          if (ye(o, m))
            y !== o[m] && (o[m] = y, u = !0);
          else {
            const _ = nt(m);
            i[_] = si(
              a,
              l,
              _,
              y,
              e,
              !1
            );
          }
        else
          y !== o[m] && (o[m] = y, u = !0);
      }
    }
  } else {
    Ur(e, t, i, o) && (u = !0);
    let c;
    for (const d in l)
      (!t || // for camelCase
      !ye(t, d) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((c = Qt(d)) === d || !ye(t, c))) && (a ? n && // for camelCase
      (n[d] !== void 0 || // for kebab-case
      n[c] !== void 0) && (i[d] = si(
        a,
        l,
        d,
        void 0,
        e,
        !0
      )) : delete i[d]);
    if (o !== l)
      for (const d in o)
        (!t || !ye(t, d)) && (delete o[d], u = !0);
  }
  u && Et(e.attrs, "set", "");
}
function Ur(e, t, n, s) {
  const [i, o] = e.propsOptions;
  let r = !1, l;
  if (t)
    for (let a in t) {
      if (yn(a))
        continue;
      const u = t[a];
      let c;
      i && ye(i, c = nt(a)) ? !o || !o.includes(c) ? n[c] = u : (l || (l = {}))[c] = u : Cs(e.emitsOptions, a) || (!(a in s) || u !== s[a]) && (s[a] = u, r = !0);
    }
  if (o) {
    const a = /* @__PURE__ */ me(n), u = l || Te;
    for (let c = 0; c < o.length; c++) {
      const d = o[c];
      n[d] = si(
        i,
        a,
        d,
        u[d],
        e,
        !ye(u, d)
      );
    }
  }
  return r;
}
function si(e, t, n, s, i, o) {
  const r = e[n];
  if (r != null) {
    const l = ye(r, "default");
    if (l && s === void 0) {
      const a = r.default;
      if (r.type !== Function && !r.skipFactory && fe(a)) {
        const { propsDefaults: u } = i;
        if (n in u)
          s = u[n];
        else {
          const c = Dn(i);
          s = u[n] = a.call(
            null,
            t
          ), c();
        }
      } else
        s = a;
      i.ce && i.ce._setProp(n, s);
    }
    r[
      0
      /* shouldCast */
    ] && (o && !l ? s = !1 : r[
      1
      /* shouldCastTrue */
    ] && (s === "" || s === Qt(n)) && (s = !0));
  }
  return s;
}
const Ja = /* @__PURE__ */ new WeakMap();
function jr(e, t, n = !1) {
  const s = n ? Ja : t.propsCache, i = s.get(e);
  if (i)
    return i;
  const o = e.props, r = {}, l = [];
  let a = !1;
  if (!fe(e)) {
    const c = (d) => {
      a = !0;
      const [m, y] = jr(d, t, !0);
      Be(r, m), y && l.push(...y);
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  if (!o && !a)
    return _e(e) && s.set(e, on), on;
  if (re(o))
    for (let c = 0; c < o.length; c++) {
      const d = nt(o[c]);
      ro(d) && (r[d] = Te);
    }
  else if (o)
    for (const c in o) {
      const d = nt(c);
      if (ro(d)) {
        const m = o[c], y = r[d] = re(m) || fe(m) ? { type: m } : Be({}, m), _ = y.type;
        let v = !1, T = !0;
        if (re(_))
          for (let x = 0; x < _.length; ++x) {
            const g = _[x], N = fe(g) && g.name;
            if (N === "Boolean") {
              v = !0;
              break;
            } else N === "String" && (T = !1);
          }
        else
          v = fe(_) && _.name === "Boolean";
        y[
          0
          /* shouldCast */
        ] = v, y[
          1
          /* shouldCastTrue */
        ] = T, (v || ye(y, "default")) && l.push(d);
      }
    }
  const u = [r, l];
  return _e(e) && s.set(e, u), u;
}
function ro(e) {
  return e[0] !== "$" && !yn(e);
}
const Mi = (e) => e === "_" || e === "_ctx" || e === "$stable", Ii = (e) => re(e) ? e.map(pt) : [pt(e)], Xa = (e, t, n) => {
  if (t._n)
    return t;
  const s = _t((...i) => Ii(t(...i)), n);
  return s._c = !1, s;
}, Vr = (e, t, n) => {
  const s = e._ctx;
  for (const i in e) {
    if (Mi(i)) continue;
    const o = e[i];
    if (fe(o))
      t[i] = Xa(i, o, s);
    else if (o != null) {
      const r = Ii(o);
      t[i] = () => r;
    }
  }
}, qr = (e, t) => {
  const n = Ii(t);
  e.slots.default = () => n;
}, Wr = (e, t, n) => {
  for (const s in t)
    (n || !Mi(s)) && (e[s] = t[s]);
}, Ga = (e, t, n) => {
  const s = e.slots = Fr();
  if (e.vnode.shapeFlag & 32) {
    const i = t._;
    i ? (Wr(s, t, n), n && zo(s, "_", i, !0)) : Vr(t, s);
  } else t && qr(e, t);
}, Qa = (e, t, n) => {
  const { vnode: s, slots: i } = e;
  let o = !0, r = Te;
  if (s.shapeFlag & 32) {
    const l = t._;
    l ? n && l === 1 ? o = !1 : Wr(i, t, n) : (o = !t.$stable, Vr(t, i)), r = t;
  } else t && (qr(e, t), r = { default: 1 });
  if (o)
    for (const l in i)
      !Mi(l) && r[l] == null && delete i[l];
}, De = sc;
function Za(e) {
  return ec(e);
}
function ec(e, t) {
  const n = ms();
  n.__VUE__ = !0;
  const {
    insert: s,
    remove: i,
    patchProp: o,
    createElement: r,
    createText: l,
    createComment: a,
    setText: u,
    setElementText: c,
    parentNode: d,
    nextSibling: m,
    setScopeId: y = gt,
    insertStaticContent: _
  } = e, v = (f, h, w, P = null, I = null, $ = null, W = void 0, j = null, F = !!h.dynamicChildren) => {
    if (f === h)
      return;
    f && !Yt(f, h) && (P = z(f), B(f, I, $, !0), f = null), h.patchFlag === -2 && (F = !1, h.dynamicChildren = null);
    const { type: R, ref: le, shapeFlag: K } = h;
    switch (R) {
      case Ts:
        T(f, h, w, P);
        break;
      case Ve:
        x(f, h, w, P);
        break;
      case Jn:
        f == null && g(h, w, P, W);
        break;
      case ge:
        S(
          f,
          h,
          w,
          P,
          I,
          $,
          W,
          j,
          F
        );
        break;
      default:
        K & 1 ? M(
          f,
          h,
          w,
          P,
          I,
          $,
          W,
          j,
          F
        ) : K & 6 ? J(
          f,
          h,
          w,
          P,
          I,
          $,
          W,
          j,
          F
        ) : (K & 64 || K & 128) && R.process(
          f,
          h,
          w,
          P,
          I,
          $,
          W,
          j,
          F,
          Se
        );
    }
    le != null && I ? Sn(le, f && f.ref, $, h || f, !h) : le == null && f && f.ref != null && Sn(f.ref, null, $, f, !0);
  }, T = (f, h, w, P) => {
    if (f == null)
      s(
        h.el = l(h.children),
        w,
        P
      );
    else {
      const I = h.el = f.el;
      h.children !== f.children && u(I, h.children);
    }
  }, x = (f, h, w, P) => {
    f == null ? s(
      h.el = a(h.children || ""),
      w,
      P
    ) : h.el = f.el;
  }, g = (f, h, w, P) => {
    [f.el, f.anchor] = _(
      f.children,
      h,
      w,
      P,
      f.el,
      f.anchor
    );
  }, N = ({ el: f, anchor: h }, w, P) => {
    let I;
    for (; f && f !== h; )
      I = m(f), s(f, w, P), f = I;
    s(h, w, P);
  }, E = ({ el: f, anchor: h }) => {
    let w;
    for (; f && f !== h; )
      w = m(f), i(f), f = w;
    i(h);
  }, M = (f, h, w, P, I, $, W, j, F) => {
    if (h.type === "svg" ? W = "svg" : h.type === "math" && (W = "mathml"), f == null)
      V(
        h,
        w,
        P,
        I,
        $,
        W,
        j,
        F
      );
    else {
      const R = f.el && f.el._isVueCE ? f.el : null;
      try {
        R && R._beginPatch(), A(
          f,
          h,
          I,
          $,
          W,
          j,
          F
        );
      } finally {
        R && R._endPatch();
      }
    }
  }, V = (f, h, w, P, I, $, W, j) => {
    let F, R;
    const { props: le, shapeFlag: K, transition: se, dirs: ue } = f;
    if (F = f.el = r(
      f.type,
      $,
      le && le.is,
      le
    ), K & 8 ? c(F, f.children) : K & 16 && U(
      f.children,
      F,
      null,
      P,
      I,
      Bs(f, $),
      W,
      j
    ), ue && jt(f, null, P, "created"), Q(F, f, f.scopeId, W, P), le) {
      for (const xe in le)
        xe !== "value" && !yn(xe) && o(F, xe, null, le[xe], $, P);
      "value" in le && o(F, "value", null, le.value, $), (R = le.onVnodeBeforeMount) && ut(R, P, f);
    }
    ue && jt(f, null, P, "beforeMount");
    const pe = tc(I, se);
    pe && se.beforeEnter(F), s(F, h, w), ((R = le && le.onVnodeMounted) || pe || ue) && De(() => {
      R && ut(R, P, f), pe && se.enter(F), ue && jt(f, null, P, "mounted");
    }, I);
  }, Q = (f, h, w, P, I) => {
    if (w && y(f, w), P)
      for (let $ = 0; $ < P.length; $++)
        y(f, P[$]);
    if (I) {
      let $ = I.subTree;
      if (h === $ || Yr($.type) && ($.ssContent === h || $.ssFallback === h)) {
        const W = I.vnode;
        Q(
          f,
          W,
          W.scopeId,
          W.slotScopeIds,
          I.parent
        );
      }
    }
  }, U = (f, h, w, P, I, $, W, j, F = 0) => {
    for (let R = F; R < f.length; R++) {
      const le = f[R] = j ? kt(f[R]) : pt(f[R]);
      v(
        null,
        le,
        h,
        w,
        P,
        I,
        $,
        W,
        j
      );
    }
  }, A = (f, h, w, P, I, $, W) => {
    const j = h.el = f.el;
    let { patchFlag: F, dynamicChildren: R, dirs: le } = h;
    F |= f.patchFlag & 16;
    const K = f.props || Te, se = h.props || Te;
    let ue;
    if (w && Vt(w, !1), (ue = se.onVnodeBeforeUpdate) && ut(ue, w, h, f), le && jt(h, f, w, "beforeUpdate"), w && Vt(w, !0), (K.innerHTML && se.innerHTML == null || K.textContent && se.textContent == null) && c(j, ""), R ? Z(
      f.dynamicChildren,
      R,
      j,
      w,
      P,
      Bs(h, I),
      $
    ) : W || X(
      f,
      h,
      j,
      null,
      w,
      P,
      Bs(h, I),
      $,
      !1
    ), F > 0) {
      if (F & 16)
        H(j, K, se, w, I);
      else if (F & 2 && K.class !== se.class && o(j, "class", null, se.class, I), F & 4 && o(j, "style", K.style, se.style, I), F & 8) {
        const pe = h.dynamicProps;
        for (let xe = 0; xe < pe.length; xe++) {
          const be = pe[xe], We = K[be], Ke = se[be];
          (Ke !== We || be === "value") && o(j, be, We, Ke, I, w);
        }
      }
      F & 1 && f.children !== h.children && c(j, h.children);
    } else !W && R == null && H(j, K, se, w, I);
    ((ue = se.onVnodeUpdated) || le) && De(() => {
      ue && ut(ue, w, h, f), le && jt(h, f, w, "updated");
    }, P);
  }, Z = (f, h, w, P, I, $, W) => {
    for (let j = 0; j < h.length; j++) {
      const F = f[j], R = h[j], le = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        F.el && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (F.type === ge || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Yt(F, R) || // - In the case of a component, it could contain anything.
        F.shapeFlag & 198) ? d(F.el) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          w
        )
      );
      v(
        F,
        R,
        le,
        null,
        P,
        I,
        $,
        W,
        !0
      );
    }
  }, H = (f, h, w, P, I) => {
    if (h !== w) {
      if (h !== Te)
        for (const $ in h)
          !yn($) && !($ in w) && o(
            f,
            $,
            h[$],
            null,
            I,
            P
          );
      for (const $ in w) {
        if (yn($)) continue;
        const W = w[$], j = h[$];
        W !== j && $ !== "value" && o(f, $, j, W, I, P);
      }
      "value" in w && o(f, "value", h.value, w.value, I);
    }
  }, S = (f, h, w, P, I, $, W, j, F) => {
    const R = h.el = f ? f.el : l(""), le = h.anchor = f ? f.anchor : l("");
    let { patchFlag: K, dynamicChildren: se, slotScopeIds: ue } = h;
    ue && (j = j ? j.concat(ue) : ue), f == null ? (s(R, w, P), s(le, w, P), U(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      h.children || [],
      w,
      le,
      I,
      $,
      W,
      j,
      F
    )) : K > 0 && K & 64 && se && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    f.dynamicChildren && f.dynamicChildren.length === se.length ? (Z(
      f.dynamicChildren,
      se,
      w,
      I,
      $,
      W,
      j
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (h.key != null || I && h === I.subTree) && $i(
      f,
      h,
      !0
      /* shallow */
    )) : X(
      f,
      h,
      w,
      le,
      I,
      $,
      W,
      j,
      F
    );
  }, J = (f, h, w, P, I, $, W, j, F) => {
    h.slotScopeIds = j, f == null ? h.shapeFlag & 512 ? I.ctx.activate(
      h,
      w,
      P,
      W,
      F
    ) : ae(
      h,
      w,
      P,
      I,
      $,
      W,
      F
    ) : ce(f, h, F);
  }, ae = (f, h, w, P, I, $, W) => {
    const j = f.component = fc(
      f,
      P,
      I
    );
    if (bs(f) && (j.ctx.renderer = Se), dc(j, !1, W), j.asyncDep) {
      if (I && I.registerDep(j, he, W), !f.el) {
        const F = j.subTree = we(Ve);
        x(null, F, h, w), f.placeholder = F.el;
      }
    } else
      he(
        j,
        f,
        h,
        w,
        I,
        $,
        W
      );
  }, ce = (f, h, w) => {
    const P = h.component = f.component;
    if (Wa(f, h, w))
      if (P.asyncDep && !P.asyncResolved) {
        O(P, h, w);
        return;
      } else
        P.next = h, P.update();
    else
      h.el = f.el, P.vnode = h;
  }, he = (f, h, w, P, I, $, W) => {
    const j = () => {
      if (f.isMounted) {
        let { next: K, bu: se, u: ue, parent: pe, vnode: xe } = f;
        {
          const at = Kr(f);
          if (at) {
            K && (K.el = xe.el, O(f, K, W)), at.asyncDep.then(() => {
              De(() => {
                f.isUnmounted || R();
              }, I);
            });
            return;
          }
        }
        let be = K, We;
        Vt(f, !1), K ? (K.el = xe.el, O(f, K, W)) : K = xe, se && zn(se), (We = K.props && K.props.onVnodeBeforeUpdate) && ut(We, pe, K, xe), Vt(f, !0);
        const Ke = io(f), lt = f.subTree;
        f.subTree = Ke, v(
          lt,
          Ke,
          // parent may have changed if it's in a teleport
          d(lt.el),
          // anchor may have changed if it's in a fragment
          z(lt),
          f,
          I,
          $
        ), K.el = Ke.el, be === null && Ka(f, Ke.el), ue && De(ue, I), (We = K.props && K.props.onVnodeUpdated) && De(
          () => ut(We, pe, K, xe),
          I
        );
      } else {
        let K;
        const { el: se, props: ue } = h, { bm: pe, m: xe, parent: be, root: We, type: Ke } = f, lt = Cn(h);
        Vt(f, !1), pe && zn(pe), !lt && (K = ue && ue.onVnodeBeforeMount) && ut(K, be, h), Vt(f, !0);
        {
          We.ce && We.ce._hasShadowRoot() && We.ce._injectChildStyle(
            Ke,
            f.parent ? f.parent.type : void 0
          );
          const at = f.subTree = io(f);
          v(
            null,
            at,
            w,
            P,
            f,
            I,
            $
          ), h.el = at.el;
        }
        if (xe && De(xe, I), !lt && (K = ue && ue.onVnodeMounted)) {
          const at = h;
          De(
            () => ut(K, be, at),
            I
          );
        }
        (h.shapeFlag & 256 || be && Cn(be.vnode) && be.vnode.shapeFlag & 256) && f.a && De(f.a, I), f.isMounted = !0, h = w = P = null;
      }
    };
    f.scope.on();
    const F = f.effect = new er(j);
    f.scope.off();
    const R = f.update = F.run.bind(F), le = f.job = F.runIfDirty.bind(F);
    le.i = f, le.id = f.uid, F.scheduler = () => Ei(le), Vt(f, !0), R();
  }, O = (f, h, w) => {
    h.component = f;
    const P = f.vnode.props;
    f.vnode = h, f.next = null, Ya(f, h.props, P, w), Qa(f, h.children, w), $t(), zi(f), Rt();
  }, X = (f, h, w, P, I, $, W, j, F = !1) => {
    const R = f && f.children, le = f ? f.shapeFlag : 0, K = h.children, { patchFlag: se, shapeFlag: ue } = h;
    if (se > 0) {
      if (se & 128) {
        D(
          R,
          K,
          w,
          P,
          I,
          $,
          W,
          j,
          F
        );
        return;
      } else if (se & 256) {
        k(
          R,
          K,
          w,
          P,
          I,
          $,
          W,
          j,
          F
        );
        return;
      }
    }
    ue & 8 ? (le & 16 && Le(R, I, $), K !== R && c(w, K)) : le & 16 ? ue & 16 ? D(
      R,
      K,
      w,
      P,
      I,
      $,
      W,
      j,
      F
    ) : Le(R, I, $, !0) : (le & 8 && c(w, ""), ue & 16 && U(
      K,
      w,
      P,
      I,
      $,
      W,
      j,
      F
    ));
  }, k = (f, h, w, P, I, $, W, j, F) => {
    f = f || on, h = h || on;
    const R = f.length, le = h.length, K = Math.min(R, le);
    let se;
    for (se = 0; se < K; se++) {
      const ue = h[se] = F ? kt(h[se]) : pt(h[se]);
      v(
        f[se],
        ue,
        w,
        null,
        I,
        $,
        W,
        j,
        F
      );
    }
    R > le ? Le(
      f,
      I,
      $,
      !0,
      !1,
      K
    ) : U(
      h,
      w,
      P,
      I,
      $,
      W,
      j,
      F,
      K
    );
  }, D = (f, h, w, P, I, $, W, j, F) => {
    let R = 0;
    const le = h.length;
    let K = f.length - 1, se = le - 1;
    for (; R <= K && R <= se; ) {
      const ue = f[R], pe = h[R] = F ? kt(h[R]) : pt(h[R]);
      if (Yt(ue, pe))
        v(
          ue,
          pe,
          w,
          null,
          I,
          $,
          W,
          j,
          F
        );
      else
        break;
      R++;
    }
    for (; R <= K && R <= se; ) {
      const ue = f[K], pe = h[se] = F ? kt(h[se]) : pt(h[se]);
      if (Yt(ue, pe))
        v(
          ue,
          pe,
          w,
          null,
          I,
          $,
          W,
          j,
          F
        );
      else
        break;
      K--, se--;
    }
    if (R > K) {
      if (R <= se) {
        const ue = se + 1, pe = ue < le ? h[ue].el : P;
        for (; R <= se; )
          v(
            null,
            h[R] = F ? kt(h[R]) : pt(h[R]),
            w,
            pe,
            I,
            $,
            W,
            j,
            F
          ), R++;
      }
    } else if (R > se)
      for (; R <= K; )
        B(f[R], I, $, !0), R++;
    else {
      const ue = R, pe = R, xe = /* @__PURE__ */ new Map();
      for (R = pe; R <= se; R++) {
        const Ye = h[R] = F ? kt(h[R]) : pt(h[R]);
        Ye.key != null && xe.set(Ye.key, R);
      }
      let be, We = 0;
      const Ke = se - pe + 1;
      let lt = !1, at = 0;
      const un = new Array(Ke);
      for (R = 0; R < Ke; R++) un[R] = 0;
      for (R = ue; R <= K; R++) {
        const Ye = f[R];
        if (We >= Ke) {
          B(Ye, I, $, !0);
          continue;
        }
        let ct;
        if (Ye.key != null)
          ct = xe.get(Ye.key);
        else
          for (be = pe; be <= se; be++)
            if (un[be - pe] === 0 && Yt(Ye, h[be])) {
              ct = be;
              break;
            }
        ct === void 0 ? B(Ye, I, $, !0) : (un[ct - pe] = R + 1, ct >= at ? at = ct : lt = !0, v(
          Ye,
          h[ct],
          w,
          null,
          I,
          $,
          W,
          j,
          F
        ), We++);
      }
      const Hi = lt ? nc(un) : on;
      for (be = Hi.length - 1, R = Ke - 1; R >= 0; R--) {
        const Ye = pe + R, ct = h[Ye], Ui = h[Ye + 1], ji = Ye + 1 < le ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Ui.el || zr(Ui)
        ) : P;
        un[R] === 0 ? v(
          null,
          ct,
          w,
          ji,
          I,
          $,
          W,
          j,
          F
        ) : lt && (be < 0 || R !== Hi[be] ? oe(ct, w, ji, 2) : be--);
      }
    }
  }, oe = (f, h, w, P, I = null) => {
    const { el: $, type: W, transition: j, children: F, shapeFlag: R } = f;
    if (R & 6) {
      oe(f.component.subTree, h, w, P);
      return;
    }
    if (R & 128) {
      f.suspense.move(h, w, P);
      return;
    }
    if (R & 64) {
      W.move(f, h, w, Se);
      return;
    }
    if (W === ge) {
      s($, h, w);
      for (let K = 0; K < F.length; K++)
        oe(F[K], h, w, P);
      s(f.anchor, h, w);
      return;
    }
    if (W === Jn) {
      N(f, h, w);
      return;
    }
    if (P !== 2 && R & 1 && j)
      if (P === 0)
        j.beforeEnter($), s($, h, w), De(() => j.enter($), I);
      else {
        const { leave: K, delayLeave: se, afterLeave: ue } = j, pe = () => {
          f.ctx.isUnmounted ? i($) : s($, h, w);
        }, xe = () => {
          $._isLeaving && $[dt](
            !0
            /* cancelled */
          ), K($, () => {
            pe(), ue && ue();
          });
        };
        se ? se($, pe, xe) : xe();
      }
    else
      s($, h, w);
  }, B = (f, h, w, P = !1, I = !1) => {
    const {
      type: $,
      props: W,
      ref: j,
      children: F,
      dynamicChildren: R,
      shapeFlag: le,
      patchFlag: K,
      dirs: se,
      cacheIndex: ue
    } = f;
    if (K === -2 && (I = !1), j != null && ($t(), Sn(j, null, w, f, !0), Rt()), ue != null && (h.renderCache[ue] = void 0), le & 256) {
      h.ctx.deactivate(f);
      return;
    }
    const pe = le & 1 && se, xe = !Cn(f);
    let be;
    if (xe && (be = W && W.onVnodeBeforeUnmount) && ut(be, h, f), le & 6)
      ve(f.component, w, P);
    else {
      if (le & 128) {
        f.suspense.unmount(w, P);
        return;
      }
      pe && jt(f, null, h, "beforeUnmount"), le & 64 ? f.type.remove(
        f,
        h,
        w,
        Se,
        P
      ) : R && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !R.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      ($ !== ge || K > 0 && K & 64) ? Le(
        R,
        h,
        w,
        !1,
        !0
      ) : ($ === ge && K & 384 || !I && le & 16) && Le(F, h, w), P && q(f);
    }
    (xe && (be = W && W.onVnodeUnmounted) || pe) && De(() => {
      be && ut(be, h, f), pe && jt(f, null, h, "unmounted");
    }, w);
  }, q = (f) => {
    const { type: h, el: w, anchor: P, transition: I } = f;
    if (h === ge) {
      te(w, P);
      return;
    }
    if (h === Jn) {
      E(f);
      return;
    }
    const $ = () => {
      i(w), I && !I.persisted && I.afterLeave && I.afterLeave();
    };
    if (f.shapeFlag & 1 && I && !I.persisted) {
      const { leave: W, delayLeave: j } = I, F = () => W(w, $);
      j ? j(f.el, $, F) : F();
    } else
      $();
  }, te = (f, h) => {
    let w;
    for (; f !== h; )
      w = m(f), i(f), f = w;
    i(h);
  }, ve = (f, h, w) => {
    const { bum: P, scope: I, job: $, subTree: W, um: j, m: F, a: R } = f;
    lo(F), lo(R), P && zn(P), I.stop(), $ && ($.flags |= 8, B(W, f, h, w)), j && De(j, h), De(() => {
      f.isUnmounted = !0;
    }, h);
  }, Le = (f, h, w, P = !1, I = !1, $ = 0) => {
    for (let W = $; W < f.length; W++)
      B(f[W], h, w, P, I);
  }, z = (f) => {
    if (f.shapeFlag & 6)
      return z(f.component.subTree);
    if (f.shapeFlag & 128)
      return f.suspense.next();
    const h = m(f.anchor || f.el), w = h && h[Cr];
    return w ? m(w) : h;
  };
  let ne = !1;
  const Ce = (f, h, w) => {
    let P;
    f == null ? h._vnode && (B(h._vnode, null, null, !0), P = h._vnode.component) : v(
      h._vnode || null,
      f,
      h,
      null,
      null,
      null,
      w
    ), h._vnode = f, ne || (ne = !0, zi(P), yr(), ne = !1);
  }, Se = {
    p: v,
    um: B,
    m: oe,
    r: q,
    mt: ae,
    mc: U,
    pc: X,
    pbc: Z,
    n: z,
    o: e
  };
  return {
    render: Ce,
    hydrate: void 0,
    createApp: Fa(Ce)
  };
}
function Bs({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Vt({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function tc(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function $i(e, t, n = !1) {
  const s = e.children, i = t.children;
  if (re(s) && re(i))
    for (let o = 0; o < s.length; o++) {
      const r = s[o];
      let l = i[o];
      l.shapeFlag & 1 && !l.dynamicChildren && ((l.patchFlag <= 0 || l.patchFlag === 32) && (l = i[o] = kt(i[o]), l.el = r.el), !n && l.patchFlag !== -2 && $i(r, l)), l.type === Ts && (l.patchFlag === -1 && (l = i[o] = kt(l)), l.el = r.el), l.type === Ve && !l.el && (l.el = r.el);
    }
}
function nc(e) {
  const t = e.slice(), n = [0];
  let s, i, o, r, l;
  const a = e.length;
  for (s = 0; s < a; s++) {
    const u = e[s];
    if (u !== 0) {
      if (i = n[n.length - 1], e[i] < u) {
        t[s] = i, n.push(s);
        continue;
      }
      for (o = 0, r = n.length - 1; o < r; )
        l = o + r >> 1, e[n[l]] < u ? o = l + 1 : r = l;
      u < e[n[o]] && (o > 0 && (t[s] = n[o - 1]), n[o] = s);
    }
  }
  for (o = n.length, r = n[o - 1]; o-- > 0; )
    n[o] = r, r = t[r];
  return n;
}
function Kr(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Kr(t);
}
function lo(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function zr(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  return t ? zr(t.subTree) : null;
}
const Yr = (e) => e.__isSuspense;
function sc(e, t) {
  t && t.pendingBranch ? re(e) ? t.effects.push(...e) : t.effects.push(e) : da(e);
}
const ge = /* @__PURE__ */ Symbol.for("v-fgt"), Ts = /* @__PURE__ */ Symbol.for("v-txt"), Ve = /* @__PURE__ */ Symbol.for("v-cmt"), Jn = /* @__PURE__ */ Symbol.for("v-stc"), xn = [];
let Je = null;
function b(e = !1) {
  xn.push(Je = e ? null : []);
}
function ic() {
  xn.pop(), Je = xn[xn.length - 1] || null;
}
let $n = 1;
function as(e, t = !1) {
  $n += e, e < 0 && Je && t && (Je.hasOnce = !0);
}
function Jr(e) {
  return e.dynamicChildren = $n > 0 ? Je || on : null, ic(), $n > 0 && Je && Je.push(e), e;
}
function C(e, t, n, s, i, o) {
  return Jr(
    p(
      e,
      t,
      n,
      s,
      i,
      o,
      !0
    )
  );
}
function Ne(e, t, n, s, i) {
  return Jr(
    we(
      e,
      t,
      n,
      s,
      i,
      !0
    )
  );
}
function cs(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Yt(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Xr = ({ key: e }) => e ?? null, Xn = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? Me(e) || /* @__PURE__ */ Ae(e) || fe(e) ? { i: Ze, r: e, k: t, f: !!n } : e : null);
function p(e, t = null, n = null, s = 0, i = null, o = e === ge ? 0 : 1, r = !1, l = !1) {
  const a = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Xr(t),
    ref: t && Xn(t),
    scopeId: br,
    slotScopeIds: null,
    children: n,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: o,
    patchFlag: s,
    dynamicProps: i,
    dynamicChildren: null,
    appContext: null,
    ctx: Ze
  };
  return l ? (Ri(a, n), o & 128 && e.normalize(a)) : n && (a.shapeFlag |= Me(n) ? 8 : 16), $n > 0 && // avoid a block node from tracking itself
  !r && // has current parent block
  Je && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (a.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  a.patchFlag !== 32 && Je.push(a), a;
}
const we = oc;
function oc(e, t = null, n = null, s = 0, i = null, o = !1) {
  if ((!e || e === $a) && (e = Ve), cs(e)) {
    const l = Ht(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Ri(l, n), $n > 0 && !o && Je && (l.shapeFlag & 6 ? Je[Je.indexOf(e)] = l : Je.push(l)), l.patchFlag = -2, l;
  }
  if (gc(e) && (e = e.__vccOpts), t) {
    t = rc(t);
    let { class: l, style: a } = t;
    l && !Me(l) && (t.class = Ee(l)), _e(a) && (/* @__PURE__ */ vs(a) && !re(a) && (a = Be({}, a)), t.style = et(a));
  }
  const r = Me(e) ? 1 : Yr(e) ? 128 : Tr(e) ? 64 : _e(e) ? 4 : fe(e) ? 2 : 0;
  return p(
    e,
    t,
    n,
    s,
    i,
    r,
    o,
    !0
  );
}
function rc(e) {
  return e ? /* @__PURE__ */ vs(e) || Hr(e) ? Be({}, e) : e : null;
}
function Ht(e, t, n = !1, s = !1) {
  const { props: i, ref: o, patchFlag: r, children: l, transition: a } = e, u = t ? ac(i || {}, t) : i, c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: u,
    key: u && Xr(u),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? re(o) ? o.concat(Xn(t)) : [o, Xn(t)] : Xn(t)
    ) : o,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: l,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== ge ? r === -1 ? 16 : r | 16 : r,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: a,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && Ht(e.ssContent),
    ssFallback: e.ssFallback && Ht(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce
  };
  return a && s && In(
    c,
    a.clone(c)
  ), c;
}
function Rn(e = " ", t = 0) {
  return we(Ts, null, e, t);
}
function lc(e, t) {
  const n = we(Jn, null, e);
  return n.staticCount = t, n;
}
function ie(e = "", t = !1) {
  return t ? (b(), Ne(Ve, null, e)) : we(Ve, null, e);
}
function pt(e) {
  return e == null || typeof e == "boolean" ? we(Ve) : re(e) ? we(
    ge,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : cs(e) ? kt(e) : we(Ts, null, String(e));
}
function kt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ht(e);
}
function Ri(e, t) {
  let n = 0;
  const { shapeFlag: s } = e;
  if (t == null)
    t = null;
  else if (re(t))
    n = 16;
  else if (typeof t == "object")
    if (s & 65) {
      const i = t.default;
      i && (i._c && (i._d = !1), Ri(e, i()), i._c && (i._d = !0));
      return;
    } else {
      n = 32;
      const i = t._;
      !i && !Hr(t) ? t._ctx = Ze : i === 3 && Ze && (Ze.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else fe(t) ? (t = { default: t, _ctx: Ze }, n = 32) : (t = String(t), s & 64 ? (n = 16, t = [Rn(t)]) : n = 8);
  e.children = t, e.shapeFlag |= n;
}
function ac(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const s = e[n];
    for (const i in s)
      if (i === "class")
        t.class !== s.class && (t.class = Ee([t.class, s.class]));
      else if (i === "style")
        t.style = et([t.style, s.style]);
      else if (ds(i)) {
        const o = t[i], r = s[i];
        r && o !== r && !(re(o) && o.includes(r)) && (t[i] = o ? [].concat(o, r) : r);
      } else i !== "" && (t[i] = s[i]);
  }
  return t;
}
function ut(e, t, n, s = null) {
  ot(e, t, 7, [
    n,
    s
  ]);
}
const cc = Lr();
let uc = 0;
function fc(e, t, n) {
  const s = e.type, i = (t ? t.appContext : e.appContext) || cc, o = {
    uid: uc++,
    vnode: e,
    type: s,
    parent: t,
    appContext: i,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Go(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(i.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: jr(s, i),
    emitsOptions: Br(s, i),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: Te,
    // inheritAttrs
    inheritAttrs: s.inheritAttrs,
    // state
    ctx: Te,
    data: Te,
    props: Te,
    attrs: Te,
    slots: Te,
    refs: Te,
    setupState: Te,
    setupContext: null,
    // suspense related
    suspense: n,
    suspenseId: n ? n.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = Ua.bind(null, o), e.ce && e.ce(o), o;
}
let qe = null;
const Pi = () => qe || Ze;
let us, ii;
{
  const e = ms(), t = (n, s) => {
    let i;
    return (i = e[n]) || (i = e[n] = []), i.push(s), (o) => {
      i.length > 1 ? i.forEach((r) => r(o)) : i[0](o);
    };
  };
  us = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => qe = n
  ), ii = t(
    "__VUE_SSR_SETTERS__",
    (n) => Pn = n
  );
}
const Dn = (e) => {
  const t = qe;
  return us(e), e.scope.on(), () => {
    e.scope.off(), us(t);
  };
}, ao = () => {
  qe && qe.scope.off(), us(null);
};
function Gr(e) {
  return e.vnode.shapeFlag & 4;
}
let Pn = !1;
function dc(e, t = !1, n = !1) {
  t && ii(t);
  const { props: s, children: i } = e.vnode, o = Gr(e);
  za(e, s, o, t), Ga(e, i, n || t);
  const r = o ? hc(e, t) : void 0;
  return t && ii(!1), r;
}
function hc(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ra);
  const { setup: s } = n;
  if (s) {
    $t();
    const i = e.setupContext = s.length > 1 ? mc(e) : null, o = Dn(e), r = Nn(
      s,
      e,
      0,
      [
        e.props,
        i
      ]
    ), l = Vo(r);
    if (Rt(), o(), (l || e.sp) && !Cn(e) && $r(e), l) {
      if (r.then(ao, ao), t)
        return r.then((a) => {
          co(e, a);
        }).catch((a) => {
          ys(a, e, 0);
        });
      e.asyncDep = r;
    } else
      co(e, r);
  } else
    Qr(e);
}
function co(e, t, n) {
  fe(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : _e(t) && (e.setupState = mr(t)), Qr(e);
}
function Qr(e, t, n) {
  const s = e.type;
  e.render || (e.render = s.render || gt);
  {
    const i = Dn(e);
    $t();
    try {
      Pa(e);
    } finally {
      Rt(), i();
    }
  }
}
const pc = {
  get(e, t) {
    return He(e, "get", ""), e[t];
  }
};
function mc(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, pc),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function xs(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(mr(ki(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Tn)
        return Tn[n](e);
    },
    has(t, n) {
      return n in t || n in Tn;
    }
  })) : e.proxy;
}
function gc(e) {
  return fe(e) && "__vccOpts" in e;
}
const Y = (e, t) => /* @__PURE__ */ la(e, t, Pn);
function vc(e, t, n) {
  try {
    as(-1);
    const s = arguments.length;
    return s === 2 ? _e(t) && !re(t) ? cs(t) ? we(e, null, [t]) : we(e, t) : we(e, null, t) : (s > 3 ? n = Array.prototype.slice.call(arguments, 2) : s === 3 && cs(n) && (n = [n]), we(e, t, n));
  } finally {
    as(1);
  }
}
const yc = "3.5.30";
let oi;
const uo = typeof window < "u" && window.trustedTypes;
if (uo)
  try {
    oi = /* @__PURE__ */ uo.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Zr = oi ? (e) => oi.createHTML(e) : (e) => e, _c = "http://www.w3.org/2000/svg", bc = "http://www.w3.org/1998/Math/MathML", xt = typeof document < "u" ? document : null, fo = xt && /* @__PURE__ */ xt.createElement("template"), wc = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, s) => {
    const i = t === "svg" ? xt.createElementNS(_c, e) : t === "mathml" ? xt.createElementNS(bc, e) : n ? xt.createElement(e, { is: n }) : xt.createElement(e);
    return e === "select" && s && s.multiple != null && i.setAttribute("multiple", s.multiple), i;
  },
  createText: (e) => xt.createTextNode(e),
  createComment: (e) => xt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => xt.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, s, i, o) {
    const r = n ? n.previousSibling : t.lastChild;
    if (i && (i === o || i.nextSibling))
      for (; t.insertBefore(i.cloneNode(!0), n), !(i === o || !(i = i.nextSibling)); )
        ;
    else {
      fo.innerHTML = Zr(
        s === "svg" ? `<svg>${e}</svg>` : s === "mathml" ? `<math>${e}</math>` : e
      );
      const l = fo.content;
      if (s === "svg" || s === "mathml") {
        const a = l.firstChild;
        for (; a.firstChild; )
          l.appendChild(a.firstChild);
        l.removeChild(a);
      }
      t.insertBefore(l, n);
    }
    return [
      // first
      r ? r.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, Bt = "transition", hn = "animation", On = /* @__PURE__ */ Symbol("_vtc"), el = {
  name: String,
  type: String,
  css: {
    type: Boolean,
    default: !0
  },
  duration: [String, Number, Object],
  enterFromClass: String,
  enterActiveClass: String,
  enterToClass: String,
  appearFromClass: String,
  appearActiveClass: String,
  appearToClass: String,
  leaveFromClass: String,
  leaveActiveClass: String,
  leaveToClass: String
}, Sc = /* @__PURE__ */ Be(
  {},
  kr,
  el
), Cc = (e) => (e.displayName = "Transition", e.props = Sc, e), Ot = /* @__PURE__ */ Cc(
  (e, { slots: t }) => vc(ba, Tc(e), t)
), qt = (e, t = []) => {
  re(e) ? e.forEach((n) => n(...t)) : e && e(...t);
}, ho = (e) => e ? re(e) ? e.some((t) => t.length > 1) : e.length > 1 : !1;
function Tc(e) {
  const t = {};
  for (const S in e)
    S in el || (t[S] = e[S]);
  if (e.css === !1)
    return t;
  const {
    name: n = "v",
    type: s,
    duration: i,
    enterFromClass: o = `${n}-enter-from`,
    enterActiveClass: r = `${n}-enter-active`,
    enterToClass: l = `${n}-enter-to`,
    appearFromClass: a = o,
    appearActiveClass: u = r,
    appearToClass: c = l,
    leaveFromClass: d = `${n}-leave-from`,
    leaveActiveClass: m = `${n}-leave-active`,
    leaveToClass: y = `${n}-leave-to`
  } = e, _ = xc(i), v = _ && _[0], T = _ && _[1], {
    onBeforeEnter: x,
    onEnter: g,
    onEnterCancelled: N,
    onLeave: E,
    onLeaveCancelled: M,
    onBeforeAppear: V = x,
    onAppear: Q = g,
    onAppearCancelled: U = N
  } = t, A = (S, J, ae, ce) => {
    S._enterCancelled = ce, Wt(S, J ? c : l), Wt(S, J ? u : r), ae && ae();
  }, Z = (S, J) => {
    S._isLeaving = !1, Wt(S, d), Wt(S, y), Wt(S, m), J && J();
  }, H = (S) => (J, ae) => {
    const ce = S ? Q : g, he = () => A(J, S, ae);
    qt(ce, [J, he]), po(() => {
      Wt(J, S ? a : o), Ct(J, S ? c : l), ho(ce) || mo(J, s, v, he);
    });
  };
  return Be(t, {
    onBeforeEnter(S) {
      qt(x, [S]), Ct(S, o), Ct(S, r);
    },
    onBeforeAppear(S) {
      qt(V, [S]), Ct(S, a), Ct(S, u);
    },
    onEnter: H(!1),
    onAppear: H(!0),
    onLeave(S, J) {
      S._isLeaving = !0;
      const ae = () => Z(S, J);
      Ct(S, d), S._enterCancelled ? (Ct(S, m), yo(S)) : (yo(S), Ct(S, m)), po(() => {
        S._isLeaving && (Wt(S, d), Ct(S, y), ho(E) || mo(S, s, T, ae));
      }), qt(E, [S, ae]);
    },
    onEnterCancelled(S) {
      A(S, !1, void 0, !0), qt(N, [S]);
    },
    onAppearCancelled(S) {
      A(S, !0, void 0, !0), qt(U, [S]);
    },
    onLeaveCancelled(S) {
      Z(S), qt(M, [S]);
    }
  });
}
function xc(e) {
  if (e == null)
    return null;
  if (_e(e))
    return [Ns(e.enter), Ns(e.leave)];
  {
    const t = Ns(e);
    return [t, t];
  }
}
function Ns(e) {
  return xl(e);
}
function Ct(e, t) {
  t.split(/\s+/).forEach((n) => n && e.classList.add(n)), (e[On] || (e[On] = /* @__PURE__ */ new Set())).add(t);
}
function Wt(e, t) {
  t.split(/\s+/).forEach((s) => s && e.classList.remove(s));
  const n = e[On];
  n && (n.delete(t), n.size || (e[On] = void 0));
}
function po(e) {
  requestAnimationFrame(() => {
    requestAnimationFrame(e);
  });
}
let kc = 0;
function mo(e, t, n, s) {
  const i = e._endId = ++kc, o = () => {
    i === e._endId && s();
  };
  if (n != null)
    return setTimeout(o, n);
  const { type: r, timeout: l, propCount: a } = Ec(e, t);
  if (!r)
    return s();
  const u = r + "end";
  let c = 0;
  const d = () => {
    e.removeEventListener(u, m), o();
  }, m = (y) => {
    y.target === e && ++c >= a && d();
  };
  setTimeout(() => {
    c < a && d();
  }, l + 1), e.addEventListener(u, m);
}
function Ec(e, t) {
  const n = window.getComputedStyle(e), s = (_) => (n[_] || "").split(", "), i = s(`${Bt}Delay`), o = s(`${Bt}Duration`), r = go(i, o), l = s(`${hn}Delay`), a = s(`${hn}Duration`), u = go(l, a);
  let c = null, d = 0, m = 0;
  t === Bt ? r > 0 && (c = Bt, d = r, m = o.length) : t === hn ? u > 0 && (c = hn, d = u, m = a.length) : (d = Math.max(r, u), c = d > 0 ? r > u ? Bt : hn : null, m = c ? c === Bt ? o.length : a.length : 0);
  const y = c === Bt && /\b(?:transform|all)(?:,|$)/.test(
    s(`${Bt}Property`).toString()
  );
  return {
    type: c,
    timeout: d,
    propCount: m,
    hasTransform: y
  };
}
function go(e, t) {
  for (; e.length < t.length; )
    e = e.concat(e);
  return Math.max(...t.map((n, s) => vo(n) + vo(e[s])));
}
function vo(e) {
  return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function yo(e) {
  return (e ? e.ownerDocument : document).body.offsetHeight;
}
function Ac(e, t, n) {
  const s = e[On];
  s && (t = (t ? [t, ...s] : [...s]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const fs = /* @__PURE__ */ Symbol("_vod"), tl = /* @__PURE__ */ Symbol("_vsh"), nl = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, { transition: n }) {
    e[fs] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : pn(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: s }) {
    !t != !n && (s ? t ? (s.beforeEnter(e), pn(e, !0), s.enter(e)) : s.leave(e, () => {
      pn(e, !1);
    }) : pn(e, t));
  },
  beforeUnmount(e, { value: t }) {
    pn(e, t);
  }
};
function pn(e, t) {
  e.style.display = t ? e[fs] : "none", e[tl] = !t;
}
const Mc = /* @__PURE__ */ Symbol(""), Ic = /(?:^|;)\s*display\s*:/;
function $c(e, t, n) {
  const s = e.style, i = Me(n);
  let o = !1;
  if (n && !i) {
    if (t)
      if (Me(t))
        for (const r of t.split(";")) {
          const l = r.slice(0, r.indexOf(":")).trim();
          n[l] == null && Gn(s, l, "");
        }
      else
        for (const r in t)
          n[r] == null && Gn(s, r, "");
    for (const r in n)
      r === "display" && (o = !0), Gn(s, r, n[r]);
  } else if (i) {
    if (t !== n) {
      const r = s[Mc];
      r && (n += ";" + r), s.cssText = n, o = Ic.test(n);
    }
  } else t && e.removeAttribute("style");
  fs in e && (e[fs] = o ? s.display : "", e[tl] && (s.display = "none"));
}
const _o = /\s*!important$/;
function Gn(e, t, n) {
  if (re(n))
    n.forEach((s) => Gn(e, t, s));
  else if (n == null && (n = ""), t.startsWith("--"))
    e.setProperty(t, n);
  else {
    const s = Rc(e, t);
    _o.test(n) ? e.setProperty(
      Qt(s),
      n.replace(_o, ""),
      "important"
    ) : e[s] = n;
  }
}
const bo = ["Webkit", "Moz", "ms"], Ds = {};
function Rc(e, t) {
  const n = Ds[t];
  if (n)
    return n;
  let s = nt(t);
  if (s !== "filter" && s in e)
    return Ds[t] = s;
  s = Ko(s);
  for (let i = 0; i < bo.length; i++) {
    const o = bo[i] + s;
    if (o in e)
      return Ds[t] = o;
  }
  return t;
}
const wo = "http://www.w3.org/1999/xlink";
function So(e, t, n, s, i, o = $l(t)) {
  s && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(wo, t.slice(6, t.length)) : e.setAttributeNS(wo, t, n) : n == null || o && !Yo(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : yt(n) ? String(n) : n
  );
}
function Co(e, t, n, s, i) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Zr(n) : n);
    return;
  }
  const o = e.tagName;
  if (t === "value" && o !== "PROGRESS" && // custom elements may use _value internally
  !o.includes("-")) {
    const l = o === "OPTION" ? e.getAttribute("value") || "" : e.value, a = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (l !== a || !("_value" in e)) && (e.value = a), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let r = !1;
  if (n === "" || n == null) {
    const l = typeof e[t];
    l === "boolean" ? n = Yo(n) : n == null && l === "string" ? (n = "", r = !0) : l === "number" && (n = 0, r = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  r && e.removeAttribute(i || t);
}
function sn(e, t, n, s) {
  e.addEventListener(t, n, s);
}
function Pc(e, t, n, s) {
  e.removeEventListener(t, n, s);
}
const To = /* @__PURE__ */ Symbol("_vei");
function Oc(e, t, n, s, i = null) {
  const o = e[To] || (e[To] = {}), r = o[t];
  if (s && r)
    r.value = s;
  else {
    const [l, a] = Lc(t);
    if (s) {
      const u = o[t] = Dc(
        s,
        i
      );
      sn(e, l, u, a);
    } else r && (Pc(e, l, r, a), o[t] = void 0);
  }
}
const xo = /(?:Once|Passive|Capture)$/;
function Lc(e) {
  let t;
  if (xo.test(e)) {
    t = {};
    let s;
    for (; s = e.match(xo); )
      e = e.slice(0, e.length - s[0].length), t[s[0].toLowerCase()] = !0;
  }
  return [e[2] === ":" ? e.slice(3) : Qt(e.slice(2)), t];
}
let Fs = 0;
const Bc = /* @__PURE__ */ Promise.resolve(), Nc = () => Fs || (Bc.then(() => Fs = 0), Fs = Date.now());
function Dc(e, t) {
  const n = (s) => {
    if (!s._vts)
      s._vts = Date.now();
    else if (s._vts <= n.attached)
      return;
    ot(
      Fc(s, n.value),
      t,
      5,
      [s]
    );
  };
  return n.value = e, n.attached = Nc(), n;
}
function Fc(e, t) {
  if (re(t)) {
    const n = e.stopImmediatePropagation;
    return e.stopImmediatePropagation = () => {
      n.call(e), e._stopped = !0;
    }, t.map(
      (s) => (i) => !i._stopped && s && s(i)
    );
  } else
    return t;
}
const ko = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Hc = (e, t, n, s, i, o) => {
  const r = i === "svg";
  t === "class" ? Ac(e, s, r) : t === "style" ? $c(e, n, s) : ds(t) ? gi(t) || Oc(e, t, n, s, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Uc(e, t, s, r)) ? (Co(e, t, s), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && So(e, t, s, r, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (jc(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !Me(s))) ? Co(e, nt(t), s, o, t) : (t === "true-value" ? e._trueValue = s : t === "false-value" && (e._falseValue = s), So(e, t, s, r));
};
function Uc(e, t, n, s) {
  if (s)
    return !!(t === "innerHTML" || t === "textContent" || t in e && ko(t) && fe(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const i = e.tagName;
    if (i === "IMG" || i === "VIDEO" || i === "CANVAS" || i === "SOURCE")
      return !1;
  }
  return ko(t) && Me(n) ? !1 : t in e;
}
function jc(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const s = nt(t);
  return Array.isArray(n) ? n.some((i) => nt(i) === s) : Object.keys(n).some((i) => nt(i) === s);
}
const Eo = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return re(t) ? (n) => zn(t, n) : t;
};
function Vc(e) {
  e.target.composing = !0;
}
function Ao(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Hs = /* @__PURE__ */ Symbol("_assign");
function Mo(e, t, n) {
  return t && (e = e.trim()), n && (e = yi(e)), e;
}
const sl = {
  created(e, { modifiers: { lazy: t, trim: n, number: s } }, i) {
    e[Hs] = Eo(i);
    const o = s || i.props && i.props.type === "number";
    sn(e, t ? "change" : "input", (r) => {
      r.target.composing || e[Hs](Mo(e.value, n, o));
    }), (n || o) && sn(e, "change", () => {
      e.value = Mo(e.value, n, o);
    }), t || (sn(e, "compositionstart", Vc), sn(e, "compositionend", Ao), sn(e, "change", Ao));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t }) {
    e.value = t ?? "";
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: s, trim: i, number: o } }, r) {
    if (e[Hs] = Eo(r), e.composing) return;
    const l = (o || e.type === "number") && !/^0\d/.test(e.value) ? yi(e.value) : e.value, a = t ?? "";
    l !== a && (document.activeElement === e && e.type !== "range" && (s && t === n || i && e.value.trim() === a) || (e.value = a));
  }
}, qc = ["ctrl", "shift", "alt", "meta"], Wc = {
  stop: (e) => e.stopPropagation(),
  prevent: (e) => e.preventDefault(),
  self: (e) => e.target !== e.currentTarget,
  ctrl: (e) => !e.ctrlKey,
  shift: (e) => !e.shiftKey,
  alt: (e) => !e.altKey,
  meta: (e) => !e.metaKey,
  left: (e) => "button" in e && e.button !== 0,
  middle: (e) => "button" in e && e.button !== 1,
  right: (e) => "button" in e && e.button !== 2,
  exact: (e, t) => qc.some((n) => e[`${n}Key`] && !t.includes(n))
}, $e = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), s = t.join(".");
  return n[s] || (n[s] = ((i, ...o) => {
    for (let r = 0; r < t.length; r++) {
      const l = Wc[t[r]];
      if (l && l(i, t)) return;
    }
    return e(i, ...o);
  }));
}, Kc = /* @__PURE__ */ Be({ patchProp: Hc }, wc);
let Io;
function zc() {
  return Io || (Io = Za(Kc));
}
const Yc = ((...e) => {
  const t = zc().createApp(...e), { mount: n } = t;
  return t.mount = (s) => {
    const i = Xc(s);
    if (!i) return;
    const o = t._component;
    !fe(o) && !o.render && !o.template && (o.template = i.innerHTML), i.nodeType === 1 && (i.textContent = "");
    const r = n(i, !1, Jc(i));
    return i instanceof Element && (i.removeAttribute("v-cloak"), i.setAttribute("data-v-app", "")), r;
  }, t;
});
function Jc(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Xc(e) {
  return Me(e) ? document.querySelector(e) : e;
}
let il;
const ks = (e) => il = e, ol = (
  /* istanbul ignore next */
  /* @__PURE__ */ Symbol()
);
function ri(e) {
  return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var kn;
(function(e) {
  e.direct = "direct", e.patchObject = "patch object", e.patchFunction = "patch function";
})(kn || (kn = {}));
function Gc() {
  const e = Qo(!0), t = e.run(() => /* @__PURE__ */ L({}));
  let n = [], s = [];
  const i = ki({
    install(o) {
      ks(i), i._a = o, o.provide(ol, i), o.config.globalProperties.$pinia = i, s.forEach((r) => n.push(r)), s = [];
    },
    use(o) {
      return this._a ? n.push(o) : s.push(o), this;
    },
    _p: n,
    // it's actually undefined here
    // @ts-expect-error
    _a: null,
    _e: e,
    _s: /* @__PURE__ */ new Map(),
    state: t
  });
  return i;
}
const rl = () => {
};
function $o(e, t, n, s = rl) {
  e.add(t);
  const i = () => {
    e.delete(t) && s();
  };
  return !n && Zo() && Pl(i), i;
}
function en(e, ...t) {
  e.forEach((n) => {
    n(...t);
  });
}
const Qc = (e) => e(), Ro = /* @__PURE__ */ Symbol(), Us = /* @__PURE__ */ Symbol();
function li(e, t) {
  e instanceof Map && t instanceof Map ? t.forEach((n, s) => e.set(s, n)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
  for (const n in t) {
    if (!t.hasOwnProperty(n))
      continue;
    const s = t[n], i = e[n];
    ri(i) && ri(s) && e.hasOwnProperty(n) && !/* @__PURE__ */ Ae(s) && !/* @__PURE__ */ Mt(s) ? e[n] = li(i, s) : e[n] = s;
  }
  return e;
}
const Zc = (
  /* istanbul ignore next */
  /* @__PURE__ */ Symbol()
);
function eu(e) {
  return !ri(e) || !Object.prototype.hasOwnProperty.call(e, Zc);
}
const { assign: Nt } = Object;
function tu(e) {
  return !!(/* @__PURE__ */ Ae(e) && e.effect);
}
function nu(e, t, n, s) {
  const { state: i, actions: o, getters: r } = t, l = n.state.value[e];
  let a;
  function u() {
    l || (n.state.value[e] = i ? i() : {});
    const c = /* @__PURE__ */ sa(n.state.value[e]);
    return Nt(c, o, Object.keys(r || {}).reduce((d, m) => (d[m] = ki(Y(() => {
      ks(n);
      const y = n._s.get(e);
      return r[m].call(y, y);
    })), d), {}));
  }
  return a = ll(e, u, t, n, s, !0), a;
}
function ll(e, t, n = {}, s, i, o) {
  let r;
  const l = Nt({ actions: {} }, n), a = { deep: !0 };
  let u, c, d = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Set(), y;
  const _ = s.state.value[e];
  !o && !_ && (s.state.value[e] = {});
  let v;
  function T(U) {
    let A;
    u = c = !1, typeof U == "function" ? (U(s.state.value[e]), A = {
      type: kn.patchFunction,
      storeId: e,
      events: y
    }) : (li(s.state.value[e], U), A = {
      type: kn.patchObject,
      payload: U,
      storeId: e,
      events: y
    });
    const Z = v = /* @__PURE__ */ Symbol();
    Gt().then(() => {
      v === Z && (u = !0);
    }), c = !0, en(d, A, s.state.value[e]);
  }
  const x = o ? function() {
    const { state: A } = n, Z = A ? A() : {};
    this.$patch((H) => {
      Nt(H, Z);
    });
  } : (
    /* istanbul ignore next */
    rl
  );
  function g() {
    r.stop(), d.clear(), m.clear(), s._s.delete(e);
  }
  const N = (U, A = "") => {
    if (Ro in U)
      return U[Us] = A, U;
    const Z = function() {
      ks(s);
      const H = Array.from(arguments), S = /* @__PURE__ */ new Set(), J = /* @__PURE__ */ new Set();
      function ae(O) {
        S.add(O);
      }
      function ce(O) {
        J.add(O);
      }
      en(m, {
        args: H,
        name: Z[Us],
        store: M,
        after: ae,
        onError: ce
      });
      let he;
      try {
        he = U.apply(this && this.$id === e ? this : M, H);
      } catch (O) {
        throw en(J, O), O;
      }
      return he instanceof Promise ? he.then((O) => (en(S, O), O)).catch((O) => (en(J, O), Promise.reject(O))) : (en(S, he), he);
    };
    return Z[Ro] = !0, Z[Us] = A, Z;
  }, E = {
    _p: s,
    // _s: scope,
    $id: e,
    $onAction: $o.bind(null, m),
    $patch: T,
    $reset: x,
    $subscribe(U, A = {}) {
      const Z = $o(d, U, A.detached, () => H()), H = r.run(() => Pe(() => s.state.value[e], (S) => {
        (A.flush === "sync" ? c : u) && U({
          storeId: e,
          type: kn.direct,
          events: y
        }, S);
      }, Nt({}, a, A)));
      return Z;
    },
    $dispose: g
  }, M = /* @__PURE__ */ Bn(E);
  s._s.set(e, M);
  const Q = (s._a && s._a.runWithContext || Qc)(() => s._e.run(() => (r = Qo()).run(() => t({ action: N }))));
  for (const U in Q) {
    const A = Q[U];
    if (/* @__PURE__ */ Ae(A) && !tu(A) || /* @__PURE__ */ Mt(A))
      o || (_ && eu(A) && (/* @__PURE__ */ Ae(A) ? A.value = _[U] : li(A, _[U])), s.state.value[e][U] = A);
    else if (typeof A == "function") {
      const Z = N(A, U);
      Q[U] = Z, l.actions[U] = A;
    }
  }
  return Nt(M, Q), Nt(/* @__PURE__ */ me(M), Q), Object.defineProperty(M, "$state", {
    get: () => s.state.value[e],
    set: (U) => {
      T((A) => {
        Nt(A, U);
      });
    }
  }), s._p.forEach((U) => {
    Nt(M, r.run(() => U({
      store: M,
      app: s._a,
      pinia: s,
      options: l
    })));
  }), _ && o && n.hydrate && n.hydrate(M.$state, _), u = !0, c = !0, M;
}
// @__NO_SIDE_EFFECTS__
function su(e, t, n) {
  let s;
  const i = typeof t == "function";
  s = i ? n : t;
  function o(r, l) {
    const a = ha();
    return r = // in test mode, ignore the argument provided as we can always retrieve a
    // pinia instance with getActivePinia()
    r || (a ? It(ol, null) : null), r && ks(r), r = il, r._s.has(e) || (i ? ll(e, t, s, r) : nu(e, s, r)), r._s.get(e);
  }
  return o.$id = e, o;
}
async function Tt(e, t) {
  const n = await fetch(e, {
    credentials: "include",
    ...t
  });
  if (!n.ok) {
    const i = new Error(`HTTP ${n.status}: ${n.statusText}`);
    throw i.status = n.status, i;
  }
  return (await n.json()).data;
}
function iu(e) {
  const t = `${e}/chat/api/v1`;
  return {
    getCircleChannel(n) {
      return Tt(`${t}/circles/${encodeURIComponent(n)}/channel`);
    },
    getMessages(n, s) {
      const i = new URLSearchParams();
      s?.before != null && i.set("before", s.before), s?.limit != null && i.set("limit", String(s.limit));
      const o = i.toString();
      return Tt(`${t}/channels/${encodeURIComponent(n)}/messages${o ? `?${o}` : ""}`);
    },
    getPinnedMessages(n) {
      return Tt(`${t}/channels/${encodeURIComponent(n)}/pinned`);
    },
    getAnnouncements(n) {
      return Tt(`${t}/channels/${encodeURIComponent(n)}/announcements`);
    },
    searchMessages(n, s) {
      const i = new URLSearchParams({ q: s.q });
      return s.before != null && i.set("before", s.before), s.limit != null && i.set("limit", String(s.limit)), Tt(`${t}/channels/${encodeURIComponent(n)}/search?${i.toString()}`);
    },
    getIdentity(n) {
      return Tt(`${t}/channels/${encodeURIComponent(n)}/identity`);
    },
    createIdentity(n, s) {
      return Tt(`${t}/channels/${encodeURIComponent(n)}/identity`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: s })
      });
    },
    switchIdentity(n, s) {
      return Tt(`${t}/channels/${encodeURIComponent(n)}/identity/switch`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: s })
      });
    },
    getUnreadChannels() {
      return Tt(`${t}/me/unread-channels`);
    }
  };
}
function ou({ channelId: e, api: t }) {
  const n = /* @__PURE__ */ L(null), s = /* @__PURE__ */ L(!1), i = /* @__PURE__ */ L(!1);
  async function o() {
    const a = e.value;
    if (a) {
      s.value = !0;
      try {
        const u = await t.getIdentity(a);
        n.value = u, u === null && (i.value = !0);
      } finally {
        s.value = !1;
      }
    }
  }
  async function r(a) {
    const u = e.value;
    if (u) {
      s.value = !0;
      try {
        const c = await t.createIdentity(u, a);
        n.value = c, i.value = !1;
      } finally {
        s.value = !1;
      }
    }
  }
  async function l() {
    const a = e.value;
    if (!a || !n.value)
      return;
    const u = n.value.mode === "public" ? "anonymous" : "public";
    s.value = !0;
    try {
      const c = await t.switchIdentity(a, u);
      n.value = c;
    } finally {
      s.value = !1;
    }
  }
  return Pe(e, (a) => {
    a && (n.value = null, i.value = !1);
  }), { currentIdentity: n, isLoading: s, showSelector: i, loadIdentity: o, selectInitialMode: r, switchMode: l };
}
function ru(e) {
  const t = /* @__PURE__ */ L(!1), n = /* @__PURE__ */ L(0), s = Y(() => {
    const a = [];
    for (const u of e.value) {
      if (u.type !== "image" || !u.metadata)
        continue;
      const c = u.metadata;
      c.url && a.push({
        id: u.id,
        url: c.url,
        width: c.width ?? 0,
        height: c.height ?? 0
      });
    }
    return a;
  });
  function i(a) {
    const u = s.value.findIndex((c) => c.id === a);
    u !== -1 && (n.value = u, t.value = !0);
  }
  function o() {
    t.value = !1;
  }
  function r() {
    const a = s.value.length;
    a !== 0 && (n.value = (n.value + 1) % a);
  }
  function l() {
    const a = s.value.length;
    a !== 0 && (n.value = (n.value - 1 + a) % a);
  }
  return { isOpen: t, currentIndex: n, images: s, open: i, close: o, next: r, prev: l };
}
function ai(e) {
  const { avatarUrl: t, ...n } = e;
  return {
    ...n,
    nickname: n.nickname ?? null,
    avatar: t ?? n.avatar ?? null
  };
}
function js(e, t) {
  return e.length !== t.length ? e.length - t.length : e < t ? -1 : e > t ? 1 : 0;
}
const Oi = /* @__PURE__ */ su("chat", () => {
  const e = /* @__PURE__ */ L(null), t = /* @__PURE__ */ L(null), n = /* @__PURE__ */ L(null), s = /* @__PURE__ */ L(null), i = /* @__PURE__ */ L(null), o = /* @__PURE__ */ L(null), r = /* @__PURE__ */ L(null), l = /* @__PURE__ */ L([]), a = /* @__PURE__ */ L([]), u = /* @__PURE__ */ L(null), c = /* @__PURE__ */ L(null), d = /* @__PURE__ */ L([]), m = /* @__PURE__ */ L([]), y = /* @__PURE__ */ L(0), _ = /* @__PURE__ */ L(0), v = /* @__PURE__ */ L(!1), T = /* @__PURE__ */ L(!0), x = /* @__PURE__ */ Bn(/* @__PURE__ */ new Map()), g = Y(() => a.value.at(-1)), N = Y(() => c.value === "owner" || c.value === "admin" || c.value === "moderator");
  function E(O) {
    return O.identityMode === "anonymous" ? l.value.includes(O.identityId) : O.userId === i.value;
  }
  function M(O) {
    e.value = O.channelId, t.value = O.circleId, n.value = O.circleSlug ?? null, s.value = O.circleName ?? null, i.value = O.userId ?? null, o.value = O.userNickname ?? null, r.value = O.userAvatar ?? null, l.value = O.userIdentityIds ?? [], u.value = O.identity, c.value = O.memberRole ?? null, _.value = O.unreadCount;
    const X = (k) => k.map(ai);
    a.value = X(O.messages).toSorted((k, D) => js(k.id, D.id)), d.value = X(O.pinnedMessages), m.value = X(O.announcements);
  }
  function V(O) {
    const X = a.value.findIndex((k) => js(k.id, O.id) > 0);
    X === -1 ? a.value.push(O) : a.value.splice(X, 0, O);
  }
  function Q(O, X) {
    x.set(O, { msg: X, status: "pending" }), a.value.push(X);
  }
  function U(O, X) {
    const k = x.get(O);
    if (!k)
      return;
    const D = a.value.findIndex((oe) => oe.id === k.msg.id);
    D !== -1 ? a.value.splice(D, 1, X) : V(X), x.delete(O);
  }
  function A(O) {
    const X = x.get(O);
    if (!X)
      return;
    X.status = "failed";
    const k = a.value.findIndex((D) => D.id === X.msg.id);
    if (k !== -1) {
      const D = a.value[k];
      D && a.value.splice(k, 1, { ...D, type: "system", content: "[发送失败]" });
    }
  }
  function Z(O) {
    const X = a.value.findIndex((k) => k.id === O);
    if (X !== -1) {
      const k = a.value[X];
      k && a.value.splice(X, 1, { ...k, content: null, type: "system" });
    }
    d.value = d.value.filter((k) => k.id !== O), m.value = m.value.filter((k) => k.id !== O);
  }
  function H(O, X) {
    const k = a.value.findIndex((D) => D.id === O);
    if (k !== -1) {
      const D = a.value[k];
      D && a.value.splice(k, 1, { ...D, isPinned: X });
    }
    if (X) {
      const D = a.value.find((oe) => oe.id === O);
      D && !d.value.some((oe) => oe.id === O) && d.value.push(D);
    } else
      d.value = d.value.filter((D) => D.id !== O);
  }
  function S(O, X) {
    const k = a.value.findIndex((D) => D.id === O);
    if (k !== -1) {
      const D = a.value[k];
      D && a.value.splice(k, 1, { ...D, isAnnouncement: X });
    }
    if (X) {
      const D = a.value.find((oe) => oe.id === O);
      D && !m.value.some((oe) => oe.id === O) && m.value.push(D);
    } else
      m.value = m.value.filter((D) => D.id !== O);
  }
  function J(O) {
    y.value = O;
  }
  function ae(O) {
    _.value = O;
  }
  function ce(O) {
    if (O.length === 0) {
      T.value = !1;
      return;
    }
    const X = O.toSorted((k, D) => js(k.id, D.id));
    a.value = [...X, ...a.value];
  }
  function he() {
    e.value = null, t.value = null, n.value = null, s.value = null, i.value = null, o.value = null, r.value = null, l.value = [], a.value = [], u.value = null, c.value = null, d.value = [], m.value = [], y.value = 0, _.value = 0, v.value = !1, T.value = !0, x.clear();
  }
  return {
    // State
    channelId: e,
    circleId: t,
    circleSlug: n,
    circleName: s,
    userId: i,
    userNickname: o,
    userAvatar: r,
    userIdentityIds: l,
    messages: a,
    identity: u,
    memberRole: c,
    pinnedMessages: d,
    announcements: m,
    onlineCount: y,
    unreadCount: _,
    isLoadingHistory: v,
    hasMoreHistory: T,
    pendingMessages: x,
    // Getters
    lastMessage: g,
    isPrivileged: N,
    isOwnMessage: E,
    // Actions
    handleChannelJoined: M,
    addMessage: V,
    addPendingMessage: Q,
    confirmPendingMessage: U,
    failPendingMessage: A,
    removeMessage: Z,
    updatePinStatus: H,
    updateAnnouncementStatus: S,
    setOnlineCount: J,
    setUnreadCount: ae,
    prependMessages: ce,
    reset: he
  };
});
function lu(e, t) {
  const n = Oi();
  function s(g) {
    n.handleChannelJoined(g), g.circleSlug && typeof window < "u" && window.dispatchEvent(new CustomEvent("gj-chat-channel-read", {
      detail: { circleSlug: g.circleSlug }
    }));
  }
  function i(g) {
    const N = ai({
      id: g.id,
      channelId: g.channelId,
      identityId: g.identityId,
      type: g.type,
      content: g.content,
      replyToId: g.replyToId,
      metadata: g.metadata,
      isPinned: g.isPinned,
      isAnnouncement: g.isAnnouncement,
      createdAt: g.createdAt,
      identityMode: g.identityMode ?? g.identity.mode,
      anonymousName: g.anonymousName ?? g.identity.anonymousName,
      anonymousSeed: g.anonymousSeed ?? g.identity.anonymousSeed,
      userId: g.userId ?? null,
      username: g.username ?? null,
      nickname: g.nickname,
      avatarUrl: g.avatarUrl,
      avatar: g.avatar
    }), E = new Date(N.createdAt).getTime();
    let M = null;
    for (const [V, Q] of n.pendingMessages.entries()) {
      if (Q.status !== "pending" || Q.msg.type !== N.type || Q.msg.identityId !== N.identityId || Q.msg.content !== N.content)
        continue;
      const U = new Date(Q.msg.createdAt).getTime();
      if (!(Math.abs(E - U) > 15e3)) {
        M = V;
        break;
      }
    }
    M !== null ? n.confirmPendingMessage(M, N) : n.addMessage(N);
  }
  function o(g) {
    n.removeMessage(g.messageId);
  }
  function r(g) {
    n.updatePinStatus(g.messageId, g.pinned);
  }
  function l(g) {
    n.updateAnnouncementStatus(g.messageId, g.isAnnouncement);
  }
  function a(g) {
    g.channelId === n.channelId && n.setUnreadCount(g.unreadCount);
  }
  function u(g) {
    g.channelId === n.channelId && n.setOnlineCount(g.onlineCount);
  }
  function c() {
    e.on("channel_joined", s), e.on("new_message", i), e.on("message_deleted", o), e.on("message_pinned", r), e.on("message_announced", l), e.on("unread_update", a), e.on("member_online", u);
  }
  function d() {
    e.off("channel_joined", s), e.off("new_message", i), e.off("message_deleted", o), e.off("message_pinned", r), e.off("message_announced", l), e.off("unread_update", a), e.off("member_online", u);
  }
  async function m() {
    if (!(n.isLoadingHistory || !n.hasMoreHistory || !n.channelId)) {
      n.isLoadingHistory = !0;
      try {
        const N = n.messages[0]?.id, M = (await t.getMessages(n.channelId, {
          before: N,
          limit: 50
        })).map(ai);
        n.prependMessages(M), M.length < 50 && (n.hasMoreHistory = !1);
      } finally {
        n.isLoadingHistory = !1;
      }
    }
  }
  function y(g, N, E, M) {
    if (!n.channelId || !n.identity)
      return;
    const V = `temp_${Date.now()}_${Math.random().toString(36).slice(2)}`, Q = (/* @__PURE__ */ new Date()).toISOString(), U = n.identity.mode === "anonymous", A = {
      id: V,
      channelId: n.channelId,
      identityId: n.identity.id,
      type: g,
      content: N ?? null,
      replyToId: E ?? null,
      metadata: M ?? null,
      isPinned: !1,
      isAnnouncement: !1,
      createdAt: Q,
      identityMode: n.identity.mode,
      anonymousName: n.identity.anonymousName,
      anonymousSeed: n.identity.anonymousSeed,
      // For anonymous messages, don't include real user info
      userId: U ? null : n.userId ?? "",
      username: U ? null : "",
      nickname: U ? null : n.userNickname ?? null,
      avatar: U ? null : n.userAvatar ?? null
    };
    n.addPendingMessage(V, A), e.sendMessage({
      channelId: n.channelId,
      type: g,
      ...N != null ? { content: N } : {},
      ...E != null ? { replyToId: E } : {},
      ...M != null ? { metadata: M } : {}
    }), setTimeout(() => {
      n.pendingMessages.has(V) && n.failPendingMessage(V);
    }, 1e4);
  }
  function _(g) {
    !n.channelId || !n.circleId || e.deleteMessage({ messageId: g, channelId: n.channelId, circleId: n.circleId });
  }
  function v(g, N) {
    !n.channelId || !n.circleId || e.pinMessage({ messageId: g, channelId: n.channelId, circleId: n.circleId, pinned: N });
  }
  function T(g, N) {
    !n.channelId || !n.circleId || e.announceMessage({ messageId: g, channelId: n.channelId, circleId: n.circleId, isAnnouncement: N });
  }
  function x(g) {
    n.channelId && e.readAck(n.channelId, g);
  }
  return {
    setupSocketListeners: c,
    teardownSocketListeners: d,
    loadHistory: m,
    sendMessage: y,
    deleteMessage: _,
    pinMessage: v,
    announceMessage: T,
    markRead: x
  };
}
const bt = /* @__PURE__ */ Object.create(null);
bt.open = "0";
bt.close = "1";
bt.ping = "2";
bt.pong = "3";
bt.message = "4";
bt.upgrade = "5";
bt.noop = "6";
const Qn = /* @__PURE__ */ Object.create(null);
Object.keys(bt).forEach((e) => {
  Qn[bt[e]] = e;
});
const ci = { type: "error", data: "parser error" }, al = typeof Blob == "function" || typeof Blob < "u" && Object.prototype.toString.call(Blob) === "[object BlobConstructor]", cl = typeof ArrayBuffer == "function", ul = (e) => typeof ArrayBuffer.isView == "function" ? ArrayBuffer.isView(e) : e && e.buffer instanceof ArrayBuffer, Li = ({ type: e, data: t }, n, s) => al && t instanceof Blob ? n ? s(t) : Po(t, s) : cl && (t instanceof ArrayBuffer || ul(t)) ? n ? s(t) : Po(new Blob([t]), s) : s(bt[e] + (t || "")), Po = (e, t) => {
  const n = new FileReader();
  return n.onload = function() {
    const s = n.result.split(",")[1];
    t("b" + (s || ""));
  }, n.readAsDataURL(e);
};
function Oo(e) {
  return e instanceof Uint8Array ? e : e instanceof ArrayBuffer ? new Uint8Array(e) : new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
}
let Vs;
function au(e, t) {
  if (al && e.data instanceof Blob)
    return e.data.arrayBuffer().then(Oo).then(t);
  if (cl && (e.data instanceof ArrayBuffer || ul(e.data)))
    return t(Oo(e.data));
  Li(e, !1, (n) => {
    Vs || (Vs = new TextEncoder()), t(Vs.encode(n));
  });
}
const Lo = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", vn = typeof Uint8Array > "u" ? [] : new Uint8Array(256);
for (let e = 0; e < Lo.length; e++)
  vn[Lo.charCodeAt(e)] = e;
const cu = (e) => {
  let t = e.length * 0.75, n = e.length, s, i = 0, o, r, l, a;
  e[e.length - 1] === "=" && (t--, e[e.length - 2] === "=" && t--);
  const u = new ArrayBuffer(t), c = new Uint8Array(u);
  for (s = 0; s < n; s += 4)
    o = vn[e.charCodeAt(s)], r = vn[e.charCodeAt(s + 1)], l = vn[e.charCodeAt(s + 2)], a = vn[e.charCodeAt(s + 3)], c[i++] = o << 2 | r >> 4, c[i++] = (r & 15) << 4 | l >> 2, c[i++] = (l & 3) << 6 | a & 63;
  return u;
}, uu = typeof ArrayBuffer == "function", Bi = (e, t) => {
  if (typeof e != "string")
    return {
      type: "message",
      data: fl(e, t)
    };
  const n = e.charAt(0);
  return n === "b" ? {
    type: "message",
    data: fu(e.substring(1), t)
  } : Qn[n] ? e.length > 1 ? {
    type: Qn[n],
    data: e.substring(1)
  } : {
    type: Qn[n]
  } : ci;
}, fu = (e, t) => {
  if (uu) {
    const n = cu(e);
    return fl(n, t);
  } else
    return { base64: !0, data: e };
}, fl = (e, t) => t === "blob" ? e instanceof Blob ? e : new Blob([e]) : e instanceof ArrayBuffer ? e : e.buffer, dl = "", du = (e, t) => {
  const n = e.length, s = new Array(n);
  let i = 0;
  e.forEach((o, r) => {
    Li(o, !1, (l) => {
      s[r] = l, ++i === n && t(s.join(dl));
    });
  });
}, hu = (e, t) => {
  const n = e.split(dl), s = [];
  for (let i = 0; i < n.length; i++) {
    const o = Bi(n[i], t);
    if (s.push(o), o.type === "error")
      break;
  }
  return s;
};
function pu() {
  return new TransformStream({
    transform(e, t) {
      au(e, (n) => {
        const s = n.length;
        let i;
        if (s < 126)
          i = new Uint8Array(1), new DataView(i.buffer).setUint8(0, s);
        else if (s < 65536) {
          i = new Uint8Array(3);
          const o = new DataView(i.buffer);
          o.setUint8(0, 126), o.setUint16(1, s);
        } else {
          i = new Uint8Array(9);
          const o = new DataView(i.buffer);
          o.setUint8(0, 127), o.setBigUint64(1, BigInt(s));
        }
        e.data && typeof e.data != "string" && (i[0] |= 128), t.enqueue(i), t.enqueue(n);
      });
    }
  });
}
let qs;
function Vn(e) {
  return e.reduce((t, n) => t + n.length, 0);
}
function qn(e, t) {
  if (e[0].length === t)
    return e.shift();
  const n = new Uint8Array(t);
  let s = 0;
  for (let i = 0; i < t; i++)
    n[i] = e[0][s++], s === e[0].length && (e.shift(), s = 0);
  return e.length && s < e[0].length && (e[0] = e[0].slice(s)), n;
}
function mu(e, t) {
  qs || (qs = new TextDecoder());
  const n = [];
  let s = 0, i = -1, o = !1;
  return new TransformStream({
    transform(r, l) {
      for (n.push(r); ; ) {
        if (s === 0) {
          if (Vn(n) < 1)
            break;
          const a = qn(n, 1);
          o = (a[0] & 128) === 128, i = a[0] & 127, i < 126 ? s = 3 : i === 126 ? s = 1 : s = 2;
        } else if (s === 1) {
          if (Vn(n) < 2)
            break;
          const a = qn(n, 2);
          i = new DataView(a.buffer, a.byteOffset, a.length).getUint16(0), s = 3;
        } else if (s === 2) {
          if (Vn(n) < 8)
            break;
          const a = qn(n, 8), u = new DataView(a.buffer, a.byteOffset, a.length), c = u.getUint32(0);
          if (c > Math.pow(2, 21) - 1) {
            l.enqueue(ci);
            break;
          }
          i = c * Math.pow(2, 32) + u.getUint32(4), s = 3;
        } else {
          if (Vn(n) < i)
            break;
          const a = qn(n, i);
          l.enqueue(Bi(o ? a : qs.decode(a), t)), s = 0;
        }
        if (i === 0 || i > e) {
          l.enqueue(ci);
          break;
        }
      }
    }
  });
}
const hl = 4;
function Re(e) {
  if (e) return gu(e);
}
function gu(e) {
  for (var t in Re.prototype)
    e[t] = Re.prototype[t];
  return e;
}
Re.prototype.on = Re.prototype.addEventListener = function(e, t) {
  return this._callbacks = this._callbacks || {}, (this._callbacks["$" + e] = this._callbacks["$" + e] || []).push(t), this;
};
Re.prototype.once = function(e, t) {
  function n() {
    this.off(e, n), t.apply(this, arguments);
  }
  return n.fn = t, this.on(e, n), this;
};
Re.prototype.off = Re.prototype.removeListener = Re.prototype.removeAllListeners = Re.prototype.removeEventListener = function(e, t) {
  if (this._callbacks = this._callbacks || {}, arguments.length == 0)
    return this._callbacks = {}, this;
  var n = this._callbacks["$" + e];
  if (!n) return this;
  if (arguments.length == 1)
    return delete this._callbacks["$" + e], this;
  for (var s, i = 0; i < n.length; i++)
    if (s = n[i], s === t || s.fn === t) {
      n.splice(i, 1);
      break;
    }
  return n.length === 0 && delete this._callbacks["$" + e], this;
};
Re.prototype.emit = function(e) {
  this._callbacks = this._callbacks || {};
  for (var t = new Array(arguments.length - 1), n = this._callbacks["$" + e], s = 1; s < arguments.length; s++)
    t[s - 1] = arguments[s];
  if (n) {
    n = n.slice(0);
    for (var s = 0, i = n.length; s < i; ++s)
      n[s].apply(this, t);
  }
  return this;
};
Re.prototype.emitReserved = Re.prototype.emit;
Re.prototype.listeners = function(e) {
  return this._callbacks = this._callbacks || {}, this._callbacks["$" + e] || [];
};
Re.prototype.hasListeners = function(e) {
  return !!this.listeners(e).length;
};
const Es = typeof Promise == "function" && typeof Promise.resolve == "function" ? (t) => Promise.resolve().then(t) : (t, n) => n(t, 0), Qe = typeof self < "u" ? self : typeof window < "u" ? window : Function("return this")(), vu = "arraybuffer";
function pl(e, ...t) {
  return t.reduce((n, s) => (e.hasOwnProperty(s) && (n[s] = e[s]), n), {});
}
const yu = Qe.setTimeout, _u = Qe.clearTimeout;
function As(e, t) {
  t.useNativeTimers ? (e.setTimeoutFn = yu.bind(Qe), e.clearTimeoutFn = _u.bind(Qe)) : (e.setTimeoutFn = Qe.setTimeout.bind(Qe), e.clearTimeoutFn = Qe.clearTimeout.bind(Qe));
}
const bu = 1.33;
function wu(e) {
  return typeof e == "string" ? Su(e) : Math.ceil((e.byteLength || e.size) * bu);
}
function Su(e) {
  let t = 0, n = 0;
  for (let s = 0, i = e.length; s < i; s++)
    t = e.charCodeAt(s), t < 128 ? n += 1 : t < 2048 ? n += 2 : t < 55296 || t >= 57344 ? n += 3 : (s++, n += 4);
  return n;
}
function ml() {
  return Date.now().toString(36).substring(3) + Math.random().toString(36).substring(2, 5);
}
function Cu(e) {
  let t = "";
  for (let n in e)
    e.hasOwnProperty(n) && (t.length && (t += "&"), t += encodeURIComponent(n) + "=" + encodeURIComponent(e[n]));
  return t;
}
function Tu(e) {
  let t = {}, n = e.split("&");
  for (let s = 0, i = n.length; s < i; s++) {
    let o = n[s].split("=");
    t[decodeURIComponent(o[0])] = decodeURIComponent(o[1]);
  }
  return t;
}
class xu extends Error {
  constructor(t, n, s) {
    super(t), this.description = n, this.context = s, this.type = "TransportError";
  }
}
class Ni extends Re {
  /**
   * Transport abstract constructor.
   *
   * @param {Object} opts - options
   * @protected
   */
  constructor(t) {
    super(), this.writable = !1, As(this, t), this.opts = t, this.query = t.query, this.socket = t.socket, this.supportsBinary = !t.forceBase64;
  }
  /**
   * Emits an error.
   *
   * @param {String} reason
   * @param description
   * @param context - the error context
   * @return {Transport} for chaining
   * @protected
   */
  onError(t, n, s) {
    return super.emitReserved("error", new xu(t, n, s)), this;
  }
  /**
   * Opens the transport.
   */
  open() {
    return this.readyState = "opening", this.doOpen(), this;
  }
  /**
   * Closes the transport.
   */
  close() {
    return (this.readyState === "opening" || this.readyState === "open") && (this.doClose(), this.onClose()), this;
  }
  /**
   * Sends multiple packets.
   *
   * @param {Array} packets
   */
  send(t) {
    this.readyState === "open" && this.write(t);
  }
  /**
   * Called upon open
   *
   * @protected
   */
  onOpen() {
    this.readyState = "open", this.writable = !0, super.emitReserved("open");
  }
  /**
   * Called with data.
   *
   * @param {String} data
   * @protected
   */
  onData(t) {
    const n = Bi(t, this.socket.binaryType);
    this.onPacket(n);
  }
  /**
   * Called with a decoded packet.
   *
   * @protected
   */
  onPacket(t) {
    super.emitReserved("packet", t);
  }
  /**
   * Called upon close.
   *
   * @protected
   */
  onClose(t) {
    this.readyState = "closed", super.emitReserved("close", t);
  }
  /**
   * Pauses the transport, in order not to lose packets during an upgrade.
   *
   * @param onPause
   */
  pause(t) {
  }
  createUri(t, n = {}) {
    return t + "://" + this._hostname() + this._port() + this.opts.path + this._query(n);
  }
  _hostname() {
    const t = this.opts.hostname;
    return t.indexOf(":") === -1 ? t : "[" + t + "]";
  }
  _port() {
    return this.opts.port && (this.opts.secure && Number(this.opts.port) !== 443 || !this.opts.secure && Number(this.opts.port) !== 80) ? ":" + this.opts.port : "";
  }
  _query(t) {
    const n = Cu(t);
    return n.length ? "?" + n : "";
  }
}
class ku extends Ni {
  constructor() {
    super(...arguments), this._polling = !1;
  }
  get name() {
    return "polling";
  }
  /**
   * Opens the socket (triggers polling). We write a PING message to determine
   * when the transport is open.
   *
   * @protected
   */
  doOpen() {
    this._poll();
  }
  /**
   * Pauses polling.
   *
   * @param {Function} onPause - callback upon buffers are flushed and transport is paused
   * @package
   */
  pause(t) {
    this.readyState = "pausing";
    const n = () => {
      this.readyState = "paused", t();
    };
    if (this._polling || !this.writable) {
      let s = 0;
      this._polling && (s++, this.once("pollComplete", function() {
        --s || n();
      })), this.writable || (s++, this.once("drain", function() {
        --s || n();
      }));
    } else
      n();
  }
  /**
   * Starts polling cycle.
   *
   * @private
   */
  _poll() {
    this._polling = !0, this.doPoll(), this.emitReserved("poll");
  }
  /**
   * Overloads onData to detect payloads.
   *
   * @protected
   */
  onData(t) {
    const n = (s) => {
      if (this.readyState === "opening" && s.type === "open" && this.onOpen(), s.type === "close")
        return this.onClose({ description: "transport closed by the server" }), !1;
      this.onPacket(s);
    };
    hu(t, this.socket.binaryType).forEach(n), this.readyState !== "closed" && (this._polling = !1, this.emitReserved("pollComplete"), this.readyState === "open" && this._poll());
  }
  /**
   * For polling, send a close packet.
   *
   * @protected
   */
  doClose() {
    const t = () => {
      this.write([{ type: "close" }]);
    };
    this.readyState === "open" ? t() : this.once("open", t);
  }
  /**
   * Writes a packets payload.
   *
   * @param {Array} packets - data packets
   * @protected
   */
  write(t) {
    this.writable = !1, du(t, (n) => {
      this.doWrite(n, () => {
        this.writable = !0, this.emitReserved("drain");
      });
    });
  }
  /**
   * Generates uri for connection.
   *
   * @private
   */
  uri() {
    const t = this.opts.secure ? "https" : "http", n = this.query || {};
    return this.opts.timestampRequests !== !1 && (n[this.opts.timestampParam] = ml()), !this.supportsBinary && !n.sid && (n.b64 = 1), this.createUri(t, n);
  }
}
let gl = !1;
try {
  gl = typeof XMLHttpRequest < "u" && "withCredentials" in new XMLHttpRequest();
} catch {
}
const Eu = gl;
function Au() {
}
class Mu extends ku {
  /**
   * XHR Polling constructor.
   *
   * @param {Object} opts
   * @package
   */
  constructor(t) {
    if (super(t), typeof location < "u") {
      const n = location.protocol === "https:";
      let s = location.port;
      s || (s = n ? "443" : "80"), this.xd = typeof location < "u" && t.hostname !== location.hostname || s !== t.port;
    }
  }
  /**
   * Sends data.
   *
   * @param {String} data to send.
   * @param {Function} called upon flush.
   * @private
   */
  doWrite(t, n) {
    const s = this.request({
      method: "POST",
      data: t
    });
    s.on("success", n), s.on("error", (i, o) => {
      this.onError("xhr post error", i, o);
    });
  }
  /**
   * Starts a poll cycle.
   *
   * @private
   */
  doPoll() {
    const t = this.request();
    t.on("data", this.onData.bind(this)), t.on("error", (n, s) => {
      this.onError("xhr poll error", n, s);
    }), this.pollXhr = t;
  }
}
class vt extends Re {
  /**
   * Request constructor
   *
   * @param {Object} options
   * @package
   */
  constructor(t, n, s) {
    super(), this.createRequest = t, As(this, s), this._opts = s, this._method = s.method || "GET", this._uri = n, this._data = s.data !== void 0 ? s.data : null, this._create();
  }
  /**
   * Creates the XHR object and sends the request.
   *
   * @private
   */
  _create() {
    var t;
    const n = pl(this._opts, "agent", "pfx", "key", "passphrase", "cert", "ca", "ciphers", "rejectUnauthorized", "autoUnref");
    n.xdomain = !!this._opts.xd;
    const s = this._xhr = this.createRequest(n);
    try {
      s.open(this._method, this._uri, !0);
      try {
        if (this._opts.extraHeaders) {
          s.setDisableHeaderCheck && s.setDisableHeaderCheck(!0);
          for (let i in this._opts.extraHeaders)
            this._opts.extraHeaders.hasOwnProperty(i) && s.setRequestHeader(i, this._opts.extraHeaders[i]);
        }
      } catch {
      }
      if (this._method === "POST")
        try {
          s.setRequestHeader("Content-type", "text/plain;charset=UTF-8");
        } catch {
        }
      try {
        s.setRequestHeader("Accept", "*/*");
      } catch {
      }
      (t = this._opts.cookieJar) === null || t === void 0 || t.addCookies(s), "withCredentials" in s && (s.withCredentials = this._opts.withCredentials), this._opts.requestTimeout && (s.timeout = this._opts.requestTimeout), s.onreadystatechange = () => {
        var i;
        s.readyState === 3 && ((i = this._opts.cookieJar) === null || i === void 0 || i.parseCookies(
          // @ts-ignore
          s.getResponseHeader("set-cookie")
        )), s.readyState === 4 && (s.status === 200 || s.status === 1223 ? this._onLoad() : this.setTimeoutFn(() => {
          this._onError(typeof s.status == "number" ? s.status : 0);
        }, 0));
      }, s.send(this._data);
    } catch (i) {
      this.setTimeoutFn(() => {
        this._onError(i);
      }, 0);
      return;
    }
    typeof document < "u" && (this._index = vt.requestsCount++, vt.requests[this._index] = this);
  }
  /**
   * Called upon error.
   *
   * @private
   */
  _onError(t) {
    this.emitReserved("error", t, this._xhr), this._cleanup(!0);
  }
  /**
   * Cleans up house.
   *
   * @private
   */
  _cleanup(t) {
    if (!(typeof this._xhr > "u" || this._xhr === null)) {
      if (this._xhr.onreadystatechange = Au, t)
        try {
          this._xhr.abort();
        } catch {
        }
      typeof document < "u" && delete vt.requests[this._index], this._xhr = null;
    }
  }
  /**
   * Called upon load.
   *
   * @private
   */
  _onLoad() {
    const t = this._xhr.responseText;
    t !== null && (this.emitReserved("data", t), this.emitReserved("success"), this._cleanup());
  }
  /**
   * Aborts the request.
   *
   * @package
   */
  abort() {
    this._cleanup();
  }
}
vt.requestsCount = 0;
vt.requests = {};
if (typeof document < "u") {
  if (typeof attachEvent == "function")
    attachEvent("onunload", Bo);
  else if (typeof addEventListener == "function") {
    const e = "onpagehide" in Qe ? "pagehide" : "unload";
    addEventListener(e, Bo, !1);
  }
}
function Bo() {
  for (let e in vt.requests)
    vt.requests.hasOwnProperty(e) && vt.requests[e].abort();
}
const Iu = (function() {
  const e = vl({
    xdomain: !1
  });
  return e && e.responseType !== null;
})();
class $u extends Mu {
  constructor(t) {
    super(t);
    const n = t && t.forceBase64;
    this.supportsBinary = Iu && !n;
  }
  request(t = {}) {
    return Object.assign(t, { xd: this.xd }, this.opts), new vt(vl, this.uri(), t);
  }
}
function vl(e) {
  const t = e.xdomain;
  try {
    if (typeof XMLHttpRequest < "u" && (!t || Eu))
      return new XMLHttpRequest();
  } catch {
  }
  if (!t)
    try {
      return new Qe[["Active"].concat("Object").join("X")]("Microsoft.XMLHTTP");
    } catch {
    }
}
const yl = typeof navigator < "u" && typeof navigator.product == "string" && navigator.product.toLowerCase() === "reactnative";
class Ru extends Ni {
  get name() {
    return "websocket";
  }
  doOpen() {
    const t = this.uri(), n = this.opts.protocols, s = yl ? {} : pl(this.opts, "agent", "perMessageDeflate", "pfx", "key", "passphrase", "cert", "ca", "ciphers", "rejectUnauthorized", "localAddress", "protocolVersion", "origin", "maxPayload", "family", "checkServerIdentity");
    this.opts.extraHeaders && (s.headers = this.opts.extraHeaders);
    try {
      this.ws = this.createSocket(t, n, s);
    } catch (i) {
      return this.emitReserved("error", i);
    }
    this.ws.binaryType = this.socket.binaryType, this.addEventListeners();
  }
  /**
   * Adds event listeners to the socket
   *
   * @private
   */
  addEventListeners() {
    this.ws.onopen = () => {
      this.opts.autoUnref && this.ws._socket.unref(), this.onOpen();
    }, this.ws.onclose = (t) => this.onClose({
      description: "websocket connection closed",
      context: t
    }), this.ws.onmessage = (t) => this.onData(t.data), this.ws.onerror = (t) => this.onError("websocket error", t);
  }
  write(t) {
    this.writable = !1;
    for (let n = 0; n < t.length; n++) {
      const s = t[n], i = n === t.length - 1;
      Li(s, this.supportsBinary, (o) => {
        try {
          this.doWrite(s, o);
        } catch {
        }
        i && Es(() => {
          this.writable = !0, this.emitReserved("drain");
        }, this.setTimeoutFn);
      });
    }
  }
  doClose() {
    typeof this.ws < "u" && (this.ws.onerror = () => {
    }, this.ws.close(), this.ws = null);
  }
  /**
   * Generates uri for connection.
   *
   * @private
   */
  uri() {
    const t = this.opts.secure ? "wss" : "ws", n = this.query || {};
    return this.opts.timestampRequests && (n[this.opts.timestampParam] = ml()), this.supportsBinary || (n.b64 = 1), this.createUri(t, n);
  }
}
const Ws = Qe.WebSocket || Qe.MozWebSocket;
class Pu extends Ru {
  createSocket(t, n, s) {
    return yl ? new Ws(t, n, s) : n ? new Ws(t, n) : new Ws(t);
  }
  doWrite(t, n) {
    this.ws.send(n);
  }
}
class Ou extends Ni {
  get name() {
    return "webtransport";
  }
  doOpen() {
    try {
      this._transport = new WebTransport(this.createUri("https"), this.opts.transportOptions[this.name]);
    } catch (t) {
      return this.emitReserved("error", t);
    }
    this._transport.closed.then(() => {
      this.onClose();
    }).catch((t) => {
      this.onError("webtransport error", t);
    }), this._transport.ready.then(() => {
      this._transport.createBidirectionalStream().then((t) => {
        const n = mu(Number.MAX_SAFE_INTEGER, this.socket.binaryType), s = t.readable.pipeThrough(n).getReader(), i = pu();
        i.readable.pipeTo(t.writable), this._writer = i.writable.getWriter();
        const o = () => {
          s.read().then(({ done: l, value: a }) => {
            l || (this.onPacket(a), o());
          }).catch((l) => {
          });
        };
        o();
        const r = { type: "open" };
        this.query.sid && (r.data = `{"sid":"${this.query.sid}"}`), this._writer.write(r).then(() => this.onOpen());
      });
    });
  }
  write(t) {
    this.writable = !1;
    for (let n = 0; n < t.length; n++) {
      const s = t[n], i = n === t.length - 1;
      this._writer.write(s).then(() => {
        i && Es(() => {
          this.writable = !0, this.emitReserved("drain");
        }, this.setTimeoutFn);
      });
    }
  }
  doClose() {
    var t;
    (t = this._transport) === null || t === void 0 || t.close();
  }
}
const Lu = {
  websocket: Pu,
  webtransport: Ou,
  polling: $u
}, Bu = /^(?:(?![^:@\/?#]+:[^:@\/]*@)(http|https|ws|wss):\/\/)?((?:(([^:@\/?#]*)(?::([^:@\/?#]*))?)?@)?((?:[a-f0-9]{0,4}:){2,7}[a-f0-9]{0,4}|[^:\/?#]*)(?::(\d*))?)(((\/(?:[^?#](?![^?#\/]*\.[^?#\/.]+(?:[?#]|$)))*\/?)?([^?#\/]*))(?:\?([^#]*))?(?:#(.*))?)/, Nu = [
  "source",
  "protocol",
  "authority",
  "userInfo",
  "user",
  "password",
  "host",
  "port",
  "relative",
  "path",
  "directory",
  "file",
  "query",
  "anchor"
];
function ui(e) {
  if (e.length > 8e3)
    throw "URI too long";
  const t = e, n = e.indexOf("["), s = e.indexOf("]");
  n != -1 && s != -1 && (e = e.substring(0, n) + e.substring(n, s).replace(/:/g, ";") + e.substring(s, e.length));
  let i = Bu.exec(e || ""), o = {}, r = 14;
  for (; r--; )
    o[Nu[r]] = i[r] || "";
  return n != -1 && s != -1 && (o.source = t, o.host = o.host.substring(1, o.host.length - 1).replace(/;/g, ":"), o.authority = o.authority.replace("[", "").replace("]", "").replace(/;/g, ":"), o.ipv6uri = !0), o.pathNames = Du(o, o.path), o.queryKey = Fu(o, o.query), o;
}
function Du(e, t) {
  const n = /\/{2,9}/g, s = t.replace(n, "/").split("/");
  return (t.slice(0, 1) == "/" || t.length === 0) && s.splice(0, 1), t.slice(-1) == "/" && s.splice(s.length - 1, 1), s;
}
function Fu(e, t) {
  const n = {};
  return t.replace(/(?:^|&)([^&=]*)=?([^&]*)/g, function(s, i, o) {
    i && (n[i] = o);
  }), n;
}
const fi = typeof addEventListener == "function" && typeof removeEventListener == "function", Zn = [];
fi && addEventListener("offline", () => {
  Zn.forEach((e) => e());
}, !1);
class Ft extends Re {
  /**
   * Socket constructor.
   *
   * @param {String|Object} uri - uri or options
   * @param {Object} opts - options
   */
  constructor(t, n) {
    if (super(), this.binaryType = vu, this.writeBuffer = [], this._prevBufferLen = 0, this._pingInterval = -1, this._pingTimeout = -1, this._maxPayload = -1, this._pingTimeoutTime = 1 / 0, t && typeof t == "object" && (n = t, t = null), t) {
      const s = ui(t);
      n.hostname = s.host, n.secure = s.protocol === "https" || s.protocol === "wss", n.port = s.port, s.query && (n.query = s.query);
    } else n.host && (n.hostname = ui(n.host).host);
    As(this, n), this.secure = n.secure != null ? n.secure : typeof location < "u" && location.protocol === "https:", n.hostname && !n.port && (n.port = this.secure ? "443" : "80"), this.hostname = n.hostname || (typeof location < "u" ? location.hostname : "localhost"), this.port = n.port || (typeof location < "u" && location.port ? location.port : this.secure ? "443" : "80"), this.transports = [], this._transportsByName = {}, n.transports.forEach((s) => {
      const i = s.prototype.name;
      this.transports.push(i), this._transportsByName[i] = s;
    }), this.opts = Object.assign({
      path: "/engine.io",
      agent: !1,
      withCredentials: !1,
      upgrade: !0,
      timestampParam: "t",
      rememberUpgrade: !1,
      addTrailingSlash: !0,
      rejectUnauthorized: !0,
      perMessageDeflate: {
        threshold: 1024
      },
      transportOptions: {},
      closeOnBeforeunload: !1
    }, n), this.opts.path = this.opts.path.replace(/\/$/, "") + (this.opts.addTrailingSlash ? "/" : ""), typeof this.opts.query == "string" && (this.opts.query = Tu(this.opts.query)), fi && (this.opts.closeOnBeforeunload && (this._beforeunloadEventListener = () => {
      this.transport && (this.transport.removeAllListeners(), this.transport.close());
    }, addEventListener("beforeunload", this._beforeunloadEventListener, !1)), this.hostname !== "localhost" && (this._offlineEventListener = () => {
      this._onClose("transport close", {
        description: "network connection lost"
      });
    }, Zn.push(this._offlineEventListener))), this.opts.withCredentials && (this._cookieJar = void 0), this._open();
  }
  /**
   * Creates transport of the given type.
   *
   * @param {String} name - transport name
   * @return {Transport}
   * @private
   */
  createTransport(t) {
    const n = Object.assign({}, this.opts.query);
    n.EIO = hl, n.transport = t, this.id && (n.sid = this.id);
    const s = Object.assign({}, this.opts, {
      query: n,
      socket: this,
      hostname: this.hostname,
      secure: this.secure,
      port: this.port
    }, this.opts.transportOptions[t]);
    return new this._transportsByName[t](s);
  }
  /**
   * Initializes transport to use and starts probe.
   *
   * @private
   */
  _open() {
    if (this.transports.length === 0) {
      this.setTimeoutFn(() => {
        this.emitReserved("error", "No transports available");
      }, 0);
      return;
    }
    const t = this.opts.rememberUpgrade && Ft.priorWebsocketSuccess && this.transports.indexOf("websocket") !== -1 ? "websocket" : this.transports[0];
    this.readyState = "opening";
    const n = this.createTransport(t);
    n.open(), this.setTransport(n);
  }
  /**
   * Sets the current transport. Disables the existing one (if any).
   *
   * @private
   */
  setTransport(t) {
    this.transport && this.transport.removeAllListeners(), this.transport = t, t.on("drain", this._onDrain.bind(this)).on("packet", this._onPacket.bind(this)).on("error", this._onError.bind(this)).on("close", (n) => this._onClose("transport close", n));
  }
  /**
   * Called when connection is deemed open.
   *
   * @private
   */
  onOpen() {
    this.readyState = "open", Ft.priorWebsocketSuccess = this.transport.name === "websocket", this.emitReserved("open"), this.flush();
  }
  /**
   * Handles a packet.
   *
   * @private
   */
  _onPacket(t) {
    if (this.readyState === "opening" || this.readyState === "open" || this.readyState === "closing")
      switch (this.emitReserved("packet", t), this.emitReserved("heartbeat"), t.type) {
        case "open":
          this.onHandshake(JSON.parse(t.data));
          break;
        case "ping":
          this._sendPacket("pong"), this.emitReserved("ping"), this.emitReserved("pong"), this._resetPingTimeout();
          break;
        case "error":
          const n = new Error("server error");
          n.code = t.data, this._onError(n);
          break;
        case "message":
          this.emitReserved("data", t.data), this.emitReserved("message", t.data);
          break;
      }
  }
  /**
   * Called upon handshake completion.
   *
   * @param {Object} data - handshake obj
   * @private
   */
  onHandshake(t) {
    this.emitReserved("handshake", t), this.id = t.sid, this.transport.query.sid = t.sid, this._pingInterval = t.pingInterval, this._pingTimeout = t.pingTimeout, this._maxPayload = t.maxPayload, this.onOpen(), this.readyState !== "closed" && this._resetPingTimeout();
  }
  /**
   * Sets and resets ping timeout timer based on server pings.
   *
   * @private
   */
  _resetPingTimeout() {
    this.clearTimeoutFn(this._pingTimeoutTimer);
    const t = this._pingInterval + this._pingTimeout;
    this._pingTimeoutTime = Date.now() + t, this._pingTimeoutTimer = this.setTimeoutFn(() => {
      this._onClose("ping timeout");
    }, t), this.opts.autoUnref && this._pingTimeoutTimer.unref();
  }
  /**
   * Called on `drain` event
   *
   * @private
   */
  _onDrain() {
    this.writeBuffer.splice(0, this._prevBufferLen), this._prevBufferLen = 0, this.writeBuffer.length === 0 ? this.emitReserved("drain") : this.flush();
  }
  /**
   * Flush write buffers.
   *
   * @private
   */
  flush() {
    if (this.readyState !== "closed" && this.transport.writable && !this.upgrading && this.writeBuffer.length) {
      const t = this._getWritablePackets();
      this.transport.send(t), this._prevBufferLen = t.length, this.emitReserved("flush");
    }
  }
  /**
   * Ensure the encoded size of the writeBuffer is below the maxPayload value sent by the server (only for HTTP
   * long-polling)
   *
   * @private
   */
  _getWritablePackets() {
    if (!(this._maxPayload && this.transport.name === "polling" && this.writeBuffer.length > 1))
      return this.writeBuffer;
    let n = 1;
    for (let s = 0; s < this.writeBuffer.length; s++) {
      const i = this.writeBuffer[s].data;
      if (i && (n += wu(i)), s > 0 && n > this._maxPayload)
        return this.writeBuffer.slice(0, s);
      n += 2;
    }
    return this.writeBuffer;
  }
  /**
   * Checks whether the heartbeat timer has expired but the socket has not yet been notified.
   *
   * Note: this method is private for now because it does not really fit the WebSocket API, but if we put it in the
   * `write()` method then the message would not be buffered by the Socket.IO client.
   *
   * @return {boolean}
   * @private
   */
  /* private */
  _hasPingExpired() {
    if (!this._pingTimeoutTime)
      return !0;
    const t = Date.now() > this._pingTimeoutTime;
    return t && (this._pingTimeoutTime = 0, Es(() => {
      this._onClose("ping timeout");
    }, this.setTimeoutFn)), t;
  }
  /**
   * Sends a message.
   *
   * @param {String} msg - message.
   * @param {Object} options.
   * @param {Function} fn - callback function.
   * @return {Socket} for chaining.
   */
  write(t, n, s) {
    return this._sendPacket("message", t, n, s), this;
  }
  /**
   * Sends a message. Alias of {@link Socket#write}.
   *
   * @param {String} msg - message.
   * @param {Object} options.
   * @param {Function} fn - callback function.
   * @return {Socket} for chaining.
   */
  send(t, n, s) {
    return this._sendPacket("message", t, n, s), this;
  }
  /**
   * Sends a packet.
   *
   * @param {String} type: packet type.
   * @param {String} data.
   * @param {Object} options.
   * @param {Function} fn - callback function.
   * @private
   */
  _sendPacket(t, n, s, i) {
    if (typeof n == "function" && (i = n, n = void 0), typeof s == "function" && (i = s, s = null), this.readyState === "closing" || this.readyState === "closed")
      return;
    s = s || {}, s.compress = s.compress !== !1;
    const o = {
      type: t,
      data: n,
      options: s
    };
    this.emitReserved("packetCreate", o), this.writeBuffer.push(o), i && this.once("flush", i), this.flush();
  }
  /**
   * Closes the connection.
   */
  close() {
    const t = () => {
      this._onClose("forced close"), this.transport.close();
    }, n = () => {
      this.off("upgrade", n), this.off("upgradeError", n), t();
    }, s = () => {
      this.once("upgrade", n), this.once("upgradeError", n);
    };
    return (this.readyState === "opening" || this.readyState === "open") && (this.readyState = "closing", this.writeBuffer.length ? this.once("drain", () => {
      this.upgrading ? s() : t();
    }) : this.upgrading ? s() : t()), this;
  }
  /**
   * Called upon transport error
   *
   * @private
   */
  _onError(t) {
    if (Ft.priorWebsocketSuccess = !1, this.opts.tryAllTransports && this.transports.length > 1 && this.readyState === "opening")
      return this.transports.shift(), this._open();
    this.emitReserved("error", t), this._onClose("transport error", t);
  }
  /**
   * Called upon transport close.
   *
   * @private
   */
  _onClose(t, n) {
    if (this.readyState === "opening" || this.readyState === "open" || this.readyState === "closing") {
      if (this.clearTimeoutFn(this._pingTimeoutTimer), this.transport.removeAllListeners("close"), this.transport.close(), this.transport.removeAllListeners(), fi && (this._beforeunloadEventListener && removeEventListener("beforeunload", this._beforeunloadEventListener, !1), this._offlineEventListener)) {
        const s = Zn.indexOf(this._offlineEventListener);
        s !== -1 && Zn.splice(s, 1);
      }
      this.readyState = "closed", this.id = null, this.emitReserved("close", t, n), this.writeBuffer = [], this._prevBufferLen = 0;
    }
  }
}
Ft.protocol = hl;
class Hu extends Ft {
  constructor() {
    super(...arguments), this._upgrades = [];
  }
  onOpen() {
    if (super.onOpen(), this.readyState === "open" && this.opts.upgrade)
      for (let t = 0; t < this._upgrades.length; t++)
        this._probe(this._upgrades[t]);
  }
  /**
   * Probes a transport.
   *
   * @param {String} name - transport name
   * @private
   */
  _probe(t) {
    let n = this.createTransport(t), s = !1;
    Ft.priorWebsocketSuccess = !1;
    const i = () => {
      s || (n.send([{ type: "ping", data: "probe" }]), n.once("packet", (d) => {
        if (!s)
          if (d.type === "pong" && d.data === "probe") {
            if (this.upgrading = !0, this.emitReserved("upgrading", n), !n)
              return;
            Ft.priorWebsocketSuccess = n.name === "websocket", this.transport.pause(() => {
              s || this.readyState !== "closed" && (c(), this.setTransport(n), n.send([{ type: "upgrade" }]), this.emitReserved("upgrade", n), n = null, this.upgrading = !1, this.flush());
            });
          } else {
            const m = new Error("probe error");
            m.transport = n.name, this.emitReserved("upgradeError", m);
          }
      }));
    };
    function o() {
      s || (s = !0, c(), n.close(), n = null);
    }
    const r = (d) => {
      const m = new Error("probe error: " + d);
      m.transport = n.name, o(), this.emitReserved("upgradeError", m);
    };
    function l() {
      r("transport closed");
    }
    function a() {
      r("socket closed");
    }
    function u(d) {
      n && d.name !== n.name && o();
    }
    const c = () => {
      n.removeListener("open", i), n.removeListener("error", r), n.removeListener("close", l), this.off("close", a), this.off("upgrading", u);
    };
    n.once("open", i), n.once("error", r), n.once("close", l), this.once("close", a), this.once("upgrading", u), this._upgrades.indexOf("webtransport") !== -1 && t !== "webtransport" ? this.setTimeoutFn(() => {
      s || n.open();
    }, 200) : n.open();
  }
  onHandshake(t) {
    this._upgrades = this._filterUpgrades(t.upgrades), super.onHandshake(t);
  }
  /**
   * Filters upgrades, returning only those matching client transports.
   *
   * @param {Array} upgrades - server upgrades
   * @private
   */
  _filterUpgrades(t) {
    const n = [];
    for (let s = 0; s < t.length; s++)
      ~this.transports.indexOf(t[s]) && n.push(t[s]);
    return n;
  }
}
let Uu = class extends Hu {
  constructor(t, n = {}) {
    const s = typeof t == "object" ? t : n;
    (!s.transports || s.transports && typeof s.transports[0] == "string") && (s.transports = (s.transports || ["polling", "websocket", "webtransport"]).map((i) => Lu[i]).filter((i) => !!i)), super(t, s);
  }
};
function ju(e, t = "", n) {
  let s = e;
  n = n || typeof location < "u" && location, e == null && (e = n.protocol + "//" + n.host), typeof e == "string" && (e.charAt(0) === "/" && (e.charAt(1) === "/" ? e = n.protocol + e : e = n.host + e), /^(https?|wss?):\/\//.test(e) || (typeof n < "u" ? e = n.protocol + "//" + e : e = "https://" + e), s = ui(e)), s.port || (/^(http|ws)$/.test(s.protocol) ? s.port = "80" : /^(http|ws)s$/.test(s.protocol) && (s.port = "443")), s.path = s.path || "/";
  const o = s.host.indexOf(":") !== -1 ? "[" + s.host + "]" : s.host;
  return s.id = s.protocol + "://" + o + ":" + s.port + t, s.href = s.protocol + "://" + o + (n && n.port === s.port ? "" : ":" + s.port), s;
}
const Vu = typeof ArrayBuffer == "function", qu = (e) => typeof ArrayBuffer.isView == "function" ? ArrayBuffer.isView(e) : e.buffer instanceof ArrayBuffer, _l = Object.prototype.toString, Wu = typeof Blob == "function" || typeof Blob < "u" && _l.call(Blob) === "[object BlobConstructor]", Ku = typeof File == "function" || typeof File < "u" && _l.call(File) === "[object FileConstructor]";
function Di(e) {
  return Vu && (e instanceof ArrayBuffer || qu(e)) || Wu && e instanceof Blob || Ku && e instanceof File;
}
function es(e, t) {
  if (!e || typeof e != "object")
    return !1;
  if (Array.isArray(e)) {
    for (let n = 0, s = e.length; n < s; n++)
      if (es(e[n]))
        return !0;
    return !1;
  }
  if (Di(e))
    return !0;
  if (e.toJSON && typeof e.toJSON == "function" && arguments.length === 1)
    return es(e.toJSON(), !0);
  for (const n in e)
    if (Object.prototype.hasOwnProperty.call(e, n) && es(e[n]))
      return !0;
  return !1;
}
function zu(e) {
  const t = [], n = e.data, s = e;
  return s.data = di(n, t), s.attachments = t.length, { packet: s, buffers: t };
}
function di(e, t) {
  if (!e)
    return e;
  if (Di(e)) {
    const n = { _placeholder: !0, num: t.length };
    return t.push(e), n;
  } else if (Array.isArray(e)) {
    const n = new Array(e.length);
    for (let s = 0; s < e.length; s++)
      n[s] = di(e[s], t);
    return n;
  } else if (typeof e == "object" && !(e instanceof Date)) {
    const n = {};
    for (const s in e)
      Object.prototype.hasOwnProperty.call(e, s) && (n[s] = di(e[s], t));
    return n;
  }
  return e;
}
function Yu(e, t) {
  return e.data = hi(e.data, t), delete e.attachments, e;
}
function hi(e, t) {
  if (!e)
    return e;
  if (e && e._placeholder === !0) {
    if (typeof e.num == "number" && e.num >= 0 && e.num < t.length)
      return t[e.num];
    throw new Error("illegal attachments");
  } else if (Array.isArray(e))
    for (let n = 0; n < e.length; n++)
      e[n] = hi(e[n], t);
  else if (typeof e == "object")
    for (const n in e)
      Object.prototype.hasOwnProperty.call(e, n) && (e[n] = hi(e[n], t));
  return e;
}
const Ju = [
  "connect",
  // used on the client side
  "connect_error",
  // used on the client side
  "disconnect",
  // used on both sides
  "disconnecting",
  // used on the server side
  "newListener",
  // used by the Node.js EventEmitter
  "removeListener"
  // used by the Node.js EventEmitter
];
var de;
(function(e) {
  e[e.CONNECT = 0] = "CONNECT", e[e.DISCONNECT = 1] = "DISCONNECT", e[e.EVENT = 2] = "EVENT", e[e.ACK = 3] = "ACK", e[e.CONNECT_ERROR = 4] = "CONNECT_ERROR", e[e.BINARY_EVENT = 5] = "BINARY_EVENT", e[e.BINARY_ACK = 6] = "BINARY_ACK";
})(de || (de = {}));
class Xu {
  /**
   * Encoder constructor
   *
   * @param {function} replacer - custom replacer to pass down to JSON.parse
   */
  constructor(t) {
    this.replacer = t;
  }
  /**
   * Encode a packet as a single string if non-binary, or as a
   * buffer sequence, depending on packet type.
   *
   * @param {Object} obj - packet object
   */
  encode(t) {
    return (t.type === de.EVENT || t.type === de.ACK) && es(t) ? this.encodeAsBinary({
      type: t.type === de.EVENT ? de.BINARY_EVENT : de.BINARY_ACK,
      nsp: t.nsp,
      data: t.data,
      id: t.id
    }) : [this.encodeAsString(t)];
  }
  /**
   * Encode packet as string.
   */
  encodeAsString(t) {
    let n = "" + t.type;
    return (t.type === de.BINARY_EVENT || t.type === de.BINARY_ACK) && (n += t.attachments + "-"), t.nsp && t.nsp !== "/" && (n += t.nsp + ","), t.id != null && (n += t.id), t.data != null && (n += JSON.stringify(t.data, this.replacer)), n;
  }
  /**
   * Encode packet as 'buffer sequence' by removing blobs, and
   * deconstructing packet into object with placeholders and
   * a list of buffers.
   */
  encodeAsBinary(t) {
    const n = zu(t), s = this.encodeAsString(n.packet), i = n.buffers;
    return i.unshift(s), i;
  }
}
class Fi extends Re {
  /**
   * Decoder constructor
   */
  constructor(t) {
    super(), this.opts = Object.assign({
      reviver: void 0,
      maxAttachments: 10
    }, typeof t == "function" ? { reviver: t } : t);
  }
  /**
   * Decodes an encoded packet string into packet JSON.
   *
   * @param {String} obj - encoded packet
   */
  add(t) {
    let n;
    if (typeof t == "string") {
      if (this.reconstructor)
        throw new Error("got plaintext data when reconstructing a packet");
      n = this.decodeString(t);
      const s = n.type === de.BINARY_EVENT;
      s || n.type === de.BINARY_ACK ? (n.type = s ? de.EVENT : de.ACK, this.reconstructor = new Gu(n), n.attachments === 0 && super.emitReserved("decoded", n)) : super.emitReserved("decoded", n);
    } else if (Di(t) || t.base64)
      if (this.reconstructor)
        n = this.reconstructor.takeBinaryData(t), n && (this.reconstructor = null, super.emitReserved("decoded", n));
      else
        throw new Error("got binary data when not reconstructing a packet");
    else
      throw new Error("Unknown type: " + t);
  }
  /**
   * Decode a packet String (JSON data)
   *
   * @param {String} str
   * @return {Object} packet
   */
  decodeString(t) {
    let n = 0;
    const s = {
      type: Number(t.charAt(0))
    };
    if (de[s.type] === void 0)
      throw new Error("unknown packet type " + s.type);
    if (s.type === de.BINARY_EVENT || s.type === de.BINARY_ACK) {
      const o = n + 1;
      for (; t.charAt(++n) !== "-" && n != t.length; )
        ;
      const r = t.substring(o, n);
      if (r != Number(r) || t.charAt(n) !== "-")
        throw new Error("Illegal attachments");
      const l = Number(r);
      if (!Qu(l) || l < 0)
        throw new Error("Illegal attachments");
      if (l > this.opts.maxAttachments)
        throw new Error("too many attachments");
      s.attachments = l;
    }
    if (t.charAt(n + 1) === "/") {
      const o = n + 1;
      for (; ++n && !(t.charAt(n) === "," || n === t.length); )
        ;
      s.nsp = t.substring(o, n);
    } else
      s.nsp = "/";
    const i = t.charAt(n + 1);
    if (i !== "" && Number(i) == i) {
      const o = n + 1;
      for (; ++n; ) {
        const r = t.charAt(n);
        if (r == null || Number(r) != r) {
          --n;
          break;
        }
        if (n === t.length)
          break;
      }
      s.id = Number(t.substring(o, n + 1));
    }
    if (t.charAt(++n)) {
      const o = this.tryParse(t.substr(n));
      if (Fi.isPayloadValid(s.type, o))
        s.data = o;
      else
        throw new Error("invalid payload");
    }
    return s;
  }
  tryParse(t) {
    try {
      return JSON.parse(t, this.opts.reviver);
    } catch {
      return !1;
    }
  }
  static isPayloadValid(t, n) {
    switch (t) {
      case de.CONNECT:
        return No(n);
      case de.DISCONNECT:
        return n === void 0;
      case de.CONNECT_ERROR:
        return typeof n == "string" || No(n);
      case de.EVENT:
      case de.BINARY_EVENT:
        return Array.isArray(n) && (typeof n[0] == "number" || typeof n[0] == "string" && Ju.indexOf(n[0]) === -1);
      case de.ACK:
      case de.BINARY_ACK:
        return Array.isArray(n);
    }
  }
  /**
   * Deallocates a parser's resources
   */
  destroy() {
    this.reconstructor && (this.reconstructor.finishedReconstruction(), this.reconstructor = null);
  }
}
class Gu {
  constructor(t) {
    this.packet = t, this.buffers = [], this.reconPack = t;
  }
  /**
   * Method to be called when binary data received from connection
   * after a BINARY_EVENT packet.
   *
   * @param {Buffer | ArrayBuffer} binData - the raw binary data received
   * @return {null | Object} returns null if more binary data is expected or
   *   a reconstructed packet object if all buffers have been received.
   */
  takeBinaryData(t) {
    if (this.buffers.push(t), this.buffers.length === this.reconPack.attachments) {
      const n = Yu(this.reconPack, this.buffers);
      return this.finishedReconstruction(), n;
    }
    return null;
  }
  /**
   * Cleans up binary packet reconstruction variables.
   */
  finishedReconstruction() {
    this.reconPack = null, this.buffers = [];
  }
}
const Qu = Number.isInteger || function(e) {
  return typeof e == "number" && isFinite(e) && Math.floor(e) === e;
};
function No(e) {
  return Object.prototype.toString.call(e) === "[object Object]";
}
const Zu = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Decoder: Fi,
  Encoder: Xu,
  get PacketType() {
    return de;
  }
}, Symbol.toStringTag, { value: "Module" }));
function tt(e, t, n) {
  return e.on(t, n), function() {
    e.off(t, n);
  };
}
const ef = Object.freeze({
  connect: 1,
  connect_error: 1,
  disconnect: 1,
  disconnecting: 1,
  // EventEmitter reserved events: https://nodejs.org/api/events.html#events_event_newlistener
  newListener: 1,
  removeListener: 1
});
class bl extends Re {
  /**
   * `Socket` constructor.
   */
  constructor(t, n, s) {
    super(), this.connected = !1, this.recovered = !1, this.receiveBuffer = [], this.sendBuffer = [], this._queue = [], this._queueSeq = 0, this.ids = 0, this.acks = {}, this.flags = {}, this.io = t, this.nsp = n, s && s.auth && (this.auth = s.auth), this._opts = Object.assign({}, s), this.io._autoConnect && this.open();
  }
  /**
   * Whether the socket is currently disconnected
   *
   * @example
   * const socket = io();
   *
   * socket.on("connect", () => {
   *   console.log(socket.disconnected); // false
   * });
   *
   * socket.on("disconnect", () => {
   *   console.log(socket.disconnected); // true
   * });
   */
  get disconnected() {
    return !this.connected;
  }
  /**
   * Subscribe to open, close and packet events
   *
   * @private
   */
  subEvents() {
    if (this.subs)
      return;
    const t = this.io;
    this.subs = [
      tt(t, "open", this.onopen.bind(this)),
      tt(t, "packet", this.onpacket.bind(this)),
      tt(t, "error", this.onerror.bind(this)),
      tt(t, "close", this.onclose.bind(this))
    ];
  }
  /**
   * Whether the Socket will try to reconnect when its Manager connects or reconnects.
   *
   * @example
   * const socket = io();
   *
   * console.log(socket.active); // true
   *
   * socket.on("disconnect", (reason) => {
   *   if (reason === "io server disconnect") {
   *     // the disconnection was initiated by the server, you need to manually reconnect
   *     console.log(socket.active); // false
   *   }
   *   // else the socket will automatically try to reconnect
   *   console.log(socket.active); // true
   * });
   */
  get active() {
    return !!this.subs;
  }
  /**
   * "Opens" the socket.
   *
   * @example
   * const socket = io({
   *   autoConnect: false
   * });
   *
   * socket.connect();
   */
  connect() {
    return this.connected ? this : (this.subEvents(), this.io._reconnecting || this.io.open(), this.io._readyState === "open" && this.onopen(), this);
  }
  /**
   * Alias for {@link connect()}.
   */
  open() {
    return this.connect();
  }
  /**
   * Sends a `message` event.
   *
   * This method mimics the WebSocket.send() method.
   *
   * @see https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/send
   *
   * @example
   * socket.send("hello");
   *
   * // this is equivalent to
   * socket.emit("message", "hello");
   *
   * @return self
   */
  send(...t) {
    return t.unshift("message"), this.emit.apply(this, t), this;
  }
  /**
   * Override `emit`.
   * If the event is in `events`, it's emitted normally.
   *
   * @example
   * socket.emit("hello", "world");
   *
   * // all serializable datastructures are supported (no need to call JSON.stringify)
   * socket.emit("hello", 1, "2", { 3: ["4"], 5: Uint8Array.from([6]) });
   *
   * // with an acknowledgement from the server
   * socket.emit("hello", "world", (val) => {
   *   // ...
   * });
   *
   * @return self
   */
  emit(t, ...n) {
    var s, i, o;
    if (ef.hasOwnProperty(t))
      throw new Error('"' + t.toString() + '" is a reserved event name');
    if (n.unshift(t), this._opts.retries && !this.flags.fromQueue && !this.flags.volatile)
      return this._addToQueue(n), this;
    const r = {
      type: de.EVENT,
      data: n
    };
    if (r.options = {}, r.options.compress = this.flags.compress !== !1, typeof n[n.length - 1] == "function") {
      const c = this.ids++, d = n.pop();
      this._registerAckCallback(c, d), r.id = c;
    }
    const l = (i = (s = this.io.engine) === null || s === void 0 ? void 0 : s.transport) === null || i === void 0 ? void 0 : i.writable, a = this.connected && !(!((o = this.io.engine) === null || o === void 0) && o._hasPingExpired());
    return this.flags.volatile && !l || (a ? (this.notifyOutgoingListeners(r), this.packet(r)) : this.sendBuffer.push(r)), this.flags = {}, this;
  }
  /**
   * @private
   */
  _registerAckCallback(t, n) {
    var s;
    const i = (s = this.flags.timeout) !== null && s !== void 0 ? s : this._opts.ackTimeout;
    if (i === void 0) {
      this.acks[t] = n;
      return;
    }
    const o = this.io.setTimeoutFn(() => {
      delete this.acks[t];
      for (let l = 0; l < this.sendBuffer.length; l++)
        this.sendBuffer[l].id === t && this.sendBuffer.splice(l, 1);
      n.call(this, new Error("operation has timed out"));
    }, i), r = (...l) => {
      this.io.clearTimeoutFn(o), n.apply(this, l);
    };
    r.withError = !0, this.acks[t] = r;
  }
  /**
   * Emits an event and waits for an acknowledgement
   *
   * @example
   * // without timeout
   * const response = await socket.emitWithAck("hello", "world");
   *
   * // with a specific timeout
   * try {
   *   const response = await socket.timeout(1000).emitWithAck("hello", "world");
   * } catch (err) {
   *   // the server did not acknowledge the event in the given delay
   * }
   *
   * @return a Promise that will be fulfilled when the server acknowledges the event
   */
  emitWithAck(t, ...n) {
    return new Promise((s, i) => {
      const o = (r, l) => r ? i(r) : s(l);
      o.withError = !0, n.push(o), this.emit(t, ...n);
    });
  }
  /**
   * Add the packet to the queue.
   * @param args
   * @private
   */
  _addToQueue(t) {
    let n;
    typeof t[t.length - 1] == "function" && (n = t.pop());
    const s = {
      id: this._queueSeq++,
      tryCount: 0,
      pending: !1,
      args: t,
      flags: Object.assign({ fromQueue: !0 }, this.flags)
    };
    t.push((i, ...o) => (this._queue[0], i !== null ? s.tryCount > this._opts.retries && (this._queue.shift(), n && n(i)) : (this._queue.shift(), n && n(null, ...o)), s.pending = !1, this._drainQueue())), this._queue.push(s), this._drainQueue();
  }
  /**
   * Send the first packet of the queue, and wait for an acknowledgement from the server.
   * @param force - whether to resend a packet that has not been acknowledged yet
   *
   * @private
   */
  _drainQueue(t = !1) {
    if (!this.connected || this._queue.length === 0)
      return;
    const n = this._queue[0];
    n.pending && !t || (n.pending = !0, n.tryCount++, this.flags = n.flags, this.emit.apply(this, n.args));
  }
  /**
   * Sends a packet.
   *
   * @param packet
   * @private
   */
  packet(t) {
    t.nsp = this.nsp, this.io._packet(t);
  }
  /**
   * Called upon engine `open`.
   *
   * @private
   */
  onopen() {
    typeof this.auth == "function" ? this.auth((t) => {
      this._sendConnectPacket(t);
    }) : this._sendConnectPacket(this.auth);
  }
  /**
   * Sends a CONNECT packet to initiate the Socket.IO session.
   *
   * @param data
   * @private
   */
  _sendConnectPacket(t) {
    this.packet({
      type: de.CONNECT,
      data: this._pid ? Object.assign({ pid: this._pid, offset: this._lastOffset }, t) : t
    });
  }
  /**
   * Called upon engine or manager `error`.
   *
   * @param err
   * @private
   */
  onerror(t) {
    this.connected || this.emitReserved("connect_error", t);
  }
  /**
   * Called upon engine `close`.
   *
   * @param reason
   * @param description
   * @private
   */
  onclose(t, n) {
    this.connected = !1, delete this.id, this.emitReserved("disconnect", t, n), this._clearAcks();
  }
  /**
   * Clears the acknowledgement handlers upon disconnection, since the client will never receive an acknowledgement from
   * the server.
   *
   * @private
   */
  _clearAcks() {
    Object.keys(this.acks).forEach((t) => {
      if (!this.sendBuffer.some((s) => String(s.id) === t)) {
        const s = this.acks[t];
        delete this.acks[t], s.withError && s.call(this, new Error("socket has been disconnected"));
      }
    });
  }
  /**
   * Called with socket packet.
   *
   * @param packet
   * @private
   */
  onpacket(t) {
    if (t.nsp === this.nsp)
      switch (t.type) {
        case de.CONNECT:
          t.data && t.data.sid ? this.onconnect(t.data.sid, t.data.pid) : this.emitReserved("connect_error", new Error("It seems you are trying to reach a Socket.IO server in v2.x with a v3.x client, but they are not compatible (more information here: https://socket.io/docs/v3/migrating-from-2-x-to-3-0/)"));
          break;
        case de.EVENT:
        case de.BINARY_EVENT:
          this.onevent(t);
          break;
        case de.ACK:
        case de.BINARY_ACK:
          this.onack(t);
          break;
        case de.DISCONNECT:
          this.ondisconnect();
          break;
        case de.CONNECT_ERROR:
          this.destroy();
          const s = new Error(t.data.message);
          s.data = t.data.data, this.emitReserved("connect_error", s);
          break;
      }
  }
  /**
   * Called upon a server event.
   *
   * @param packet
   * @private
   */
  onevent(t) {
    const n = t.data || [];
    t.id != null && n.push(this.ack(t.id)), this.connected ? this.emitEvent(n) : this.receiveBuffer.push(Object.freeze(n));
  }
  emitEvent(t) {
    if (this._anyListeners && this._anyListeners.length) {
      const n = this._anyListeners.slice();
      for (const s of n)
        s.apply(this, t);
    }
    super.emit.apply(this, t), this._pid && t.length && typeof t[t.length - 1] == "string" && (this._lastOffset = t[t.length - 1]);
  }
  /**
   * Produces an ack callback to emit with an event.
   *
   * @private
   */
  ack(t) {
    const n = this;
    let s = !1;
    return function(...i) {
      s || (s = !0, n.packet({
        type: de.ACK,
        id: t,
        data: i
      }));
    };
  }
  /**
   * Called upon a server acknowledgement.
   *
   * @param packet
   * @private
   */
  onack(t) {
    const n = this.acks[t.id];
    typeof n == "function" && (delete this.acks[t.id], n.withError && t.data.unshift(null), n.apply(this, t.data));
  }
  /**
   * Called upon server connect.
   *
   * @private
   */
  onconnect(t, n) {
    this.id = t, this.recovered = n && this._pid === n, this._pid = n, this.connected = !0, this.emitBuffered(), this._drainQueue(!0), this.emitReserved("connect");
  }
  /**
   * Emit buffered events (received and emitted).
   *
   * @private
   */
  emitBuffered() {
    this.receiveBuffer.forEach((t) => this.emitEvent(t)), this.receiveBuffer = [], this.sendBuffer.forEach((t) => {
      this.notifyOutgoingListeners(t), this.packet(t);
    }), this.sendBuffer = [];
  }
  /**
   * Called upon server disconnect.
   *
   * @private
   */
  ondisconnect() {
    this.destroy(), this.onclose("io server disconnect");
  }
  /**
   * Called upon forced client/server side disconnections,
   * this method ensures the manager stops tracking us and
   * that reconnections don't get triggered for this.
   *
   * @private
   */
  destroy() {
    this.subs && (this.subs.forEach((t) => t()), this.subs = void 0), this.io._destroy(this);
  }
  /**
   * Disconnects the socket manually. In that case, the socket will not try to reconnect.
   *
   * If this is the last active Socket instance of the {@link Manager}, the low-level connection will be closed.
   *
   * @example
   * const socket = io();
   *
   * socket.on("disconnect", (reason) => {
   *   // console.log(reason); prints "io client disconnect"
   * });
   *
   * socket.disconnect();
   *
   * @return self
   */
  disconnect() {
    return this.connected && this.packet({ type: de.DISCONNECT }), this.destroy(), this.connected && this.onclose("io client disconnect"), this;
  }
  /**
   * Alias for {@link disconnect()}.
   *
   * @return self
   */
  close() {
    return this.disconnect();
  }
  /**
   * Sets the compress flag.
   *
   * @example
   * socket.compress(false).emit("hello");
   *
   * @param compress - if `true`, compresses the sending data
   * @return self
   */
  compress(t) {
    return this.flags.compress = t, this;
  }
  /**
   * Sets a modifier for a subsequent event emission that the event message will be dropped when this socket is not
   * ready to send messages.
   *
   * @example
   * socket.volatile.emit("hello"); // the server may or may not receive it
   *
   * @returns self
   */
  get volatile() {
    return this.flags.volatile = !0, this;
  }
  /**
   * Sets a modifier for a subsequent event emission that the callback will be called with an error when the
   * given number of milliseconds have elapsed without an acknowledgement from the server:
   *
   * @example
   * socket.timeout(5000).emit("my-event", (err) => {
   *   if (err) {
   *     // the server did not acknowledge the event in the given delay
   *   }
   * });
   *
   * @returns self
   */
  timeout(t) {
    return this.flags.timeout = t, this;
  }
  /**
   * Adds a listener that will be fired when any event is emitted. The event name is passed as the first argument to the
   * callback.
   *
   * @example
   * socket.onAny((event, ...args) => {
   *   console.log(`got ${event}`);
   * });
   *
   * @param listener
   */
  onAny(t) {
    return this._anyListeners = this._anyListeners || [], this._anyListeners.push(t), this;
  }
  /**
   * Adds a listener that will be fired when any event is emitted. The event name is passed as the first argument to the
   * callback. The listener is added to the beginning of the listeners array.
   *
   * @example
   * socket.prependAny((event, ...args) => {
   *   console.log(`got event ${event}`);
   * });
   *
   * @param listener
   */
  prependAny(t) {
    return this._anyListeners = this._anyListeners || [], this._anyListeners.unshift(t), this;
  }
  /**
   * Removes the listener that will be fired when any event is emitted.
   *
   * @example
   * const catchAllListener = (event, ...args) => {
   *   console.log(`got event ${event}`);
   * }
   *
   * socket.onAny(catchAllListener);
   *
   * // remove a specific listener
   * socket.offAny(catchAllListener);
   *
   * // or remove all listeners
   * socket.offAny();
   *
   * @param listener
   */
  offAny(t) {
    if (!this._anyListeners)
      return this;
    if (t) {
      const n = this._anyListeners;
      for (let s = 0; s < n.length; s++)
        if (t === n[s])
          return n.splice(s, 1), this;
    } else
      this._anyListeners = [];
    return this;
  }
  /**
   * Returns an array of listeners that are listening for any event that is specified. This array can be manipulated,
   * e.g. to remove listeners.
   */
  listenersAny() {
    return this._anyListeners || [];
  }
  /**
   * Adds a listener that will be fired when any event is emitted. The event name is passed as the first argument to the
   * callback.
   *
   * Note: acknowledgements sent to the server are not included.
   *
   * @example
   * socket.onAnyOutgoing((event, ...args) => {
   *   console.log(`sent event ${event}`);
   * });
   *
   * @param listener
   */
  onAnyOutgoing(t) {
    return this._anyOutgoingListeners = this._anyOutgoingListeners || [], this._anyOutgoingListeners.push(t), this;
  }
  /**
   * Adds a listener that will be fired when any event is emitted. The event name is passed as the first argument to the
   * callback. The listener is added to the beginning of the listeners array.
   *
   * Note: acknowledgements sent to the server are not included.
   *
   * @example
   * socket.prependAnyOutgoing((event, ...args) => {
   *   console.log(`sent event ${event}`);
   * });
   *
   * @param listener
   */
  prependAnyOutgoing(t) {
    return this._anyOutgoingListeners = this._anyOutgoingListeners || [], this._anyOutgoingListeners.unshift(t), this;
  }
  /**
   * Removes the listener that will be fired when any event is emitted.
   *
   * @example
   * const catchAllListener = (event, ...args) => {
   *   console.log(`sent event ${event}`);
   * }
   *
   * socket.onAnyOutgoing(catchAllListener);
   *
   * // remove a specific listener
   * socket.offAnyOutgoing(catchAllListener);
   *
   * // or remove all listeners
   * socket.offAnyOutgoing();
   *
   * @param [listener] - the catch-all listener (optional)
   */
  offAnyOutgoing(t) {
    if (!this._anyOutgoingListeners)
      return this;
    if (t) {
      const n = this._anyOutgoingListeners;
      for (let s = 0; s < n.length; s++)
        if (t === n[s])
          return n.splice(s, 1), this;
    } else
      this._anyOutgoingListeners = [];
    return this;
  }
  /**
   * Returns an array of listeners that are listening for any event that is specified. This array can be manipulated,
   * e.g. to remove listeners.
   */
  listenersAnyOutgoing() {
    return this._anyOutgoingListeners || [];
  }
  /**
   * Notify the listeners for each packet sent
   *
   * @param packet
   *
   * @private
   */
  notifyOutgoingListeners(t) {
    if (this._anyOutgoingListeners && this._anyOutgoingListeners.length) {
      const n = this._anyOutgoingListeners.slice();
      for (const s of n)
        s.apply(this, t.data);
    }
  }
}
function cn(e) {
  e = e || {}, this.ms = e.min || 100, this.max = e.max || 1e4, this.factor = e.factor || 2, this.jitter = e.jitter > 0 && e.jitter <= 1 ? e.jitter : 0, this.attempts = 0;
}
cn.prototype.duration = function() {
  var e = this.ms * Math.pow(this.factor, this.attempts++);
  if (this.jitter) {
    var t = Math.random(), n = Math.floor(t * this.jitter * e);
    e = (Math.floor(t * 10) & 1) == 0 ? e - n : e + n;
  }
  return Math.min(e, this.max) | 0;
};
cn.prototype.reset = function() {
  this.attempts = 0;
};
cn.prototype.setMin = function(e) {
  this.ms = e;
};
cn.prototype.setMax = function(e) {
  this.max = e;
};
cn.prototype.setJitter = function(e) {
  this.jitter = e;
};
class pi extends Re {
  constructor(t, n) {
    var s;
    super(), this.nsps = {}, this.subs = [], t && typeof t == "object" && (n = t, t = void 0), n = n || {}, n.path = n.path || "/socket.io", this.opts = n, As(this, n), this.reconnection(n.reconnection !== !1), this.reconnectionAttempts(n.reconnectionAttempts || 1 / 0), this.reconnectionDelay(n.reconnectionDelay || 1e3), this.reconnectionDelayMax(n.reconnectionDelayMax || 5e3), this.randomizationFactor((s = n.randomizationFactor) !== null && s !== void 0 ? s : 0.5), this.backoff = new cn({
      min: this.reconnectionDelay(),
      max: this.reconnectionDelayMax(),
      jitter: this.randomizationFactor()
    }), this.timeout(n.timeout == null ? 2e4 : n.timeout), this._readyState = "closed", this.uri = t;
    const i = n.parser || Zu;
    this.encoder = new i.Encoder(), this.decoder = new i.Decoder(), this._autoConnect = n.autoConnect !== !1, this._autoConnect && this.open();
  }
  reconnection(t) {
    return arguments.length ? (this._reconnection = !!t, t || (this.skipReconnect = !0), this) : this._reconnection;
  }
  reconnectionAttempts(t) {
    return t === void 0 ? this._reconnectionAttempts : (this._reconnectionAttempts = t, this);
  }
  reconnectionDelay(t) {
    var n;
    return t === void 0 ? this._reconnectionDelay : (this._reconnectionDelay = t, (n = this.backoff) === null || n === void 0 || n.setMin(t), this);
  }
  randomizationFactor(t) {
    var n;
    return t === void 0 ? this._randomizationFactor : (this._randomizationFactor = t, (n = this.backoff) === null || n === void 0 || n.setJitter(t), this);
  }
  reconnectionDelayMax(t) {
    var n;
    return t === void 0 ? this._reconnectionDelayMax : (this._reconnectionDelayMax = t, (n = this.backoff) === null || n === void 0 || n.setMax(t), this);
  }
  timeout(t) {
    return arguments.length ? (this._timeout = t, this) : this._timeout;
  }
  /**
   * Starts trying to reconnect if reconnection is enabled and we have not
   * started reconnecting yet
   *
   * @private
   */
  maybeReconnectOnOpen() {
    !this._reconnecting && this._reconnection && this.backoff.attempts === 0 && this.reconnect();
  }
  /**
   * Sets the current transport `socket`.
   *
   * @param {Function} fn - optional, callback
   * @return self
   * @public
   */
  open(t) {
    if (~this._readyState.indexOf("open"))
      return this;
    this.engine = new Uu(this.uri, this.opts);
    const n = this.engine, s = this;
    this._readyState = "opening", this.skipReconnect = !1;
    const i = tt(n, "open", function() {
      s.onopen(), t && t();
    }), o = (l) => {
      this.cleanup(), this._readyState = "closed", this.emitReserved("error", l), t ? t(l) : this.maybeReconnectOnOpen();
    }, r = tt(n, "error", o);
    if (this._timeout !== !1) {
      const l = this._timeout, a = this.setTimeoutFn(() => {
        i(), o(new Error("timeout")), n.close();
      }, l);
      this.opts.autoUnref && a.unref(), this.subs.push(() => {
        this.clearTimeoutFn(a);
      });
    }
    return this.subs.push(i), this.subs.push(r), this;
  }
  /**
   * Alias for open()
   *
   * @return self
   * @public
   */
  connect(t) {
    return this.open(t);
  }
  /**
   * Called upon transport open.
   *
   * @private
   */
  onopen() {
    this.cleanup(), this._readyState = "open", this.emitReserved("open");
    const t = this.engine;
    this.subs.push(
      tt(t, "ping", this.onping.bind(this)),
      tt(t, "data", this.ondata.bind(this)),
      tt(t, "error", this.onerror.bind(this)),
      tt(t, "close", this.onclose.bind(this)),
      // @ts-ignore
      tt(this.decoder, "decoded", this.ondecoded.bind(this))
    );
  }
  /**
   * Called upon a ping.
   *
   * @private
   */
  onping() {
    this.emitReserved("ping");
  }
  /**
   * Called with data.
   *
   * @private
   */
  ondata(t) {
    try {
      this.decoder.add(t);
    } catch (n) {
      this.onclose("parse error", n);
    }
  }
  /**
   * Called when parser fully decodes a packet.
   *
   * @private
   */
  ondecoded(t) {
    Es(() => {
      this.emitReserved("packet", t);
    }, this.setTimeoutFn);
  }
  /**
   * Called upon socket error.
   *
   * @private
   */
  onerror(t) {
    this.emitReserved("error", t);
  }
  /**
   * Creates a new socket for the given `nsp`.
   *
   * @return {Socket}
   * @public
   */
  socket(t, n) {
    let s = this.nsps[t];
    return s ? this._autoConnect && !s.active && s.connect() : (s = new bl(this, t, n), this.nsps[t] = s), s;
  }
  /**
   * Called upon a socket close.
   *
   * @param socket
   * @private
   */
  _destroy(t) {
    const n = Object.keys(this.nsps);
    for (const s of n)
      if (this.nsps[s].active)
        return;
    this._close();
  }
  /**
   * Writes a packet.
   *
   * @param packet
   * @private
   */
  _packet(t) {
    const n = this.encoder.encode(t);
    for (let s = 0; s < n.length; s++)
      this.engine.write(n[s], t.options);
  }
  /**
   * Clean up transport subscriptions and packet buffer.
   *
   * @private
   */
  cleanup() {
    this.subs.forEach((t) => t()), this.subs.length = 0, this.decoder.destroy();
  }
  /**
   * Close the current socket.
   *
   * @private
   */
  _close() {
    this.skipReconnect = !0, this._reconnecting = !1, this.onclose("forced close");
  }
  /**
   * Alias for close()
   *
   * @private
   */
  disconnect() {
    return this._close();
  }
  /**
   * Called when:
   *
   * - the low-level engine is closed
   * - the parser encountered a badly formatted packet
   * - all sockets are disconnected
   *
   * @private
   */
  onclose(t, n) {
    var s;
    this.cleanup(), (s = this.engine) === null || s === void 0 || s.close(), this.backoff.reset(), this._readyState = "closed", this.emitReserved("close", t, n), this._reconnection && !this.skipReconnect && this.reconnect();
  }
  /**
   * Attempt a reconnection.
   *
   * @private
   */
  reconnect() {
    if (this._reconnecting || this.skipReconnect)
      return this;
    const t = this;
    if (this.backoff.attempts >= this._reconnectionAttempts)
      this.backoff.reset(), this.emitReserved("reconnect_failed"), this._reconnecting = !1;
    else {
      const n = this.backoff.duration();
      this._reconnecting = !0;
      const s = this.setTimeoutFn(() => {
        t.skipReconnect || (this.emitReserved("reconnect_attempt", t.backoff.attempts), !t.skipReconnect && t.open((i) => {
          i ? (t._reconnecting = !1, t.reconnect(), this.emitReserved("reconnect_error", i)) : t.onreconnect();
        }));
      }, n);
      this.opts.autoUnref && s.unref(), this.subs.push(() => {
        this.clearTimeoutFn(s);
      });
    }
  }
  /**
   * Called upon successful reconnect.
   *
   * @private
   */
  onreconnect() {
    const t = this.backoff.attempts;
    this._reconnecting = !1, this.backoff.reset(), this.emitReserved("reconnect", t);
  }
}
const mn = {};
function ts(e, t) {
  typeof e == "object" && (t = e, e = void 0), t = t || {};
  const n = ju(e, t.path || "/socket.io"), s = n.source, i = n.id, o = n.path, r = mn[i] && o in mn[i].nsps, l = t.forceNew || t["force new connection"] || t.multiplex === !1 || r;
  let a;
  return l ? a = new pi(s, t) : (mn[i] || (mn[i] = new pi(s, t)), a = mn[i]), n.query && !t.query && (t.query = n.queryKey), a.socket(n.path, t);
}
Object.assign(ts, {
  Manager: pi,
  Socket: bl,
  io: ts,
  connect: ts
});
const tf = /\/+$/;
function nf(e) {
  const t = /* @__PURE__ */ ea(null), n = /* @__PURE__ */ L(!1);
  function s() {
    if (t.value?.connected)
      return;
    const v = `${e.replace(tf, "")}/chat`, T = ts(v, {
      withCredentials: !0,
      transports: ["websocket", "polling"],
      reconnection: !0,
      reconnectionDelay: 1e3,
      reconnectionDelayMax: 3e4,
      reconnectionAttempts: 1 / 0
    });
    T.on("connect", () => {
      n.value = !0;
    }), T.on("disconnect", () => {
      n.value = !1;
    }), t.value = T;
  }
  function i() {
    t.value?.disconnect(), t.value = null, n.value = !1;
  }
  function o(v, T) {
    t.value?.on(v, T);
  }
  function r(v, T) {
    t.value?.off(v, T);
  }
  function l(v) {
    t.value?.emit("join_channel", { circleSlug: v });
  }
  function a(v) {
    t.value?.emit("leave_channel", { channelId: v });
  }
  function u(v) {
    t.value?.emit("send_message", v);
  }
  function c(v) {
    t.value?.emit("delete_message", v);
  }
  function d(v) {
    t.value?.emit("pin_message", v);
  }
  function m(v) {
    t.value?.emit("announce_message", v);
  }
  function y(v, T) {
    t.value?.emit("read_ack", { channelId: v, messageId: T });
  }
  function _(v) {
    t.value?.emit("typing", { channelId: v });
  }
  return rt(() => {
    i();
  }), {
    socket: t,
    connected: n,
    connect: s,
    disconnect: i,
    on: o,
    off: r,
    joinChannel: l,
    leaveChannel: a,
    sendMessage: u,
    deleteMessage: c,
    pinMessage: d,
    announceMessage: m,
    readAck: y,
    typing: _
  };
}
const sf = {
  key: 0,
  class: "announcement-bar"
}, of = {
  key: 0,
  class: "announcement-content"
}, rf = {
  key: 0,
  class: "ann-preview"
}, lf = {
  key: 1,
  class: "ann-expanded"
}, af = { class: "ann-full-text" }, cf = {
  key: 2,
  class: "ann-indicator"
}, uf = ["title"], ff = /* @__PURE__ */ Ie({
  __name: "AnnouncementBar",
  props: {
    announcements: {}
  },
  emits: ["jumpToMessage"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = /* @__PURE__ */ L(!1), o = /* @__PURE__ */ L(!1), r = /* @__PURE__ */ L(0);
    let l = null;
    const a = Y(() => n.announcements[r.value] ?? null), u = Y(() => n.announcements.length);
    function c() {
      l && clearInterval(l), u.value > 1 && (l = setInterval(() => {
        r.value = (r.value + 1) % u.value, o.value = !1;
      }, 5e3));
    }
    function d() {
      l && (clearInterval(l), l = null);
    }
    Pe(() => n.announcements, () => {
      r.value = 0, o.value = !1, c();
    }, { immediate: !0 }), Ut(c), Ss(d);
    function m() {
      o.value = !o.value, o.value ? d() : c();
    }
    function y() {
      a.value && (s("jumpToMessage", a.value.id), o.value = !1);
    }
    return (_, v) => u.value > 0 ? (b(), C("div", sf, [
      i.value ? ie("", !0) : (b(), C("div", of, [
        we(Ot, {
          name: "ann-fade",
          mode: "out-in"
        }, {
          default: _t(() => [
            (b(), C("div", {
              key: r.value,
              class: "announcement-inner",
              onClick: m
            }, [
              v[1] || (v[1] = p("span", { class: "ann-icon" }, "📢", -1)),
              o.value ? (b(), C("div", lf, [
                p("p", af, ee(a.value?.content), 1),
                p("button", {
                  class: "ann-jump-btn",
                  onClick: $e(y, ["stop"])
                }, " 查看原文 ")
              ])) : (b(), C("span", rf, ee(a.value?.content), 1)),
              u.value > 1 ? (b(), C("span", cf, ee(r.value + 1) + "/" + ee(u.value), 1)) : ie("", !0)
            ]))
          ]),
          _: 1
        })
      ])),
      p("button", {
        class: "collapse-toggle",
        title: i.value ? "展开公告" : "收起公告",
        onClick: v[0] || (v[0] = (T) => i.value = !i.value)
      }, ee(i.value ? "▼" : "▲"), 9, uf)
    ])) : ie("", !0);
  }
}), Oe = (e, t) => {
  const n = e.__vccOpts || e;
  for (const [s, i] of t)
    n[s] = i;
  return n;
}, df = /* @__PURE__ */ Oe(ff, [["__scopeId", "data-v-92814d37"]]), hf = { class: "mode-selector-dialog" }, pf = { class: "mode-cards" }, mf = { class: "mode-card-avatar" }, gf = ["src", "alt"], vf = {
  key: 1,
  class: "avatar-initial"
}, yf = { class: "mode-card-body" }, _f = { class: "mode-card-name" }, bf = {
  key: 0,
  class: "identity-indicator"
}, wf = { class: "pill-avatar" }, Sf = ["src", "alt"], Cf = {
  key: 1,
  class: "pill-avatar-initial"
}, Tf = { class: "pill-name" }, xf = { class: "pill-name" }, kf = { class: "switch-dialog" }, Ef = { class: "popover-title" }, Af = /* @__PURE__ */ Ie({
  __name: "IdentitySwitch",
  props: {
    identity: {},
    showSelector: { type: Boolean },
    username: {},
    avatar: {}
  },
  emits: ["selectMode", "switchMode", "closeSelector"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = /* @__PURE__ */ L(!1), o = /* @__PURE__ */ L(!1), r = () => n.identity?.mode === "public" ? "anonymous" : "public", l = Y(() => n.avatar ?? null), a = Y(() => n.username?.charAt(0) ?? "?");
    function u() {
      i.value = !0;
    }
    function c() {
      i.value = !1;
    }
    async function d() {
      o.value = !0, s("switchMode"), i.value = !1, setTimeout(() => {
        o.value = !1;
      }, 400);
    }
    function m(y) {
      s("selectMode", y);
    }
    return (y, _) => (b(), C(ge, null, [
      (b(), Ne(Ai, { to: "body" }, [
        we(Ot, { name: "identity-fade" }, {
          default: _t(() => [
            e.showSelector ? (b(), C("div", {
              key: 0,
              class: "mode-selector-overlay",
              onClick: _[2] || (_[2] = $e((v) => s("closeSelector"), ["self"]))
            }, [
              p("div", hf, [
                _[7] || (_[7] = p("h2", { class: "selector-title" }, " 选择你的发言身份 ", -1)),
                _[8] || (_[8] = p("p", { class: "selector-subtitle" }, " 进入频道前请选择你希望使用的身份 ", -1)),
                p("div", pf, [
                  p("button", {
                    class: "mode-card",
                    type: "button",
                    onClick: _[0] || (_[0] = (v) => m("public"))
                  }, [
                    p("div", mf, [
                      l.value ? (b(), C("img", {
                        key: 0,
                        src: l.value,
                        alt: e.username,
                        class: "avatar-img"
                      }, null, 8, gf)) : (b(), C("span", vf, ee(a.value), 1))
                    ]),
                    p("div", yf, [
                      p("div", _f, ee(e.username), 1),
                      _[3] || (_[3] = p("div", { class: "mode-card-label" }, " 公开身份 ", -1)),
                      _[4] || (_[4] = p("p", { class: "mode-card-desc" }, " 使用真实身份发言，其他成员可以看到你的头像和昵称 ", -1))
                    ]),
                    _[5] || (_[5] = p("div", { class: "mode-card-check" }, [
                      p("span", { class: "check-icon" }, "→")
                    ], -1))
                  ]),
                  p("button", {
                    class: "mode-card mode-card--anon",
                    type: "button",
                    onClick: _[1] || (_[1] = (v) => m("anonymous"))
                  }, [..._[6] || (_[6] = [
                    p("div", { class: "mode-card-avatar" }, [
                      p("img", {
                        src: "https://api.dicebear.com/7.x/bottts-neutral/svg?seed=preview",
                        alt: "匿名头像",
                        class: "avatar-img"
                      })
                    ], -1),
                    p("div", { class: "mode-card-body" }, [
                      p("div", { class: "mode-card-name" }, " ??? "),
                      p("div", { class: "mode-card-label mode-card-label--anon" }, " 匿名身份 "),
                      p("p", { class: "mode-card-desc" }, " 使用随机生成的匿名身份发言，其他成员无法识别你 ")
                    ], -1),
                    p("div", { class: "mode-card-check" }, [
                      p("span", { class: "check-icon" }, "→")
                    ], -1)
                  ])])
                ])
              ])
            ])) : ie("", !0)
          ]),
          _: 1
        })
      ])),
      e.identity && !e.showSelector ? (b(), C("div", bf, [
        p("button", {
          class: Ee(["identity-pill", { "identity-pill--anon": e.identity.mode === "anonymous", "identity-pill--flip": o.value }]),
          type: "button",
          onClick: u
        }, [
          e.identity.mode === "public" ? (b(), C(ge, { key: 0 }, [
            p("span", wf, [
              l.value ? (b(), C("img", {
                key: 0,
                src: l.value,
                alt: e.username,
                class: "pill-avatar-img"
              }, null, 8, Sf)) : (b(), C("span", Cf, ee(a.value), 1))
            ]),
            p("span", Tf, ee(e.username), 1)
          ], 64)) : (b(), C(ge, { key: 1 }, [
            _[9] || (_[9] = p("span", { class: "pill-mask" }, "🎭", -1)),
            p("span", xf, ee(e.identity.anonymousName ?? "匿名用户"), 1)
          ], 64)),
          _[10] || (_[10] = p("span", { class: "pill-chevron" }, "⌄", -1))
        ], 2),
        we(Ot, { name: "identity-fade" }, {
          default: _t(() => [
            i.value ? (b(), C("div", {
              key: 0,
              class: "switch-overlay",
              onClick: $e(c, ["self"])
            }, [
              p("div", kf, [
                p("p", Ef, " 切换到" + ee(r() === "anonymous" ? "匿名" : "公开") + "身份？ ", 1),
                _[11] || (_[11] = p("p", { class: "popover-warning" }, " 切换后新消息将以新身份发送，历史消息身份不变 ", -1)),
                p("div", { class: "popover-actions" }, [
                  p("button", {
                    class: "popover-btn popover-btn--cancel",
                    type: "button",
                    onClick: c
                  }, " 取消 "),
                  p("button", {
                    class: "popover-btn popover-btn--confirm",
                    type: "button",
                    onClick: d
                  }, " 确认切换 ")
                ])
              ])
            ])) : ie("", !0)
          ]),
          _: 1
        })
      ])) : ie("", !0)
    ], 64));
  }
}), Mf = /* @__PURE__ */ Oe(Af, [["__scopeId", "data-v-d54176a7"]]);
function If() {
  const e = /* @__PURE__ */ L(!1), t = /* @__PURE__ */ L(""), n = /* @__PURE__ */ L({ top: 0, left: 0 });
  let s = -1;
  function i(a, u) {
    let c = -1;
    for (let d = u - 1; d >= 0; d--) {
      const m = a[d];
      if (m === "@") {
        const y = a[d - 1];
        (d === 0 || y === " " || y === `
`) && (c = d);
        break;
      }
      if (m === " " || m === `
`)
        break;
    }
    if (c >= 0) {
      const d = a.slice(c + 1, u);
      if (!d.includes(" ") && !d.includes(`
`)) {
        e.value = !0, t.value = d, s = c;
        return;
      }
    }
    e.value = !1, t.value = "", s = -1;
  }
  function o(a, u) {
    if (s < 0)
      return a;
    const c = a.slice(0, s);
    let d = s + 1 + t.value.length;
    d > a.length && (d = a.length);
    const m = a.slice(d), y = `@${u} `;
    return r(), `${c}${y}${m}`;
  }
  function r() {
    e.value = !1, t.value = "", s = -1, n.value = { top: 0, left: 0 };
  }
  function l(a) {
    const u = a.getBoundingClientRect();
    n.value = {
      top: u.top,
      left: u.left
    };
  }
  return { isActive: e, query: t, position: n, onInput: i, insertMention: o, reset: r, updatePosition: l };
}
const $f = /* @__PURE__ */ new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "audio/webm",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation"
]), Rf = 20 * 1024 * 1024;
function Pf(e) {
  const t = /* @__PURE__ */ L(!1), n = /* @__PURE__ */ L(0);
  function s(i) {
    return new Promise((o, r) => {
      if (!($f.has(i.type) || i.type.startsWith("image/"))) {
        r(new Error(`不支持的文件类型: ${i.type}`));
        return;
      }
      if (i.size > Rf) {
        r(new Error("文件大小超过限制（最大 20MB）"));
        return;
      }
      const a = new FormData();
      a.append("file", i);
      const u = new XMLHttpRequest();
      u.upload.onprogress = (c) => {
        c.lengthComputable && (n.value = Math.round(c.loaded / c.total * 100));
      }, u.onload = () => {
        if (t.value = !1, u.status >= 200 && u.status < 300)
          try {
            const d = JSON.parse(u.responseText).data, m = d?.files?.[0];
            o({
              url: m?.url ?? d?.url ?? "",
              filename: m?.originalName ?? d?.filename ?? i.name,
              size: m?.size ?? d?.size ?? i.size,
              mimeType: m?.mimeType ?? d?.mimeType ?? i.type
            });
          } catch {
            r(new Error("上传响应解析失败"));
          }
        else
          r(new Error(`上传失败: ${u.status}`));
      }, u.onerror = () => {
        t.value = !1, r(new Error("网络错误，上传失败"));
      }, u.onabort = () => {
        t.value = !1, r(new Error("上传已取消"));
      }, t.value = !0, n.value = 0, u.open("POST", `${e}/oss/api/v1/upload`), u.withCredentials = !0, u.send(a);
    });
  }
  return { isUploading: t, progress: n, upload: s };
}
const Of = { class: "emoji-picker" }, Lf = { class: "search-row" }, Bf = {
  key: 0,
  class: "emoji-section"
}, Nf = { class: "emoji-grid" }, Df = ["onClick"], Ff = { class: "categories-scroll" }, Hf = { class: "section-label" }, Uf = { class: "emoji-grid" }, jf = ["onClick"], Vf = {
  key: 0,
  class: "empty-hint"
}, Do = "chat:recent-emojis", qf = 6, Wf = /* @__PURE__ */ Ie({
  __name: "EmojiPicker",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, s = [
      {
        label: "表情",
        emojis: [
          "😀",
          "😃",
          "😄",
          "😁",
          "😆",
          "😅",
          "😂",
          "🤣",
          "😊",
          "😇",
          "🙂",
          "🙃",
          "😉",
          "😌",
          "😍",
          "🥰",
          "😘",
          "😗",
          "😙",
          "😚",
          "😋",
          "😛",
          "😝",
          "😜",
          "🤪",
          "🤨",
          "🧐",
          "🤓",
          "😎",
          "🥸",
          "😏",
          "😒",
          "😞",
          "😔",
          "😟",
          "😕",
          "🙁",
          "☹️",
          "😣",
          "😖",
          "😫",
          "😩",
          "🥺",
          "😢",
          "😭",
          "😤",
          "😠",
          "😡",
          "🤬",
          "😈"
        ]
      },
      {
        label: "手势",
        emojis: [
          "👍",
          "👎",
          "👊",
          "✊",
          "🤛",
          "🤜",
          "🤞",
          "✌️",
          "🤟",
          "🤘",
          "👌",
          "🤌",
          "🤏",
          "👈",
          "👉",
          "👆",
          "👇",
          "☝️",
          "✋",
          "🤚",
          "🖐️",
          "💪",
          "🫶",
          "🙌",
          "👏",
          "🤝",
          "🙏",
          "✍️",
          "💅",
          "🫵"
        ]
      },
      {
        label: "自然",
        emojis: [
          "🐶",
          "🐱",
          "🐭",
          "🐹",
          "🐰",
          "🦊",
          "🐻",
          "🐼",
          "🐨",
          "🐯",
          "🌸",
          "🌺",
          "🌻",
          "🌷",
          "🌹",
          "🍀",
          "🌿",
          "🌱",
          "🌳",
          "🌲",
          "☀️",
          "🌤️",
          "⛅",
          "🌧️",
          "⛈️",
          "🌈",
          "❄️",
          "🔥",
          "💧",
          "🌊"
        ]
      },
      {
        label: "食物",
        emojis: [
          "🍎",
          "🍊",
          "🍋",
          "🍇",
          "🍓",
          "🍑",
          "🍒",
          "🍌",
          "🍉",
          "🥝",
          "🍕",
          "🍔",
          "🌮",
          "🌯",
          "🥗",
          "🍜",
          "🍣",
          "🍱",
          "🍛",
          "🍲",
          "☕",
          "🧋",
          "🍵",
          "🧃",
          "🥤",
          "🍺",
          "🍷",
          "🥂",
          "🎂",
          "🍰"
        ]
      },
      {
        label: "活动",
        emojis: [
          "⚽",
          "🏀",
          "🏈",
          "⚾",
          "🎾",
          "🏐",
          "🏉",
          "🎱",
          "🏓",
          "🏸",
          "🎮",
          "🎲",
          "🎯",
          "🎳",
          "🎪",
          "🎭",
          "🎨",
          "🎬",
          "🎤",
          "🎵",
          "🏆",
          "🥇",
          "🥈",
          "🥉",
          "🎖️",
          "🏅",
          "🎗️",
          "🎀",
          "🎁",
          "🎉"
        ]
      },
      {
        label: "物品",
        emojis: [
          "💻",
          "📱",
          "⌨️",
          "🖥️",
          "📷",
          "📸",
          "📹",
          "🎥",
          "📞",
          "☎️",
          "📚",
          "📖",
          "📝",
          "✏️",
          "🖊️",
          "📌",
          "📍",
          "🗂️",
          "📅",
          "🗓️",
          "💡",
          "🔦",
          "🕯️",
          "🔑",
          "🗝️",
          "🔒",
          "🔓",
          "🔧",
          "🔨",
          "⚙️",
          "❤️",
          "🧡",
          "💛",
          "💚",
          "💙",
          "💜",
          "🖤",
          "🤍",
          "💯",
          "✨"
        ]
      }
    ], i = /* @__PURE__ */ L([]);
    Ut(() => {
      try {
        const c = localStorage.getItem(Do);
        c && (i.value = JSON.parse(c));
      } catch {
      }
    });
    function o(c) {
      const d = [c, ...i.value.filter((m) => m !== c)].slice(0, qf);
      i.value = d;
      try {
        localStorage.setItem(Do, JSON.stringify(d));
      } catch {
      }
    }
    const r = /* @__PURE__ */ L(""), l = s.flatMap((c) => c.emojis), a = Y(() => {
      const c = r.value.trim();
      if (!c)
        return s;
      const d = l.filter((m) => m.includes(c));
      return d.length === 0 ? [] : [{ label: "搜索结果", emojis: d }];
    });
    function u(c) {
      o(c), n("select", c);
    }
    return (c, d) => (b(), C("div", Of, [
      p("div", Lf, [
        _s(p("input", {
          "onUpdate:modelValue": d[0] || (d[0] = (m) => r.value = m),
          class: "search-input",
          placeholder: "搜索表情...",
          type: "text"
        }, null, 512), [
          [sl, r.value]
        ])
      ]),
      i.value.length > 0 && !r.value ? (b(), C("div", Bf, [
        d[1] || (d[1] = p("div", { class: "section-label" }, " 最近使用 ", -1)),
        p("div", Nf, [
          (b(!0), C(ge, null, ze(i.value, (m) => (b(), C("button", {
            key: `recent-${m}`,
            class: "emoji-btn",
            type: "button",
            onClick: (y) => u(m)
          }, ee(m), 9, Df))), 128))
        ])
      ])) : ie("", !0),
      p("div", Ff, [
        (b(!0), C(ge, null, ze(a.value, (m) => (b(), C("div", {
          key: m.label,
          class: "emoji-section"
        }, [
          p("div", Hf, ee(m.label), 1),
          p("div", Uf, [
            (b(!0), C(ge, null, ze(m.emojis, (y) => (b(), C("button", {
              key: y,
              class: "emoji-btn",
              type: "button",
              onClick: (_) => u(y)
            }, ee(y), 9, jf))), 128))
          ])
        ]))), 128)),
        a.value.length === 0 ? (b(), C("div", Vf, " 未找到相关表情 ")) : ie("", !0)
      ])
    ]));
  }
}), Kf = /* @__PURE__ */ Oe(Wf, [["__scopeId", "data-v-0c9016da"]]), zf = {
  key: 0,
  class: "mention-popup"
}, Yf = ["onMouseenter", "onClick"], Jf = { class: "member-avatar" }, Xf = ["src", "alt"], Gf = {
  key: 1,
  class: "avatar-fallback"
}, Qf = { class: "member-info" }, Zf = { class: "member-name" }, Fo = 5, ed = /* @__PURE__ */ Ie({
  __name: "MentionPopup",
  props: {
    members: {},
    query: {},
    visible: { type: Boolean }
  },
  emits: ["select", "close"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = Y(() => {
      const u = n.query.toLowerCase();
      return u ? n.members.filter((c) => c.name.toLowerCase().includes(u)).slice(0, Fo) : n.members.slice(0, Fo);
    }), o = /* @__PURE__ */ L(0);
    Pe(() => i.value, () => {
      o.value = 0;
    }), Pe(() => n.query, () => {
      o.value = 0;
    });
    function r(u) {
      if (n.visible)
        if (u.key === "ArrowDown")
          u.preventDefault(), o.value = (o.value + 1) % i.value.length;
        else if (u.key === "ArrowUp")
          u.preventDefault(), o.value = (o.value - 1 + i.value.length) % i.value.length;
        else if (u.key === "Enter") {
          u.preventDefault();
          const c = i.value[o.value];
          c && l(c);
        } else u.key === "Escape" && s("close");
    }
    Ut(() => {
      document.addEventListener("keydown", r);
    }), rt(() => {
      document.removeEventListener("keydown", r);
    });
    function l(u) {
      s("select", u);
    }
    function a(u) {
      return u.slice(0, 1).toUpperCase();
    }
    return (u, c) => (b(), Ne(Ot, { name: "mention-fade" }, {
      default: _t(() => [
        e.visible && i.value.length > 0 ? (b(), C("div", zf, [
          (b(!0), C(ge, null, ze(i.value, (d, m) => (b(), C("div", {
            key: d.identityId,
            class: Ee(["mention-item", { "mention-item--active": m === o.value }]),
            onMouseenter: (y) => o.value = m,
            onClick: (y) => l(d)
          }, [
            p("div", Jf, [
              d.avatar ? (b(), C("img", {
                key: 0,
                src: d.avatar,
                alt: d.name,
                class: "avatar-img"
              }, null, 8, Xf)) : (b(), C("div", Gf, ee(a(d.name)), 1))
            ]),
            p("div", Qf, [
              p("span", Zf, ee(d.name), 1),
              p("span", {
                class: Ee(["member-badge", d.mode === "anonymous" ? "badge--anon" : "badge--public"])
              }, ee(d.mode === "anonymous" ? "匿名" : "公开"), 3)
            ])
          ], 42, Yf))), 128))
        ])) : ie("", !0)
      ]),
      _: 1
    }));
  }
}), td = /* @__PURE__ */ Oe(ed, [["__scopeId", "data-v-62e307df"]]);
function nd() {
  const e = /* @__PURE__ */ L(!1), t = /* @__PURE__ */ L(0), n = /* @__PURE__ */ L([]);
  let s = null, i = null, o = null, r = null, l = [], a = null, u = null, c = null;
  const d = [];
  function m() {
    a && (clearInterval(a), a = null), u && (clearInterval(u), u = null), c && (clearTimeout(c), c = null), i && (i.close().catch(() => {
    }), i = null, o = null), r && (r.getTracks().forEach((T) => T.stop()), r = null), s = null, l = [];
  }
  async function y() {
    if (e.value)
      return;
    r = await navigator.mediaDevices.getUserMedia({ audio: !0 }), i = new AudioContext(), o = i.createAnalyser(), o.fftSize = 128, i.createMediaStreamSource(r).connect(o);
    const x = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
    s = new MediaRecorder(r, { mimeType: x }), l = [], d.length = 0, s.ondataavailable = (N) => {
      N.data.size > 0 && l.push(N.data);
    }, s.start(100), e.value = !0, t.value = 0, n.value = [], a = setInterval(() => {
      t.value += 1;
    }, 1e3);
    const g = new Uint8Array(o.frequencyBinCount);
    u = setInterval(() => {
      if (!o)
        return;
      o.getByteFrequencyData(g);
      const N = 50, E = Math.floor(g.length / N), M = [];
      for (let V = 0; V < N; V++) {
        const Q = g[V * E] ?? 0;
        M.push(Q / 255);
      }
      n.value = M, d.push(...M);
    }, 100), c = setTimeout(() => {
      e.value && _().catch(() => {
      });
    }, 6e4);
  }
  function _() {
    return new Promise((T, x) => {
      if (!s || !e.value) {
        x(new Error("Not recording"));
        return;
      }
      const g = t.value, N = [...d];
      s.onstop = () => {
        const E = new Blob(l, { type: s?.mimeType ?? "audio/webm" });
        e.value = !1, m(), T({ blob: E, duration: g, waveform: N });
      }, s.stop();
    });
  }
  function v() {
    e.value && (s && s.state !== "inactive" && (s.ondataavailable = null, s.onstop = null, s.stop()), e.value = !1, m());
  }
  return rt(() => {
    v();
  }), { isRecording: e, duration: t, waveformData: n, start: y, stop: _, cancel: v };
}
const sd = { class: "voice-recorder" }, id = {
  key: 0,
  class: "rec-dot"
}, od = {
  key: 0,
  class: "error-msg"
}, rd = { class: "controls" }, ld = {
  key: 0,
  class: "mic-icon"
}, ad = {
  key: 1,
  class: "stop-icon"
}, Ho = 60, cd = /* @__PURE__ */ Ie({
  __name: "VoiceRecorder",
  emits: ["recorded", "cancel"],
  setup(e, { emit: t }) {
    const n = t, { isRecording: s, duration: i, waveformData: o, start: r, stop: l, cancel: a } = nd(), u = /* @__PURE__ */ L(!1), c = /* @__PURE__ */ L(""), d = /* @__PURE__ */ L(!1), m = /* @__PURE__ */ L(!1), y = Y(() => {
      const M = i.value, V = String(Math.floor(M / 60)).padStart(2, "0"), Q = String(M % 60).padStart(2, "0");
      return `${V}:${Q}`;
    }), _ = Y(() => {
      const M = o.value;
      if (M.length === 0)
        return Array.from({ length: 30 }).fill(0.1);
      const V = [], Q = M.length / 30;
      for (let U = 0; U < 30; U++) {
        const A = Math.floor(U * Q);
        V.push(Math.max(0.08, M[A] ?? 0.08));
      }
      return V;
    });
    async function v() {
      if (!u.value) {
        c.value = "";
        try {
          await r(), u.value = !0;
        } catch (M) {
          c.value = M instanceof Error ? M.message : "无法访问麦克风";
        }
        return;
      }
      try {
        const M = await l();
        u.value = !1, n("recorded", M.blob, M.duration, M.waveform);
      } catch {
      }
    }
    function T() {
      a(), u.value = !1, d.value = !1, m.value = !1, n("cancel");
    }
    let x = 0;
    async function g(M) {
      M.preventDefault(), x = M.touches[0]?.clientY ?? 0, m.value = !1, d.value = !0, c.value = "";
      try {
        await r(), u.value = !0;
      } catch (V) {
        d.value = !1, c.value = V instanceof Error ? V.message : "无法访问麦克风";
      }
    }
    async function N(M) {
      if (M.preventDefault(), !d.value || !u.value)
        return;
      const V = M.changedTouches[0]?.clientY ?? x, Q = x - V;
      if (d.value = !1, Q >= Ho || m.value)
        a(), u.value = !1, m.value = !1, n("cancel");
      else
        try {
          const U = await l();
          u.value = !1, n("recorded", U.blob, U.duration, U.waveform);
        } catch {
        }
    }
    function E(M) {
      if (!d.value)
        return;
      const V = M.touches[0]?.clientY ?? x;
      x - V >= Ho ? m.value = !0 : m.value = !1;
    }
    return rt(() => {
      u.value && a();
    }), (M, V) => (b(), C("div", sd, [
      p("div", {
        class: Ee(["waveform", { "waveform--active": G(s) }])
      }, [
        (b(!0), C(ge, null, ze(_.value, (Q, U) => (b(), C("div", {
          key: U,
          class: "waveform-bar",
          style: et({ height: `${Math.round(Q * 36) + 4}px` })
        }, null, 4))), 128))
      ], 2),
      p("div", {
        class: Ee(["duration-label", { "duration-label--recording": G(s) }])
      }, [
        G(s) ? (b(), C("span", id)) : ie("", !0),
        Rn(" " + ee(G(s) ? y.value : u.value ? "准备中..." : "点击开始录音"), 1)
      ], 2),
      c.value ? (b(), C("div", od, ee(c.value), 1)) : ie("", !0),
      d.value ? (b(), C("div", {
        key: 1,
        class: Ee(["slide-hint", { "slide-hint--cancel": m.value }])
      }, ee(m.value ? "松开取消" : "上滑取消"), 3)) : ie("", !0),
      p("div", rd, [
        p("button", {
          class: "btn-cancel",
          type: "button",
          onClick: T
        }, " 取消 "),
        p("button", {
          class: Ee(["btn-record", { "btn-record--recording": G(s) }]),
          type: "button",
          onClick: $e(v, ["prevent"]),
          onTouchstart: $e(g, ["prevent"]),
          onTouchend: $e(N, ["prevent"]),
          onTouchmove: $e(E, ["prevent"])
        }, [
          G(s) ? (b(), C("span", ad)) : (b(), C("span", ld, "🎙️"))
        ], 34),
        V[0] || (V[0] = p("div", { class: "spacer" }, null, -1))
      ])
    ]));
  }
}), ud = /* @__PURE__ */ Oe(cd, [["__scopeId", "data-v-da1d841f"]]), fd = {
  key: 0,
  class: "reply-banner"
}, dd = { class: "reply-text" }, hd = { class: "reply-name" }, pd = { class: "reply-content-preview" }, md = { class: "toolbar" }, gd = {
  class: "emoji-picker-anchor",
  style: { position: "relative" }
}, vd = ["disabled"], yd = {
  key: 0,
  class: "emoji-picker-popover"
}, _d = ["disabled"], bd = { class: "input-row" }, wd = { class: "input-wrap" }, Sd = {
  key: 0,
  class: "mention-popup-container"
}, Cd = ["data-placeholder"], Td = {
  key: 1,
  class: "upload-progress"
}, xd = { class: "upload-progress-text" }, kd = ["disabled"], Kt = 5e3, Ed = 4e3, Ad = /* @__PURE__ */ Ie({
  __name: "InputBar",
  props: {
    channelId: {},
    disabled: { type: Boolean },
    members: {}
  },
  emits: ["send"],
  setup(e, { expose: t, emit: n }) {
    const s = e, i = n, o = It("gatewayUrl"), r = /* @__PURE__ */ L(null), l = /* @__PURE__ */ L(!1), a = /* @__PURE__ */ L(null), u = /* @__PURE__ */ L(!1), c = /* @__PURE__ */ L(!1), d = /* @__PURE__ */ L(0), { isUploading: m, progress: y, upload: _ } = Pf(
      o?.value ?? window.location.origin
    ), v = If(), T = Y(() => s.members ?? []);
    function x() {
      return r.value?.textContent ?? "";
    }
    function g() {
      const B = window.getSelection();
      if (!B || B.rangeCount === 0 || !r.value)
        return 0;
      const q = B.getRangeAt(0), te = q.cloneRange();
      return te.selectNodeContents(r.value), te.setEnd(q.endContainer, q.endOffset), te.toString().length;
    }
    function N() {
      if (!r.value)
        return;
      const B = document.createRange(), q = window.getSelection();
      B.selectNodeContents(r.value), B.collapse(!1), q?.removeAllRanges(), q?.addRange(B);
    }
    function E(B) {
      a.value = B, Gt(() => r.value?.focus());
    }
    function M() {
      a.value = null;
    }
    t({ setReplyTo: E, clearReply: M });
    const V = Y(() => {
      if (!a.value)
        return "";
      const B = a.value;
      return B.identityMode === "anonymous" ? B.anonymousName ?? "匿名用户" : B.nickname ?? B.username ?? "";
    }), Q = Y(() => {
      if (!a.value)
        return "";
      const B = a.value;
      if (B.type === "image")
        return "[图片]";
      if (B.type === "file")
        return "[文件]";
      if (B.type === "voice")
        return "[语音]";
      const q = B.content ?? "";
      return q.length > 100 ? `${q.slice(0, 100)}…` : q;
    });
    function U() {
      if (!r.value)
        return;
      const B = x().trim();
      !B || B.length > Kt || (i("send", {
        type: "text",
        content: B,
        ...a.value ? { replyToId: a.value.id } : {}
      }), r.value.textContent = "", d.value = 0, M());
    }
    function A(B) {
      B.key === "Enter" && !B.shiftKey && (B.preventDefault(), v.isActive.value || U());
    }
    function Z() {
      const B = x();
      if (d.value = B.length, B.length > Kt && r.value) {
        const te = B.slice(0, Kt);
        r.value.textContent = te, N(), d.value = Kt;
      }
      const q = g();
      v.onInput(B, q), v.isActive.value && r.value && v.updatePosition(r.value);
    }
    function H(B) {
      u.value = !1, r.value && (r.value.focus(), document.execCommand("insertText", !1, B), d.value = x().length);
    }
    function S(B) {
      if (!r.value)
        return;
      const q = x(), te = v.insertMention(q, B.name);
      r.value.textContent = te, N(), d.value = te.length;
    }
    async function J(B, q, te) {
      c.value = !1;
      const ve = new File([B], `voice_${Date.now()}.webm`, { type: B.type });
      try {
        const Le = await _(ve);
        i("send", {
          type: "voice",
          ...a.value ? { replyToId: a.value.id } : {},
          metadata: {
            url: Le.url,
            duration: q,
            waveform: te,
            mimeType: Le.mimeType
          }
        }), M();
      } catch (Le) {
        console.error("Voice upload failed:", Le);
      }
    }
    async function ae(B) {
      const q = B.clipboardData?.items;
      if (q) {
        for (const te of q)
          if (te.type.startsWith("image/")) {
            B.preventDefault();
            const ve = te.getAsFile();
            if (!ve)
              continue;
            await k(ve, "image");
            return;
          }
      }
    }
    function ce(B) {
      B.preventDefault(), l.value = !0;
    }
    function he() {
      l.value = !1;
    }
    async function O(B) {
      B.preventDefault(), l.value = !1;
      const q = B.dataTransfer?.files;
      if (q?.length)
        for (const te of q)
          await k(te, te.type.startsWith("image/") ? "image" : "file");
    }
    async function X(B) {
      const q = B.target, te = q?.files;
      if (te?.length) {
        for (const ve of te)
          await k(ve, ve.type.startsWith("image/") ? "image" : "file");
        q && (q.value = "");
      }
    }
    async function k(B, q) {
      try {
        const te = await _(B);
        if (q === "image") {
          const ve = await D(te.url).catch(() => ({ width: 0, height: 0 }));
          i("send", {
            type: "image",
            ...a.value ? { replyToId: a.value.id } : {},
            metadata: {
              url: te.url,
              filename: te.filename,
              size: te.size,
              mimeType: te.mimeType,
              width: ve.width,
              height: ve.height
            }
          });
        } else
          i("send", {
            type: "file",
            ...a.value ? { replyToId: a.value.id } : {},
            metadata: {
              url: te.url,
              filename: te.filename,
              size: te.size,
              mimeType: te.mimeType
            }
          });
        M();
      } catch (te) {
        console.error("Upload failed:", te);
      }
    }
    function D(B) {
      return new Promise((q, te) => {
        const ve = new Image();
        ve.onload = () => q({ width: ve.naturalWidth, height: ve.naturalHeight }), ve.onerror = te, ve.src = B;
      });
    }
    function oe(B) {
      const q = B.target;
      if (u.value) {
        const te = document.querySelector(".emoji-picker-anchor");
        te && !te.contains(q) && (u.value = !1);
      }
    }
    return document.addEventListener("click", oe), rt(() => {
      document.removeEventListener("click", oe);
    }), (B, q) => (b(), C("div", {
      class: Ee(["input-bar", { "input-bar--dragging": l.value }])
    }, [
      a.value ? (b(), C("div", fd, [
        q[5] || (q[5] = p("div", { class: "reply-bar-accent" }, null, -1)),
        p("div", dd, [
          q[4] || (q[4] = p("span", { class: "reply-label" }, "回复 ", -1)),
          p("span", hd, ee(V.value), 1),
          p("span", pd, ee(Q.value), 1)
        ]),
        p("button", {
          class: "reply-close",
          type: "button",
          onClick: M
        }, " ✕ ")
      ])) : ie("", !0),
      c.value ? (b(), Ne(ud, {
        key: 1,
        onRecorded: J,
        onCancel: q[0] || (q[0] = (te) => c.value = !1)
      })) : (b(), C(ge, { key: 2 }, [
        p("div", md, [
          p("div", gd, [
            p("button", {
              class: Ee(["tool-btn", { "tool-btn--active": u.value }]),
              type: "button",
              disabled: e.disabled,
              onClick: q[1] || (q[1] = $e((te) => u.value = !u.value, ["stop"]))
            }, " 😊 ", 10, vd),
            u.value ? (b(), C("div", yd, [
              we(Kf, { onSelect: H })
            ])) : ie("", !0)
          ]),
          p("label", {
            class: Ee(["tool-btn", { "tool-btn--disabled": e.disabled || G(m) }])
          }, [
            q[6] || (q[6] = p("span", null, "📎", -1)),
            p("input", {
              type: "file",
              class: "hidden-input",
              disabled: e.disabled || G(m),
              multiple: "",
              accept: "image/*,video/mp4,video/webm,audio/webm,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx",
              onChange: X
            }, null, 40, _d)
          ], 2),
          ie("", !0)
        ]),
        p("div", bd, [
          p("div", wd, [
            G(v).isActive.value ? (b(), C("div", Sd, [
              we(td, {
                members: T.value,
                query: G(v).query.value,
                visible: G(v).isActive.value,
                onSelect: S,
                onClose: q[3] || (q[3] = (te) => G(v).reset())
              }, null, 8, ["members", "query", "visible"])
            ])) : ie("", !0),
            p("div", {
              ref_key: "inputEl",
              ref: r,
              class: Ee(["input-content", { "input-content--disabled": e.disabled }]),
              contenteditable: "true",
              "data-placeholder": e.disabled ? "当前无法发言" : "发送消息...",
              role: "textbox",
              "aria-multiline": "true",
              onKeydown: A,
              onInput: Z,
              onPaste: ae,
              onDragover: ce,
              onDragleave: he,
              onDrop: O
            }, null, 42, Cd),
            G(m) ? (b(), C("div", Td, [
              p("div", {
                class: "upload-progress-bar",
                style: et({ width: `${G(y)}%` })
              }, null, 4),
              p("span", xd, "上传中 " + ee(G(y)) + "%", 1)
            ])) : ie("", !0)
          ]),
          d.value > Ed ? (b(), C("div", {
            key: 0,
            class: Ee(["char-count", { "char-count--over": d.value > Kt }])
          }, ee(d.value) + "/" + ee(Kt), 3)) : ie("", !0),
          p("button", {
            class: "send-btn",
            type: "button",
            disabled: e.disabled || d.value === 0 || d.value > Kt || G(m),
            onClick: U
          }, [...q[7] || (q[7] = [
            p("svg", {
              width: "16",
              height: "16",
              viewBox: "0 0 24 24",
              fill: "none"
            }, [
              p("path", {
                d: "M22 2L11 13",
                stroke: "currentColor",
                "stroke-width": "2",
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
              }),
              p("path", {
                d: "M22 2L15 22L11 13L2 9L22 2Z",
                stroke: "currentColor",
                "stroke-width": "2",
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
              })
            ], -1)
          ])], 8, kd)
        ])
      ], 64))
    ], 2));
  }
}), Md = /* @__PURE__ */ Oe(Ad, [["__scopeId", "data-v-22b46d5f"]]), Id = { class: "mv-counter" }, $d = {
  key: 0,
  class: "mv-error"
}, Rd = ["src", "loading", "onError"], Pd = {
  key: 0,
  class: "mv-dots"
}, Od = ["aria-label", "onClick"], Ld = /* @__PURE__ */ Ie({
  __name: "MediaViewer",
  props: {
    images: {},
    currentIndex: {},
    visible: { type: Boolean }
  },
  emits: ["close", "update:currentIndex"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = /* @__PURE__ */ L(1), o = /* @__PURE__ */ L(0), r = /* @__PURE__ */ L(0), l = /* @__PURE__ */ L(!1), a = /* @__PURE__ */ L(0), u = /* @__PURE__ */ L(0), c = /* @__PURE__ */ L(0), d = /* @__PURE__ */ L(0), m = /* @__PURE__ */ L(null), y = /* @__PURE__ */ L(!1), _ = /* @__PURE__ */ L(/* @__PURE__ */ new Set()), v = /* @__PURE__ */ L(0), T = /* @__PURE__ */ L(0), x = /* @__PURE__ */ L([]), g = /* @__PURE__ */ L(0), N = /* @__PURE__ */ L(1), E = Y(() => n.images.length), M = Y(() => E.value > 1 && E.value < 20), V = Y(() => {
      const z = n.currentIndex, ne = /* @__PURE__ */ new Set();
      return ne.add(z), z > 0 && ne.add(z - 1), z < E.value - 1 && ne.add(z + 1), ne;
    }), Q = Y(() => `scale(${i.value}) translate(${o.value / i.value}px, ${r.value / i.value}px)`), U = Y(() => ({
      transform: Q.value,
      cursor: i.value > 1 ? l.value ? "grabbing" : "grab" : "default",
      transition: l.value ? "none" : "transform 150ms ease"
    })), A = Y(() => {
      const z = {
        transition: "opacity 200ms ease, transform 200ms ease",
        opacity: "1",
        transform: "translateX(0)"
      };
      return y.value && m.value === "right" ? (z.opacity = "0", z.transform = "translateX(-80px)") : y.value && m.value === "left" && (z.opacity = "0", z.transform = "translateX(80px)"), z;
    });
    function Z(z) {
      if (y.value || z === n.currentIndex)
        return;
      const ne = (z % E.value + E.value) % E.value;
      m.value = ne > n.currentIndex || n.currentIndex === E.value - 1 && ne === 0 ? "right" : "left", y.value = !0, setTimeout(() => {
        s("update:currentIndex", ne), ae(), m.value = null, setTimeout(() => {
          y.value = !1;
        }, 200);
      }, 200);
    }
    function H() {
      E.value <= 1 || Z((n.currentIndex + 1) % E.value);
    }
    function S() {
      E.value <= 1 || Z((n.currentIndex - 1 + E.value) % E.value);
    }
    function J() {
      s("close");
    }
    function ae() {
      i.value = 1, o.value = 0, r.value = 0;
    }
    function ce(z) {
      return Math.min(5, Math.max(0.5, z));
    }
    function he(z) {
      z.preventDefault();
      const ne = z.deltaY < 0 ? 0.15 : -0.15, Ce = ce(i.value + ne), Se = z.currentTarget.getBoundingClientRect(), wt = z.clientX - Se.left - Se.width / 2, f = z.clientY - Se.top - Se.height / 2;
      if (Ce !== i.value) {
        const h = Ce / i.value;
        o.value = o.value * h + wt * (1 - h), r.value = r.value * h + f * (1 - h), i.value = Ce;
      }
    }
    function O() {
      i.value > 1 ? ae() : i.value = 2;
    }
    function X(z) {
      i.value <= 1 || (z.preventDefault(), l.value = !0, a.value = z.clientX, u.value = z.clientY, c.value = o.value, d.value = r.value);
    }
    function k(z) {
      l.value && (o.value = c.value + (z.clientX - a.value), r.value = d.value + (z.clientY - u.value));
    }
    function D() {
      l.value = !1;
    }
    function oe(z) {
      const [ne, Ce] = z;
      if (!ne || !Ce)
        return 0;
      const Se = ne.clientX - Ce.clientX, wt = ne.clientY - Ce.clientY;
      return Math.sqrt(Se * Se + wt * wt);
    }
    function B(z) {
      if (x.value = [...z.touches], z.touches.length === 1) {
        const ne = z.touches[0];
        if (!ne)
          return;
        v.value = ne.clientX, T.value = ne.clientY, i.value > 1 && (l.value = !0, a.value = ne.clientX, u.value = ne.clientY, c.value = o.value, d.value = r.value);
      } else z.touches.length === 2 && (l.value = !1, g.value = oe([...z.touches]), N.value = i.value);
    }
    function q(z) {
      if (z.preventDefault(), x.value = [...z.touches], z.touches.length === 2) {
        const ne = oe([...z.touches]);
        if (g.value > 0) {
          const Ce = ne / g.value;
          i.value = ce(N.value * Ce);
        }
      } else if (z.touches.length === 1 && l.value && i.value > 1) {
        const ne = z.touches[0];
        if (!ne)
          return;
        o.value = c.value + (ne.clientX - a.value), r.value = d.value + (ne.clientY - u.value);
      }
    }
    function te(z) {
      if (l.value = !1, x.value = [...z.touches], i.value <= 1 && z.changedTouches.length === 1 && z.touches.length === 0) {
        const ne = z.changedTouches[0];
        if (!ne)
          return;
        const Ce = ne.clientX - v.value, Se = ne.clientY - T.value;
        Math.abs(Ce) > 50 && Math.abs(Ce) > Math.abs(Se) && (Ce < 0 ? H() : S());
      }
    }
    function ve(z) {
      switch (z.key) {
        case "Escape":
          J();
          break;
        case "ArrowLeft":
          S();
          break;
        case "ArrowRight":
          H();
          break;
      }
    }
    function Le(z) {
      z.target === z.currentTarget && J();
    }
    return Pe(() => n.visible, (z) => {
      z ? (ae(), m.value = null, y.value = !1, document.body.style.overflow = "hidden", document.addEventListener("keydown", ve), document.addEventListener("mousemove", k), document.addEventListener("mouseup", D)) : (document.body.style.overflow = "", document.removeEventListener("keydown", ve), document.removeEventListener("mousemove", k), document.removeEventListener("mouseup", D));
    }), Pe(() => n.currentIndex, () => {
      y.value || ae();
    }), Ss(() => {
      document.body.style.overflow = "", document.removeEventListener("keydown", ve), document.removeEventListener("mousemove", k), document.removeEventListener("mouseup", D);
    }), (z, ne) => (b(), Ne(Ai, { to: "body" }, [
      we(Ot, { name: "mv-fade" }, {
        default: _t(() => [
          e.visible ? (b(), C("div", {
            key: 0,
            class: "mv-overlay",
            onWheel: $e(he, ["prevent"]),
            onClick: Le
          }, [
            p("div", {
              class: "mv-topbar",
              onClick: ne[0] || (ne[0] = $e(() => {
              }, ["stop"]))
            }, [
              p("span", Id, ee(e.currentIndex + 1) + " / " + ee(E.value), 1),
              p("button", {
                type: "button",
                class: "mv-icon-btn",
                "aria-label": "关闭",
                onClick: J
              }, [...ne[3] || (ne[3] = [
                p("svg", {
                  width: "20",
                  height: "20",
                  viewBox: "0 0 24 24",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2.5",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  p("line", {
                    x1: "18",
                    y1: "6",
                    x2: "6",
                    y2: "18"
                  }),
                  p("line", {
                    x1: "6",
                    y1: "6",
                    x2: "18",
                    y2: "18"
                  })
                ], -1)
              ])])
            ]),
            p("div", {
              class: "mv-content",
              onClick: Le
            }, [
              E.value > 1 ? (b(), C("button", {
                key: 0,
                type: "button",
                class: "mv-arrow mv-arrow--left",
                "aria-label": "上一张",
                onClick: $e(S, ["stop"])
              }, [...ne[4] || (ne[4] = [
                p("svg", {
                  width: "24",
                  height: "24",
                  viewBox: "0 0 24 24",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2.5",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  p("polyline", { points: "15 18 9 12 15 6" })
                ], -1)
              ])])) : ie("", !0),
              p("div", {
                class: "mv-media",
                style: et(A.value),
                onClick: ne[1] || (ne[1] = $e(() => {
                }, ["stop"])),
                onMousedown: X,
                onDblclick: O,
                onTouchstart: $e(B, ["prevent"]),
                onTouchmove: $e(q, ["prevent"]),
                onTouchend: te
              }, [
                (b(!0), C(ge, null, ze(e.images, (Ce, Se) => (b(), C(ge, {
                  key: Ce.id
                }, [
                  V.value.has(Se) ? (b(), C(ge, { key: 0 }, [
                    _.value.has(Ce.id) && Se === e.currentIndex ? (b(), C("div", $d, [...ne[5] || (ne[5] = [
                      p("svg", {
                        width: "32",
                        height: "32",
                        viewBox: "0 0 24 24",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.5"
                      }, [
                        p("rect", {
                          x: "3",
                          y: "3",
                          width: "18",
                          height: "18",
                          rx: "2"
                        }),
                        p("line", {
                          x1: "9",
                          y1: "15",
                          x2: "15",
                          y2: "9"
                        }),
                        p("line", {
                          x1: "9",
                          y1: "9",
                          x2: "15",
                          y2: "15"
                        })
                      ], -1),
                      p("span", null, "图片加载失败", -1)
                    ])])) : ie("", !0),
                    _s(p("img", {
                      src: Ce.url,
                      class: "mv-image",
                      style: et(Se === e.currentIndex ? U.value : {}),
                      loading: Se === e.currentIndex ? "eager" : "lazy",
                      draggable: "false",
                      alt: "",
                      onError: (wt) => _.value.add(Ce.id)
                    }, null, 44, Rd), [
                      [nl, Se === e.currentIndex && !_.value.has(Ce.id)]
                    ])
                  ], 64)) : ie("", !0)
                ], 64))), 128))
              ], 36),
              E.value > 1 ? (b(), C("button", {
                key: 1,
                type: "button",
                class: "mv-arrow mv-arrow--right",
                "aria-label": "下一张",
                onClick: $e(H, ["stop"])
              }, [...ne[6] || (ne[6] = [
                p("svg", {
                  width: "24",
                  height: "24",
                  viewBox: "0 0 24 24",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2.5",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  p("polyline", { points: "9 18 15 12 9 6" })
                ], -1)
              ])])) : ie("", !0)
            ]),
            p("div", {
              class: "mv-bottombar",
              onClick: ne[2] || (ne[2] = $e(() => {
              }, ["stop"]))
            }, [
              M.value ? (b(), C("div", Pd, [
                (b(!0), C(ge, null, ze(e.images, (Ce, Se) => (b(), C("button", {
                  key: Se,
                  type: "button",
                  class: Ee(["mv-dot", { "mv-dot--active": Se === e.currentIndex }]),
                  "aria-label": `第 ${Se + 1} 张`,
                  onClick: (wt) => Z(Se)
                }, null, 10, Od))), 128))
              ])) : ie("", !0)
            ])
          ], 32)) : ie("", !0)
        ]),
        _: 1
      })
    ]));
  }
}), Bd = /* @__PURE__ */ Oe(Ld, [["__scopeId", "data-v-0f5790af"]]), Nd = { class: "collapsed-count" }, Dd = { class: "sidebar-header" }, Fd = { class: "sidebar-body" }, Hd = { class: "online-summary" }, Ud = { class: "online-label" }, jd = /* @__PURE__ */ Ie({
  __name: "MemberSidebar",
  props: {
    onlineCount: {},
    expanded: { type: Boolean }
  },
  emits: ["toggle"],
  setup(e, { emit: t }) {
    const n = t;
    return (s, i) => (b(), C("div", {
      class: Ee(["member-sidebar", { "member-sidebar--expanded": e.expanded }])
    }, [
      e.expanded ? (b(), C(ge, { key: 1 }, [
        p("div", Dd, [
          i[5] || (i[5] = p("span", { class: "sidebar-title" }, "在线成员", -1)),
          p("button", {
            class: "collapse-btn",
            type: "button",
            title: "收起",
            onClick: i[1] || (i[1] = (o) => n("toggle"))
          }, [...i[4] || (i[4] = [
            p("svg", {
              width: "14",
              height: "14",
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              "stroke-width": "2",
              "stroke-linecap": "round"
            }, [
              p("path", { d: "M15 18l-6-6 6-6" })
            ], -1)
          ])])
        ]),
        p("div", Fd, [
          p("div", Hd, [
            i[8] || (i[8] = p("span", { class: "online-dot" }, null, -1)),
            p("span", Ud, [
              i[6] || (i[6] = Rn("共 ", -1)),
              p("strong", null, ee(e.onlineCount), 1),
              i[7] || (i[7] = Rn(" 人在线", -1))
            ])
          ]),
          i[9] || (i[9] = p("div", { class: "member-list-placeholder" }, [
            p("p", { class: "placeholder-text" }, " 成员列表功能即将上线 ")
          ], -1))
        ])
      ], 64)) : (b(), C("button", {
        key: 0,
        class: "collapsed-strip",
        type: "button",
        title: "展开在线成员",
        onClick: i[0] || (i[0] = (o) => n("toggle"))
      }, [
        i[2] || (i[2] = p("svg", {
          width: "16",
          height: "16",
          viewBox: "0 0 24 24",
          fill: "currentColor",
          class: "collapsed-icon"
        }, [
          p("path", { d: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" })
        ], -1)),
        i[3] || (i[3] = p("span", { class: "collapsed-dot" }, null, -1)),
        p("span", Nd, ee(e.onlineCount), 1)
      ]))
    ], 2));
  }
}), Vd = /* @__PURE__ */ Oe(jd, [["__scopeId", "data-v-35e37f23"]]);
function qd(e) {
  switch (e.type) {
    case "image":
      return 200;
    case "file":
      return 72;
    case "voice":
      return 56;
    case "system":
      return 40;
    default: {
      const t = e.content?.length ?? 0;
      return 60 + Math.ceil(t / 40) * 20;
    }
  }
}
function Wd(e) {
  const {
    containerRef: t,
    items: n,
    estimateHeight: s = qd,
    buffer: i = 10,
    onLoadMore: o,
    loadMoreThreshold: r = 200
  } = e, l = /* @__PURE__ */ L({ start: 0, end: 0 }), a = /* @__PURE__ */ L(0), u = /* @__PURE__ */ L(0), c = /* @__PURE__ */ L(!0), d = /* @__PURE__ */ L(!1), m = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map();
  let v = [0], T = null, x = null, g = 0, N = 0, E;
  function M(k) {
    return m.get(k.id) ?? s(k);
  }
  function V() {
    const k = n.value, D = k.length, oe = Array.from({ length: D + 1 });
    oe[0] = 0;
    for (let B = 0; B < D; B++) {
      const q = k[B], te = q !== void 0 ? M(q) : 0;
      oe[B + 1] = (oe[B] ?? 0) + te;
    }
    v = oe, a.value = oe[D] ?? 0;
  }
  function Q() {
    x === null && (x = requestAnimationFrame(() => {
      x = null, V(), A();
    }));
  }
  function U(k) {
    const D = v.length - 2;
    if (D < 0)
      return 0;
    let oe = 0, B = D;
    for (; oe < B; ) {
      const q = oe + B >> 1;
      (v[q + 1] ?? 0) <= k ? oe = q + 1 : B = q;
    }
    return oe;
  }
  function A() {
    const k = t.value, D = n.value.length;
    if (!k || D === 0) {
      l.value = { start: 0, end: 0 }, u.value = 0;
      return;
    }
    const oe = k.scrollTop, B = oe + k.clientHeight, q = U(oe), te = Math.max(0, q - i);
    let ve = q;
    for (; ve < D - 1 && (v[ve + 1] ?? 0) < B; )
      ve++;
    const Le = Math.min(D, ve + 1 + i);
    l.value = { start: te, end: Le }, u.value = v[te] ?? 0;
  }
  function Z() {
    const k = t.value;
    if (!k) {
      c.value = !0;
      return;
    }
    const D = k.scrollHeight - k.scrollTop - k.clientHeight;
    c.value = D <= 50;
  }
  function H(k = !1) {
    const D = t.value;
    D && (D.scrollTo({
      top: D.scrollHeight,
      behavior: k ? "smooth" : "instant"
    }), c.value = !0);
  }
  async function S() {
    if (d.value || !o)
      return;
    const k = t.value, D = k?.scrollTop ?? 0, oe = k?.scrollHeight ?? 0;
    d.value = !0;
    try {
      await o();
    } finally {
      d.value = !1;
    }
    if (await Gt(), k) {
      const q = k.scrollHeight - oe;
      q > 0 && (k.scrollTop = D + q);
    }
    A();
  }
  function J() {
    T === null && (T = requestAnimationFrame(() => {
      T = null, Z(), A();
      const k = t.value;
      k && k.scrollTop < r && !d.value && o && S();
    }));
  }
  function ae() {
    const k = n.value, D = k.length, oe = D - g;
    if (oe === 0) {
      V(), A(), g = D, N = a.value, E = k[0]?.id;
      return;
    }
    if (oe > 0) {
      const B = k[0]?.id;
      if (E !== void 0 && E !== B) {
        const te = t.value, ve = te?.scrollTop ?? 0, Le = N;
        V();
        const ne = a.value - Le;
        te && ne > 0 && (te.scrollTop = ve + ne), A();
      } else
        V(), A(), c.value && Gt(() => H(!1));
    } else
      V(), A();
    E = k[0]?.id, g = D, N = a.value;
  }
  function ce(k, D) {
    if (_.get(k) === D)
      return;
    _.set(k, D);
    const oe = D.offsetHeight;
    oe > 0 && m.get(k) !== oe && (m.set(k, oe), Q());
    const B = y.get(k);
    B && B.disconnect();
    const q = new ResizeObserver(() => {
      const te = D.offsetHeight;
      te > 0 && m.get(k) !== te && (m.set(k, te), Q());
    });
    q.observe(D), y.set(k, q);
  }
  function he(k) {
    const D = n.value.findIndex((q) => q.id === k);
    if (D === -1)
      return;
    V();
    const oe = v[D] ?? 0, B = t.value;
    B && (B.scrollTo({ top: oe, behavior: "smooth" }), setTimeout(A, 400));
  }
  function O(k) {
    const D = y.get(k);
    D && (D.disconnect(), y.delete(k)), _.delete(k);
  }
  function X() {
    for (const [k] of y)
      O(k);
  }
  return Ut(() => {
    g = n.value.length, E = n.value[0]?.id, V(), N = a.value, A();
    const k = t.value;
    k && (k.addEventListener("scroll", J, { passive: !0 }), H(!1));
  }), rt(() => {
    const k = t.value;
    k && k.removeEventListener("scroll", J), T !== null && (cancelAnimationFrame(T), T = null), x !== null && (cancelAnimationFrame(x), x = null), X();
  }), Pe(
    [() => n.value, () => n.value.length],
    () => {
      ae();
    },
    { flush: "post" }
  ), Pe(
    () => n.value.length,
    () => {
      const k = /* @__PURE__ */ new Set();
      for (const D of n.value)
        k.add(D.id);
      for (const [D] of y)
        k.has(D) || (O(D), m.delete(D));
    },
    { flush: "post" }
  ), {
    visibleRange: l,
    totalHeight: a,
    offsetY: u,
    isAtBottom: c,
    isLoadingMore: d,
    scrollToBottom: H,
    scrollToMessage: he,
    onItemRendered: ce
  };
}
const Kd = { class: "file-icon" }, zd = { class: "file-info" }, Yd = { class: "file-name" }, Jd = { class: "file-size" }, Xd = /* @__PURE__ */ Ie({
  __name: "FileBubble",
  props: {
    metadata: {}
  },
  setup(e) {
    const t = e;
    function n(l) {
      return l < 1024 ? `${l} B` : l < 1024 * 1024 ? `${(l / 1024).toFixed(1)} KB` : l < 1024 * 1024 * 1024 ? `${(l / (1024 * 1024)).toFixed(1)} MB` : `${(l / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    }
    function s(l) {
      return l.startsWith("audio/") ? "🎵" : l.startsWith("video/") ? "🎬" : l.startsWith("image/") ? "🖼️" : l.includes("pdf") ? "📄" : l.includes("word") || l.includes("document") || l.includes("text/") ? "📝" : l.includes("sheet") || l.includes("excel") || l.includes("csv") || l.includes("presentation") || l.includes("powerpoint") ? "📊" : l.includes("zip") || l.includes("tar") || l.includes("gz") || l.includes("rar") || l.includes("7z") ? "📦" : "📄";
    }
    function i() {
      const l = document.createElement("a");
      l.href = t.metadata.url, l.download = t.metadata.filename, l.target = "_blank", l.rel = "noopener noreferrer", document.body.appendChild(l), l.click(), document.body.removeChild(l);
    }
    const o = Y(() => s(t.metadata.mimeType)), r = Y(() => n(t.metadata.size));
    return (l, a) => (b(), C("div", {
      class: "file-bubble",
      onClick: i
    }, [
      p("div", Kd, ee(o.value), 1),
      p("div", zd, [
        p("span", Yd, ee(e.metadata.filename), 1),
        p("span", Jd, ee(r.value), 1)
      ]),
      a[0] || (a[0] = lc('<div class="download-icon" data-v-6f5a2ccd><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-6f5a2ccd><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" data-v-6f5a2ccd></path><polyline points="7 10 12 15 17 10" data-v-6f5a2ccd></polyline><line x1="12" y1="15" x2="12" y2="3" data-v-6f5a2ccd></line></svg></div>', 1))
    ]));
  }
}), Gd = /* @__PURE__ */ Oe(Xd, [["__scopeId", "data-v-6f5a2ccd"]]), Qd = {
  key: 1,
  class: "error-placeholder"
}, Zd = ["src", "alt", "width"], eh = {
  key: 2,
  class: "caption"
}, Wn = 300, Ks = 400, th = /* @__PURE__ */ Ie({
  __name: "ImageBubble",
  props: {
    metadata: {},
    content: {}
  },
  emits: ["preview"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = /* @__PURE__ */ L(!1), o = /* @__PURE__ */ L(!1), r = Y(() => {
      const { width: d, height: m } = n.metadata;
      if (!d || !m)
        return { width: Wn, height: 200 };
      let y = d, _ = m;
      return y > Wn && (_ = Math.round(_ * Wn / y), y = Wn), _ > Ks && (y = Math.round(y * Ks / _), _ = Ks), { width: y, height: _ };
    }), l = Y(() => n.metadata.thumbnailUrl ?? n.metadata.url);
    function a() {
      i.value = !0;
    }
    function u() {
      o.value = !0, i.value = !0;
    }
    function c() {
      s("preview", n.metadata.url);
    }
    return (d, m) => (b(), C("div", {
      class: "image-bubble",
      style: et({ width: `${r.value.width}px`, height: i.value ? "auto" : `${r.value.height}px` })
    }, [
      i.value ? ie("", !0) : (b(), C("div", {
        key: 0,
        class: "skeleton",
        style: et({ height: `${r.value.height}px` })
      }, null, 4)),
      o.value && i.value ? (b(), C("div", Qd, [...m[0] || (m[0] = [
        p("span", null, "🖼️", -1),
        p("span", { class: "error-text" }, "图片加载失败", -1)
      ])])) : ie("", !0),
      _s(p("img", {
        src: l.value,
        alt: e.content ?? "图片",
        width: r.value.width,
        class: "image",
        onLoad: a,
        onError: u,
        onClick: c
      }, null, 40, Zd), [
        [nl, i.value && !o.value]
      ]),
      e.content && i.value && !o.value ? (b(), C("p", eh, ee(e.content), 1)) : ie("", !0)
    ], 4));
  }
}), nh = /* @__PURE__ */ Oe(th, [["__scopeId", "data-v-bb42349f"]]), sh = {
  key: 0,
  class: "pc-toolbar"
}, ih = ["title", "onClick"], oh = { class: "sheet" }, rh = { class: "sheet-actions" }, lh = ["onClick"], ah = { class: "sheet-icon" }, ch = { class: "sheet-label" }, uh = /* @__PURE__ */ Ie({
  __name: "MessageActions",
  props: {
    message: {},
    isSelf: { type: Boolean },
    isPrivileged: { type: Boolean }
  },
  emits: ["reply", "copy", "pin", "announce", "delete"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = /* @__PURE__ */ L(!1), o = /* @__PURE__ */ L(!1);
    Ut(() => {
      i.value = window.matchMedia("(pointer: coarse)").matches;
    });
    const r = Y(() => n.message.type === "text"), l = Y(() => n.isPrivileged), a = Y(() => n.isPrivileged), u = Y(() => n.isSelf || n.isPrivileged);
    function c(T) {
      o.value = !1, s(T);
    }
    let d = null;
    function m() {
      d = setTimeout(() => {
        o.value = !0;
      }, 500);
    }
    function y() {
      d !== null && (clearTimeout(d), d = null);
    }
    function _() {
      o.value = !1;
    }
    const v = Y(() => {
      const T = [];
      return T.push({ key: "reply", label: "回复", icon: "↩️" }), r.value && T.push({ key: "copy", label: "复制", icon: "📋" }), l.value && T.push({ key: "pin", label: n.message.isPinned ? "取消置顶" : "置顶", icon: "📌" }), a.value && T.push({ key: "announce", label: n.message.isAnnouncement ? "取消公告" : "设为公告", icon: "📢" }), u.value && T.push({ key: "delete", label: "删除", icon: "🗑️", danger: !0 }), T;
    });
    return (T, x) => (b(), C("div", {
      class: "actions-wrapper",
      onTouchstartPassive: m,
      onTouchendPassive: y,
      onTouchcancelPassive: y
    }, [
      i.value ? ie("", !0) : (b(), C("div", sh, [
        (b(!0), C(ge, null, ze(v.value, (g) => (b(), C("button", {
          key: g.key,
          class: Ee(["toolbar-btn", { danger: g.danger }]),
          title: g.label,
          onClick: $e((N) => c(g.key), ["stop"])
        }, ee(g.icon), 11, ih))), 128))
      ])),
      (b(), Ne(Ai, { to: "body" }, [
        we(Ot, { name: "sheet" }, {
          default: _t(() => [
            o.value && i.value ? (b(), C("div", {
              key: 0,
              class: "sheet-overlay",
              onClick: $e(_, ["self"])
            }, [
              p("div", oh, [
                x[0] || (x[0] = p("div", { class: "sheet-handle" }, null, -1)),
                p("div", rh, [
                  (b(!0), C(ge, null, ze(v.value, (g) => (b(), C("button", {
                    key: g.key,
                    class: Ee(["sheet-action", { danger: g.danger }]),
                    onClick: (N) => c(g.key)
                  }, [
                    p("span", ah, ee(g.icon), 1),
                    p("span", ch, ee(g.label), 1)
                  ], 10, lh))), 128))
                ]),
                p("button", {
                  class: "sheet-cancel",
                  onClick: _
                }, " 取消 ")
              ])
            ])) : ie("", !0)
          ]),
          _: 1
        })
      ]))
    ], 32));
  }
}), fh = /* @__PURE__ */ Oe(uh, [["__scopeId", "data-v-79b52932"]]), dh = { class: "reply-body" }, hh = { class: "reply-sender" }, ph = { class: "reply-content" }, mh = {
  key: 0,
  class: "type-icon"
}, gh = /* @__PURE__ */ Ie({
  __name: "ReplyPreview",
  props: {
    replyToId: {},
    messages: {}
  },
  emits: ["jumpToMessage"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = Y(() => n.messages.find((u) => u.id === n.replyToId) ?? null), o = Y(() => {
      if (!i.value)
        return "";
      const u = i.value;
      return u.identityMode === "anonymous" ? u.anonymousName ?? "匿名用户" : u.nickname ?? u.username ?? "";
    }), r = Y(() => {
      if (!i.value)
        return "";
      switch (i.value.type) {
        case "image":
          return "🖼️ ";
        case "file":
          return "📄 ";
        case "voice":
          return "🎵 ";
        case "system":
          return "📢 ";
        default:
          return "";
      }
    }), l = Y(() => {
      if (!i.value)
        return "消息已不可见";
      const u = i.value;
      if (u.type === "image")
        return "[图片]";
      if (u.type === "file")
        return "[文件]";
      if (u.type === "voice")
        return "[语音]";
      const c = u.content ?? "";
      return c.length > 200 ? `${c.slice(0, 200)}…` : c;
    });
    function a() {
      s("jumpToMessage", n.replyToId);
    }
    return (u, c) => (b(), C("div", {
      class: "reply-preview",
      onClick: a
    }, [
      c[0] || (c[0] = p("div", { class: "reply-bar" }, null, -1)),
      p("div", dh, [
        p("span", hh, ee(o.value), 1),
        p("span", ph, [
          r.value ? (b(), C("span", mh, ee(r.value), 1)) : ie("", !0),
          Rn(" " + ee(l.value), 1)
        ])
      ])
    ]));
  }
}), vh = /* @__PURE__ */ Oe(gh, [["__scopeId", "data-v-0ee7a681"]]), yh = { class: "voice-bubble" }, _h = ["aria-label"], bh = {
  key: 0,
  width: "18",
  height: "18",
  viewBox: "0 0 24 24",
  fill: "currentColor"
}, wh = {
  key: 1,
  width: "18",
  height: "18",
  viewBox: "0 0 24 24",
  fill: "currentColor"
}, Sh = ["aria-valuenow"], Ch = { class: "duration" }, Th = /* @__PURE__ */ Ie({
  __name: "VoiceBubble",
  props: {
    metadata: {}
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ L(!1), s = /* @__PURE__ */ L(0), i = /* @__PURE__ */ L(0);
    let o = null, r = null;
    function l(y) {
      const _ = Math.floor(y / 60), v = Math.floor(y % 60);
      return `${_}:${v.toString().padStart(2, "0")}`;
    }
    const a = Y(() => {
      const y = t.metadata.waveform;
      if (!y.length)
        return [];
      const _ = Math.max(...y, 1);
      return y.map((v) => Math.max(0.08, v / _));
    });
    function u() {
      o && (i.value = o.currentTime, s.value = o.duration > 0 ? o.currentTime / o.duration : 0, o.paused || (r = requestAnimationFrame(u)));
    }
    function c() {
      o || (o = new Audio(t.metadata.url), o.addEventListener("ended", () => {
        n.value = !1, s.value = 0, i.value = 0;
      }), o.addEventListener("error", () => {
        n.value = !1;
      })), n.value ? (o.pause(), n.value = !1, r !== null && (cancelAnimationFrame(r), r = null)) : o.play().then(() => {
        n.value = !0, r = requestAnimationFrame(u);
      }).catch(() => {
        n.value = !1;
      });
    }
    function d(y) {
      const v = y.currentTarget.getBoundingClientRect(), T = Math.max(0, Math.min(1, (y.clientX - v.left) / v.width));
      o && o.duration && (o.currentTime = T * o.duration, s.value = T, i.value = o.currentTime);
    }
    rt(() => {
      r !== null && cancelAnimationFrame(r), o && (o.pause(), o = null);
    });
    const m = Y(
      () => n.value ? l(i.value) : l(t.metadata.duration)
    );
    return (y, _) => (b(), C("div", yh, [
      p("button", {
        class: "play-btn",
        "aria-label": n.value ? "暂停" : "播放",
        onClick: c
      }, [
        n.value ? (b(), C("svg", wh, [..._[1] || (_[1] = [
          p("rect", {
            x: "6",
            y: "4",
            width: "4",
            height: "16"
          }, null, -1),
          p("rect", {
            x: "14",
            y: "4",
            width: "4",
            height: "16"
          }, null, -1)
        ])])) : (b(), C("svg", bh, [..._[0] || (_[0] = [
          p("path", { d: "M8 5v14l11-7z" }, null, -1)
        ])]))
      ], 8, _h),
      p("div", {
        class: "waveform",
        role: "progressbar",
        "aria-valuenow": Math.round(s.value * 100),
        "aria-valuemin": "0",
        "aria-valuemax": "100",
        onClick: d
      }, [
        (b(!0), C(ge, null, ze(a.value, (v, T) => (b(), C("div", {
          key: T,
          class: Ee(["waveform-bar", { played: T / a.value.length <= s.value }]),
          style: et({ height: `${Math.round(v * 32)}px` })
        }, null, 6))), 128))
      ], 8, Sh),
      p("span", Ch, ee(m.value), 1)
    ]));
  }
}), xh = /* @__PURE__ */ Oe(Th, [["__scopeId", "data-v-b0ee42f1"]]), kh = {
  key: 0,
  class: "system-msg"
}, Eh = { class: "system-text" }, Ah = {
  key: 0,
  class: "avatar-slot"
}, Mh = {
  key: 0,
  class: "avatar"
}, Ih = ["src", "alt"], $h = {
  key: 1,
  class: "avatar-initial"
}, Rh = {
  key: 2,
  class: "anon-badge",
  title: "匿名"
}, Ph = {
  key: 1,
  class: "avatar-placeholder"
}, Oh = { class: "bubble-area" }, Lh = {
  key: 0,
  class: "meta"
}, Bh = { class: "name" }, Nh = { class: "time" }, Dh = {
  key: 4,
  class: "text-content"
}, Fh = { class: "badges" }, Hh = {
  key: 0,
  class: "badge",
  title: "已置顶"
}, Uh = {
  key: 1,
  class: "badge",
  title: "公告"
}, jh = {
  key: 0,
  class: "time self-time"
}, Vh = /* @__PURE__ */ Ie({
  __name: "MessageBubble",
  props: {
    message: {},
    isSelf: { type: Boolean },
    showAvatar: { type: Boolean },
    allMessages: {},
    isPrivileged: { type: Boolean }
  },
  emits: ["reply", "delete", "pin", "announce", "previewImage", "jumpToMessage"],
  setup(e, { emit: t }) {
    const n = e, s = t;
    function i(_) {
      const v = new Date(_), T = /* @__PURE__ */ new Date(), x = T.getTime() - v.getTime(), g = Math.floor(x / 6e4);
      if (g < 1)
        return "刚刚";
      if (g < 60)
        return `${g}分钟前`;
      if (v.toDateString() === T.toDateString())
        return v.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: !1 });
      const E = new Date(T);
      if (E.setDate(T.getDate() - 1), v.toDateString() === E.toDateString())
        return `昨天 ${v.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: !1 })}`;
      const M = String(v.getMonth() + 1).padStart(2, "0"), V = String(v.getDate()).padStart(2, "0"), Q = v.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: !1 });
      return `${M}-${V} ${Q}`;
    }
    const o = Y(() => {
      const _ = n.message;
      return _.identityMode === "anonymous" ? _.anonymousName ?? "匿名用户" : _.nickname ?? _.username ?? "";
    }), r = Y(() => {
      const _ = n.message;
      if (_.identityMode === "anonymous") {
        const v = _.anonymousSeed ?? _.identityId;
        return `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(v)}`;
      }
      return _.avatar ?? null;
    }), l = Y(() => o.value?.charAt(0) ?? "?"), a = Y(() => n.message.identityMode === "anonymous"), u = Y(() => i(n.message.createdAt)), c = Y(() => n.message.type !== "image" || !n.message.metadata ? null : n.message.metadata), d = Y(() => n.message.type !== "file" || !n.message.metadata ? null : n.message.metadata), m = Y(() => n.message.type !== "voice" || !n.message.metadata ? null : n.message.metadata);
    function y() {
      n.message.content && navigator.clipboard.writeText(n.message.content).catch(() => {
      });
    }
    return (_, v) => e.message.type === "system" ? (b(), C("div", kh, [
      p("span", Eh, ee(e.message.content), 1)
    ])) : (b(), C("div", {
      key: 1,
      class: Ee(["message-row", { self: e.isSelf, other: !e.isSelf }])
    }, [
      e.isSelf ? ie("", !0) : (b(), C("div", Ah, [
        e.showAvatar ? (b(), C("div", Mh, [
          r.value ? (b(), C("img", {
            key: 0,
            src: r.value,
            alt: o.value,
            class: "avatar-img"
          }, null, 8, Ih)) : (b(), C("span", $h, ee(l.value), 1)),
          a.value ? (b(), C("div", Rh, [...v[6] || (v[6] = [
            p("svg", {
              width: "10",
              height: "10",
              viewBox: "0 0 24 24",
              fill: "currentColor"
            }, [
              p("path", { d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" })
            ], -1)
          ])])) : ie("", !0)
        ])) : (b(), C("div", Ph))
      ])),
      p("div", Oh, [
        e.showAvatar && !e.isSelf ? (b(), C("div", Lh, [
          p("span", Bh, ee(o.value), 1),
          p("span", Nh, ee(u.value), 1)
        ])) : ie("", !0),
        p("div", {
          class: Ee(["bubble-wrapper", { self: e.isSelf }])
        }, [
          p("div", {
            class: Ee(["bubble", { self: e.isSelf, pinned: e.message.isPinned }])
          }, [
            e.message.replyToId ? (b(), Ne(vh, {
              key: 0,
              "reply-to-id": e.message.replyToId,
              messages: e.allMessages,
              onJumpToMessage: v[0] || (v[0] = (T) => s("jumpToMessage", T))
            }, null, 8, ["reply-to-id", "messages"])) : ie("", !0),
            e.message.type === "image" && c.value ? (b(), Ne(nh, {
              key: 1,
              metadata: c.value,
              content: e.message.content,
              onPreview: v[1] || (v[1] = (T) => s("previewImage", T))
            }, null, 8, ["metadata", "content"])) : e.message.type === "file" && d.value ? (b(), Ne(Gd, {
              key: 2,
              metadata: d.value
            }, null, 8, ["metadata"])) : e.message.type === "voice" && m.value ? (b(), Ne(xh, {
              key: 3,
              metadata: m.value
            }, null, 8, ["metadata"])) : e.message.type === "text" ? (b(), C("p", Dh, ee(e.message.content), 1)) : ie("", !0),
            p("div", Fh, [
              e.message.isPinned ? (b(), C("span", Hh, "📌")) : ie("", !0),
              e.message.isAnnouncement ? (b(), C("span", Uh, "📢")) : ie("", !0)
            ])
          ], 2),
          e.isSelf ? (b(), C("span", jh, ee(u.value), 1)) : ie("", !0),
          we(fh, {
            message: e.message,
            "is-self": e.isSelf,
            "is-privileged": e.isPrivileged ?? !1,
            onReply: v[2] || (v[2] = (T) => s("reply", e.message)),
            onCopy: y,
            onPin: v[3] || (v[3] = (T) => s("pin", e.message)),
            onAnnounce: v[4] || (v[4] = (T) => s("announce", e.message)),
            onDelete: v[5] || (v[5] = (T) => s("delete", e.message))
          }, null, 8, ["message", "is-self", "is-privileged"])
        ], 2)
      ])
    ], 2));
  }
}), qh = /* @__PURE__ */ Oe(Vh, [["__scopeId", "data-v-e87bcafb"]]), Wh = /* @__PURE__ */ Ie({
  __name: "NewMessageBubble",
  props: {
    count: {},
    visible: { type: Boolean }
  },
  emits: ["click"],
  setup(e, { emit: t }) {
    const n = e, s = t;
    let i = null;
    function o() {
      i !== null && (clearTimeout(i), i = null);
    }
    return Pe(() => n.count, () => {
      n.visible && (o(), i = setTimeout(() => {
        s("click");
      }, 5e3));
    }), Pe(() => n.visible, (r) => {
      r || o();
    }), rt(o), (r, l) => (b(), Ne(Ot, { name: "new-msg-bubble" }, {
      default: _t(() => [
        e.visible && e.count > 0 ? (b(), C("button", {
          key: 0,
          class: "new-msg-bubble",
          type: "button",
          onClick: l[0] || (l[0] = (a) => s("click"))
        }, [
          l[1] || (l[1] = p("svg", {
            class: "arrow-icon",
            width: "12",
            height: "12",
            viewBox: "0 0 24 24",
            fill: "currentColor"
          }, [
            p("path", { d: "M7 10L12 15L17 10H7Z" })
          ], -1)),
          p("span", null, ee(e.count > 99 ? "99+" : e.count) + " 条新消息", 1)
        ])) : ie("", !0)
      ]),
      _: 1
    }));
  }
}), Kh = /* @__PURE__ */ Oe(Wh, [["__scopeId", "data-v-f87686bd"]]), zh = {
  class: "unread-divider",
  role: "separator",
  "aria-label": "以下是未读消息"
}, Yh = /* @__PURE__ */ Ie({
  __name: "UnreadDivider",
  setup(e) {
    return (t, n) => (b(), C("div", zh, [...n[0] || (n[0] = [
      p("div", { class: "divider-line" }, null, -1),
      p("span", { class: "divider-label" }, "以下是未读消息", -1),
      p("div", { class: "divider-line" }, null, -1)
    ])]));
  }
}), Jh = /* @__PURE__ */ Oe(Yh, [["__scopeId", "data-v-839b57d4"]]), Xh = { class: "message-list-wrapper" }, Gh = { class: "load-more-area" }, Qh = {
  key: 0,
  class: "loading-spinner"
}, Zh = {
  key: 1,
  class: "no-more-text"
}, ep = {
  key: 2,
  class: "load-more-hint"
}, tp = {
  key: 1,
  class: "time-divider"
}, np = { class: "time-divider-text" }, sp = ["data-msg-id"], ip = 300 * 1e3, op = /* @__PURE__ */ Ie({
  __name: "MessageList",
  props: {
    messages: {},
    currentUserId: {},
    isLoadingHistory: { type: Boolean },
    hasMoreHistory: { type: Boolean }
  },
  emits: ["loadMore", "reply", "delete", "pin", "announce", "previewImage", "markRead"],
  setup(e, { expose: t, emit: n }) {
    const s = e, i = n, o = Oi(), r = /* @__PURE__ */ L(null), l = Y(() => s.messages), {
      visibleRange: a,
      totalHeight: u,
      offsetY: c,
      isAtBottom: d,
      isLoadingMore: m,
      scrollToBottom: y,
      scrollToMessage: _,
      onItemRendered: v
    } = Wd({
      containerRef: r,
      items: l,
      onLoadMore: async () => {
        i("loadMore");
      }
    }), T = Y(() => {
      const { start: H, end: S } = a.value, J = [];
      for (let ae = H; ae < S && ae < s.messages.length; ae++) {
        const ce = s.messages[ae];
        ce && J.push({ msg: ce, idx: ae });
      }
      return J;
    }), x = /* @__PURE__ */ L(null);
    Pe(
      () => o.unreadCount,
      (H) => {
        if (H > 0 && x.value === null) {
          const S = s.messages.length - H;
          S > 0 && (x.value = S);
        }
        H === 0 && (x.value = null);
      },
      { immediate: !0 }
    );
    const g = /* @__PURE__ */ L(0), N = Y(() => !d.value && g.value > 0);
    Pe(
      () => s.messages.length,
      (H, S) => {
        H > S && !d.value && (g.value += H - S), d.value && (g.value = 0);
      }
    ), Pe(d, (H) => {
      H && (g.value = 0);
    });
    function E() {
      y(!0), g.value = 0;
    }
    function M(H) {
      if (H === 0)
        return !1;
      const S = s.messages[H - 1], J = s.messages[H];
      if (!S || !J)
        return !1;
      const ae = new Date(S.createdAt).getTime();
      return new Date(J.createdAt).getTime() - ae > ip;
    }
    function V(H) {
      const S = new Date(H), J = /* @__PURE__ */ new Date();
      if (S.toDateString() === J.toDateString())
        return `今天 ${S.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: !1 })}`;
      const ce = new Date(J);
      return ce.setDate(J.getDate() - 1), S.toDateString() === ce.toDateString() ? `昨天 ${S.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: !1 })}` : S.toLocaleDateString("zh-CN", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: !1 });
    }
    function Q(H) {
      const S = s.messages[H];
      if (!S)
        return !1;
      if (H === 0)
        return !0;
      const J = s.messages[H - 1];
      if (!J || J.identityId !== S.identityId)
        return !0;
      const ae = new Date(J.createdAt).getTime();
      return new Date(S.createdAt).getTime() - ae > 120 * 1e3;
    }
    function U(H, S) {
      return H.length !== S.length ? H.length - S.length : H < S ? -1 : H > S ? 1 : 0;
    }
    let A = null;
    function Z(H, S) {
      v(H, S), !H.startsWith("temp_") && (A === null || U(H, A) > 0) && (A = H, i("markRead", H));
    }
    return t({ scrollToMessage: _, scrollToBottom: y }), (H, S) => (b(), C("div", Xh, [
      p("div", {
        ref_key: "containerRef",
        ref: r,
        class: "message-list"
      }, [
        p("div", Gh, [
          e.isLoadingHistory || G(m) ? (b(), C("div", Qh, [...S[6] || (S[6] = [
            p("span", { class: "spinner" }, null, -1),
            p("span", { class: "loading-text" }, "加载历史记录...", -1)
          ])])) : !e.hasMoreHistory && e.messages.length > 0 ? (b(), C("div", Zh, " 没有更多消息了 ")) : e.hasMoreHistory && !e.isLoadingHistory && !G(m) ? (b(), C("div", ep, [
            p("button", {
              class: "load-more-btn",
              type: "button",
              onClick: S[0] || (S[0] = (J) => i("loadMore"))
            }, " 加载更多 ")
          ])) : ie("", !0)
        ]),
        p("div", {
          class: "virtual-spacer",
          style: et({ height: `${G(u)}px`, position: "relative" })
        }, [
          p("div", {
            class: "virtual-items",
            style: et({ transform: `translateY(${G(c)}px)` })
          }, [
            (b(!0), C(ge, null, ze(T.value, ({ msg: J, idx: ae }) => (b(), C(ge, {
              key: J.id
            }, [
              x.value !== null && ae === x.value ? (b(), Ne(Jh, { key: 0 })) : ie("", !0),
              M(ae) ? (b(), C("div", tp, [
                S[7] || (S[7] = p("div", { class: "time-divider-line" }, null, -1)),
                p("span", np, ee(V(J.createdAt)), 1),
                S[8] || (S[8] = p("div", { class: "time-divider-line" }, null, -1))
              ])) : ie("", !0),
              p("div", {
                ref_for: !0,
                ref: (ce) => {
                  ce && Z(J.id, ce);
                },
                "data-msg-id": J.id
              }, [
                we(qh, {
                  message: J,
                  "is-self": G(o).isOwnMessage(J),
                  "show-avatar": Q(ae),
                  "all-messages": e.messages,
                  "is-privileged": G(o).isPrivileged,
                  onReply: S[1] || (S[1] = (ce) => i("reply", ce)),
                  onDelete: S[2] || (S[2] = (ce) => i("delete", ce.id)),
                  onPin: S[3] || (S[3] = (ce) => i("pin", ce.id, !ce.isPinned)),
                  onAnnounce: S[4] || (S[4] = (ce) => i("announce", ce.id, !ce.isAnnouncement)),
                  onPreviewImage: S[5] || (S[5] = (ce) => i("previewImage", ce)),
                  onJumpToMessage: G(_)
                }, null, 8, ["message", "is-self", "show-avatar", "all-messages", "is-privileged", "onJumpToMessage"])
              ], 8, sp)
            ], 64))), 128))
          ], 4)
        ], 4)
      ], 512),
      we(Kh, {
        count: g.value,
        visible: N.value,
        onClick: E
      }, null, 8, ["count", "visible"])
    ]));
  }
}), rp = /* @__PURE__ */ Oe(op, [["__scopeId", "data-v-4002bb5b"]]), lp = { class: "pinned-panel" }, ap = { class: "pinned-header" }, cp = { class: "pinned-count" }, up = { class: "pinned-body" }, fp = {
  key: 0,
  class: "empty-state"
}, dp = { class: "pin-card-header" }, hp = { class: "pin-sender" }, pp = { class: "pin-avatar" }, mp = ["src", "alt"], gp = {
  key: 1,
  class: "avatar-mask"
}, vp = { class: "pin-name" }, yp = { class: "pin-time" }, _p = { class: "pin-content" }, bp = { class: "pin-actions" }, wp = ["onClick"], Sp = ["onClick"], Cp = /* @__PURE__ */ Ie({
  __name: "PinnedPanel",
  props: {
    messages: {},
    visible: { type: Boolean },
    isPrivileged: { type: Boolean }
  },
  emits: ["close", "jumpToMessage", "unpin"],
  setup(e, { emit: t }) {
    const n = t;
    function s(r) {
      const l = new Date(r), a = /* @__PURE__ */ new Date();
      return l.toDateString() === a.toDateString() ? l.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: !1 }) : l.toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" });
    }
    function i(r) {
      return r.identityMode === "anonymous" ? r.anonymousName ?? "匿名用户" : r.nickname ?? r.username ?? "";
    }
    function o(r) {
      n("jumpToMessage", r), n("close");
    }
    return (r, l) => (b(), Ne(Ot, { name: "pinned-slide" }, {
      default: _t(() => [
        e.visible ? (b(), C("div", {
          key: 0,
          class: "pinned-overlay",
          onClick: l[1] || (l[1] = $e((a) => n("close"), ["self"]))
        }, [
          p("div", lp, [
            p("div", ap, [
              l[2] || (l[2] = p("span", { class: "pinned-title" }, "📌 置顶消息", -1)),
              p("span", cp, ee(e.messages.length), 1),
              p("button", {
                class: "close-btn",
                onClick: l[0] || (l[0] = (a) => n("close"))
              }, " ✕ ")
            ]),
            p("div", up, [
              e.messages.length === 0 ? (b(), C("div", fp, " 暂无置顶消息 ")) : ie("", !0),
              (b(!0), C(ge, null, ze(e.messages, (a) => (b(), C("div", {
                key: a.id,
                class: "pin-card"
              }, [
                p("div", dp, [
                  p("div", hp, [
                    p("div", pp, [
                      a.identityMode === "public" && a.avatar ? (b(), C("img", {
                        key: 0,
                        src: a.avatar,
                        alt: a.username,
                        class: "avatar-img"
                      }, null, 8, mp)) : (b(), C("span", gp, "🎭"))
                    ]),
                    p("span", vp, ee(i(a)), 1)
                  ]),
                  p("span", yp, ee(s(a.createdAt)), 1)
                ]),
                p("p", _p, ee(a.content), 1),
                p("div", bp, [
                  p("button", {
                    class: "action-btn jump-btn",
                    onClick: (u) => o(a.id)
                  }, " 跳转 ", 8, wp),
                  e.isPrivileged ? (b(), C("button", {
                    key: 0,
                    class: "action-btn unpin-btn",
                    onClick: (u) => n("unpin", a.id)
                  }, " 取消置顶 ", 8, Sp)) : ie("", !0)
                ])
              ]))), 128))
            ])
          ])
        ])) : ie("", !0)
      ]),
      _: 1
    }));
  }
}), Tp = /* @__PURE__ */ Oe(Cp, [["__scopeId", "data-v-34c9a515"]]), xp = /[.*+?^${}()|[\]\\]/g, Kn = 20;
function kp(e) {
  const { channelId: t, api: n } = e, s = /* @__PURE__ */ L(""), i = /* @__PURE__ */ L([]), o = /* @__PURE__ */ L(!1), r = /* @__PURE__ */ L(!1);
  let l = null;
  function a() {
    s.value = "", i.value = [], o.value = !1, r.value = !1, l && (clearTimeout(l), l = null);
  }
  async function u() {
    const m = t.value, y = s.value.trim();
    if (!m || !y) {
      i.value = [], r.value = !1;
      return;
    }
    o.value = !0;
    try {
      const _ = await n.searchMessages(m, y, void 0, Kn);
      i.value = _.data, r.value = _.data.length === Kn;
    } finally {
      o.value = !1;
    }
  }
  async function c() {
    const m = t.value, y = s.value.trim();
    if (!m || !y || !r.value || o.value)
      return;
    const _ = i.value.at(-1);
    if (_) {
      o.value = !0;
      try {
        const v = await n.searchMessages(m, y, _.id, Kn);
        i.value = [...i.value, ...v.data], r.value = v.data.length === Kn;
      } finally {
        o.value = !1;
      }
    }
  }
  function d(m, y) {
    if (!y.trim())
      return m;
    const _ = y.replace(xp, "\\$&"), v = new RegExp(`(${_})`, "gi");
    return m.replace(v, "<mark>$1</mark>");
  }
  return Pe(s, () => {
    i.value = [], r.value = !1, l && clearTimeout(l), l = setTimeout(() => {
      u();
    }, 300);
  }), { query: s, results: i, isSearching: o, hasMore: r, search: u, loadMore: c, reset: a, highlightText: d };
}
const Ep = { class: "search-panel" }, Ap = { class: "search-header" }, Mp = { class: "search-input-wrap" }, Ip = { class: "search-body" }, $p = {
  key: 0,
  class: "hint-state"
}, Rp = {
  key: 2,
  class: "hint-state"
}, Pp = ["onClick"], Op = { class: "result-sender" }, Lp = { class: "result-avatar" }, Bp = ["src", "alt"], Np = {
  key: 1,
  class: "avatar-mask"
}, Dp = { class: "result-name" }, Fp = { class: "result-time" }, Hp = ["innerHTML"], Up = ["disabled"], jp = /* @__PURE__ */ Ie({
  __name: "SearchPanel",
  props: {
    channelId: {},
    visible: { type: Boolean },
    api: {}
  },
  emits: ["close", "jumpToMessage"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = Y(() => n.channelId || null), { query: o, results: r, isSearching: l, hasMore: a, loadMore: u, reset: c, highlightText: d } = kp({
      channelId: i,
      api: n.api
    }), m = /* @__PURE__ */ L(null);
    Pe(() => n.visible, (T) => {
      T ? setTimeout(() => m.value?.focus(), 100) : c();
    });
    function y(T) {
      s("jumpToMessage", T), s("close");
    }
    function _(T) {
      const x = new Date(T), g = /* @__PURE__ */ new Date();
      return x.toDateString() === g.toDateString() ? x.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: !1 }) : x.toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" });
    }
    function v(T) {
      return T.identityMode === "anonymous" ? T.anonymousName ?? "匿名用户" : T.nickname ?? T.username ?? "";
    }
    return (T, x) => (b(), Ne(Ot, { name: "search-slide" }, {
      default: _t(() => [
        e.visible ? (b(), C("div", {
          key: 0,
          class: "search-overlay",
          onClick: x[4] || (x[4] = $e((g) => s("close"), ["self"]))
        }, [
          p("div", Ep, [
            p("div", Ap, [
              x[5] || (x[5] = p("span", { class: "search-title" }, "搜索消息", -1)),
              p("button", {
                class: "close-btn",
                onClick: x[0] || (x[0] = (g) => s("close"))
              }, " ✕ ")
            ]),
            p("div", Mp, [
              x[6] || (x[6] = p("span", { class: "search-icon" }, "🔍", -1)),
              _s(p("input", {
                ref_key: "inputRef",
                ref: m,
                "onUpdate:modelValue": x[1] || (x[1] = (g) => /* @__PURE__ */ Ae(o) ? o.value = g : null),
                class: "search-input",
                type: "text",
                placeholder: "输入关键词搜索聊天记录"
              }, null, 512), [
                [sl, G(o)]
              ]),
              G(o) ? (b(), C("button", {
                key: 0,
                class: "clear-btn",
                onClick: x[2] || (x[2] = (g) => o.value = "")
              }, " ✕ ")) : ie("", !0)
            ]),
            p("div", Ip, [
              G(o).trim() ? G(l) && G(r).length === 0 ? (b(), C(ge, { key: 1 }, ze(4, (g) => p("div", {
                key: g,
                class: "skeleton-card"
              }, [...x[7] || (x[7] = [
                p("div", { class: "skeleton-avatar" }, null, -1),
                p("div", { class: "skeleton-content" }, [
                  p("div", { class: "skeleton-line short" }),
                  p("div", { class: "skeleton-line" })
                ], -1)
              ])])), 64)) : !G(l) && G(o).trim() && G(r).length === 0 ? (b(), C("div", Rp, " 未找到相关消息 ")) : (b(), C(ge, { key: 3 }, [
                (b(!0), C(ge, null, ze(G(r), (g) => (b(), C("div", {
                  key: g.id,
                  class: "result-card",
                  onClick: (N) => y(g.id)
                }, [
                  p("div", Op, [
                    p("div", Lp, [
                      g.identityMode === "public" && g.avatar ? (b(), C("img", {
                        key: 0,
                        src: g.avatar,
                        alt: g.username,
                        class: "avatar-img"
                      }, null, 8, Bp)) : (b(), C("span", Np, "🎭"))
                    ]),
                    p("span", Dp, ee(v(g)), 1),
                    p("span", Fp, ee(_(g.createdAt)), 1)
                  ]),
                  p("p", {
                    class: "result-content",
                    innerHTML: G(d)(g.content ?? "", G(o))
                  }, null, 8, Hp)
                ], 8, Pp))), 128)),
                G(a) ? (b(), C("button", {
                  key: 0,
                  class: "load-more-btn",
                  disabled: G(l),
                  onClick: x[3] || (x[3] = (g) => G(u)())
                }, ee(G(l) ? "加载中..." : "加载更多"), 9, Up)) : ie("", !0)
              ], 64)) : (b(), C("div", $p, " 输入关键词搜索聊天记录 "))
            ])
          ])
        ])) : ie("", !0)
      ]),
      _: 1
    }));
  }
}), Vp = /* @__PURE__ */ Oe(jp, [["__scopeId", "data-v-7a423230"]]), qp = { class: "chat-room" }, Wp = { class: "chat-header" }, Kp = { class: "header-left" }, zp = { class: "circle-icon" }, Yp = { class: "circle-initial" }, Jp = { class: "header-info" }, Xp = { class: "circle-name" }, Gp = { class: "online-badge" }, Qp = { class: "online-count" }, Zp = { class: "header-right" }, em = {
  key: 0,
  class: "reconnecting-badge"
}, tm = {
  key: 0,
  class: "pin-badge"
}, nm = { class: "chat-body" }, sm = { class: "chat-main" }, im = { class: "input-section" }, om = { class: "identity-row" }, rm = /* @__PURE__ */ Ie({
  __name: "ChatRoom",
  setup(e) {
    const t = It("circleSlug"), n = It("gatewayUrl"), s = It("chatUrl"), i = Y(() => {
      const f = t;
      return typeof f == "object" && "value" in f ? f.value : f;
    }), o = Y(() => {
      const f = n;
      return typeof f == "object" && "value" in f ? f.value : f;
    }), r = Y(() => {
      const f = s;
      return typeof f == "object" && "value" in f ? f.value : f;
    }), l = Oi(), a = Y(() => iu(o.value)), u = nf(r.value), c = lu(u, a.value), d = Y(() => l.channelId), { currentIdentity: m, showSelector: y, selectInitialMode: _, switchMode: v } = ou({
      channelId: d,
      api: a.value
    });
    Pe(() => l.identity, (f) => {
      f && !m.value && (m.value = f);
    });
    async function T() {
      await v(), m.value && (l.identity = m.value, l.userIdentityIds.includes(m.value.id) || l.userIdentityIds.push(m.value.id));
    }
    const x = Y(() => m.value ?? l.identity), g = /* @__PURE__ */ L(!1), N = /* @__PURE__ */ L(!1), E = /* @__PURE__ */ L(!1), M = /* @__PURE__ */ L(null), V = Y(() => l.messages), { isOpen: Q, currentIndex: U, images: A, open: Z, close: H } = ru(V);
    function S(f) {
      const h = l.messages.find((w) => w.type === "image" && w.metadata && w.metadata.url === f);
      h && Z(h.id);
    }
    function J(f) {
      U.value = f;
    }
    const ae = Y(() => l.circleName ?? l.circleSlug ?? i.value), ce = Y(() => {
      const f = ae.value;
      return f ? f.charAt(0).toUpperCase() : "?";
    }), he = Y(() => x.value?.mode === "anonymous" ? x.value.anonymousName ?? "匿名用户" : l.userNickname ?? l.userId ?? ""), O = Y(() => l.userAvatar ?? null), X = Y(() => !u.connected.value && !!l.channelId), k = /* @__PURE__ */ L(null), D = /* @__PURE__ */ L(!1);
    Ut(() => {
      u.connect(), c.setupSocketListeners();
      const f = () => {
        u.connected.value && i.value && !l.channelId && !D.value && (D.value = !0, u.joinChannel(i.value));
      };
      u.on("channel_joined", () => {
        D.value = !1, Gt(() => {
          requestAnimationFrame(() => {
            M.value?.scrollToBottom(!1);
          });
        });
      }), u.on("error", () => {
        D.value = !1;
      }), f();
      const h = setInterval(() => {
        if (l.channelId) {
          clearInterval(h);
          return;
        }
        f();
      }, 1e3);
      u.on("connect", () => {
        D.value = !1, f();
      }), k.value = h;
    }), rt(() => {
      k.value !== null && (clearInterval(k.value), k.value = null), c.teardownSocketListeners(), l.channelId && u.leaveChannel(l.channelId), u.disconnect(), l.reset();
    });
    const oe = /* @__PURE__ */ L(null);
    function B(f) {
      oe.value?.setReplyTo(f);
    }
    function q(f) {
      c.deleteMessage(f);
    }
    function te(f, h) {
      c.pinMessage(f, h);
    }
    function ve(f, h) {
      c.announceMessage(f, h);
    }
    function Le(f) {
      c.markRead(f);
    }
    function z() {
      c.loadHistory();
    }
    function ne(f) {
      const h = f.type;
      c.sendMessage(h, f.content ?? null, f.replyToId, f.metadata), Gt(() => M.value?.scrollToBottom(!1));
    }
    function Ce(f) {
      M.value?.scrollToMessage(f), g.value = !1, N.value = !1;
    }
    function Se(f) {
      c.pinMessage(f, !1);
    }
    const wt = Y(() => ({
      searchMessages: async (f, h, w, P) => ({ data: await a.value.searchMessages(f, { q: h, before: w, limit: P }) })
    }));
    return (f, h) => (b(), C("div", qp, [
      p("header", Wp, [
        p("div", Kp, [
          p("div", zp, [
            p("span", Yp, ee(ce.value), 1)
          ]),
          p("div", Jp, [
            p("span", Xp, ee(ae.value), 1),
            p("div", Gp, [
              h[7] || (h[7] = p("span", { class: "online-dot" }, null, -1)),
              p("span", Qp, ee(G(l).onlineCount) + " 在线", 1)
            ])
          ])
        ]),
        p("div", Zp, [
          X.value ? (b(), C("div", em, [...h[8] || (h[8] = [
            p("span", { class: "reconnect-dot" }, null, -1),
            p("span", { class: "reconnect-text" }, "重连中", -1)
          ])])) : ie("", !0),
          p("button", {
            class: Ee(["header-btn", { "header-btn--active": N.value }]),
            type: "button",
            title: "搜索消息",
            onClick: h[0] || (h[0] = (w) => {
              N.value = !N.value, g.value = !1;
            })
          }, [...h[9] || (h[9] = [
            p("svg", {
              width: "16",
              height: "16",
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              "stroke-width": "2",
              "stroke-linecap": "round",
              "stroke-linejoin": "round"
            }, [
              p("circle", {
                cx: "11",
                cy: "11",
                r: "8"
              }),
              p("path", { d: "M21 21l-4.35-4.35" })
            ], -1)
          ])], 2),
          p("button", {
            class: Ee(["header-btn", { "header-btn--active": g.value }]),
            type: "button",
            title: "置顶消息",
            onClick: h[1] || (h[1] = (w) => {
              g.value = !g.value, N.value = !1;
            })
          }, [
            h[10] || (h[10] = p("svg", {
              width: "16",
              height: "16",
              viewBox: "0 0 24 24",
              fill: "currentColor"
            }, [
              p("path", { d: "M16 12V4a1 1 0 00-1-1H9a1 1 0 00-1 1v8l-2 4h12l-2-4zM12 22a2 2 0 002-2h-4a2 2 0 002 2z" })
            ], -1)),
            G(l).pinnedMessages.length > 0 ? (b(), C("span", tm, ee(G(l).pinnedMessages.length), 1)) : ie("", !0)
          ], 2),
          p("button", {
            class: Ee(["header-btn header-btn--members", { "header-btn--active": E.value }]),
            type: "button",
            title: "在线成员",
            onClick: h[2] || (h[2] = (w) => E.value = !E.value)
          }, [...h[11] || (h[11] = [
            p("svg", {
              width: "16",
              height: "16",
              viewBox: "0 0 24 24",
              fill: "currentColor"
            }, [
              p("path", { d: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" })
            ], -1)
          ])], 2)
        ])
      ]),
      p("div", nm, [
        p("div", sm, [
          G(l).announcements.length > 0 ? (b(), Ne(df, {
            key: 0,
            announcements: G(l).announcements,
            onJumpToMessage: Ce
          }, null, 8, ["announcements"])) : ie("", !0),
          we(rp, {
            ref_key: "messageListRef",
            ref: M,
            messages: G(l).messages,
            "current-user-id": G(l).userId ?? "",
            "is-loading-history": G(l).isLoadingHistory,
            "has-more-history": G(l).hasMoreHistory,
            onLoadMore: z,
            onReply: B,
            onDelete: q,
            onPin: te,
            onAnnounce: ve,
            onPreviewImage: S,
            onMarkRead: Le
          }, null, 8, ["messages", "current-user-id", "is-loading-history", "has-more-history"]),
          p("div", im, [
            p("div", om, [
              we(Mf, {
                identity: x.value,
                "show-selector": G(y),
                username: he.value,
                avatar: O.value,
                onSelectMode: G(_),
                onSwitchMode: T,
                onCloseSelector: h[3] || (h[3] = (w) => y.value = !1)
              }, null, 8, ["identity", "show-selector", "username", "avatar", "onSelectMode"])
            ]),
            we(Md, {
              ref_key: "inputBarRef",
              ref: oe,
              "channel-id": G(l).channelId ?? "",
              disabled: !G(l).channelId || !x.value,
              onSend: ne
            }, null, 8, ["channel-id", "disabled"])
          ])
        ]),
        we(Vd, {
          "online-count": G(l).onlineCount,
          expanded: E.value,
          onToggle: h[4] || (h[4] = (w) => E.value = !E.value)
        }, null, 8, ["online-count", "expanded"])
      ]),
      we(Tp, {
        messages: G(l).pinnedMessages,
        visible: g.value,
        "is-privileged": G(l).isPrivileged,
        onClose: h[5] || (h[5] = (w) => g.value = !1),
        onJumpToMessage: Ce,
        onUnpin: Se
      }, null, 8, ["messages", "visible", "is-privileged"]),
      G(l).channelId ? (b(), Ne(Vp, {
        key: 0,
        "channel-id": G(l).channelId,
        visible: N.value,
        api: wt.value,
        onClose: h[6] || (h[6] = (w) => N.value = !1),
        onJumpToMessage: Ce
      }, null, 8, ["channel-id", "visible", "api"])) : ie("", !0),
      G(Q) ? (b(), Ne(Bd, {
        key: 1,
        images: G(A),
        "current-index": G(U),
        visible: G(Q),
        onClose: G(H),
        "onUpdate:currentIndex": J
      }, null, 8, ["images", "current-index", "visible", "onClose"])) : ie("", !0)
    ]));
  }
}), lm = /* @__PURE__ */ Oe(rm, [["__scopeId", "data-v-600af2fb"]]), am = ["data-theme"], cm = {
  key: 0,
  class: "empty-state"
}, um = /* @__PURE__ */ Ie({
  __name: "App",
  props: {
    circleSlug: { default: "" },
    gatewayUrl: { default: "" },
    chatUrl: { default: "" },
    theme: { default: "light" },
    locale: { default: "zh-CN" }
  },
  setup(e) {
    const t = e, n = Y(() => t.circleSlug ? t.circleSlug : new URLSearchParams(window.location.search).get("circle") ?? ""), s = Y(() => t.gatewayUrl ? t.gatewayUrl : window.location.origin), i = Y(() => t.chatUrl ? t.chatUrl : window.location.origin), o = /* @__PURE__ */ L(t.theme), r = /* @__PURE__ */ L(t.locale);
    return nn("circleSlug", n), nn("gatewayUrl", s), nn("chatUrl", i), nn("theme", o), nn("locale", r), (l, a) => (b(), C("div", {
      class: "gj-chat-app",
      "data-theme": o.value
    }, [
      n.value ? (b(), Ne(lm, {
        key: 1,
        class: "h-full"
      })) : (b(), C("div", cm, " 请指定圈子 "))
    ], 8, am));
  }
}), fm = /\/[^/]*$/;
class dm extends HTMLElement {
  _app = null;
  _mountPoint = null;
  _shadow = null;
  static get observedAttributes() {
    return ["circle-slug", "gateway-url", "chat-url", "theme", "locale"];
  }
  connectedCallback() {
    this._shadow || (this._shadow = this.attachShadow({ mode: "open" })), this._mountApp();
  }
  disconnectedCallback() {
    this._app?.unmount(), this._app = null, this._mountPoint = null;
  }
  attributeChangedCallback(t, n, s) {
    n !== s && this._app && this._shadow && (this._app.unmount(), this._app = null, this._mountPoint = null, this._shadow.innerHTML = "", this._mountApp());
  }
  _mountApp() {
    const t = this._shadow, n = document.createElement("link");
    n.rel = "stylesheet";
    const s = document.querySelector('script[src*="gj-chat"]'), i = s?.src?.split("?")[0] ?? "", o = i ? i.replace(fm, "") : "/js", r = s?.src?.split("?")[1] ?? "";
    n.href = `${o}/gj-chat.css${r ? `?${r}` : ""}`, t.appendChild(n), this._mountPoint = document.createElement("div"), this._mountPoint.style.width = "100%", this._mountPoint.style.height = "100%", t.appendChild(this._mountPoint);
    const l = () => {
      this._mountPoint && (this._app = Yc(um, {
        circleSlug: this.getAttribute("circle-slug") ?? "",
        gatewayUrl: this.getAttribute("gateway-url") ?? "",
        chatUrl: this.getAttribute("chat-url") ?? "",
        theme: this.getAttribute("theme") ?? "light",
        locale: this.getAttribute("locale") ?? "zh-CN"
      }), this._app.use(Gc()), this._app.mount(this._mountPoint));
    };
    n.sheet ? l() : (n.onload = l, n.onerror = l);
  }
}
customElements.get("gj-chat") || customElements.define("gj-chat", dm);
export {
  dm as GjChatElement
};
