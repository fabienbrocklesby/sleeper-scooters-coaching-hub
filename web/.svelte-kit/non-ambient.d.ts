
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	type MatcherParam<M> = M extends (param : string) => param is (infer U extends string) ? U : string;

	export interface AppTypes {
		RouteId(): "/" | "/admin" | "/admin/coaches" | "/admin/coaches/[id]" | "/admin/lessons" | "/admin/skateparks" | "/api" | "/book" | "/book/confirm" | "/coaches" | "/coaches/[id]" | "/coach" | "/coach/availability" | "/coach/lessons" | "/coach/lessons/new" | "/coach/parks" | "/coach/profile" | "/coach/requests" | "/login" | "/request" | "/request/[shareCode]";
		RouteParams(): {
			"/admin/coaches/[id]": { id: string };
			"/coaches/[id]": { id: string };
			"/request/[shareCode]": { shareCode: string }
		};
		LayoutParams(): {
			"/": { id?: string | undefined; shareCode?: string | undefined };
			"/admin": { id?: string | undefined };
			"/admin/coaches": { id?: string | undefined };
			"/admin/coaches/[id]": { id: string };
			"/admin/lessons": Record<string, never>;
			"/admin/skateparks": Record<string, never>;
			"/api": Record<string, never>;
			"/book": Record<string, never>;
			"/book/confirm": Record<string, never>;
			"/coaches": { id?: string | undefined };
			"/coaches/[id]": { id: string };
			"/coach": Record<string, never>;
			"/coach/availability": Record<string, never>;
			"/coach/lessons": Record<string, never>;
			"/coach/lessons/new": Record<string, never>;
			"/coach/parks": Record<string, never>;
			"/coach/profile": Record<string, never>;
			"/coach/requests": Record<string, never>;
			"/login": Record<string, never>;
			"/request": { shareCode?: string | undefined };
			"/request/[shareCode]": { shareCode: string }
		};
		Pathname(): "/" | "/admin" | "/admin/coaches" | `/admin/coaches/${string}` & {} | "/admin/lessons" | "/admin/skateparks" | "/book/confirm" | "/coaches" | `/coaches/${string}` & {} | "/coach" | "/coach/availability" | "/coach/lessons" | "/coach/lessons/new" | "/coach/parks" | "/coach/profile" | "/coach/requests" | "/login" | `/request/${string}` & {};
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): "/favicon.png" | "/logo_dark.svg" | "/logo_light.svg" | "/manifest.json" | string & {};
	}
}