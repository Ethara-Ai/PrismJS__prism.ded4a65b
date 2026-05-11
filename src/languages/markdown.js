import { getTextContent } from '../core/classes/token.js';
import { withoutTokenize } from '../util/language-util.js';
import markup from './markup.js';

/** @type {import('../types.d.ts').LanguageProto<'markdown'>} */
export default {
	id: 'markdown',
	base: markup,
	alias: 'md',
 grammar () {
 	const inner = /(?:\\.|[^\\\n\r]|(?:\n|\r\n?)(?![\r\n]))/.source;

 	function createInline (pattern) {
 		pattern = pattern.replace(/<inner>/g, () => inner);
 		return RegExp(/((?:^|[^\\])(?:\\{2})*)/.source + '(?:' + pattern + ')');
 	}

 	const tableCell = /(?:\\.|``(?:[^`\r\n]|`(?!`))+``|`[^`\r\n]+`|[^|\r\n`])+/.source;
 	const tableRow = /\|?__(?:\|__)+\|?(?:(?:\n|\r\n?)|(?![\s\S]))/.source.replace(
 		/__/g,
 		() => tableCell
 	);
 	const tableLine = /\|?[ \t]*:?-{3,}:?[ \t]*(?:\|[ \t]*:?-{3,}:?[ \t]*)+\|?(?:\n|\r\n?)/
 		.source;

 	const markdown = {
 		'front-matter-block': {
 			pattern: /(^(?:\s*[\r\n])?)---(?!.)[\s\S]*?[\r\n]---(?!.)/,
 			lookbehind: true,
 			greedy: true,
 			inside: {
 				'punctuation': /^---|---$/,
 				'front-matter': {
 					pattern: /\S+(?:\s+\S+)*/,
 					alias: ['yaml', 'language-yaml'],
 					inside: 'yaml',
 				},
 			},
 		},
 		'blockquote': {
 			pattern: /^>(?:[\t ]*>)*/m,
 			alias: 'punctuation',
 		},
 		'table': {
 			pattern: RegExp('^' + tableRow + tableLine + '(?:' + tableRow + ')*', 'm'),
 			inside: {
 				'table-data-rows': {
 					pattern: RegExp('^(' + tableRow + tableLine + ')(?:' + tableRow + ')*$'),
 					lookbehind: true,
 					inside: {
 						'table-data': {
 							pattern: RegExp(tableCell),
 							inside: 'markdown',
 						},
 						'punctuation': /\|/,
 					},
 				},
 				'table-line': {
 					pattern: RegExp('^(' + tableRow + ')' + tableLine + '$'),
 					lookbehind: true,
 					inside: {
 						'punctuation': /\||:?-{3,}:?/,
 					},
 				},
 				'table-header-row': {
 					pattern: RegExp('^' + tableRow + '$'),
 					inside: {
 						'table-header': {
 							pattern: RegExp(tableCell),
 							alias: 'important',
 							inside: 'markdown',
 						},
 						'punctuation': /\|/,
 					},
 				},
 			},
 		},
 		'code': [
 			{
 				pattern:
 					/((?:^|\n)[ \t]*\n|(?:^|\r\n?)[ \t]*\r\n?)(?: {4}|\t).+(?:(?:\n|\r\n?)(?: {4}|\t).+)*/,
 				lookbehind: true,
 				alias: 'keyword',
 			},
 			{
 				pattern: /^
	effect (Prism) {
		return Prism.hooks.add('wrap', env => {
			if (
				!Prism.plugins.autoloader ||
				env.type !== 'code-block' ||
				!env.classes.includes('needs-highlighting')
			) {
				return;
			}

			let codeLang = '';
			for (let i = 0, l = env.classes.length; i < l; i++) {
				const cls = env.classes[i];
				const match = /language-(.+)/.exec(cls);
				if (match) {
					codeLang = match[1];
					break;
				}
			}

			if (codeLang && codeLang !== 'none' && typeof document !== 'undefined') {
				const id = `md-${new Date().valueOf()}-${Math.floor(Math.random() * 1e16)}`;
				env.attributes['id'] = id;

				const autoloader = Prism.plugins.autoloader;
				autoloader.loadLanguages(codeLang).then(
					() => {
						const element = document.getElementById(id);
						if (element) {
							element.innerHTML = Prism.highlight(
								element.textContent || '',
								codeLang
							);
						}
					},
					error => console.error(error)
				);
			}
		});
	},
};

/**
 * @typedef {import('../types.d.ts').Grammar} Grammar
 * @typedef {import('../types.d.ts').GrammarToken} GrammarToken
 */
