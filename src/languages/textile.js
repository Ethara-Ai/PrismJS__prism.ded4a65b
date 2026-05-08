import markup from './markup.js';

/** @type {import('../types.d.ts').LanguageProto<'textile'>} */
export default {
	id: 'textile',
	base: markup,
 grammar ({ base }) {
 	const modifierRegex = /\([^|()\n]+\)|\[[^\]\n]+\]|\{[^}\n]+\}/.source;
 	const parenthesesRegex = /\)|\((?:[^|()\n]|[^|\n])*\)/.source;

 	/**
 	 *
 	 * @param {string} source
 	 * @param {string} [flags]
 	 * @returns {RegExp}
 	 */
 	function withModifier (source, flags) {
 		return RegExp(
 			source
 				.replace(/<MOD>/g, () => '(?:' + modifierRegex + ')')
 				.replace(/<PAR>/g, () => '(?:' + parenthesesRegex + ')'),
 			flags || ''
 		);
 	}

 	const modifierTokens = {
 		'css': {
 			pattern: /\{[^{}]+\}/,
 			inside: 'css',
 		},
 		'class-id': {
 			pattern: /(\()[^()]+(?=\))/,
 			lookbehind: true,
 			alias: 'attr-value',
 		},
 		'lang': {
 			pattern: /(\[)[^\[\]]+(?=\])/,
 			lookbehind: true,
 			alias: 'attr-value',
 		},
 		'punctuation': /[\\\/]\d+|\S/,
 	};

 	const phrase = {
 		pattern: /(^|\r|\n)\S[\s\S]*?(?=$|\r?\n\r?\n|\r\r)/,
 		lookbehind: true,
 		inside: {
 			'block-tag': {
 				pattern: withModifier(/^[a-z]\w*(?:<MOD>|<PAR>|[<>=])*\./.source),
 				inside: {
 					'modifier': {
 						pattern: withModifier(/(^[a-z]\w*)(?:<MOD>|<PAR>|[<>=])+(?=\.)/.source),
 						lookbehind: true,
 						inside: modifierTokens,
 					},
 					'tag': /^[a-z]\w*/,
 					'punctuation': /\.$/,
 				},
 			},

 			'list': {
 				pattern: withModifier(/^[*#]+<MOD>*\s+\S.*/.source, 'm'),
 				inside: {
 					'modifier': {
 						pattern: withModifier(/(^[*#]+)<MOD>+/.source),
 						lookbehind: true,
 						inside: modifierTokens,
 					},
 					'punctuation': /^[*#]+/,
 				},
 			},

 			'table': {
 				pattern: withModifier(
 					/^(?:(?:<MOD>|<PAR>|[<>=^~])+\.\s*)?(?:\|(?:(?:<MOD>|<PAR>|[<>=^~_]|[\\/]\d+)+\.|(?!(?:<MOD>|<PAR>|[<>=^~_]|[\\/]\d+)+\.))[^|]*)+\|/
 						.source,
 					'm'
 				),
 				inside: {
 					'modifier': {
 						pattern: withModifier(
 							/(^|\|(?:\r?\n|\r)?)(?:<MOD>|<PAR>|[<>=^~_]|[\\/]\d+)+(?=\.)/.source
 						),
 						lookbehind: true,
 						inside: modifierTokens,
 					},
 					'punctuation': /\||^\./,
 				},
 			},

 			'inline': {
 				pattern: withModifier(
 					/(^|[^a-zA-Z\d])(\*\*|__|\?\?|[*_%@+\-^~])<MOD>*.+?\2(?![a-zA-Z\d])/.source
 				),
 				lookbehind: true,
 				inside: {
 					'bold': {
 						pattern: withModifier(/(^(\*\*?)<MOD>*).+?(?=\2)/.source),
 						lookbehind: true,
 						inside: /** @type {GrammarToken['inside']} */ (null),
 					},

 					'italic': {
 						pattern: withModifier(/(^(__?)<MOD>*).+?(?=\2)/.source),
 						lookbehind: true,
 						inside: /** @type {GrammarToken['inside']} */ (null),
 					},

 					'cite': {
 						pattern: withModifier(/(^\?\?<MOD>*).+?(?=\?\?)/.source),
 						lookbehind: true,
 						alias: 'string',
 					},

 					'code': {
 						pattern: withModifier(/(^@<MOD>*).+?(?=@)/.source),
 						lookbehind: true,
 						alias: 'keyword',
 					},

 					'inserted': {
 						pattern: withModifier(/(^\+<MOD>*).+?(?=\+)/.source),
 						lookbehind: true,
 						inside: /** @type {GrammarToken['inside']} */ (null),
 					},

 					'deleted': {
 						pattern: withModifier(/(^-<MOD>*).+?(?=-)/.source),
 						lookbehind: true,
 						inside: /** @type {GrammarToken['inside']} */ (null),
 					},

 					'span': {
 						pattern: withModifier(/(^%<MOD>*).+?(?=%)/.source),
 						lookbehind: true,
 						inside: /** @type {GrammarToken['inside']} */ (null),
 					},

 					'modifier': {
 						pattern: withModifier(/(^\*\*|__|\?\?|[*_%@+\-^~])<MOD>+/.source),
 						lookbehind: true,
 						inside: modifierTokens,
 					},
 					'punctuation': /[*_%?@+\-^~]+/,
 				},
 			},

 			'link-ref': {
 				pattern: /^\[[^\]]+\]\S+$/m,
 				inside: {
 					'string': {
 						pattern: /(^\[)[^\]]+(?=\])/,
 						lookbehind: true,
 					},
 					'url': {
 						pattern: /(^\])\S+$/,
 						lookbehind: true,
 					},
 					'punctuation': /[\[\]]/,
 				},
 			},

 			'link': {
 				pattern: withModifier(/"<MOD>*[^"]+":.+?(?=[^\w/]?(?:\s|$))/.source),
 				inside: {
 					'text': {
 						pattern: withModifier(/(^"<MOD>*)[^"]+(?=")/.source),
 						lookbehind: true,
 					},
 					'modifier': {
 						pattern: withModifier(/(^")<MOD>+/.source),
 						lookbehind: true,
 						inside: modifierTokens,
 					},
 					'url': {
 						pattern: /(:).+/,
 						lookbehind: true,
 					},
 					'punctuation': /[":]/,
 				},
 			},

 			'image': {
 				pattern: withModifier(
 					/!(?:<MOD>|<PAR>|[<>=])*(?![<>=])[^!\s()]+(?:\([^)]+\))?!(?::.+?(?=[^\w/]?(?:\s|$)))?/
 						.source
 				),
 				inside: {
 					'source': {
 						pattern: withModifier(
 							/(^!(?:<MOD>|<PAR>|[<>=])*)(?![<>=])[^!\s()]+(?:\([^)]+\))?(?=!)/
 								.source
 						),
 						lookbehind: true,
 						alias: 'url',
 					},
 					'modifier': {
 						pattern: withModifier(/(^!)(?:<MOD>|<PAR>|[<>=])+/.source),
 						lookbehind: true,
 						inside: modifierTokens,
 					},
 					'url': {
 						pattern: /(:).+/,
 						lookbehind: true,
 					},
 					'punctuation': /[!:]/,
 				},
 			},

 			'footnote': {
 				pattern: /\b\[\d+\]/,
 				alias: 'comment',
 				inside: {
 					'punctuation': /\[|\]/,
 				},
 			},

 			'acronym': {
 				pattern: /\b[A-Z\d]+\([^)]+\)/,
 				inside: {
 					'comment': {
 						pattern: /(\()[^()]+(?=\))/,
 						lookbehind: true,
 					},
 					'punctuation': /[()]/,
 				},
 			},

 			'mark': {
 				pattern: /\b\((?:C|R|TM)\)/,
 				alias: 'comment',
 				inside: {
 					'punctuation': /[()]/,
 				},
 			},
 		},
 	};

 	const phraseInside = phrase.inside;
 	const nestedPatterns = {
 		'inline': phraseInside['inline'],
 		'link': phraseInside['link'],
 		'image': phraseInside['image'],
 		'footnote': phraseInside['footnote'],
 		'acronym': phraseInside['acronym'],
 		'mark': phraseInside['mark'],
 	};

 	const phraseInlineInside = phraseInside['inline'].inside;
 	phraseInlineInside['bold'].inside = nestedPatterns;
 	phraseInlineInside['italic'].inside = nestedPatterns;
 	phraseInlineInside['inserted'].inside = nestedPatterns;
 	phraseInlineInside['deleted'].inside = nestedPatterns;
 	phraseInlineInside['span'].inside = nestedPatterns;

 	Object.assign(phraseInside['table'].inside, nestedPatterns);

 	const tag = /** @type {GrammarToken} */ (base.tag);
 	tag.pattern =
 		/<\/?(?!\d)[a-z0-9]+(?:\s+[^\s>\/=]+(?:=(?:("|')(?:\\[\s\S]|(?!\1)[^\\])*\1|[^\s'">=]+))?)*\s*\/?>/i;

 	return {
 		'phrase': phrase,
 	};
 },
};

/**
 * @typedef {import('../types.d.ts').GrammarToken} GrammarToken
 */
