/*
 * Space background: an animated 3D Solar System behind the page.
 * Faster Keplerian orbits, visible planetary rotation, dynamic solar lighting,
 * rotating Saturn rings, subtle star/particle drift, and non-stop 60 FPS motion.
 */
(function initSpaceBackground() {
	"use strict";

	const TAU = Math.PI * 2;
	const D2R = Math.PI / 180;
	const INV255 = 1 / 255;
	const OVER = 0.04;
	const ORBIT_RATIO = 0.42;
	const SKY_RES = 0.6;
	const HAZE = [18, 28, 62];
	const STAR_TINTS = ["255,255,255", "190,215,255", "255,220,170"];
	const STAR_SIZES = [5, 8, 12, 18];

	const LANDS = [[[-168,66],[-156,71],[-140,70],[-125,70],[-110,73],[-95,72],[-85,68],[-80,63],[-94,59],[-82,55],[-79,52],[-77,58],[-64,60],[-60,55],[-56,52],[-66,45],[-70,42],[-76,38],[-76,34],[-81,31],[-80,26],[-82,27],[-84,30],[-89,30],[-94,29],[-97,27],[-97,22],[-92,18],[-88,21],[-87,16],[-83,15],[-83,10],[-78,8],[-84,10],[-88,13],[-92,15],[-97,16],[-105,20],[-110,24],[-112,30],[-115,30],[-118,34],[-122,37],[-124,42],[-124,48],[-130,54],[-138,58],[-150,60],[-160,58],[-165,62]],[[-73,78],[-60,82],[-30,83],[-20,80],[-22,70],[-42,60],[-50,64],[-55,70],[-68,76]],[[-78,8],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-5],[-39,-14],[-41,-22],[-48,-26],[-53,-34],[-58,-38],[-65,-42],[-68,-50],[-70,-55],[-74,-50],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0]],[[-9,43],[-9,37],[-5,36],[0,38],[3,43],[8,44],[12,42],[16,41],[13,45],[19,42],[22,37],[24,38],[26,41],[29,41],[27,37],[30,36],[35,36],[36,34],[34,31],[35,29],[38,27],[43,13],[52,16],[57,25],[56,26],[61,25],[67,25],[72,21],[77,8],[80,15],[83,17],[87,21],[92,22],[95,16],[98,8],[101,3],[104,1],[103,10],[106,10],[109,12],[108,20],[113,22],[121,31],[122,38],[126,36],[129,35],[130,42],[141,46],[140,52],[156,57],[163,62],[178,65],[180,68],[180,72],[140,72],[120,73],[105,78],[90,76],[80,73],[70,73],[60,70],[45,68],[40,66],[32,70],[25,71],[15,68],[10,64],[5,60],[5,58],[10,59],[12,56],[10,54],[8,54],[6,53],[2,51],[-2,48],[-5,48],[-2,44]],[[-17,21],[-17,15],[-16,11],[-13,8],[-8,4],[0,5],[8,4],[10,2],[9,-1],[12,-5],[13,-12],[12,-18],[16,-27],[18,-34],[25,-34],[32,-28],[35,-24],[35,-18],[40,-15],[40,-10],[39,-4],[43,2],[51,11],[44,10],[43,12],[37,20],[33,30],[32,31],[25,32],[20,31],[10,33],[10,37],[0,36],[-6,36],[-9,30],[-14,27]],[[114,-22],[114,-34],[118,-35],[126,-32],[131,-31],[137,-35],[140,-38],[146,-39],[150,-37],[153,-28],[153,-25],[146,-19],[142,-11],[141,-17],[136,-15],[131,-11],[126,-14],[122,-18]],[[-180,-70],[-120,-72],[-60,-65],[0,-70],[60,-67],[120,-66],[180,-70],[180,-90],[-180,-90]],[[-5,50],[1,51],[-1,53],[-3,56],[-5,58],[-6,55],[-3,54],[-5,52]],[[-24,65],[-14,66],[-14,64],[-22,63]],[[130,31],[135,34],[141,36],[142,41],[140,40],[136,37],[131,34]],[[120,18],[122,18],[124,13],[121,12],[120,14]],[[109,1],[110,-3],[116,-4],[118,1],[117,7],[112,3]],[[95,5],[98,2],[106,-6],[104,-5]],[[105,-6],[112,-7],[114,-8],[106,-7]],[[131,-1],[141,-3],[150,-10],[141,-9],[137,-5]],[[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],[[172,-34],[178,-38],[175,-41],[167,-46],[172,-41]]];

	const PLANET_DEFS = [
		{ key: "mercury", kind: "mercury", a: 0.085, th0: 0.35, r: 0.015, haze: 0, rim: [180, 175, 170], rimStr: 0.12, tilt: 0.03, spin: 0.14, TW: 256, TH: 128, seed: 101 },
		{ key: "venus", kind: "venus", a: 0.11, th0: -0.5, r: 0.031, haze: 0.05, rim: [255, 230, 150], rimStr: 0.52, tilt: 0.05, spin: -0.1, TW: 256, TH: 128, seed: 102 },
		{ key: "earth", kind: "earth", isEarth: true, a: 0.132, th0: 0.6, r: 0.086, haze: 0, rim: [95, 168, 255], rimStr: 0.95, tilt: 0.41, spin: 0.72, cloudSpin: 0.9, TW: 512, TH: 256, seed: 103 },
		{ key: "mars", kind: "mars", a: 0.158, th0: -0.7, r: 0.025, haze: 0.18, rim: [220, 125, 80], rimStr: 0.32, tilt: 0.44, spin: 0.32, TW: 256, TH: 128, seed: 104 },
		{ key: "jupiter", kind: "jupiter", a: 0.205, th0: 0.22, r: 0.086, haze: 0.08, rim: [235, 210, 180], rimStr: 0.28, tilt: -0.05, spin: 0.42, TW: 512, TH: 256, seed: 105 },
		{ key: "saturn", kind: "saturn", a: 0.262, th0: -0.5, r: 0.066, haze: 0.12, rim: [245, 232, 185], rimStr: 0.32, tilt: 0.45, spin: 0.36, ring: { tilt: 0.0, inner: 1.25, outer: 2.32, flat: 0.28, col: [228, 208, 168] }, TW: 512, TH: 256, seed: 106 },
		{ key: "uranus", kind: "uranus", a: 0.296, th0: 0.15, r: 0.041, haze: 0.22, rim: [135, 235, 255], rimStr: 0.62, tilt: 1.2, spin: 0.26, TW: 256, TH: 128, seed: 107 },
		{ key: "neptune", kind: "neptune", a: 0.335, th0: -0.65, r: 0.041, haze: 0.22, rim: [85, 140, 255], rimStr: 0.72, tilt: 0.5, spin: 0.28, TW: 256, TH: 128, seed: 108 },
	];

	/* ---------- DOM ---------- */
	const root = document.createElement("div");
	root.id = "space-bg";
	root.setAttribute("aria-hidden", "true");
	root.style.cssText = "position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;user-select:none;";

	const sky = { cv: document.createElement("canvas") };
	sky.ctx = sky.cv.getContext("2d");

	const fxCv = document.createElement("canvas");
	fxCv.className = "space-layer space-fx";
	fxCv.style.cssText = "position:absolute;display:block;pointer-events:none;will-change:transform;";
	root.appendChild(fxCv);
	const fx = { cv: fxCv, ctx: fxCv.getContext("2d") };

	const planetsWrap = document.createElement("div");
	planetsWrap.className = "space-planets";
	planetsWrap.style.cssText = "position:absolute;pointer-events:none;will-change:transform;";
	root.appendChild(planetsWrap);

	if (!sky.ctx || !fx.ctx) return;
	document.body.prepend(root);

	/* ---------- state ---------- */
	let started = false;
	let W = 0, H = 0, LW = 0, LH = 0, DPR = 1, small = false, tablet = false, dark = true;
	let sunX = 0, sunY = 0, sunR = 0, orbitSpan = 0;
	let sunSprite = null, sunRaysSprite = null, flareSprite = null, moteSprite = null, moteSpriteDark = null;
	let starSprites = [], stars = [], motes = [], flares = [], orbitCv = null, planets = [], TEX = null;
	const par = { x: 0, y: 0, tx: 0, ty: 0 };
	let sunEl = null, sunRaysEl = null, flareEls = [];
	const PB = { x0: 0, y0: 0, w: 0, h: 0 };
	let lastT = 0;

	/* ---------- helpers ---------- */
	const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
	const smooth = (a, b, v) => {
		const t = clamp01((v - a) / (b - a));
		return t * t * (3 - 2 * t);
	};
	const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
	const gauss = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(TAU * Math.random());
	const norm3 = (v) => {
		const l = Math.hypot(v[0], v[1], v[2]) || 1;
		return [v[0] / l, v[1] / l, v[2] / l];
	};
	const isDark = () => {
		const t = document.documentElement.getAttribute("data-theme");
		return t === "dark" || (t !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
	};
	const planetsOn = () => dark;

	function hash3(x, y, z) {
		let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1442695041);
		h = Math.imul(h ^ (h >>> 13), 1274126177);
		return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
	}
	function vnoise(x, y, z) {
		const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z);
		const fx_ = x - x0, fy = y - y0, fz = z - z0;
		const ux = fx_ * fx_ * (3 - 2 * fx_), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
		const c = (a, b, d) => hash3(x0 + a, y0 + b, z0 + d);
		const l = (a, b, t) => a + (b - a) * t;
		return l(
			l(l(c(0, 0, 0), c(1, 0, 0), ux), l(c(0, 1, 0), c(1, 1, 0), ux), uy),
			l(l(c(0, 0, 1), c(1, 0, 1), ux), l(c(0, 1, 1), c(1, 1, 1), ux), uy),
			uz
		);
	}
	function fbm(x, y, z, oct) {
		let s = 0, a = 0.5, n = 0;
		for (let i = 0; i < oct; i++) {
			s += a * vnoise(x, y, z);
			n += a;
			x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5;
		}
		return s / n;
	}

	function glowCanvas(size, stops) {
		const c = document.createElement("canvas");
		c.width = c.height = Math.max(2, size);
		const g = c.getContext("2d");
		const h = c.width / 2;
		const grd = g.createRadialGradient(h, h, 0, h, h, h);
		for (const [o, col] of stops) grd.addColorStop(o, col);
		g.fillStyle = grd;
		g.fillRect(0, 0, c.width, c.height);
		return c;
	}

	function buildSunRaysSprite(size) {
		const c = document.createElement("canvas");
		c.width = c.height = Math.max(4, size);
		const g = c.getContext("2d");
		const h = c.width / 2;
		g.translate(h, h);
		for (let i = 0; i < 18; i++) {
			const ang = (i / 18) * TAU;
			const len = h * (0.68 + (i % 3) * 0.14);
			g.save();
			g.rotate(ang);
			const grd = g.createLinearGradient(0, 0, len, 0);
			grd.addColorStop(0, "rgba(255,215,130,0.24)");
			grd.addColorStop(0.35, "rgba(255,150,60,0.11)");
			grd.addColorStop(1, "rgba(255,90,20,0)");
			g.fillStyle = grd;
			g.beginPath();
			g.moveTo(0, -h * 0.04);
			g.lineTo(len, -h * 0.12);
			g.lineTo(len, h * 0.12);
			g.lineTo(0, h * 0.04);
			g.closePath();
			g.fill();
			g.restore();
		}
		return c;
	}

	function blob(c, x, y, r, rgb, a) {
		const g = c.createRadialGradient(x, y, 0, x, y, r);
		g.addColorStop(0, `rgba(${rgb},${a})`);
		g.addColorStop(1, `rgba(${rgb},0)`);
		c.fillStyle = g;
		c.fillRect(x - r, y - r, r * 2, r * 2);
	}

	/* ---------- planet textures ---------- */
	function landMask(TW, TH) {
		const cv = document.createElement("canvas");
		cv.width = TW; cv.height = TH;
		const g = cv.getContext("2d", { willReadFrequently: true });
		g.fillStyle = "#fff";
		for (const poly of LANDS) {
			g.beginPath();
			poly.forEach(([lo, la], i) => {
				const x = ((lo + 180) / 360) * TW, y = ((90 - la) / 180) * TH;
				if (i) g.lineTo(x, y); else g.moveTo(x, y);
			});
			g.closePath();
			g.fill();
		}
		const d = g.getImageData(0, 0, TW, TH).data;
		const m = new Float32Array(TW * TH);
		for (let k = 0; k < m.length; k++) m[k] = d[k * 4 + 3] / 255;
		return m;
	}

	function buildTexture(def) {
		const TW = def.TW, TH = def.TH, N = TW * TH, s = def.seed;
		const R = new Uint8Array(N), G = new Uint8Array(N), B = new Uint8Array(N), C = new Uint8Array(N), O = new Uint8Array(N);
		const mask = def.kind === "earth" ? landMask(TW, TH) : null;

		for (let j = 0; j < TH; j++) {
			const lat = (90 - ((j + 0.5) / TH) * 180) * D2R;
			const cl = Math.cos(lat), sl = Math.sin(lat);
			for (let i = 0; i < TW; i++) {
				const lon = (((i + 0.5) / TW) * 360 - 180) * D2R;
				const px = cl * Math.sin(lon), py = sl, pz = cl * Math.cos(lon);
				const n = fbm(px * 3 + s, py * 3, pz * 3, 3);
				let col = [0.5, 0.5, 0.5], cloud = 0, ocean = 0;

				switch (def.kind) {
					case "earth": {
						const edge = mask[j * TW + i];
						const land = smooth(0.42, 0.58, edge + (n - 0.5) * 0.4);
						const sh = smooth(0.24, 0.52, edge + (n - 0.5) * 0.4);
						const water = lerp3([0.015, 0.08, 0.27], [0.06, 0.3, 0.5], sh);
						const n2 = fbm(px * 5 + s + 9, py * 5, pz * 5, 3);
						const green = lerp3([0.16, 0.36, 0.13], [0.09, 0.24, 0.09], smooth(0.45, 0.6, n2));
						const earthLand = lerp3(green, [0.4, 0.28, 0.16], smooth(0.58, 0.74, n2) * 0.78);
						const band = clamp01(1 - Math.abs(Math.abs(lat) / D2R - 24) / 14);
						const desert = smooth(0.5, 0.7, n) * band;
						const landCol = lerp3(earthLand, [0.7, 0.58, 0.39], desert);
						col = lerp3(water, landCol, land);
						col = lerp3(col, [0.94, 0.96, 0.98], smooth(1.2, 1.35, Math.abs(lat)));
						cloud = smooth(0.5, 0.73, fbm(px * 2.5 + 3.3, py * 2.9, pz * 2.5, 3)) * 0.92;
						ocean = land < 0.5 ? 1 : 0;
						break;
					}
					case "mercury": {
						const crater = smooth(0.55, 0.7, fbm(px * 6 + s, py * 6, pz * 6, 3));
						col = lerp3([0.54, 0.51, 0.49], [0.36, 0.34, 0.33], crater).map((v) => v * (0.8 + 0.25 * n));
						break;
					}
					case "venus": {
						const b = 0.5 + 0.5 * Math.sin(lat * 7 + 2 * n);
						col = lerp3([0.96, 0.87, 0.62], [0.82, 0.7, 0.45], b);
						cloud = smooth(0.4, 0.8, n) * 0.42;
						break;
					}
					case "mars": {
						const darkBand = smooth(0.52, 0.68, n);
						col = lerp3([0.76, 0.4, 0.23], [0.39, 0.21, 0.14], darkBand * 0.55);
						col = lerp3(col, [0.92, 0.9, 0.88], smooth(1.12, 1.35, Math.abs(lat)));
						break;
					}
					case "jupiter": {
						const b = 0.5 + 0.5 * Math.sin(lat * 12 + 1.6 * n);
						col = lerp3([0.93, 0.86, 0.74], [0.7, 0.52, 0.36], b);
						col = lerp3(col, [0.52, 0.36, 0.25], smooth(0.7, 0.9, b) * 0.42);
						let dl = lon - 0.6;
						dl = ((dl + Math.PI) % TAU + TAU) % TAU - Math.PI;
						const d = Math.hypot(dl * Math.cos(-0.38) * 1.6, (lat + 0.38) * 2.6);
						col = lerp3(col, [0.75, 0.33, 0.22], smooth(0.34, 0.2, d) * 0.92);
						cloud = smooth(0.55, 0.8, fbm(px * 12, py * 12, pz * 12, 2)) * 0.25;
						break;
					}
					case "saturn": {
						const b = 0.5 + 0.5 * Math.sin(lat * 9 + 1.2 * n);
						col = lerp3([0.96, 0.89, 0.72], [0.82, 0.7, 0.5], b);
						break;
					}
					case "uranus": {
						const b = 0.5 + 0.5 * Math.sin(lat * 4 + n);
						col = lerp3([0.62, 0.86, 0.92], [0.48, 0.78, 0.87], b);
						break;
					}
					case "neptune": {
						const b = 0.5 + 0.5 * Math.sin(lat * 8 + n);
						col = lerp3([0.19, 0.42, 0.94], [0.1, 0.26, 0.72], b);
						cloud = smooth(0.6, 0.8, fbm(px * 5, py * 5, pz * 5, 3)) * 0.62;
						break;
					}
				}
				const k = j * TW + i;
				R[k] = Math.round(clamp01(col[0]) * 255);
				G[k] = Math.round(clamp01(col[1]) * 255);
				B[k] = Math.round(clamp01(col[2]) * 255);
				C[k] = Math.round(clamp01(cloud) * 255);
				O[k] = ocean;
			}
		}
		return { TW, TH, R, G, B, C, O };
	}

	/* ---------- sphere shading ---------- */
	function buildGeom(D, Rpx, TW, TH) {
		const c0 = D / 2;
		const tmpIdx = [], tmpCol = [], tmpRow = [], tmpAlpha = [], tmpNx = [], tmpNy = [], tmpNz = [], tmpRim = [];
		for (let y = 0; y < D; y++) {
			for (let x = 0; x < D; x++) {
				const k = y * D + x;
				const nx = (x + 0.5 - c0) / Rpx, ny = -(y + 0.5 - c0) / Rpx;
				const r = Math.hypot(nx, ny);
				if (r >= 1) continue;
				const nz = Math.sqrt(1 - r * r);
				tmpIdx.push(k);
				tmpAlpha.push(Math.round(clamp01((1 - r) * Rpx + 0.5) * 255));
				tmpCol.push(Math.floor(((Math.atan2(nx, nz) + Math.PI) / TAU) * TW) % TW);
				tmpRow.push(Math.min(TH - 1, Math.floor(((Math.PI / 2 - Math.asin(Math.max(-1, Math.min(1, ny)))) / Math.PI) * TH)) * TW);
				tmpNx.push(nx); tmpNy.push(ny); tmpNz.push(nz);
				tmpRim.push(Math.pow(1 - nz, 3));
			}
		}
		return {
			D,
			count: tmpIdx.length,
			discIdx: new Int32Array(tmpIdx),
			pCol: new Int32Array(tmpCol),
			pRow: new Int32Array(tmpRow),
			pAlpha: new Uint8Array(tmpAlpha),
			pNx: new Float32Array(tmpNx),
			pNy: new Float32Array(tmpNy),
			pNz: new Float32Array(tmpNz),
			pRim: new Float32Array(tmpRim),
		};
	}

	function paintSphere(p, shift, cloudShift, L) {
		const T = p.tex, G = p.geom, out = p.img.data, TW = T.TW, mask = TW - 1;
		const hz = p.haze, invHz = 1 - hz, rk = p.rimStr, rc = p.rim;
		const lx = L[0], ly = L[1], lz = L[2];
		const Hv = norm3([lx, ly, lz + 1]);
		const hasClouds = p.isEarth === true;

		for (let i = 0; i < G.count; i++) {
			const o = G.discIdx[i] * 4;
			const nx = G.pNx[i], ny = G.pNy[i], nz = G.pNz[i];
			const d = nx * lx + ny * ly + nz * lz;
			const Lval = clamp01(d * 1.48 + 0.11);
			const specDot = nx * Hv[0] + ny * Hv[1] + nz * Hv[2];
			const spec = specDot > 0 ? Math.pow(specDot, 28) : 0;

			const idx = G.pRow[i] + ((G.pCol[i] - shift + TW) & mask);
			const cloudIdx = hasClouds ? G.pRow[i] + ((G.pCol[i] - cloudShift + TW) & mask) : idx;
			const c = T.C[cloudIdx] * INV255, keep = 1 - c;
			const lit = 0.06 + 0.94 * Lval, cl = 255 * (0.12 + 0.88 * Lval);
			const glint = T.O[idx] * spec * Lval * keep * 145;
			const rim = G.pRim[i] * rk * (0.28 + 0.72 * Lval);

			out[o] = (T.R[idx] * lit * keep + cl * c + glint + rim * rc[0]) * invHz + HAZE[0] * hz;
			out[o + 1] = (T.G[idx] * lit * keep + cl * c + glint + rim * rc[1]) * invHz + HAZE[1] * hz;
			out[o + 2] = (T.B[idx] * lit * keep + cl * c + glint * 1.05 + rim * rc[2]) * invHz + HAZE[2] * hz;
			out[o + 3] = G.pAlpha[i];
		}
		p.cctx.putImageData(p.img, 0, 0);
	}

	/* ---------- Saturn rings ---------- */
	function buildRingGeom(p) {
		const ring = p.ring, Rpx = p.R * DPR;
		const S = Math.ceil(ring.outer * Rpx * 2 + 6);
		const back = document.createElement("canvas"), front = document.createElement("canvas");
		back.width = back.height = front.width = front.height = S;
		const bctx = back.getContext("2d"), fctx = front.getContext("2d");
		const bi = bctx.createImageData(S, S), fi = fctx.createImageData(S, S);
		const c0 = S / 2;
		const idxArr = [], rrArr = [], phiArr = [], uxArr = [], vyArr = [], alphaArr = [], frontArr = [];

		for (let y = 0; y < S; y++) {
			for (let x = 0; x < S; x++) {
				const u = x + 0.5 - c0, v = y + 0.5 - c0, vRing = v / ring.flat;
				const rr = Math.sqrt(u * u + vRing * vRing) / Rpx;
				if (rr < ring.inner || rr > ring.outer) continue;
				const edge = Math.min((rr - ring.inner) / 0.05, (ring.outer - rr) / 0.08, 1);
				let a = clamp01(edge) * 0.88 * (0.72 + 0.28 * Math.sin(rr * 38));
				if (rr > 1.62 && rr < 1.7) a *= 0.1;
				idxArr.push((y * S + x) * 4);
				rrArr.push(rr);
				phiArr.push(Math.atan2(vRing, u));
				uxArr.push(u / Rpx);
				vyArr.push(vRing / Rpx);
				alphaArr.push(a);
				frontArr.push(v < 0 ? 0 : 1);
			}
		}

		p.ringBack = back; p.ringFront = front;
		p.ringBackCtx = bctx; p.ringFrontCtx = fctx;
		p.ringBackImg = bi; p.ringFrontImg = fi;
		p.ringS = S; p.lastRingUpdate = -999;
		p.ringGeom = {
			count: idxArr.length,
			idx: new Int32Array(idxArr),
			rr: new Float32Array(rrArr),
			phi: new Float32Array(phiArr),
			ux: new Float32Array(uxArr),
			vy: new Float32Array(vyArr),
			alphaBase: new Float32Array(alphaArr),
			isFront: new Uint8Array(frontArr),
		};
	}

	function paintSaturnRings(p, t, L) {
		const rg = p.ringGeom, bi = p.ringBackImg.data, fi = p.ringFrontImg.data, col = p.ring.col;
		const ringSpin = t * 0.95;
		const lx = L[0], lz = L[2], lPlane = norm3([lx, lz, 0]);

		for (let i = 0; i < rg.count; i++) {
			const o = rg.idx[i], rr = rg.rr[i], phi = rg.phi[i] + ringSpin;
			const shimmer = 0.86 + 0.14 * Math.sin(phi * 5 + rr * 14) * Math.cos(phi * 3 - rr * 8);
			const ux = rg.ux[i], vz = rg.vy[i];
			const alongSun = ux * lPlane[0] + vz * lPlane[1];
			let shadow = 1;
			if (alongSun < 0) {
				const perp = Math.abs(ux * lPlane[1] - vz * lPlane[0]);
				if (perp < 1.02) shadow = smooth(0.86, 1.02, perp) * 0.82 + 0.18;
			}
			const sunFacing = 0.78 + 0.22 * clamp01(((ux * lx - vz * lz) / (rr + 0.1)) * 0.5 + 0.5);
			const shade = shadow * sunFacing * shimmer;
			const target = rg.isFront[i] ? fi : bi;
			target[o] = Math.round(col[0] * shade);
			target[o + 1] = Math.round(col[1] * shade * 0.99);
			target[o + 2] = Math.round(col[2] * shade * 0.96);
			target[o + 3] = Math.round(rg.alphaBase[i] * shimmer * 255);
		}
		p.ringBackCtx.putImageData(p.ringBackImg, 0, 0);
		p.ringFrontCtx.putImageData(p.ringFrontImg, 0, 0);
	}

	/* ---------- sprites & sky ---------- */
	function buildSprites() {
		starSprites = STAR_TINTS.map((t) =>
			STAR_SIZES.map((d) =>
				glowCanvas(Math.round(d * DPR), [
					[0, `rgba(${t},1)`],
					[0.25, `rgba(${t},0.85)`],
					[0.6, `rgba(${t},0.2)`],
					[1, `rgba(${t},0)`],
				])
			)
		);
		moteSprite = glowCanvas(Math.round(12 * DPR), [
			[0, "rgba(220,225,255,0.92)"],
			[0.4, "rgba(195,180,255,0.38)"],
			[1, "rgba(200,210,255,0)"],
		]);
		moteSpriteDark = glowCanvas(Math.round(12 * DPR), [
			[0, "rgba(70,90,150,0.9)"],
			[0.4, "rgba(70,90,150,0.3)"],
			[1, "rgba(70,90,150,0)"],
		]);
		sunSprite = glowCanvas(Math.round(6.6 * sunR * DPR), [
			[0, "rgba(255,250,230,1)"],
			[0.09, "rgba(255,222,150,1)"],
			[0.22, "rgba(255,156,64,1)"],
			[0.28, "rgba(255,122,42,0.88)"],
			[0.34, "rgba(255,102,32,0.34)"],
			[0.56, "rgba(255,82,22,0.10)"],
			[0.82, "rgba(180,60,40,0.03)"],
			[1, "rgba(255,70,20,0)"],
		]);
		sunRaysSprite = buildSunRaysSprite(Math.round(4.4 * sunR * DPR));
		flareSprite = glowCanvas(Math.round(64 * DPR), [
			[0, "rgba(255,180,100,0.95)"],
			[0.3, "rgba(255,115,50,0.52)"],
			[1, "rgba(255,80,30,0)"],
		]);
	}

	function renderSky() {
		const c = sky.ctx;
		c.setTransform(SKY_RES, 0, 0, SKY_RES, 0, 0);
		c.clearRect(0, 0, LW, LH);
		if (!dark) {
			const g = c.createLinearGradient(0, 0, 0, LH);
			g.addColorStop(0, "#eef3ff"); g.addColorStop(1, "#fbf8ff");
			c.fillStyle = g; c.fillRect(0, 0, LW, LH);
			blob(c, LW * 0.8, LH * 0.2, LW * 0.35, "170,190,255", 0.18);
			blob(c, LW * 0.2, LH * 0.8, LW * 0.3, "220,200,255", 0.16);
			return;
		}
		const g = c.createLinearGradient(0, 0, 0, LH);
		g.addColorStop(0, "#060820"); g.addColorStop(0.55, "#080b26"); g.addColorStop(1, "#020308");
		c.fillStyle = g; c.fillRect(0, 0, LW, LH);

		const big = Math.max(LW, LH);
		for (const [x, y, r, rgb, a] of [
			[0.82, 0.25, 0.42, "120,70,210", 0.28],
			[0.22, 0.78, 0.5, "40,90,190", 0.21],
			[0.62, 0.86, 0.36, "170,60,160", 0.14],
			[0.42, 0.14, 0.3, "60,160,200", 0.11],
			[0.92, 0.75, 0.3, "90,60,170", 0.15],
			[0.08, 0.2, 0.3, "70,50,150", 0.14],
		]) blob(c, x * LW, y * LH, r * big, rgb, a);

		for (let i = 0; i < 2200; i++) {
			const u = Math.random();
			const x = u * LW * 1.05 - 0.02 * LW;
			const y = LH * (0.82 - 0.74 * u) + gauss() * 0.09 * LH;
			c.fillStyle = `rgba(${Math.random() < 0.5 ? "210,200,255" : "255,230,200"},${(0.08 + Math.random() * 0.35).toFixed(2)})`;
			c.fillRect(x, y, 1.2, 1.2);
		}
		for (const [x, y, s, ang] of [
			[0.07, 0.12, 0.012, 0.4],
			[0.3, 0.9, 0.009, -0.6],
			[0.78, 0.52, 0.011, 0.2],
			[0.45, 0.07, 0.007, 0.9],
		]) {
			c.save();
			c.translate(x * LW, y * LH); c.rotate(ang); c.scale(1, 0.45);
			blob(c, 0, 0, s * big, "230,220,255", 0.32);
			c.restore();
		}
	}

	function buildOrbits() {
		const cv = document.createElement("canvas");
		cv.width = Math.max(2, Math.round(PB.w * DPR));
		cv.height = Math.max(2, Math.round(PB.h * DPR));
		const g = cv.getContext("2d");
		g.setTransform(DPR, 0, 0, DPR, 0, 0);
		const cx = sunX - PB.x0, cy = sunY - PB.y0;
		for (const def of PLANET_DEFS) {
			const a = def.a * orbitSpan, b = a * ORBIT_RATIO;
			g.beginPath();
			g.ellipse(cx, cy, a, b, 0, 0, TAU);
			g.strokeStyle = "rgba(120,160,255,0.11)"; g.lineWidth = 4; g.stroke();
			g.strokeStyle = "rgba(195,220,255,0.34)"; g.lineWidth = 1; g.stroke();
		}
		const ab = 0.181 * orbitSpan;
		g.fillStyle = "rgba(195,185,175,0.52)";
		for (let i = 0; i < 280; i++) {
			const t = Math.random() * TAU, rr = ab * (1 + gauss() * 0.014);
			g.fillRect(cx + rr * Math.cos(t), cy + rr * ORBIT_RATIO * Math.sin(t), 1.3, 1.3);
		}
		orbitCv = cv;
	}

	function makeStars() {
		const n = small ? 220 : 460;
		stars = [];
		for (let i = 0; i < n; i++) {
			const size = Math.floor(Math.pow(Math.random(), 3) * STAR_SIZES.length);
			const tint = Math.random() < 0.6 ? 0 : Math.random() < 0.5 ? 1 : 2;
			const depth = 0.3 + (size / STAR_SIZES.length) * 0.7;
			stars.push({
				x: Math.random() * LW, y: Math.random() * LH,
				vx: (0.015 + Math.random() * 0.025) * depth,
				vy: (-0.006 + (Math.random() - 0.5) * 0.012) * depth,
				spr: starSprites[tint][size], d: STAR_SIZES[size],
				b: 0.38 + Math.random() * 0.62, tw: 0.6 + Math.random() * 2.2, ph: Math.random() * TAU,
			});
		}
	}

	function makeMotes() {
		const n = small ? 36 : 95;
		motes = [];
		for (let i = 0; i < n; i++) {
			motes.push({
				x: Math.random() * LW, y: Math.random() * LH,
				vx: (Math.random() - 0.5) * 0.16, vy: -0.03 - Math.random() * 0.08,
				s: 1 + Math.random() * 1.7, a: 0.24 + Math.random() * 0.52, tw: 0.4 + Math.random() * 0.9, ph: Math.random() * TAU,
			});
		}
	}

	function makeFlares() {
		flares = [0, 1, 2, 3, 4].map((idx) => ({
			a: (idx / 5) * TAU + Math.random() * 0.5,
			sp: (idx % 2 === 0 ? 1 : -1) * (0.09 + Math.random() * 0.08),
			s: sunR * (0.36 + Math.random() * 0.32),
			p: 0.9 + Math.random() * 0.9, ph: Math.random() * TAU,
		}));
	}

	function planetPos(p, ang) {
		const a = p.a * orbitSpan;
		return [sunX + a * Math.cos(ang), sunY + a * ORBIT_RATIO * Math.sin(ang)];
	}

	function planetLightDir(ang, tilt) {
		const lx0 = -Math.cos(ang), ly0 = ORBIT_RATIO * Math.sin(ang), lz0 = -0.62 * Math.sin(ang) + 0.28;
		const ct = Math.cos(tilt), st = Math.sin(tilt);
		return norm3([lx0 * ct - ly0 * st, lx0 * st + ly0 * ct, lz0]);
	}

	function bodyCanvas(cssW, cssH, devW, devH) {
		const cv = document.createElement("canvas");
		cv.width = devW; cv.height = devH;
		cv.style.cssText = `position:absolute;left:0;top:0;width:${cssW}px;height:${cssH}px;will-change:transform;`;
		planetsWrap.appendChild(cv);
		return cv;
	}

	function setupPlanets() {
		planetsWrap.textContent = "";
		planets = [];
		if (!TEX) TEX = PLANET_DEFS.map(buildTexture);

		if (orbitCv) {
			const orbitEl = bodyCanvas(PB.w, PB.h, orbitCv.width, orbitCv.height);
			orbitEl.style.zIndex = "1";
			orbitEl.getContext("2d").drawImage(orbitCv, 0, 0);
		}

		const sunZ = Math.round(sunY * 10);
		const raysCss = 4.4 * sunR;
		sunRaysEl = bodyCanvas(raysCss, raysCss, sunRaysSprite.width, sunRaysSprite.height);
		sunRaysEl.style.zIndex = String(sunZ - 1);
		sunRaysEl.getContext("2d").drawImage(sunRaysSprite, 0, 0);

		const sunCss = 6.6 * sunR;
		sunEl = bodyCanvas(sunCss, sunCss, sunSprite.width, sunSprite.height);
		sunEl.style.zIndex = String(sunZ);
		sunEl.getContext("2d").drawImage(sunSprite, 0, 0);
		sunEl.style.transform = `translate3d(${(sunX - sunCss / 2 - PB.x0).toFixed(2)}px, ${(sunY - sunCss / 2 - PB.y0).toFixed(2)}px, 0)`;

		flareEls = flares.map((f) => {
			const el = bodyCanvas(f.s, f.s, flareSprite.width, flareSprite.height);
			el.style.zIndex = String(sunZ + 1);
			el.getContext("2d").drawImage(flareSprite, 0, 0);
			return el;
		});

		const radiusScale = small ? Math.max(LH * 0.78, LW * 0.56) : LH;
		for (let i = 0; i < PLANET_DEFS.length; i++) {
			const def = PLANET_DEFS[i];
			const p = Object.assign({}, def, {
				tex: TEX[i],
				speed: 0.22 / Math.pow(def.a / 0.085, 1.4),
				R: def.r * radiusScale,
			});
			p.Rs = p.R + 2;
			const D = Math.max(12, Math.round(2 * p.Rs * DPR));
			p.geom = buildGeom(D, p.R * DPR, p.tex.TW, p.tex.TH);

			if (p.ring) {
				buildRingGeom(p);
				const rs = p.ringS / DPR;
				p.ringBack.style.cssText = `position:absolute;left:0;top:0;width:${rs}px;height:${rs}px;will-change:transform;`;
				planetsWrap.appendChild(p.ringBack);
			}
			p.cv = bodyCanvas(p.Rs * 2, p.Rs * 2, D, D);
			p.cctx = p.cv.getContext("2d");
			p.img = p.cctx.createImageData(D, D);

			const L0 = planetLightDir(p.th0, p.tilt);
			paintSphere(p, 0, 0, L0);
			p.shift = 0; p.cloudShift = 0; p.lastLightAng = p.th0;

			if (p.ring) {
				paintSaturnRings(p, 0, L0);
				p.lastRingUpdate = 0;
				const rs = p.ringS / DPR;
				p.ringFront.style.cssText = `position:absolute;left:0;top:0;width:${rs}px;height:${rs}px;will-change:transform;`;
				planetsWrap.appendChild(p.ringFront);
			}
			planets.push(p);
		}
	}

	function layout() {
		W = window.innerWidth || document.documentElement.clientWidth || 0;
		H = window.innerHeight || document.documentElement.clientHeight || 0;
		if (W <= 0 || H <= 0) {
			planetsWrap.style.display = "none";
			return;
		}
		small = W < 640;
		tablet = W >= 640 && W < 960;
		LW = W * (1 + 2 * OVER);
		LH = H * (1 + 2 * OVER);
		DPR = Math.min(window.devicePixelRatio || 1, small ? 1.15 : 1.25);

		fx.cv.style.left = `${-OVER * W}px`;
		fx.cv.style.top = `${-OVER * H}px`;
		fx.cv.style.width = `${LW}px`;
		fx.cv.style.height = `${LH}px`;

		sky.cv.width = Math.max(2, Math.round(LW * SKY_RES));
		sky.cv.height = Math.max(2, Math.round(LH * SKY_RES));
		fx.cv.width = Math.max(2, Math.round(LW * Math.min(DPR, 1)));
		fx.cv.height = Math.max(2, Math.round(LH * Math.min(DPR, 1)));

		sunX = small ? 0.52 * LW : tablet ? 0.56 * LW : 0.6 * LW;
		sunY = small ? 0.44 * LH : 0.5 * LH;
		orbitSpan = small ? Math.max(LW * 1.22, LH * 0.72) : tablet ? LW * 0.94 : LW;
		sunR = small ? Math.min(0.08 * LH, 0.115 * LW) : 0.1 * LH;

		const aMax = Math.max(...PLANET_DEFS.map((d) => d.a)) * orbitSpan;
		const hw = Math.max(aMax, 3.3 * sunR) + 64;
		const hh = Math.max(aMax * ORBIT_RATIO, 3.3 * sunR) + 64;
		PB.x0 = sunX - hw; PB.y0 = sunY - hh; PB.w = hw * 2; PB.h = hh * 2;

		planetsWrap.style.left = `${PB.x0 - OVER * W}px`;
		planetsWrap.style.top = `${PB.y0 - OVER * H}px`;
		planetsWrap.style.width = `${PB.w}px`;
		planetsWrap.style.height = `${PB.h}px`;
		planetsWrap.style.display = planetsOn() ? "block" : "none";

		buildSprites();
		buildOrbits();
		renderSky();
		makeStars();
		makeMotes();
		makeFlares();
		setupPlanets();
	}

	/* ---------- drawing ---------- */
	const lastMove = { fx: [NaN, NaN], planets: [NaN, NaN] };
	function moveLayer(name, cv, x, y) {
		const last = lastMove[name];
		if (Math.abs(x - last[0]) < 0.4 && Math.abs(y - last[1]) < 0.4) return;
		last[0] = x; last[1] = y;
		cv.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
	}
	function applyTransforms() {
		const px = par.x * W, py = par.y * H;
		moveLayer("fx", fx.cv, px * 0.015, py * 0.015);
		moveLayer("planets", planetsWrap, px * 0.03, py * 0.03);
	}

	function drawFx(t, dt) {
		if (W <= 0 || H <= 0 || sky.cv.width <= 0 || sky.cv.height <= 0 || fx.cv.width <= 0 || fx.cv.height <= 0) return;
		const c = fx.ctx;
		const FXS = fx.cv.width / LW;
		c.setTransform(FXS, 0, 0, FXS, 0, 0);
		c.clearRect(0, 0, LW, LH);
		c.drawImage(sky.cv, -10 + Math.sin(t * 0.05) * 6, -10 + Math.cos(t * 0.04) * 5, LW + 20, LH + 20);

		const step = dt * 60;
		if (dark) {
			for (const s of stars) {
				s.x += s.vx * step; s.y += s.vy * step;
				if (s.x > LW + 12) s.x = -12; else if (s.x < -12) s.x = LW + 12;
				if (s.y > LH + 12) s.y = -12; else if (s.y < -12) s.y = LH + 12;
				if (s.spr.width <= 0 || s.spr.height <= 0) continue;
				c.globalAlpha = s.b * (0.52 + 0.48 * Math.sin(t * s.tw + s.ph));
				c.drawImage(s.spr, s.x - s.d / 2, s.y - s.d / 2, s.d, s.d);
			}
		}
		const spr = dark ? moteSprite : moteSpriteDark;
		if (spr && spr.width > 0 && spr.height > 0) {
			for (const pt of motes) {
				pt.x += pt.vx * step; pt.y += pt.vy * step;
				if (pt.x < -10) pt.x = LW + 10; else if (pt.x > LW + 10) pt.x = -10;
				if (pt.y < -10) pt.y = LH + 10; else if (pt.y > LH + 10) pt.y = -10;
				c.globalAlpha = pt.a * (0.6 + 0.4 * Math.sin(t * pt.tw + pt.ph));
				c.drawImage(spr, pt.x - pt.s * 2, pt.y - pt.s * 2, pt.s * 4, pt.s * 4);
			}
		}
		c.globalAlpha = 1;
	}

	function positionPlanets(t, dt) {
		const ox = PB.x0, oy = PB.y0;
		if (sunEl) sunEl.style.opacity = (0.94 + 0.06 * Math.sin(t * 1.1)).toFixed(3);
		if (sunRaysEl) {
			const raysCss = 4.4 * sunR, pulse = 1 + 0.04 * Math.sin(t * 0.9);
			sunRaysEl.style.transform = `translate3d(${(sunX - raysCss / 2 - ox).toFixed(2)}px, ${(sunY - raysCss / 2 - oy).toFixed(2)}px, 0) rotate(${(t * 0.08).toFixed(4)}rad) scale(${pulse.toFixed(4)})`;
		}
		flares.forEach((f, i) => {
			const el = flareEls[i];
			if (!el) return;
			f.a += f.sp * dt;
			const ax = sunX + Math.cos(f.a) * sunR * 1.03 - ox - f.s / 2;
			const ay = sunY + Math.sin(f.a) * sunR * 1.03 - oy - f.s / 2;
			el.style.transform = `translate3d(${ax.toFixed(2)}px, ${ay.toFixed(2)}px, 0)`;
			el.style.opacity = (0.28 + 0.52 * (0.5 + 0.5 * Math.sin(t * f.p + f.ph))).toFixed(3);
		});

		for (const p of planets) {
			const ang = p.th0 + p.speed * t;
			const [x, y] = planetPos(p, ang);
			const depthScale = 1 + 0.065 * Math.sin(ang);
			const zBase = Math.round(y * 10);

			const TW = p.tex.TW;
			const shift = ((Math.round(((p.spin * t) / TAU) * TW) % TW) + TW) % TW;
			const cloudShift = p.cloudSpin ? ((Math.round(((p.cloudSpin * t) / TAU) * TW) % TW) + TW) % TW : shift;
			const tiltLive = p.ring ? p.tilt + Math.sin(ang + 0.3) * 0.045 : p.tilt;
			const L = planetLightDir(ang, tiltLive);

			if (shift !== p.shift || cloudShift !== p.cloudShift || Math.abs(ang - p.lastLightAng) >= 0.028) {
				paintSphere(p, shift, cloudShift, L);
				p.shift = shift; p.cloudShift = cloudShift; p.lastLightAng = ang;
			}

			if (p.ring && p.ringBack && p.ringFront) {
				if (t - p.lastRingUpdate >= 0.033) {
					paintSaturnRings(p, t, L);
					p.lastRingUpdate = t;
				}
				const s = p.ringS / DPR;
				const rt = `translate3d(${(x - s / 2 - ox).toFixed(2)}px, ${(y - s / 2 - oy).toFixed(2)}px, 0) rotate(${tiltLive.toFixed(4)}rad) scale(${depthScale.toFixed(4)})`;
				p.ringBack.style.zIndex = String(zBase - 1); p.ringBack.style.transform = rt;
				p.ringFront.style.zIndex = String(zBase + 1); p.ringFront.style.transform = rt;
			}

			p.cv.style.zIndex = String(zBase);
			p.cv.style.transform = `translate3d(${(x - p.Rs - ox).toFixed(2)}px, ${(y - p.Rs - oy).toFixed(2)}px, 0) rotate(${tiltLive.toFixed(4)}rad) scale(${depthScale.toFixed(4)})`;
		}
	}

	let frameN = 0, lastNow = 0, intervalAvg = 16.7, fxEvery = 1, fxLastT = 0;
	function frame(now) {
		requestAnimationFrame(frame);
		frameN++;
		if (W <= 0 || H <= 0) {
			if ((window.innerWidth || 0) > 0 && (window.innerHeight || 0) > 0) layout();
			else return;
		}
		const gap = lastNow ? Math.min(100, now - lastNow) : 16.7;
		lastNow = now;
		intervalAvg = intervalAvg * 0.95 + gap * 0.05;
		if (frameN % 60 === 0) fxEvery = intervalAvg > 40 ? 3 : intervalAvg > 24 ? 2 : 1;

		const t = now / 1000;
		const dt = Math.min(0.05, Math.max(0, t - lastT));
		lastT = t;
		par.x += (par.tx - par.x) * 0.05;
		par.y += (par.ty - par.y) * 0.05;

		applyTransforms();
		if (frameN % fxEvery === 0) {
			const fdt = Math.min(0.2, Math.max(0, t - fxLastT));
			fxLastT = t;
			drawFx(t, fdt);
		}
		if (planetsOn()) positionPlanets(t, dt);
	}

	window.addEventListener("pointermove", (e) => {
		if (e.pointerType && e.pointerType !== "mouse") return;
		par.tx = (e.clientX / window.innerWidth) * 2 - 1;
		par.ty = (e.clientY / window.innerHeight) * 2 - 1;
	}, { passive: true });
	document.addEventListener("mouseleave", () => { par.tx = 0; par.ty = 0; });
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) {
			const now = performance.now();
			lastNow = now; lastT = now / 1000; fxLastT = lastT;
		}
	});

	let resizeTimer = null;
	window.addEventListener("resize", () => {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(() => { if (started) layout(); }, 180);
	});
	if (typeof ResizeObserver !== "undefined") {
		new ResizeObserver(() => {
			if (started && (W <= 0 || H <= 0)) layout();
		}).observe(document.documentElement);
	}

	function onThemeChange() {
		const d = isDark();
		if (d === dark) return;
		dark = d;
		if (!started) return;
		renderSky();
		planetsWrap.style.display = planetsOn() ? "block" : "none";
	}
	new MutationObserver(onThemeChange).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
	const mq = window.matchMedia("(prefers-color-scheme: dark)");
	if (mq.addEventListener) mq.addEventListener("change", onThemeChange);
	else if (mq.addListener) mq.addListener(onThemeChange);

	setTimeout(() => {
		if (started) return;
		started = true;
		dark = isDark();
		layout();
		const now = performance.now();
		lastNow = now; lastT = now / 1000; fxLastT = lastT;
		requestAnimationFrame(frame);
	}, 0);
})();
