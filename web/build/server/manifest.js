const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set(["favicon.png","logo_dark.svg"]),
	mimeTypes: {".png":"image/png",".svg":"image/svg+xml"},
	_: {
		client: {start:"_app/immutable/entry/start.BiZy-R6C.js",app:"_app/immutable/entry/app.DST3Dt1U.js",imports:["_app/immutable/entry/start.BiZy-R6C.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/entry/app.DST3Dt1U.js","_app/immutable/chunks/BJB5U5me.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/DWZBI8e1.js","_app/immutable/chunks/CCu2wISS.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:true},
		nodes: [
			__memo(() => import('./chunks/0-BADA3V_N.js')),
			__memo(() => import('./chunks/1-BnpZJjgC.js')),
			__memo(() => import('./chunks/2-BhOj3HuR.js')),
			__memo(() => import('./chunks/3-Bc9Lh5Tg.js')),
			__memo(() => import('./chunks/4-BqbCdQvd.js')),
			__memo(() => import('./chunks/5-BB9OWSmo.js')),
			__memo(() => import('./chunks/6-ByQW2sUd.js')),
			__memo(() => import('./chunks/7-XDTpFV3U.js')),
			__memo(() => import('./chunks/8-CiGnHyu4.js')),
			__memo(() => import('./chunks/9-D7jTlxEM.js')),
			__memo(() => import('./chunks/10-rcHqL_o2.js')),
			__memo(() => import('./chunks/11-DZP45obP.js')),
			__memo(() => import('./chunks/12-CdgoGttW.js')),
			__memo(() => import('./chunks/13-CdvTWSq0.js')),
			__memo(() => import('./chunks/14-CQ5yFdex.js')),
			__memo(() => import('./chunks/15-ByEyM4hd.js')),
			__memo(() => import('./chunks/16-CyjtoCsY.js')),
			__memo(() => import('./chunks/17-CcImOYZL.js')),
			__memo(() => import('./chunks/18-D6ul07nB.js')),
			__memo(() => import('./chunks/19-rqcWF03x.js')),
			__memo(() => import('./chunks/20-Cj3Io-NP.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 4 },
				endpoint: null
			},
			{
				id: "/admin",
				pattern: /^\/admin\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 5 },
				endpoint: null
			},
			{
				id: "/admin/coaches",
				pattern: /^\/admin\/coaches\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 6 },
				endpoint: null
			},
			{
				id: "/admin/coaches/[id]",
				pattern: /^\/admin\/coaches\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,2,], errors: [1,,], leaf: 7 },
				endpoint: null
			},
			{
				id: "/admin/lessons",
				pattern: /^\/admin\/lessons\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 8 },
				endpoint: null
			},
			{
				id: "/admin/skateparks",
				pattern: /^\/admin\/skateparks\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 9 },
				endpoint: null
			},
			{
				id: "/book/confirm",
				pattern: /^\/book\/confirm\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 10 },
				endpoint: null
			},
			{
				id: "/coaches/[id]",
				pattern: /^\/coaches\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 18 },
				endpoint: null
			},
			{
				id: "/coach",
				pattern: /^\/coach\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 11 },
				endpoint: null
			},
			{
				id: "/coach/availability",
				pattern: /^\/coach\/availability\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 12 },
				endpoint: null
			},
			{
				id: "/coach/lessons",
				pattern: /^\/coach\/lessons\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 13 },
				endpoint: null
			},
			{
				id: "/coach/lessons/new",
				pattern: /^\/coach\/lessons\/new\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 14 },
				endpoint: null
			},
			{
				id: "/coach/parks",
				pattern: /^\/coach\/parks\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 15 },
				endpoint: null
			},
			{
				id: "/coach/profile",
				pattern: /^\/coach\/profile\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 16 },
				endpoint: null
			},
			{
				id: "/coach/requests",
				pattern: /^\/coach\/requests\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 17 },
				endpoint: null
			},
			{
				id: "/login",
				pattern: /^\/login\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 19 },
				endpoint: null
			},
			{
				id: "/request/[shareCode]",
				pattern: /^\/request\/([^/]+?)\/?$/,
				params: [{"name":"shareCode","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 20 },
				endpoint: null
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();

const prerendered = new Set([]);

const base = "";

export { base, manifest, prerendered };
//# sourceMappingURL=manifest.js.map
