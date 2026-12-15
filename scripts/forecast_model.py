#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ramalan "peluang tergeser" sampai 2029 (dipanggil dari build_data.py; hanya standard library Python).

Tergeser = porsi pekerjaan dalam total lapangan kerja turun: jumlah pekerjanya tumbuh lebih lambat
daripada total lapangan kerja, atau berkurang.

Model A (pekerjaan, data AS)
  target     porsi pekerjaan turun antara OEWS Mei 2021 dan Mei 2025 (total semua pekerjaan +10,4%).
  fitur      probability of computerisation (Frey & Osborne 2017), LLM exposure (Eloundou dkk. 2024), kategori AI exposure BLS,
             konteks kerja O*NET (tingkat otomatisasi, ketelitian, tugas berulang, keterstrukturan),
             log upah median relatif, jenjang pendidikan tipikal, dan kontrol pemulihan pandemi (sektor pariwisata).
  model      ridge logistic regression (IRLS), dibandingkan dengan logistik satu fitur (FO saja) dan gradient boosting
             pohon kedalaman 2 (histogram), lewat cross-validation 5 lipat yang diulang 10 kali. Model dengan log loss
             cross-validation terendah dipakai.
  ramalan    fitur tahun 2025 (upah 2025, kontrol pandemi = 0); intersep dikoreksi ke base rate 2025-2029
             (prior correction King & Zeng 2001) = porsi pekerjaan yang menurut proyeksi BLS 2025-35 tumbuh lebih
             lambat daripada total. Proyeksi dianggap linear sehingga tanda 2025-2029 sama dengan 2025-2035.
  validasi   AUC, Brier score, log loss (cross-validation) dan AUC eksternal terhadap proyeksi BLS 2025-35.

Model B (negara x kelompok jabatan ISCO-08 2 digit, data ILOSTAT)
  target     porsi kelompok dalam total lapangan kerja negara turun selama jendela 3-5 tahun terakhir
             (sumber survei sama di kedua tahun).
  fitur      automation exposure kelompok (rata-rata FO tertimbang jumlah pekerja AS), LLM exposure kelompok,
             log upah rata-rata negara (PPP) dan interaksinya. Ridge logistic regression, cross-validation per negara,
             selang kepercayaan dengan bootstrap per negara.
  penyesuaian logit p(pekerjaan, negara) = logit p(pekerjaan, AS) + b_w*dw + max(b_xw*dw, -k)*x + b_lw*dw*l,
             dw = w_negara - w_AS (terstandar), x dan l = probability of computerisation dan LLM exposure pekerjaan itu sendiri
             (skala fitur kelompok). Batas -k (k = koefisien FO model A dalam satuan yang sama) membuat penyesuaian
             paling jauh menghapus pengaruh FO di negara berupah rendah, tidak membaliknya. Untuk AS penyesuaiannya nol.
