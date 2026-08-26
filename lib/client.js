window.__ModuleLoader__.load({
	id: "dsh-koin-lily-news",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");

		//#region styles
		const css = `
.kln-root {
  max-width: 1100px;
  margin: 0 auto;
  padding: 22px 20px 56px;
  position: relative;
  min-height: 100vh;
  color: var(--dsw-alias-label-primary, #1a1a1a);
  font-family: system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
.kln-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-size: cover;
  background-position: center;
  opacity: .32;
  filter: blur(7px) saturate(1.25);
  pointer-events: none;
}
.kln-root > * { position: relative; z-index: 1; }
.kln-hero {
  border-radius: 16px;
  padding: 24px 26px 20px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 55%, transparent);
  backdrop-filter: blur(16px) saturate(1.35);
  -webkit-backdrop-filter: blur(16px) saturate(1.35);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, rgba(0,0,0,.08)) 55%, transparent);
  box-shadow: 0 6px 24px rgba(0,0,0,.06);
  margin-bottom: 18px;
}
.kln-hero-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }
.kln-hero h1 { margin: 0 0 6px; font-size: 22px; line-height: 1.35; }
.kln-sub { margin: 0; font-size: 13px; color: var(--dsw-alias-label-secondary, #666); }
.kln-refresh {
  flex: none;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2, rgba(0,0,0,.15)) 60%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #f5f5f5) 60%, transparent);
  color: var(--dsw-alias-label-primary, #1a1a1a);
  border-radius: 999px;
  padding: 7px 16px;
  font-size: 13px;
  cursor: pointer;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.kln-refresh:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary, #e91e63); color: var(--dsw-alias-brand-primary, #e91e63); }
.kln-refresh:disabled { opacity: .55; cursor: default; }
.kln-search { display: flex; gap: 8px; margin-top: 14px; }
.kln-inputwrap { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; }
.kln-input {
  flex: 1;
  min-width: 0;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, rgba(0,0,0,.12)) 60%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #fff) 55%, transparent);
  color: var(--dsw-alias-label-primary, #1a1a1a);
  border-radius: 10px;
  padding: 9px 104px 9px 12px;
  font-size: 13px;
  outline: none;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.kln-input:focus { border-color: var(--dsw-alias-brand-primary, #e91e63); }
.kln-spin {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary, #888);
  pointer-events: none;
}
.kln-spinner {
  width: 14px;
  height: 14px;
  flex: none;
  border: 2px solid color-mix(in srgb, var(--dsw-alias-border-l2, #ddd) 60%, transparent);
  border-top-color: var(--dsw-alias-brand-primary, #e91e63);
  border-radius: 50%;
  animation: kln-rotate .8s linear infinite;
}
@keyframes kln-rotate { to { transform: rotate(360deg); } }
.kln-go {
  flex: none;
  border: none;
  border-radius: 10px;
  padding: 9px 20px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  background: var(--dsw-alias-brand-primary, #e91e63);
  cursor: pointer;
}
.kln-go:disabled { opacity: .55; cursor: default; }
.kln-meta { margin-top: 10px; font-size: 12px; color: var(--dsw-alias-label-secondary, #888); line-height: 1.6; }
.kln-cached {
  margin-bottom: 14px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b7791f) 50%, transparent);
  color: var(--dsw-alias-state-warn-primary, #b7791f);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b7791f) 10%, transparent);
  font-size: 13px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.kln-error {
  margin-bottom: 14px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #e5484d) 50%, transparent);
  color: var(--dsw-alias-state-error-primary, #e5484d);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #e5484d) 10%, transparent);
  font-size: 13px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.kln-focus {
  margin-bottom: 16px;
  border-radius: 18px;
  position: relative;
  overflow: hidden;
  min-height: calc(100vh - 190px);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, rgba(0,0,0,.08)) 55%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 45%, transparent);
  backdrop-filter: blur(14px) saturate(1.3);
  -webkit-backdrop-filter: blur(14px) saturate(1.3);
  box-shadow: 0 8px 30px rgba(0,0,0,.10);
}
.kln-focus-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-size: cover;
  background-position: center;
  opacity: .55;
  transition: opacity .6s;
  pointer-events: none;
}
.kln-focus-inner { position: relative; z-index: 1; padding: 16px 20px; }
.kln-focus-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.kln-focus-badge {
  flex: none;
  font-size: 12px;
  font-weight: 700;
  border-radius: 999px;
  padding: 3px 12px;
  color: #fff;
  background: var(--dsw-alias-brand-primary, #e91e63);
  box-shadow: 0 2px 10px rgba(0,0,0,.2);
}
.kln-focus-title { font-size: 16px; font-weight: 700; line-height: 1.45; text-shadow: 0 1px 6px rgba(0,0,0,.25); }
.kln-focus-title a { color: inherit; text-decoration: none; }
.kln-focus-title a:hover { color: var(--dsw-alias-brand-primary, #e91e63); }
.kln-focus-snippet {
  margin-top: 6px;
  font-size: 12.5px;
  color: var(--dsw-alias-label-primary, #444);
  line-height: 1.6;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 55%, transparent);
  border-radius: 10px;
  padding: 8px 10px;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.kln-scroll-hint {
  margin: 10px auto 0;
  width: fit-content;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #888);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 50%, transparent);
  border-radius: 999px;
  padding: 4px 12px;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.kln-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}
.kln-card {
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, rgba(0,0,0,.08)) 55%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 52%, transparent);
  backdrop-filter: blur(14px) saturate(1.3);
  -webkit-backdrop-filter: blur(14px) saturate(1.3);
  padding: 16px 18px 10px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 18px rgba(0,0,0,.05);
}
.kln-card-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.kln-emoji { font-size: 22px; }
.kln-card-titles { flex: 1; min-width: 0; }
.kln-card-titles h3 { margin: 0; font-size: 15px; line-height: 1.3; }
.kln-card-titles p { margin: 2px 0 0; font-size: 12px; color: var(--dsw-alias-label-secondary, #888); }
.kln-badge {
  flex: none;
  font-size: 12px;
  border-radius: 999px;
  padding: 3px 10px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #f0f0f0) 60%, transparent);
  color: var(--dsw-alias-label-secondary, #666);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.kln-headline {
  margin: 4px 0 10px;
  padding: 9px 12px;
  border-radius: 10px;
  border-left: 4px solid var(--dsw-alias-brand-primary, #e91e63);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #e91e63) 9%, transparent);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font-size: 14px;
  font-weight: 700;
  line-height: 1.5;
}
.kln-headline-lg { font-size: 15.5px; }
.kln-headline-note { display: block; margin-top: 3px; font-size: 12px; font-weight: 400; color: var(--dsw-alias-label-secondary, #666); }
.kln-warn { font-size: 12px; color: var(--dsw-alias-state-warn-primary, #b7791f); margin: 4px 0 8px; }
.kln-list { list-style: none; margin: 0; padding: 0; }
.kln-item { border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, rgba(0,0,0,.06)) 60%, transparent); }
.kln-link { display: block; padding: 10px 2px; text-decoration: none; color: inherit; }
.kln-link:hover .kln-item-title { color: var(--dsw-alias-brand-primary, #e91e63); }
.kln-item-row { display: flex; gap: 10px; align-items: flex-start; }
.kln-thumb {
  flex: none;
  width: 46px;
  height: 46px;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, rgba(0,0,0,.08)) 55%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #f2f2f2) 60%, transparent);
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
}
.kln-item-body { flex: 1; min-width: 0; }
.kln-item-title { font-size: 13.5px; font-weight: 600; line-height: 1.45; transition: color .15s; }
.kln-v {
  display: inline-block;
  flex: none;
  width: 13px;
  height: 13px;
  line-height: 13px;
  text-align: center;
  font-size: 9px;
  font-weight: 700;
  font-style: normal;
  color: #fff;
  background: #3b82f6;
  border-radius: 3px;
  margin-left: 4px;
  vertical-align: 1px;
}
.kln-item-snippet {
  margin-top: 4px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #666);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.kln-item-meta {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary, #999);
}
.kln-host { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 160px; }
.kln-progress {
  color: var(--dsw-alias-state-success-primary, #2e9e5b);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #2e9e5b) 12%, transparent);
  border-radius: 6px;
  padding: 1px 7px;
  font-weight: 600;
}
.kln-open { margin-left: auto; color: var(--dsw-alias-brand-primary, #e91e63); font-weight: 600; }
.kln-empty { font-size: 12.5px; color: var(--dsw-alias-label-secondary, #999); padding: 14px 2px 10px; text-align: center; }
.kln-empty-full { text-align: center; color: var(--dsw-alias-label-secondary, #999); font-size: 13px; padding: 30px 0; }
.kln-skel-card { gap: 10px; }
.kln-skel {
  height: 13px;
  border-radius: 6px;
  background: linear-gradient(90deg, color-mix(in srgb, var(--dsw-alias-bg-layer-2, #eee) 55%, transparent) 25%, rgba(150,150,150,.15) 50%, color-mix(in srgb, var(--dsw-alias-bg-layer-2, #eee) 55%, transparent) 75%);
  background-size: 200% 100%;
  animation: kln-shine 1.2s infinite;
}
@keyframes kln-shine { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
@keyframes kln-fadein { from { opacity: 0; } to { opacity: 1; } }
.kln-fadein { animation: kln-fadein .5s ease; }
`;
		const tagId = "dsh-koin-lily-news/NewsPage.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-koin-lily-news";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		//#endregion

		/** Plugin ctx captured at apply time (single instance per page). */
		var pluginCtx = null;

		/**
		 * Package-private Client→Host RPC over the Typert Gateway SRC endpoints
		 * (`koinNews/<method>`), the standalone-plugin twin of dynamic `host.call`.
		 */
		function hostCall(method, args) {
			return pluginCtx.connection.rpc.call("/api", "koinNews/" + method, { args: { input: args === undefined ? {} : args } }, undefined).then((r) => {
				if (r === void 0 || !r.ok) {
					throw new Error((r && r.error && r.error.message) || "koinNews/" + method + " RPC failed");
				}
				return r.value;
			});
		}

		const CATS = {
			anime: { label: "动画进度", emoji: "📺", hint: "TV 动画更新到第几集" },
			manga: { label: "漫画更新", emoji: "📖", hint: "网页版连载更新到第几话" },
			book: { label: "实体书", emoji: "📚", hint: "单行本出版到第几卷" },
			staff: { label: "动态", emoji: "📣", hint: "作者 / 制作组 / 官方近一周动态" },
			fanworks: { label: "同人创作", emoji: "🎨", hint: "近一周同人文 / 图 / 漫" },
		};

		const DEFAULT_SERIES = "与你相恋到生命尽头";

		const hostname = (url) => {
			try {
				const m = String(url).match(/^[a-z]+:\/\/([^/?#]+)/i);
				const h = m ? m[1] : String(url);
				return h.replace(/^www\./, "");
			} catch (e) {
				return String(url);
			}
		};

		const fmtTime = (iso) => {
			try { return new Date(iso).toLocaleString("zh-CN", { hour12: false }); } catch (e) { return String(iso); }
		};

		function Thumb(props) {
			const [ok, setOk] = react.useState(false);
			const [fail, setFail] = react.useState(false);
			const okRef = react.useRef(false);
			const disposeRef = react.useRef(null);
			react.useEffect(() => {
				okRef.current = false;
				setOk(false);
				setFail(false);
				if (disposeRef.current) { disposeRef.current(); disposeRef.current = null; }
				if (!props.src) { setFail(true); return; }
				let alive = true;
				if (pluginCtx && pluginCtx.timer) {
					disposeRef.current = pluginCtx.timer.timeout(() => {
						if (alive && !okRef.current) setFail(true);
					}, 20000);
				}
				return () => {
					alive = false;
					if (disposeRef.current) { disposeRef.current(); disposeRef.current = null; }
				};
			}, [props.src]);
			if (fail || !props.src) return null;
			return react.createElement("img", {
				className: "kln-thumb kln-fadein",
				src: props.src,
				alt: props.alt || "",
				loading: "lazy",
				decoding: "async",
				referrerPolicy: "no-referrer",
				onLoad: () => {
					okRef.current = true;
					if (disposeRef.current) { disposeRef.current(); disposeRef.current = null; }
					setOk(true);
				},
				onError: () => {
					if (!okRef.current) setFail(true);
				},
				style: ok ? {} : { visibility: "hidden", position: "absolute", width: 0, height: 0 },
			});
		}

		function NewsPage() {
			const [series, setSeries] = react.useState(DEFAULT_SERIES);
			const [report, setReport] = react.useState(null);
			const [loading, setLoading] = react.useState(false);
			const [error, setError] = react.useState("");
			const [cached, setCached] = react.useState(false);
			const [speed, setSpeed] = react.useState("");
			const [imgMap, setImgMap] = react.useState({});
			const [focusState, setFocusState] = react.useState(null);
			const [bgImg, setBgImg] = react.useState("");
			const rootRef = react.useRef(null);

			const doSearch = async (name, refresh) => {
				const q = String(name || "").trim();
				if (!q) return;
				setLoading(true);
				setError("");
				setImgMap({});
				setFocusState(null);
				setBgImg("");
				try {
					const r = await hostCall("search", { series: q, refresh: !!refresh });
					setReport(r);
					setCached(!!(r && r.ok && r.cached));
					if (r && r.ok === false && r.error) setError(String(r.error));
				} catch (e) {
					setError(String((e && e.message) || e));
				} finally {
					setLoading(false);
				}
			};

			react.useEffect(() => {
				let alive = true;
				(async () => {
					try {
						const r = await hostCall("load", {});
						if (alive && r && r.ok && r.hasCache && r.report) {
							setSeries(r.series || DEFAULT_SERIES);
							setReport(r.report);
							setCached(true);
						} else if (alive) {
							await doSearch(DEFAULT_SERIES, false);
						}
					} catch (e) {
						if (alive) {
							setError(String((e && e.message) || e));
							await doSearch(DEFAULT_SERIES, false);
						}
					}
				})();
				return () => { alive = false; };
			}, []);

			react.useEffect(() => {
				if (!loading) { setSpeed(""); return; }
				let alive = true;
				if (!pluginCtx || !pluginCtx.timer) return;
				const dispose = pluginCtx.timer.interval(async () => {
					if (!alive) return;
					try {
						const p = await hostCall("progress", {});
						if (p && p.active && p.ms > 0) {
							const kbps = (p.bytes || 0) / 1024 / (p.ms / 1000);
							setSpeed(kbps >= 1024 ? (kbps / 1024).toFixed(2) + " MB/s" : kbps.toFixed(1) + " KB/s");
						}
					} catch (e) {
						/* 网速轮询失败忽略 */
					}
				}, 400);
				return () => { alive = false; dispose(); };
			}, [loading]);

			const repKey = (report && report.ok) ? (report.series + "@" + report.fetchedAt) : "";
			react.useEffect(() => {
				if (!repKey) return;
				let alive = true;
				let dispose;
				const tick = async () => {
					if (!alive) return;
					try {
						const r = await hostCall("images", { series: report.series });
						if (!alive || !r) return;
						if (r.map) setImgMap(r.map);
						if (r.focus && r.focus.url) setFocusState(r.focus);
						if (r.active === false) {
							if (dispose) dispose();
						}
					} catch (e) {
						/* 图片轮询失败忽略 */
					}
				};
				if (pluginCtx && pluginCtx.timer) {
					dispose = pluginCtx.timer.interval(tick, 1500);
					tick();
				}
				return () => { alive = false; if (dispose) dispose(); };
			}, [repKey]);

			react.useEffect(() => {
				if (!loading && report && report.ok) {
					try {
						const el = rootRef.current;
						if (el && el.scrollIntoView) el.scrollIntoView({ block: "start", behavior: "auto" });
					} catch (e) {
						/* 滚动失败忽略 */
					}
				}
			}, [loading, repKey]);

			const focus = focusState || (report && report.focus) || null;
			const focusEntry = (focus && focus.url) ? (imgMap[focus.url] || {}) : {};
			const focusImg = (focus && focus.image) || focusEntry.image || "";

			react.useEffect(() => {
				setBgImg(focusImg);
			}, [focusImg, repKey]);

			const tasks = (report && report.ok && Array.isArray(report.categories)) ? report.categories : [];

			const renderItem = (it) => {
				const mi = imgMap[it.url] || {};
				const image = it.image || mi.image || "";
				const progress = (it.progress && it.progress.length) ? it.progress : (mi.progress || []);
				return react.createElement("li", { key: it.url, className: "kln-item" },
					react.createElement("a", { href: it.url, target: "_blank", rel: "noopener noreferrer", className: "kln-link" },
						react.createElement("div", { className: "kln-item-row" },
							react.createElement(Thumb, { src: image, alt: it.title }),
							react.createElement("div", { className: "kln-item-body" },
								react.createElement("div", { className: "kln-item-title" },
									String(it.title || it.url),
									it.verified ? react.createElement("i", { className: "kln-v" }, "V") : null,
								),
								it.snippet ? react.createElement("div", { className: "kln-item-snippet" }, String(it.snippet)) : null,
								react.createElement("div", { className: "kln-item-meta" },
									react.createElement("span", { className: "kln-host" }, hostname(it.url)),
									it.publishedAt ? react.createElement("span", { className: "kln-date" }, String(it.publishedAt).slice(0, 10)) : null,
									progress.length
										? react.createElement("span", { className: "kln-progress" }, progress.join(" · "))
										: null,
									react.createElement("span", { className: "kln-open" }, "打开 ↗"),
								),
							),
						),
					),
				);
			};

			const renderTask = (task) => {
				const meta = CATS[task.key] || { label: task.key, emoji: "📄", hint: "" };
				const items = (task.results || []).slice(0, 8);
				const headlineShort = task.headline && String(task.headline).length <= 12;
				return react.createElement("section", { key: task.key, className: "kln-card" },
					react.createElement("header", { className: "kln-card-head" },
						react.createElement("span", { className: "kln-emoji" }, meta.emoji),
						react.createElement("div", { className: "kln-card-titles" },
							react.createElement("h3", null, meta.label),
							react.createElement("p", null, meta.hint),
						),
						react.createElement("span", { className: "kln-badge" }, items.length + " 条"),
					),
					task.headline
						? react.createElement("div", { className: headlineShort ? "kln-headline kln-headline-lg" : "kln-headline" },
							task.headline,
							task.summary ? react.createElement("span", { className: "kln-headline-note" }, task.summary) : null,
						)
						: null,
					(task.errors && task.errors.length)
						? react.createElement("div", { className: "kln-warn" }, "部分搜索失败：" + task.errors.slice(0, 2).join("；"))
						: null,
					items.length
						? react.createElement("ul", { className: "kln-list" }, items.map(renderItem))
						: react.createElement("div", { className: "kln-empty" }, "暂无结果"),
				);
			};

			return react.createElement("div", { className: "kln-root", ref: rootRef },
				bgImg
					? react.createElement("div", { className: "kln-bg", style: { backgroundImage: "url('" + bgImg + "')" } })
					: null,
				react.createElement("header", { className: "kln-hero" },
					react.createElement("div", { className: "kln-hero-top" },
						react.createElement("div", null,
							react.createElement("h1", null, "百合资讯"),
							react.createElement("p", { className: "kln-sub" }, "输入任意番名，AI 并行检索五类资讯并提炼头条 · v3.0.0"),
						),
						react.createElement("button", { className: "kln-refresh", onClick: () => doSearch(series, true), disabled: loading },
							loading ? "检索中…" : "↻ 强制刷新"),
					),
					react.createElement("div", { className: "kln-search" },
						react.createElement("div", { className: "kln-inputwrap" },
							react.createElement("input", {
								className: "kln-input",
								placeholder: "输入番名，如：与你相恋到生命尽头、葬送的芙莉莲、薬屋のひとりごと…",
								value: series,
								onChange: (e) => setSeries(e.target.value),
								onKeyDown: (e) => { if (e.key === "Enter") doSearch(series, false); },
							}),
							loading
								? react.createElement("div", { className: "kln-spin" },
									react.createElement("span", { className: "kln-spinner" }),
									react.createElement("span", null, speed || "…"),
								)
								: null,
						),
						react.createElement("button", { className: "kln-go", onClick: () => doSearch(series, false), disabled: loading }, "搜索"),
					),
					report && report.ok
						? react.createElement("div", { className: "kln-meta" },
							"当前番名：" + (report.series || series) +
							" · " + (report.planNote || "") +
							(report.aiNote ? " · AI 状态：" + report.aiNote : "") +
							" · 更新于 " + fmtTime(report.fetchedAt) +
							" · 数据来自公开网络搜索，仅供参考，请以官方渠道为准",
						)
						: null,
				),
				cached
					? react.createElement("div", { className: "kln-cached" }, "⏳ 已展示上次缓存结果（未重新搜索）。点击「↻ 强制刷新」或输入新番名后再搜索。")
					: null,
				error ? react.createElement("div", { className: "kln-error" }, "⚠ " + error) : null,
				focus
					? react.createElement("section", { className: "kln-focus kln-fadein" },
						focusImg
							? react.createElement("div", { className: "kln-focus-bg", style: { backgroundImage: "url('" + focusImg + "')" } })
							: null,
						react.createElement("div", { className: "kln-focus-inner" },
							react.createElement("div", { className: "kln-focus-head" },
								react.createElement("span", { className: "kln-focus-badge" }, "🔥 聚焦 · 热度 " + focus.heat),
								react.createElement("span", { className: "kln-host" }, hostname(focus.url)),
							),
							react.createElement("div", { className: "kln-focus-title" },
								react.createElement("a", { href: focus.url, target: "_blank", rel: "noopener noreferrer" }, String(focus.title || focus.url)),
							),
							focus.snippet ? react.createElement("div", { className: "kln-focus-snippet" }, String(focus.snippet)) : null,
							react.createElement("div", { className: "kln-scroll-hint" }, "↓ 向下滚动查看全部栏目"),
						),
					)
					: null,
				react.createElement("main", { className: "kln-grid" },
					(loading && !tasks.length)
						? [0, 1, 2, 3, 4].map((i) => react.createElement("div", { key: "sk" + i, className: "kln-card kln-skel-card" },
							react.createElement("div", { className: "kln-skel", style: { width: "40%" } }),
							react.createElement("div", { className: "kln-skel" }),
							react.createElement("div", { className: "kln-skel", style: { width: "80%" } }),
						))
						: tasks.map(renderTask),
				),
				(!loading && !tasks.length && !error)
					? react.createElement("div", { className: "kln-empty-full" }, "暂无数据，点击「搜索」重试")
					: null,
			);
		}

		/** Required services for the conversation-view tab. */
		const inject = ["slots", "timer", "connection"];

		/** Client plugin body: register the 百合资讯 conversation view tab. */
		function apply(ctx) {
			pluginCtx = ctx;
			ctx.slots.inject("conversation.view", () => ctx.slots.register(
				{ name: "conversation.view", id: "koi-life-news", order: 20, label: "百合资讯" },
				(props) => react.createElement(NewsPage),
			));
		}

		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	},
});
