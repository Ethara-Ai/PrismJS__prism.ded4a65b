import c from './c.js';

/** @type {import('../types.d.ts').LanguageProto<'bison'>} */
export default {
	id: 'bison',
	base: c,
 grammar ({ base }) {
 	return {
 		$insert: {
 			'bison': {
 				$before: 'comment',
 				pattern: /^(?:[^%]|%(?!%))*%%[\s\S]*?%%/,
 				inside: {
 					'c': {
 						pattern: /%\{[\s\S]*?%\}|\{(?:\{[^}]*\}|[^{}]|[\s\S])*\}/,
 						inside: {
 							'delimiter': {
 								pattern: /^%?\{|%?\}$/,
 								alias: 'punctuation',
 							},
 							'bison-variable': {
 								pattern: /[$@](?:<[^\s>]+>)?[\w$]+/,
 								alias: 'variable',
 								inside: {
 									'punctuation': /<|>/,
 								},
 							},
 							$rest: 'c',
 						},
 					},
 					'comment': base.comment,
 					'string': base.string,
 					'property': /\S+(?=:)/,
 					'keyword': /%\w+/,
 					'number': {
 						pattern: /(^|[^@])\b(?:0x[\da-f]+|\d+)/i,
 						lookbehind: true,
 					},
 					'punctuation': /%[%?]|[|:;\[\]<>]/,
 				},
 			},
 		},
 	};
 },
};
