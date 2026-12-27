"""The laid table of the Scriptorium tool has room for two guests. This makes it long enough for seven.

The striped cloth is taken from the same traced picture, one stripe at a time, and laid again on a long table that the reader sees from the front. The carved legs are the same as in the picture.
The table comes back without dishes. The app puts the dishes on it one by one, so that no dish is there two times."""
import cv2, numpy as np
from PIL import Image
FRONT, HEM, S2 = 466, 700, [(462, 713), (400, 790), (280, 905), (185, 990), (70, 1083)]
def line(y): ys, xs = zip(*sorted(S2)); return np.interp(y, ys, xs)
def take(a, x, y): return cv2.remap(a, np.float32(x), np.float32(y), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def longtable(im, stripes=14, depth=400, drop=236, legs=400, narrow=.86, seed=4):
    """"stripes" is the number of stripes, "narrow" is the length of the back edge beside the front edge."""
    r = np.random.default_rng(seed); a = np.float32(np.asarray(im.convert('RGBA'))); P = 315; W = P * stripes; pad = 60; H = depth + drop + legs + pad; out = np.zeros((H + 20, W + pad * 2, 4), np.float32); X, Y = np.meshgrid(np.arange(out.shape[1]) - pad, np.arange(out.shape[0]) - 20, indexing='xy')
    # The top of the table. "v" is 0 at the front edge and 1 at the back edge. The clean part of the cloth is between the rows 290 and 460, and the back half is its mirror image.
    v = 1 - Y / depth; mid = W / 2; k = 1 - (1 - narrow) * v; u = ((X - mid) / k + mid) / P; row = np.abs((v * 402 + 172) % 344 - 172); y = 462 - row; f = u - np.floor(u) - .65; x = line(y) + f * 312 * (1 - .2 * row / 402)
    top = take(a, x, y); on = (Y >= 0) & (Y < depth) & (u >= 0) & (u < stripes); top[..., 3] = 255; out[on] = top[on]
    # The part that hangs down in front
    u = X / P; sway = 7 * np.sin(u * 5.1) + 4 * np.sin(u * 13.7 + 1); q = np.clip((Y - depth) / drop, 0, 1); y = FRONT + 2 + q * (HEM - FRONT - 14); cloth = lambda n, f: take(a, np.where(n % 2 == 1, 1022, 708) + (f - .65) * 312 - q * 5, y); n = np.floor(u); f = u - n; mix = np.clip((f - .84) / .16, 0, 1)[..., None]; fall = cloth(n, f) * (1 - mix) + cloth(n + 1, f - 1) * mix; fall[..., 3] = 255; fall[..., :3] *= (1 - .10 * q ** 3)[..., None]
    # The legs: the carved trestle at both ends and in the middle, and the beam between them
    leg = a[700:1362, 178:1002].copy(); leg[310:, 662:, 3] = 0; yellow = (leg[..., 3] > 90) & (leg[..., 0] > leg[..., 2] * 1.25); yellow = cv2.morphologyEx(np.uint8(yellow), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); leg[..., 3] = cv2.GaussianBlur(np.float32(yellow) * 255, (0, 0), 1.2); leg = cv2.resize(leg, (824, int(legs * 1.12)), interpolation=cv2.INTER_AREA)
    base = depth + drop - int(legs * .12) + 20; beam = a[760:824, 560:1000]; tile = np.concatenate([beam, beam[:, ::-1]], 1); reps = int(np.ceil((W - 500) / tile.shape[1])); strip = np.tile(tile, (1, reps, 1))[:, :W - 500]; strip[..., 3] = 255; yb = base + 30; out[yb:yb + 64, pad + 250:pad + 250 + strip.shape[1]] = strip
    def put(p, x): h, w = p.shape[:2]; z = out[base:base + h, x:x + w]; m = p[:z.shape[0], :z.shape[1], 3:] / 255; z[..., :3] = z[..., :3] * (1 - m) + p[:z.shape[0], :z.shape[1], :3] * m; z[..., 3:] = np.maximum(z[..., 3:], p[:z.shape[0], :z.shape[1], 3:])
    put(leg, pad + 10); put(leg, pad + W // 2 - 470); put(leg[:, ::-1], pad + W - 834)
    on = (Y >= depth) & (Y < depth + drop + sway) & (u >= 0) & (u < stripes); out[on] = fall[on]
    # The shadow of the cloth on the legs
    q = np.clip((Y - depth - drop - sway) / 46, 0, 1); under = (Y >= depth + drop + sway) & (out[..., 3] > 0); out[..., :3] = np.where(under[..., None], out[..., :3] * (.62 + .38 * q[..., None]), out[..., :3])
    # The ink lines around the cloth, drawn with a hand that is not quite steady
    def ink(pts, w=7, c=(66, 46, 38)):
        d = np.float32(pts); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(d, axis=0).T))]); t = np.arange(0, s[-1], 26); z = np.stack([np.interp(t, s, d[:, 0]), np.interp(t, s, d[:, 1])], 1); wob = np.stack([np.convolve(r.normal(0, 3.4, len(z)), np.ones(5) / 5, 'same') for _ in (0, 1)], 1); z = z + wob
        m = np.zeros(out.shape[:2], np.uint8)
        for i in range(len(z) - 1): cv2.line(m, tuple(np.int32(z[i] * 16)), tuple(np.int32(z[i + 1] * 16)), 255, max(1, int(w + r.normal(0, 1.4))), cv2.LINE_AA, 4)
        m = np.float32(m)[..., None] / 255; out[..., :3] = out[..., :3] * (1 - m) + np.float32(c) * m; out[..., 3:] = np.maximum(out[..., 3:], m * 255)
    e = W * (1 - narrow) / 2; ox, oy = pad, 20; rows = [i / 8 for i in range(9)]
    for i in range(stripes):      # The dark stripes have gaps in the old picture. Here they go on from the back edge to the front.
        at = (i + .65) * P; ink([(ox + mid + (at - mid) * (1 - (1 - narrow) * q), oy + depth * (1 - q)) for q in rows], 19, (68, 48, 42))
    hem = [(ox + t, oy + depth + drop + 7 * np.sin(t / P * 5.1) + 4 * np.sin(t / P * 13.7 + 1)) for t in range(0, W + 1, 30)]
    ink([(ox, oy + depth), (ox + e, oy), (ox + W - e, oy), (ox + W, oy + depth)], 7, (96, 88, 80)); ink([(ox, oy + depth), (ox + W, oy + depth)], 6, (84, 72, 64)); ink([(ox, oy + depth), (ox, oy + depth + drop)], 9); ink([(ox + W, oy + depth), (ox + W, oy + depth + drop)], 9); ink(hem, 8)
    return Image.fromarray(np.uint8(np.clip(out, 0, 255)), 'RGBA')
if __name__ == '__main__':
    import sys
    longtable(Image.open(sys.argv[1])).save(sys.argv[2])
