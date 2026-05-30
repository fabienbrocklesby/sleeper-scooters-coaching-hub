export { matchers } from './matchers.js';

export const nodes = [
	() => import('./nodes/0'),
	() => import('./nodes/1'),
	() => import('./nodes/2'),
	() => import('./nodes/3'),
	() => import('./nodes/4'),
	() => import('./nodes/5'),
	() => import('./nodes/6'),
	() => import('./nodes/7'),
	() => import('./nodes/8'),
	() => import('./nodes/9'),
	() => import('./nodes/10'),
	() => import('./nodes/11'),
	() => import('./nodes/12'),
	() => import('./nodes/13'),
	() => import('./nodes/14'),
	() => import('./nodes/15'),
	() => import('./nodes/16'),
	() => import('./nodes/17'),
	() => import('./nodes/18'),
	() => import('./nodes/19'),
	() => import('./nodes/20'),
	() => import('./nodes/21')
];

export const server_loads = [2,3];

export const dictionary = {
		"/": [~4],
		"/admin": [~5,[2]],
		"/admin/coaches": [~6,[2]],
		"/admin/coaches/[id]": [~7,[2]],
		"/admin/lessons": [~8,[2]],
		"/admin/skateparks": [~9,[2]],
		"/book/confirm": [10],
		"/coaches": [~18],
		"/coaches/[id]": [~19],
		"/coach": [~11,[3]],
		"/coach/availability": [~12,[3]],
		"/coach/lessons": [~13,[3]],
		"/coach/lessons/new": [~14,[3]],
		"/coach/parks": [~15,[3]],
		"/coach/profile": [~16,[3]],
		"/coach/requests": [~17,[3]],
		"/login": [~20],
		"/request/[shareCode]": [~21]
	};

export const hooks = {
	handleError: (({ error }) => { console.error(error) }),
	
	reroute: (() => {}),
	transport: {}
};

export const decoders = Object.fromEntries(Object.entries(hooks.transport).map(([k, v]) => [k, v.decode]));
export const encoders = Object.fromEntries(Object.entries(hooks.transport).map(([k, v]) => [k, v.encode]));

export const hash = false;

export const decode = (type, value) => decoders[type](value);

export { default as root } from '../root.js';