"""
import csv
import math
import os
import random

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "..", "data", "raw")
SEED = 2029


# ----------------------------------------------------------------------------------------------- utilitas
def sigmoid(z):
    if z >= 0:
        return 1.0 / (1.0 + math.exp(-z))
    e = math.exp(z)
    return e / (1.0 + e)


def logit(p):
    p = min(max(p, 1e-6), 1 - 1e-6)
    return math.log(p / (1 - p))


def mean(v):
    v = [x for x in v if x is not None]
    return sum(v) / len(v) if v else None


def median(v):
    v = sorted(x for x in v if x is not None)
    if not v:
        return None
    m = len(v) // 2
    return v[m] if len(v) % 2 else (v[m - 1] + v[m]) / 2


def read_raw(name):
    with open(os.path.join(RAW, name), encoding="utf-8-sig") as f:
        return list(csv.DictReader(line for line in f if not line.startswith("#")))


def solve(A, b):
    """Eliminasi Gauss dengan pivot parsial (sistem kecil)."""
    n = len(b)
    M = [list(A[i]) + [b[i]] for i in range(n)]
    for i in range(n):
        p = max(range(i, n), key=lambda r: abs(M[r][i]))
        M[i], M[p] = M[p], M[i]
        piv = M[i][i]
        for r in range(i + 1, n):
            f = M[r][i] / piv
            if f:
                Mr, Mi = M[r], M[i]
                for c in range(i, n + 1):
                    Mr[c] -= f * Mi[c]
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        x[i] = (M[i][n] - sum(M[i][c] * x[c] for c in range(i + 1, n))) / M[i][i]
    return x


def standardize(X, mu=None, sd=None):
    p = len(X[0])
    if mu is None:
        mu = [sum(r[j] for r in X) / len(X) for j in range(p)]
        sd = [math.sqrt(sum((r[j] - mu[j]) ** 2 for r in X) / len(X)) or 1.0 for j in range(p)]
    return [[(r[j] - mu[j]) / sd[j] for j in range(p)] for r in X], mu, sd


# ----------------------------------------------------------------------------------------------- ridge logistic regression
def fit_logit(X, y, lam, beta0=None, iters=60):
    """Newton-Raphson (IRLS) dengan penalti L2 pada koefisien (intersep tidak dipenalti). X sudah distandarkan."""
    n, p = len(X), len(X[0])
    if beta0 is None:
        beta = [logit(sum(y) / n)] + [0.0] * p
    else:
        beta = list(beta0)
    for _ in range(iters):
        H = [[0.0] * (p + 1) for _ in range(p + 1)]
        g = [0.0] * (p + 1)
        for i in range(n):
            xi = (1.0,) + tuple(X[i])
            mu = sigmoid(sum(b * x for b, x in zip(beta, xi)))
            r = y[i] - mu
            v = mu * (1 - mu)
            for a in range(p + 1):
                xa = xi[a]
                g[a] += r * xa
                va = v * xa
                Ha = H[a]
                for b in range(a, p + 1):
                    Ha[b] += va * xi[b]
        for a in range(p + 1):
            for b in range(a):
                H[a][b] = H[b][a]
        for a in range(1, p + 1):
            H[a][a] += lam
            g[a] -= lam * beta[a]
        step = solve(H, g)
        beta = [b + s for b, s in zip(beta, step)]
        if max(abs(s) for s in step) < 1e-9:
            break
    return beta


def pred_logit(beta, X):
    return [sigmoid(beta[0] + sum(b * x for b, x in zip(beta[1:], r))) for r in X]


# ----------------------------------------------------------------------------------------------- gradient boosting (histogram)
class GBM:
    """Gradient boosting untuk log loss, pohon kedalaman tetap, fitur dibagi ke quantile (histogram)."""

    def __init__(self, n_trees=100, lr=0.05, depth=2, min_leaf=15, nbins=16, reg=1.0):
        self.n_trees, self.lr, self.depth, self.min_leaf, self.nbins, self.reg = n_trees, lr, depth, min_leaf, nbins, reg

    def _bin(self, X):
        return [[sum(1 for e in self.edges[j] if v > e) for j, v in enumerate(r)] for r in X]

    def fit(self, X, y):
        p = len(X[0])
        self.edges = []
        for j in range(p):
            col = sorted(r[j] for r in X)
            qs = sorted(set(col[int(len(col) * k / self.nbins)] for k in range(1, self.nbins)))
            self.edges.append(qs)
        B = self._bin(X)
        n = len(y)
        self.f0 = logit(sum(y) / n)
        F = [self.f0] * n
        self.trees = []
        for _ in range(self.n_trees):
            pr = [sigmoid(f) for f in F]
            g = [y[i] - pr[i] for i in range(n)]
            h = [pr[i] * (1 - pr[i]) for i in range(n)]
            tree = self._build(B, g, h, list(range(n)), self.depth)
            self.trees.append(tree)
            for i in range(n):
                F[i] += self.lr * self._leaf(tree, B[i])
        return self

    def _build(self, B, g, h, idx, d):
        G = sum(g[i] for i in idx)
        Hs = sum(h[i] for i in idx)
        leaf = ("L", G / (Hs + self.reg))
        if d == 0 or len(idx) < 2 * self.min_leaf:
            return leaf
        best = None
        base = G * G / (Hs + self.reg)
        for j in range(len(B[0])):
            nb = len(self.edges[j]) + 1
            hg, hh, hn = [0.0] * nb, [0.0] * nb, [0] * nb
            for i in idx:
                b = B[i][j]
                hg[b] += g[i]
                hh[b] += h[i]
                hn[b] += 1
            gl = hl = 0.0
            nl = 0
            for b in range(nb - 1):
                gl += hg[b]
                hl += hh[b]
                nl += hn[b]
                nr = len(idx) - nl
                if nl < self.min_leaf or nr < self.min_leaf:
                    continue
                gr, hr = G - gl, Hs - hl
                gain = gl * gl / (hl + self.reg) + gr * gr / (hr + self.reg) - base
                if gain > 1e-12 and (best is None or gain > best[0]):
                    best = (gain, j, b)
        if best is None:
            return leaf
        _, j, b = best
        left = [i for i in idx if B[i][j] <= b]
        right = [i for i in idx if B[i][j] > b]
        return ("S", j, b, self._build(B, g, h, left, d - 1), self._build(B, g, h, right, d - 1))

    def _leaf(self, t, row):
        while t[0] == "S":
            t = t[3] if row[t[1]] <= t[2] else t[4]
        return t[1]

    def decision(self, X):
        B = self._bin(X)
        return [self.f0 + self.lr * sum(self._leaf(t, r) for t in self.trees) for r in B]

    def predict(self, X):
        return [sigmoid(z) for z in self.decision(X)]


# ----------------------------------------------------------------------------------------------- metrik & cross-validation
def auc(y, p):
    pairs = sorted(zip(p, y))
    ranks = [0.0] * len(pairs)
    i = 0
    while i < len(pairs):
        j = i
        while j + 1 < len(pairs) and pairs[j + 1][0] == pairs[i][0]:
            j += 1
        for k in range(i, j + 1):
            ranks[k] = (i + j) / 2 + 1
        i = j + 1
    npos = sum(1 for _, t in pairs if t == 1)
    nneg = len(pairs) - npos
    if not npos or not nneg:
        return None
    rs = sum(r for r, (_, t) in zip(ranks, pairs) if t == 1)
    return (rs - npos * (npos + 1) / 2) / (npos * nneg)


def brier(y, p):
    return sum((a - b) ** 2 for a, b in zip(y, p)) / len(y)


def logloss(y, p):
    return -sum(a * math.log(min(max(b, 1e-9), 1 - 1e-9)) + (1 - a) * math.log(1 - min(max(b, 1e-9), 1 - 1e-9))
                for a, b in zip(y, p)) / len(y)


def folds(n, k, rng, y=None, groups=None):
    """Lipatan berstrata (y) atau berkelompok (groups)."""
    out = [[] for _ in range(k)]
    if groups is not None:
        uniq = sorted(set(groups))
        rng.shuffle(uniq)
        gf = {gname: i % k for i, gname in enumerate(uniq)}
        for i, gname in enumerate(groups):
            out[gf[gname]].append(i)
        return out
    idx = list(range(n))
    rng.shuffle(idx)
    if y is not None:
        idx.sort(key=lambda i: y[i])
    for pos, i in enumerate(idx):
        out[pos % k].append(i)
    return out


def cross_val(X, y, fit_predict, k=5, reps=10, groups=None, seed=SEED):
    """Kembalikan rata-rata AUC, Brier, log loss dari prediksi di luar lipatan (per ulangan)."""
    rng = random.Random(seed)
    res = []
    for _ in range(reps):
        oof = [None] * len(y)
        for f in folds(len(y), k, rng, y=None if groups else y, groups=groups):
            fs = set(f)
            tr = [i for i in range(len(y)) if i not in fs]
            preds = fit_predict([X[i] for i in tr], [y[i] for i in tr], [X[i] for i in f])
            for i, pv in zip(f, preds):
                oof[i] = pv
        res.append((auc(y, oof), brier(y, oof), logloss(y, oof)))
    return {"auc": round(mean([r[0] for r in res]), 3), "brier": round(mean([r[1] for r in res]), 4),
            "logloss": round(mean([r[2] for r in res]), 4)}


def logit_fp(lam):
    def fp(Xtr, ytr, Xte):
        Z, mu, sd = standardize(Xtr)
        b = fit_logit(Z, ytr, lam)
        return pred_logit(b, standardize(Xte, mu, sd)[0])
    return fp


def gbm_fp(n_trees):
    def fp(Xtr, ytr, Xte):
        return GBM(n_trees=n_trees).fit(Xtr, ytr).predict(Xte)
    return fp


# ----------------------------------------------------------------------------------------------- data
EDU = {"N": 0, "H": 1, "S": 2, "P": 2, "A": 3, "B": 4, "M": 5, "D": 6}
AI = {"L": 1, "M": 2, "H": 3, "V": 4}
FEATURES = [
    ("fo", "Probability of computerisation (Frey & Osborne)", "Probability of computerisation (Frey & Osborne)"),
    ("llm", "LLM exposure (Eloundou dkk.)", "LLM exposure (Eloundou et al.)"),
    ("ai", "AI exposure BLS (1-4)", "BLS AI exposure (1-4)"),
    ("auto", "Tingkat otomatisasi (O*NET)", "Degree of automation (O*NET)"),
    ("exact", "Tuntutan ketelitian (O*NET)", "Need for exactness (O*NET)"),
    ("repeat", "Tugas berulang (O*NET)", "Repeating the same tasks (O*NET)"),
    ("struct", "Kerja terstruktur (O*NET)", "Structured work (O*NET)"),
    ("wage", "Log upah median relatif", "Log relative median wage"),
    ("edu", "Jenjang pendidikan tipikal", "Typical education level"),
    ("covid", "Kontrol pemulihan pandemi (pariwisata)", "Pandemic recovery control (hospitality)"),
]


def _occ_features(occupations):
    o21 = {r["soc"]: r for r in read_raw("bls_oews_2021_catalog.csv")}
    ctx = {r["soc"]: r for r in read_raw("onet_work_context.csv")}
    tot21 = float(o21["000000"]["employ"])
    med21 = float(o21["000000"]["a_median"])
    oews25 = {r["soc"]: r for r in read_raw("bls_oews_2025.csv")}
    tot25 = float(oews25["000000"]["employ"])
    med25 = float(oews25["000000"]["p50"])
    # FO yang hilang: rata-rata kelompok ISCO 2 digit (tertimbang pekerja AS)
    g2fo = {}
    for o in occupations:
        if o["fo"] is not None and o.get("us"):
            g2fo.setdefault(o["isco"][:2], []).append((o["fo"], o["us"]["emp"]))
    g2fo = {g: sum(a * b for a, b in v) / sum(b for _, b in v) for g, v in g2fo.items()}
    ai_med = median([AI[o["ai"]] for o in occupations if o.get("ai") in AI])
    edu_med = median([EDU[o["ep"]["edu"]] for o in occupations if o.get("ep") and o["ep"].get("edu") in EDU])
    rows = []
    for o in occupations:
        s = o["soc"]
        c = ctx.get(s)
        fo = o["fo"] if o["fo"] is not None else g2fo.get(o["isco"][:2], 0.5)
        base = {
            "fo": fo, "llm": o["llm"] if o["llm"] is not None else 0.3,
            "ai": AI.get(o.get("ai"), ai_med),
            "auto": float(c["degree_of_automation"]) if c else 0.3,
            "exact": float(c["exact_accurate"]) if c else 0.8,
            "repeat": float(c["repeat_same_tasks"]) if c else 0.55,
            "struct": float(c["structured_unstructured"]) if c else 0.75,
            "edu": EDU.get((o.get("ep") or {}).get("edu"), edu_med),
        }
        r21 = o21.get(s)
        e21 = float(r21["employ"]) if r21 and r21["employ"] else None
        w21 = float(r21["a_median"]) if r21 and r21["a_median"] else None
        e25 = (o.get("us") or {}).get("emp")
        w25 = (o.get("us") or {}).get("p50")
        rows.append({
            "o": o, "base": base, "foImp": o["fo"] is None,
            "y": (1 if (e25 / e21) < (tot25 / tot21) else 0) if e21 and e25 else None,
            "w21": math.log(w21 / med21) if w21 else None,
            "w25": math.log(w25 / med25) if w25 else None,
            "covid": 1 if o["sector"] == "pariwisata" else 0,
            "g21": (e25 / e21 - 1) * 100 if e21 and e25 else None,
        })
    wmed = median([r["w21"] for r in rows if r["w21"] is not None])
    for r in rows:
        if r["w21"] is None:
            r["w21"] = r["w25"] if r["w25"] is not None else wmed
        if r["w25"] is None:
            r["w25"] = r["w21"]
    return rows, (tot25 / tot21 - 1) * 100


def _vec(r, year):
    b = r["base"]
    return [b["fo"], b["llm"], b["ai"], b["auto"], b["exact"], b["repeat"], b["struct"],
            r["w21"] if year == 2021 else r["w25"], b["edu"], r["covid"] if year == 2021 else 0]


# ----------------------------------------------------------------------------------------------- model A
def model_a(occupations, ep_total_pct):
    rows, tot_growth = _occ_features(occupations)
    train = [r for r in rows if r["y"] is not None]
    X = [_vec(r, 2021) for r in train]
    y = [r["y"] for r in train]
    ybar = sum(y) / len(y)

    # pilih lambda logistik & jumlah pohon lewat cross-validation
    grid = {}
    for lam in (0.3, 1, 3, 10, 30, 100):
        grid[lam] = cross_val(X, y, logit_fp(lam), reps=5)
    lam = min(grid, key=lambda k: grid[k]["logloss"])
    cv_logit = cross_val(X, y, logit_fp(lam))
    cv_fo = cross_val([[v[0]] for v in X], y, logit_fp(0.0001))
    cv_base = {"auc": 0.5, "brier": round(ybar * (1 - ybar), 4),
               "logloss": round(-(ybar * math.log(ybar) + (1 - ybar) * math.log(1 - ybar)), 4)}
    gb_grid = {nt: cross_val(X, y, gbm_fp(nt), reps=3) for nt in (40, 80, 160)}
    nt = min(gb_grid, key=lambda k: gb_grid[k]["logloss"])
    cv_gbm = cross_val(X, y, gbm_fp(nt), reps=5)
    chosen = "logit" if cv_logit["logloss"] <= cv_gbm["logloss"] else "gbm"

    # model akhir pada semua data latih
    Z, mu, sd = standardize(X)
    beta = fit_logit(Z, y, lam)
    gbm = GBM(n_trees=nt).fit(X, y) if chosen == "gbm" else None

    # base rate 2025-2029 dari proyeksi BLS (porsi pekerjaan tumbuh lebih lambat dari total)
    eps = [r["o"]["ep"]["pct"] for r in rows if r["o"].get("ep") and r["o"]["ep"].get("pct") is not None]
    tau = sum(1 for v in eps if v < ep_total_pct) / len(eps)
    shift = math.log(((1 - tau) / tau) * (ybar / (1 - ybar)))

    Xf = [_vec(r, 2025) for r in rows]
    if chosen == "logit":
        Zf = standardize(Xf, mu, sd)[0]
        z = [beta[0] + sum(b * x for b, x in zip(beta[1:], v)) for v in Zf]
    else:
        z = gbm.decision(Xf)
    p29 = [sigmoid(v - shift) for v in z]
    for r, pv in zip(rows, p29):
        r["o"]["p29"] = round(pv, 3)
        if r["foImp"]:
            r["o"]["p29Imp"] = True

    # validasi eksternal: proyeksi resmi BLS 2025-35 (porsi turun) sebagai pembanding independen
    ext = [(1 if r["o"]["ep"]["pct"] < ep_total_pct else 0, r["o"]["p29"]) for r in rows
           if r["o"].get("ep") and r["o"]["ep"].get("pct") is not None]
    ext_auc = auc([a for a, _ in ext], [b for _, b in ext])
    ext_fo = auc([a for a, _ in ext], [r["base"]["fo"] for r in rows
                                       if r["o"].get("ep") and r["o"]["ep"].get("pct") is not None])
    # kalibrasi kasar: rata-rata ramalan vs base rate
    coef = [{"key": k, "id": a, "en": b, "beta": round(beta[i + 1], 3), "or": round(math.exp(beta[i + 1]), 2)}
            for i, (k, a, b) in enumerate(FEATURES)]
    dist = {
        "n70": sum(1 for v in p29 if v >= 0.7), "n50": sum(1 for v in p29 if v >= 0.5),
        "n30": sum(1 for v in p29 if v < 0.3), "mean": round(sum(p29) / len(p29), 3),
    }
    return {
        "n": len(y), "ybar": round(ybar, 3), "totalGrowth2125": round(tot_growth, 1), "tau": round(tau, 3),
        "lambda": lam, "chosen": chosen, "nTrees": nt,
        "cv": {"logit": cv_logit, "foOnly": cv_fo, "gbm": cv_gbm, "base": cv_base},
        "externalAuc": round(ext_auc, 3), "externalAucFo": round(ext_fo, 3), "nExternal": len(ext),
        "coef": coef, "dist": dist,
        # koefisien FO per 1 satuan peluang (bukan per simpangan baku), dipakai sebagai batas penyesuaian negara
        "foPerUnit": round(beta[1] / sd[0], 5),
    }, rows


# ----------------------------------------------------------------------------------------------- data ILO
def read_ilo():
    """Kembalikan {iso: {"L", "y0", "sL", "s0", "level": 2|1, "v": {kode: (vL, v0)}}}."""
    out = {}
    order = None
    level = None
    with open(os.path.join(RAW, "ilo_employment_isco08.txt"), encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\n")
            if line.startswith("#OC2") or line.startswith("#OCU"):
                level = 2 if line.startswith("#OC2") else 1
                order = line.split(" ", 1)[1].split(",")
                continue
            if not line or line.startswith("#"):
                continue
            head, data = line.split(";")
            iso, L, y0, sL, s0 = head.split(",")
            vals = {}
            for code, cell in zip(order, data.split(",")):
                if not cell:
                    continue
                a, _, b = cell.partition("/")
                vals[code] = (float(a) if a else None, float(b) if b else None)
            out[iso] = {"L": int(L), "y0": int(y0) if y0 else None, "sL": sL, "s0": s0 or None, "level": level, "v": vals}
    return out


# ----------------------------------------------------------------------------------------------- model B
def model_b(occupations, countries, fo_per_unit=0.0):
    ilo = read_ilo()
    # fitur kelompok (ISCO 2 digit) dari katalog, tertimbang pekerja AS 2025
    grp = {}
    for o in occupations:
        if not o.get("us") or not o["us"].get("emp"):
            continue
        fo = o["fo"] if o["fo"] is not None else None
        if fo is None:
            continue
        g = grp.setdefault(o["isco"][:2], {"w": 0.0, "x": 0.0, "l": 0.0, "h": 0.0, "n": 0})
        w = o["us"]["emp"]
        g["w"] += w
        g["x"] += w * fo
        g["l"] += w * (o["llm"] or 0)
        g["h"] += w * (1 if fo > 0.7 else 0)
        g["n"] += 1
    G2 = {k: {"x": v["x"] / v["w"], "l": v["l"] / v["w"], "h": v["h"] / v["w"], "n": v["n"], "emp": v["w"]} for k, v in grp.items()}
    # kelompok besar (1 digit) = gabungan kelompok 2 digit di katalog
    G1 = {}
    for k, v in grp.items():
        a = G1.setdefault(k[0], {"w": 0.0, "x": 0.0, "l": 0.0, "h": 0.0})
        for f in ("w", "x", "l", "h"):
            a[f] += v[f]
    G1 = {k: {"x": v["x"] / v["w"], "l": v["l"] / v["w"], "h": v["h"] / v["w"]} for k, v in G1.items()}

    def gfeat(code, level):
        if level == 2:
            if code in G2:
                return G2[code], False
            if code[:1] in G1 and code not in ("01", "02", "03"):
                return G1[code[:1]], True
            return None, None
        return (G1.get(code), True) if code in G1 else (None, None)

    cmap = {c["iso3"]: c for c in countries}

    def lw(c):
        if not c or not c.get("avg") or not c.get("ppp"):
            return None
        return math.log(c["avg"] * c["ppp"])

    # data latih: jendela 3-5 tahun, sumber sama, tahun terbaru >= 2018, kelompok 2 digit yang ada di katalog
    rows, groups = [], []
    for iso, d in ilo.items():
        if d["level"] != 2 or not d["y0"] or d["s0"] != d["sL"] or d["L"] < 2018 or not (3 <= d["L"] - d["y0"] <= 5):
            continue
        w = lw(cmap.get(iso))
        tot = d["v"].get("TOTAL")
        if w is None or not tot or not tot[0] or not tot[1]:
            continue
        for code, (vL, v0) in d["v"].items():
            if code not in G2 or vL is None or v0 is None:
                continue
            s0, s1 = v0 / tot[1], vL / tot[0]
            if v0 < 5 or s0 < 0.005:
                continue
            rows.append([G2[code]["x"], G2[code]["l"], w, 1 if s1 < s0 else 0, iso, code])
            groups.append(iso)
    raw = [[r[0], r[1], r[2]] for r in rows]
    y = [r[3] for r in rows]
    Z0, mu, sd = standardize(raw)

    def design(z):
        return [z[0], z[1], z[2], z[0] * z[2], z[1] * z[2]]

    X = [design(z) for z in Z0]

    def fp_lam(lam):
        def fp(Xtr, ytr, Xte):
            b = fit_logit(Xtr, ytr, lam)
            return pred_logit(b, Xte)
        return fp

    grid = {lam: cross_val(X, y, fp_lam(lam), reps=2, groups=groups) for lam in (1, 10, 100)}
    lam = min(grid, key=lambda k: grid[k]["logloss"])
    cvb = cross_val(X, y, fp_lam(lam), reps=3, groups=groups)
    beta = fit_logit(X, y, lam)

    # selang kepercayaan 90% dengan bootstrap per negara
    rng = random.Random(SEED)
    isos = sorted(set(groups))
    by_iso = {}
    for i, g in enumerate(groups):
        by_iso.setdefault(g, []).append(i)
    boots = []
    for _ in range(120):
        pick = [rng.choice(isos) for _ in isos]
        idx = [i for g in pick for i in by_iso[g]]
        boots.append(fit_logit([X[i] for i in idx], [y[i] for i in idx], lam, beta0=beta, iters=8))
    names = [("x", "Automation exposure kelompok", "Group automation exposure"),
             ("l", "LLM exposure kelompok", "Group LLM exposure"),
             ("w", "Log upah negara (PPP)", "Country log wage (PPP)"),
             ("xw", "Otomatisasi x upah", "Automation x wage"),
             ("lw", "LLM x upah", "LLM x wage")]
    coef = []
    for j, (k, a, b) in enumerate(names):
        vals = sorted(bt[j + 1] for bt in boots)
        lo, hi = vals[int(0.05 * len(vals))], vals[int(0.95 * len(vals)) - 1]
        coef.append({"key": k, "id": a, "en": b, "beta": round(beta[j + 1], 3), "lo": round(lo, 3), "hi": round(hi, 3)})

    us = cmap.get("USA")
    w_us = (lw(us) - mu[2]) / sd[2]
    bx, bl, bw, bxw, blw = beta[1:]

    cap = fo_per_unit * sd[0]  # koefisien FO model A per 1 simpangan baku fitur kelompok

    def offset(x, l, wz):
        xz = (x - mu[0]) / sd[0]
        lz = (l - mu[1]) / sd[1]
        dw = wz - w_us
        return bw * dw + max(bxw * dw, -cap) * xz + blw * dw * lz

    # simpan parameter untuk JavaScript + statistik per negara
    groups_out = {k: [round((v["x"] - mu[0]) / sd[0], 4), round((v["l"] - mu[1]) / sd[1], 4)] for k, v in G2.items()}
    groups1_out = {k: [round((v["x"] - mu[0]) / sd[0], 4), round((v["l"] - mu[1]) / sd[1], 4)] for k, v in G1.items()}
    occ_by_g = {}
    for o in occupations:
        if o.get("us") and o["us"].get("emp") and o.get("p29") is not None:
            occ_by_g.setdefault(o["isco"][:2], []).append(o)
    for c in countries:
        w = lw(c)
        if w is None:
            continue
        wz = (w - mu[2]) / sd[2]
        c["lwz"] = round(wz, 4)
        d = ilo.get(c["iso3"])
        if not d:
            continue
        tot = d["v"].get("TOTAL")
        if not tot or not tot[0]:
            continue
        shares, hi, pav, cov = {}, 0.0, 0.0, 0.0
        for code, (vL, _) in d["v"].items():
            if code in ("TOTAL", "X") or vL is None:
                continue
            feat, _imp = gfeat(code, d["level"])
            if feat is None:
                continue
            s = vL / tot[0]
            shares[code] = round(s * 100, 1)
            hi += s * feat["h"]
            # rata-rata peluang tergeser di kelompok ini untuk negara ini
            members = occ_by_g.get(code) if d["level"] == 2 else [o for k, v in occ_by_g.items() if k[0] == code for o in v]
            if not members:
                members = [o for k, v in occ_by_g.items() if k[0] == code[0] for o in v]
            if members:
                wt = sum(o["us"]["emp"] for o in members)
                pg = sum(o["us"]["emp"] * sigmoid(logit(o["p29"]) + offset(
                    o["fo"] if o["fo"] is not None else feat["x"], o["llm"] if o["llm"] is not None else feat["l"], wz))
                    for o in members) / wt
                pav += s * pg
                cov += s
        if cov < 0.5:
            continue
        top = sorted(shares.items(), key=lambda kv: -kv[1])
        c["emp"] = {"y": d["L"], "lvl": d["level"], "tot": round(tot[0]), "g": dict(top),
                    "hi": round(hi / cov * 100, 1), "p": round(pav / cov, 3), "cov": round(cov * 100, 1)}
        if d["y0"] and d["s0"] == d["sL"] and tot[1]:
            ch = {}
            for code, (vL, v0) in d["v"].items():
                if code in ("TOTAL", "X") or vL is None or not v0 or v0 < 5:
                    continue
                ch[code] = round((vL / tot[0] - v0 / tot[1]) * 100, 2)
            c["emp"]["y0"] = d["y0"]
            c["emp"]["ch"] = ch
    return {
        "n": len(y), "nCountries": len(isos), "ybar": round(sum(y) / len(y), 3), "lambda": lam, "cv": cvb,
        "coef": coef, "mu": [round(v, 5) for v in mu], "sd": [round(v, 5) for v in sd],
        "b": [round(v, 5) for v in beta], "wUS": round(w_us, 4), "cap": round(cap, 5), "g2": groups_out, "g1": groups1_out,
    }


def run(occupations, countries):
    ep_total_pct = float(next(r for r in read_raw("bls_ep_2025_35.csv") if r["code"] == "00-0000")["pct"])
    a, _rows = model_a(occupations, ep_total_pct)
    a["epTotal"] = ep_total_pct
    b = model_b(occupations, countries, a["foPerUnit"])
    return {"a": a, "b": b}


if __name__ == "__main__":
    print(__doc__)
