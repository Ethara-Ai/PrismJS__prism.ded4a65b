/** @type {import('../types.d.ts').LanguageProto<'hpkp'>} */
export default {
	id: 'hpkp',
 grammar () {
 	/**
 	 * Original by Scott Helme.
 	 *
 	 * Reference: https://scotthelme.co.uk/hpkp-cheat-sheet/
 	 */

 	return {
 		'directive': {
 			pattern:
 				/\b([a-z\-]+)+(?=[\s;=]|$)/i,
 			alias: 'property',
 		},
 		'operator': /=/,
 		'punctuation': /;/,
 	};
 },
};
