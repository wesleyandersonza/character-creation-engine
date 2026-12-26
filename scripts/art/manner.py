"""How our game paints people with the Scriptorium skill. The skill builds a sleeve from separate pieces; here every arm is
one form: one shape, one coat of paint, one line around it. It grows out of the shoulder, so that no joint shows."""
import os, sys
HOME = os.environ.get('SCRIPTORIUM', '/home/user/medieval-manuscript-artwork-tool/scriptorium/scripts')
sys.path.insert(0, HOME)
import numpy as np, cv2
from scriptorium import figures as F
from scriptorium.kit import Kit, MATERIALS, curve, poly, smooth, circle
from scriptorium.geom import spline, resample, arclen, normals, ribbon

unit = lambda v: v / max(np.hypot(*v), 1e-6)


def joined(k, shapes):
    """the mask of several shapes as one form"""
    ms = [m for m in (k.mask(s) for s in shapes) if m is not None]
    if not ms:
        return None                                                     # all of it lies outside the page
    x0, y0 = min(m[1] for m in ms), min(m[2] for m in ms)
    x1, y1 = max(m[1] + m[0].shape[1] for m in ms), max(m[2] + m[0].shape[0] for m in ms)
    M = np.zeros((y1 - y0, x1 - x0), np.float32)
    for m, x, y in ms:
        w = np.s_[y - y0:y - y0 + m.shape[0], x - x0:x - x0 + m.shape[1]]
        M[w] = np.maximum(M[w], m)
    return M, x0, y0


