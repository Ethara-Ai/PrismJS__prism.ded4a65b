import jsx from './jsx.js';
import typescript from './typescript.js';

/** @type {import('../types.d.ts').LanguageProto<'tsx'>} */
export default {
	id: 'tsx',
	require: [jsx, typescript],
 grammar ({ extend }) {
 	const typescript = extend('typescript', {});
 	const tsx = extend('jsx', typescript);

 	delete tsx['parameter'];
 	delete tsx['literal-property'];

 	const tag = /** @type {import('../types.d.ts').GrammarToken} */ (tsx.tag);
 	tag.pattern = RegExp(
 		/(^|[^\w$]*\s*|(?=<\/))/.source + '(?:' + tag.pattern.source + ')',
 		tag.pattern.flags
 	);
 	tag.lookbehind = true;

 	return tsx;
 },
};