def form(k, m, mat, root=None, r=6.0, over=None, ink='ink', w=1.05, lo=.8, width=3.4):
    """Paint one form. Around its root it has no line and no shade, so it runs into what lies under it."""
    if m is None or m[0].max() < .3:
        return m
    p = k.p
    M, x, y = m
    k.reserve(m)
    if mat in MATERIALS:
        pig, ld, dark, a, b, how = MATERIALS[mat]
    else:
        pig, ld, dark, how = mat, 1.0, F.pig2(mat), 'plain'
        a = .13 if mat in ('verdigris', 'murrey', 'sap', 'slate', 'grey') else .2
        b = 0 if mat == 'sable' else .16
    p.wash(m, pig, load=ld, streak=.10, mottle=.2)
    free = np.ones_like(M)
    if root is not None:
        c = (k.T(np.array([root], float))[0] * p.pp) - [x, y]
        yy, xx = np.mgrid[0:M.shape[0], 0:M.shape[1]]
        free = np.clip((np.hypot(xx - c[0], yy - c[1]) / (r * k.s * p.pp) - .75) / .7, 0, 1).astype(np.float32)
    q = max(1.5, width * k.s * p.pp * .5)
    B = cv2.GaussianBlur(M, (0, 0), q * .6)
    j = int(max(1, q * .7))
    U, D = np.roll(np.roll(B, -j, 0), -j, 1), np.roll(np.roll(B, j, 0), j, 1)
    fn = p.fine[y:y + M.shape[0], x:x + M.shape[1]]
    if dark and a:
        p.deposit(M * free * np.clip(1 - U, 0, 1) ** 1.2 * a * lo * (.55 if dark == 'lake' else 1) * (1 + .35 * fn), x, y, dark)
    if b:
        p.deposit(M * free * np.clip(1 - D, 0, 1) ** 1.3 * b * .16 * (1 + .4 * fn), x, y, 'white')
    getattr(k, '_' + how)(m)
    if p.ghost is not None:
        return m
    cs, _ = cv2.findContours((np.pad(M, 2) > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    for c in cs:
        if len(c) < 30:
            continue
        q = c[:, 0].astype(float) - 2 + [x, y]
        g = max(2, int(p.pp * .12))
        ker = np.ones(2 * g + 1) / (2 * g + 1)
        q = np.c_[np.convolve(np.r_[q[-g:, 0], q[:, 0], q[:g, 0]], ker, 'valid'), np.convolve(np.r_[q[-g:, 1], q[:, 1], q[:g, 1]], ker, 'valid')]
        ok = np.ones(len(q), bool)
        if root is not None:
            i = np.clip(np.round(q - [x, y]).astype(int), 0, [M.shape[1] - 1, M.shape[0] - 1])
            ok = free[i[:, 1], i[:, 0]] > .12
            if over is not None:                                          # beside the body the line goes on
                O, ox, oy = over
                j_ = np.round(q - [ox, oy]).astype(int)
                inn = (j_[:, 0] >= 0) & (j_[:, 1] >= 0) & (j_[:, 0] < O.shape[1]) & (j_[:, 1] < O.shape[0])
                hit = np.zeros(len(q), bool)
                hit[inn] = O[j_[inn, 1], j_[inn, 0]] > .5
                ok |= ~hit
        if ok.all():
            runs = [np.arange(len(q) + 1) % len(q)]
        else:
            s0 = int(np.argmin(ok))
            idx = np.roll(np.arange(len(q)), -s0)
            runs = [r_ for r_ in np.split(idx, np.nonzero(np.diff(ok[idx].astype(int)))[0] + 1) if ok[r_[0]]]
        for r_ in runs:
            if len(r_) > 12:
                p.stroke(q[r_][::2] / p.pp, k.lw * w, ink, 'swell', drift=0)
    return m


def arm(self, d, cloth='azure', kind='tight', cuff='gold', under=None, mat=None, skin='flesh', armour=False, bare=False):
    """d = 1 near arm, -1 far arm. The whole arm is one soft curve from the shoulder to the wrist."""
    k, L = self.k, self.b['limb']
    s, e, h = self.sh[d], self.elbow[d], self.hand[d]
    v = unit(h - e)
    fold = 1 - abs(np.dot(unit(e - s), v)) if np.dot(unit(e - s), v) > 0 else 1.0
    c = e + ((s + h) / 2 - e) * (.10 + .10 * fold)                      # the elbow is round, not a corner
    a, b = s + (e - s) * .55 + [d * .35, 0], e + (h - e) * .42
    C = resample(spline(np.array([s, a, c + (a - c) * .18, c + (b - c) * .18, b, h - v * 1.2]), per=20), .25)
    n = len(C)
    t = np.linspace(0, 1, n)
    sk = F.SKINS.get(skin, skin)
    limb = lambda W, i0=0, i1=None: ribbon(C[i0:i1], np.interp(t[i0:i1], np.linspace(0, 1, len(W)), W) * L)
    ball = lambda i, r: circle(C[i], r * L, 40)
    cloth_ = 'mail' if armour or mat else cloth
    behind = d < 0 and not self.hand[-1][0] > -F.b_edge(self) + 1        # the body will cover the shoulder of this arm
    s = s + np.array([-d * .9, .9])
    s0, R0 = (None, 1) if behind else (s, 5.0 * L)
    S = self.sides(-20)
    body = k.mask(np.vstack([S[-1], S[1][::-1], S[-1][:1]]))
    def limbs(W, i0=0, i1=None):
        w = np.interp(t, np.linspace(0, 1, len(W)), W)
        rng = range(i0, i1 or n, max(1, n // 40))
        return [limb(W, i0, i1)] + [ball(i, w[i]) for i in rng if i < (i1 or n) - w[min(i, n - 1)] * L * 4]
    dark = F.pig2(cloth)
    line = 'slate' if cloth == 'sable' else 'ink'
    def folds(at, W):
        w = np.interp(t, np.linspace(0, 1, len(W)), W) * L
        N = normals(C)
        inner = np.sign(np.dot(N[n // 2], (s + h) / 2 - c)) or 1.0      # folds start on the inside of the bend
        for q, z in at:
            i = int(q * n)
            o = C[i] + N[i] * inner * w[i] * .92
            g = unit(C[min(i + 3, n - 1)] - C[i])
            P = curve(o, o - N[i] * inner * w[i] * .62 + g * .5 * z, o - N[i] * inner * w[i] * 1.05 + g * 1.5 * z)
            k.broad(P, .9, dark, .22)
            k.line(P, .65, line, 'taper', .75)
    if bare:
        W = [3.7, 4.0, 3.5, 2.8, 2.7, 2.1, 1.5]
        form(k, joined(k, limbs(W)), sk, s0, R0 * .8, body, F._LINE.get(sk, 'ink'), width=2.6)
    elif kind == 'short':
        W = [3.7, 4.0, 3.5, 2.8, 2.7, 2.1, 1.5]
        form(k, joined(k, limbs(W, int(n * .2))), under or sk, None, 1, None, 'ink' if under else F._LINE.get(sk, 'ink'), width=2.6)
        W2 = [4.0, 4.7, 5.0]
        i = int(n * .44)
        w = np.interp(t[:i], np.linspace(0, t[i], 3), W2) * L
        form(k, joined(k, [ribbon(C[:i], w)] + [circle(C[j], w[j], 40) for j in range(0, max(1, i - int(4 * w[-1] * .9)), 4)]), cloth_, s0, R0, body)
    elif kind in ('wide', 'hanging'):
        W = [3.9, 4.2, 3.9, 3.2, 2.5, 1.9, 1.6]
        i = int(n * (.80 if kind == 'wide' else .66))
        op = C[i]
        g = unit(C[i] - C[i - 6])
        u = np.array([-g[1], g[0]])
        u = u if u[1] < 0 or (abs(u[1]) < .2 and u[0] * d > 0) else -u      # towards the upper side of the forearm
        D = 9.5 if kind == 'wide' else 18
        A = op + u * 3.1 * L
        down = np.array([-g[0] * 1.5 + d * .8, D])
        if g[1] < -.55:
            down = np.array([d * 5.0, D * .62])
        if g[1] > .75:
            down = np.array([d * 4.2 if u[0] * d < 0 else -d * 4.2, D * .45])
        T = op + down
        j = int(n * .40)
        B0 = C[j]
        back = B0 - (A - op) * .9 if kind == 'wide' else B0 - (A - op)
        mid = (back + T) / 2 + unit(np.array([-(T - back)[1], (T - back)[0]])) * (-.9 if (T - back)[0] < 0 else .9)
        drape = np.vstack([curve(B0 + u * 2.4 * L, (B0 + A) / 2 + u * .7, A), curve(A, op + down * .18 + g * 1.0, op + down * .62 + g * .5, T), curve(T, mid, back)])
        lin = self.lining or ('leadtin' if cloth not in ('leadtin', 'ochre', 'straw') else 'vermilion')
        inside = np.vstack([curve(A - g * .6, op + g * 1.9 + u * .4, op + down * .5 + g * 1.7, T), curve(T, op + down * .4 - g * 1.6, A - g * .6)])
        k.fill(np.vstack([inside, inside[:1]]), lin, width=1.6, w=k.lw * .8)              # the far side of the opening
        form(k, joined(k, limbs(W, int(n * .5))), under or cloth, None, 1, width=2.2)      # the forearm comes out of the sleeve
        form(k, joined(k, limbs(W, 0, i) + [np.vstack([drape, drape[:1]])]), cloth_, s0, R0, body)
        for q in (.34, .62):
            a0 = C[int(n * .46)] + u * (1.6 - q * 3.4) * L
            P = curve(a0, a0 * .5 + (op + down * q) * .5 + [0, .8], op + down * q - g * 2.4)
            k.broad(P, .9, dark, .2)
            k.line(P, .65, line, 'taper', .75)
        folds([(.40, .6)], W)
    else:
        W = [3.9, 4.2, 3.8, 3.2, 2.7, 2.1, 1.65]
        form(k, joined(k, limbs(W)), cloth_, s0, R0, body)
        if cloth_ != 'mail':
            folds([(.42, .9), (.58, -.5)] if fold < .8 else [(.36, .5), (.66, -.3)], W)
    self.open_wrist = getattr(self, 'open_wrist', {})
    self.open_wrist[d] = bare or (kind == 'short' and not under)
    if not bare and not armour and kind != 'short':                      # small folds at the wrist, and a narrow hem
        N = normals(C)
        w = np.interp(t, np.linspace(0, 1, len(W)), W) * L
        below = under or cloth if kind in ('wide', 'hanging') else cloth
        for q in ((.76, .81, .86, .91) if kind == 'tight' else (.88, .92)):
            i = int(q * n)
            P = curve(C[i] + N[i] * w[i] * .86, C[i] + unit(C[min(i + 3, n - 1)] - C[i]) * .55, C[i] - N[i] * w[i] * .86)
            k.line(P, .6, 'slate' if below == 'sable' else 'ink', 'swell', .7)
        if cuff:
            q = h - v * 1.7
            z = np.array([-v[1], v[0]])
            y = 1.62 * L ** .8
            k.fill(poly(q + z * y + v * .5, q - z * y + v * .5, q - z * y * 1.04 - v * .5, q + z * y * 1.04 - v * .5), cuff, w=k.lw * .6, width=.8)


F.Person.arm = arm


def legs(self, hose='vermilion', shoes='sable', boots=None, armour=False):
    """Each leg is one form, and so is each boot or shoe."""
    k, L = self.k, self.b['limb']
    for d in (-1, 1):
        f, h = self.feet[d], self.hip + [d * self.b['hi'] * .42, 0]
        kn = (h + f) / 2 + [d * .9 + (1.4 if d > 0 else .3), -2.5]
        C = resample(curve(h, (h + kn) / 2 + [d * .9, 0], kn, (kn + f) / 2 + [d * .8 - .4, -.6], f + [0, -1.5]), .3)
        t = np.linspace(0, 1, len(C))
        W = np.interp(t, [0, .25, .47, .56, .72, .9, 1], np.array([5.0, 4.6, 3.35, 3.2, 3.55, 2.0, 1.75])) * L
        form(k, joined(k, [ribbon(C, W)]), 'mail' if armour else hose, width=3.6, lo=1.0)
        k.line(curve(C[int(len(C) * .5)] + [-d * 1.6, -.6], C[int(len(C) * .53)] + [0, .5], C[int(len(C) * .52)] + [d * 1.5, -.3]), .6, 'ink', 'taper', .6)
        x, y = f
        q = [(x - 2.0 * L, y - 4.4), (x + 1.8 * L, y - 4.6), (x + 3.4, y - 2.0), (x + 7.4, y + 1.3), (x + 9.4, y + 2.9), (x + 5.5, y + 3.1), (x + 1, y + 1.9), (x - 2.6 * L, y + 1.6), (x - 2.7 * L, y - .8)]
        if d < 0:
            q = [(x - (a - x) * .92, b) for a, b in q][::-1]
        if boots:
            i = int(len(C) * .58)
            top = ribbon(C[i:], W[i:] * 1.12 + .25 * L)
            m = form(k, joined(k, [top, smooth(*q)]), boots, width=3, lo=.9)
            a, b = C[i] + [-W[i] * 1.2, .1], C[i] + [W[i] * 1.2, .1]
            k.line(curve(a + [0, 1.5], (a + b) / 2 + [0, 2.5], b + [0, 1.5]), .9, 'ink')
            for z in (.80, .87):
                c = C[int(len(C) * z)]
                k.line(curve(c + [-1.7 * L, -.3], c + [0, .7], c + [1.5 * L, 0]), .6, 'ink', 'taper', .7)
        else:
            form(k, joined(k, [smooth(*q)]), 'mail' if armour else shoes, width=2)
            k.line(curve((x - 1.6, y - 3.1), (x + d * .8, y - 2.2), (x + d * 2.4, y - 3.0)), .8, 'white')


F.Person.legs = legs


PALM = dict(dice=.44, mushroom=.42, hourglass=.47, orb=.46)               # how deep a thing reaches below its middle
HANDLED = ('tankard',)


def draw_hand(self, d, skin, kind, v, armour=False, holding=None):
    """Hands after the painters of the thirteenth century: a slim wrist, a long narrow palm, and long thin fingers that lie
    side by side, with a dark line between them and a fine light on each. Wrist, palm, thumb and fingers are one form.
    A hand that holds something shows its long back, and the finger tips curl over the object."""
    k = self.k
    IT = F.IT
    h = self.hand[d]
    z = 1.02 * (1 + .22 * (self.b['head'] - 1))
    ln = 'ink' if armour else F._LINE.get(skin, 'brown_ink')
    mat = 'grey' if armour else skin
    bare = getattr(self, 'open_wrist', {}).get(d)
    L = self.b['limb'] ** .6
    n = np.array([-v[1], v[0]])                                          # across the hand
    side = d if v[1] < .2 else -d
    n = n if n[0] * side > 0 else -n                                     # towards the thumb
    c = h - v * .4
    H = lambda x, y: c + n * x * z + v * y * z                           # x to the thumb, y to the finger tips
    back = h - v * (3.6 if bare else 1.6)
    wr = 1.42 * L
    soft = dict(ink=ln, width=1.0, lo=.55, w=.72)
    root = back
    lit = skin not in ('skin_dark',)

    def thin(P, w0=.56, w1=.36):
        P = curve(*P)
        return [ribbon(P, np.interp(np.linspace(0, 1, len(P)), [0, .75, 1], [w0 * z, w0 * .9 * z, w1 * z])), circle(P[-1], w1 * z, 20)]

    def paint(shapes):
        form(k, joined(k, shapes), mat, root, 1.3 * L, None, **soft)

    def part(*P, w=.62):
        k.line(curve(*P), w, ln, 'taper', .95)

    def gleam(*P):
        if lit:
            k.light(curve(*P), .55, .7)
    stem = lambda e: ribbon(curve(back, (back + e) / 2, e), np.interp(np.linspace(0, 1, len(curve(back, (back + e) / 2, e))), [0, .45, 1], [wr * (1.06 if bare else 1), wr, 1.75 * z]))

    if holding or kind == 'fist':
        g0 = c + v * 4.3 * z                                             # where the fingers close
        if holding:
            name, size, rot, opts = holding
            a = np.radians(rot)
            if IT.GRIP.get(name) is None:                                # it rests on the open hand
                u = lambda x, y: c + v * .8 * z + np.array([d * x, y]) * z
                flat = smooth(u(-1.6, -1.2), u(1.2, -1.5), u(4.6, -1.1), u(8.0, -1.5), u(11.2, -2.6), u(11.6, -2.0), u(8.6, .0), u(4.6, 1.5), u(.8, 1.7), u(-1.6, 1.3))
                paint([ribbon(curve(back, (back + u(0, 0)) / 2, u(.6, 0)), np.linspace(wr, 1.5 * z, len(curve(back, (back + u(0, 0)) / 2, u(.6, 0))))), flat] + thin([u(.2, -.4), u(.9, -1.9), u(1.6, -3.2), u(1.7, -4.6)], .6, .36))
                for y0 in (0, .75):
                    part(u(4.8, .2 + y0 * .8), u(7.8, -.6 + y0 * .6), u(10.8, -2.2 + y0 * .3))
                it = k.sub(u(6.6, -1.1) + [0, -size * PALM.get(name, .45)], size / 100, a)
                it.lw, it.tex = k.lw, it.s
                IT.ITEMS[name](it, **opts)
                return
            g = IT.GRIP.get(name) or (0, 30)
            turned = name in HANDLED and d > 0 and v[1] < .3              # the handle looks towards the hand
            if turned:
                g = (-g[0] - 3, g[1])
            if name in F.LONG and abs(rot) < 25:
                size = max(size, (-1.5 - g0[1]) / .60)
                g = (0, max(50 - max(2.0, (-1.5 - g0[1]) * 100 / size / np.cos(a)), -30))
            R = np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
            at = (h if name in F.SHIELDS else g0) - (np.array(g, float) * size / 100) @ R
            it = k.sub(at, size / 100, a, turned)
            it.lw, it.tex = k.lw, it.s
            IT.ITEMS[name](it, **opts)
            if name in F.SHIELDS:
                return
            A, B = np.array([np.sin(a), -np.cos(a)]), np.array([np.cos(a), np.sin(a)])
            B = B if (np.dot(B, v) > .15 or (abs(np.dot(B, v)) <= .15 and B[0] * d > 0)) else -B
        else:
            A, B = n, v
        Q = lambda x, y: g0 + (B * x + A * y) * z                        # x over the object, y along it
        ys = (1.62, .56, -.5, -1.54)
        fing = sum([thin([Q(-1.7, y * .92), Q(.2, y), Q(1.5, y - .05), Q(2.0, y - .42)], .56, .42) for y in ys], [])
        knuckles = smooth(Q(-2.4, 1.5), Q(-1.0, 2.05), Q(.4, 2.0), Q(.4, -1.9), Q(-1.0, -1.95), Q(-2.4, -1.4))
        thumb = thin([c + v * 1.6 * z + A * .8 * z, Q(-1.8, 2.5), Q(-.2, 3.0), Q(1.2, 2.7)], .6, .38)
        paint([stem(Q(-1.6, 0)), knuckles] + fing + thumb)
        for y in (1.09, .03, -1.02):
            part(Q(2.15, y - .3), Q(1.2, y), Q(-1.1, y * .95), w=.7)
        part(Q(1.0, 2.2), Q(-.6, 2.35), Q(-2.0, 1.7))
        for y in ys:
            gleam(Q(-.4, y + .12), Q(1.3, y + .1))
        gleam(H(-.5, 1.0), H(-.7, 2.6))
        return
    if kind == 'flat':                                                   # palms together, seen from the side
        a = np.radians(14)
        u = lambda x, y: c + np.array([x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a)]) * z
        paint([smooth(u(-1.4, 2.4), u(-1.6, -1.6), u(-1.3, -5.0), u(-.5, -9.0), u(.2, -10.8), u(.9, -10.4), u(1.3, -7.4), u(1.7, -3.6), u(1.6, -.6), u(1.3, 2.4))])
        part(u(.45, -10.2), u(.5, -6.6), u(.5, -3.0))
        part(u(-1.35, -4.4), u(-.5, -4.6), u(-.35, -2.6), u(-.8, -.6))
        gleam(u(-.5, -8.4), u(-.7, -5.6))
        return
    palm = [smooth(H(-1.3, -1.4), H(-1.5, .6), H(-1.95, 2.8), H(-2.0, 4.8), H(0, 5.3), H(1.95, 4.8), H(1.9, 2.6), H(1.45, .6), H(1.3, -1.4)), stem(H(0, .6))]
    if kind in ('point', 'bless'):
        out = [(1.45, 9.9)] + ([(.45, 10.8)] if kind == 'bless' else [])
        bent = [x for x in (-1.5, -.5, .5) if not (kind == 'bless' and x > 0)]
        paint(palm + sum([thin([H(x, 4.0), H(x + .05, 7.0), H(x, y)]) for x, y in out], []) + [circle(H(x, 5.3), .62 * z, 20) for x in bent] + thin([H(1.0, 1.4), H(2.4, 2.8), H(1.6, 4.4)], .58, .4))
        for x in bent:
            part(H(x + .5, 5.8), H(x + .5, 4.4), H(x + .4, 3.2))
        return
    fan = 0 if kind == 'rest' else 1
    X = (-1.5, -.5, .5, 1.5)
    tips = [(x * (1.02 + .75 * fan) - .35 * fan, y - (1.0 if not fan else 0)) for x, y in zip(X, (9.7, 10.8, 10.9, 10.0))]
    mids = [(x * (1.04 + .28 * fan) + .12 * fan, 7.2) for x in X]
    thumb = [H(1.2, 1.2), H(2.5 + .5 * fan, 2.9), H(2.5 + 1.5 * fan, 5.0), H(2.1 + 2.0 * fan, 6.7)]
    paint(palm + sum([thin([H(x, 4.0), H(*m), H(*t)]) for x, m, t in zip(X, mids, tips)], []) + thin(thumb, .62, .36))
    for i in range(3):
        a, b = np.array(mids[i]), np.array(mids[i + 1])
        t = (np.array(tips[i]) + tips[i + 1]) / 2
        part(H(*(t - [0, 1.0])), H(*((a + b) / 2)), H((X[i] + X[i + 1]) / 2, 4.3), w=.7)
    for x, m, t in zip(X, mids, tips):
        gleam(H(x, 4.9), H(*m), H(t[0], t[1] - .9))
    if fan:
        part(H(1.7, 3.0), H(.9, 2.2), H(.5, .8))
    gleam(H(-1.0, 1.0), H(-1.2, 2.8))


F.Person.draw_hand = draw_hand
