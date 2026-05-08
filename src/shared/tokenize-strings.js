/**
 * Given a token stream and a tokenization function, this will tokenize all
 * strings in the given token stream.
 *
 * The token stream returned by `tokenize` must have the same text content as
 * the given text.
 *
 * @param {TokenStream} tokens
 * @param {(code: string) => TokenStream} tokenize
 */
export function tokenizeStrings (tokens, tokenize) {
	const wrappedTokenize = code => {
		const tokens = tokenize(code);
		if (tokens.length === 1) {
			const single = tokens[0];
			if (typeof single === 'string') {
				return single;
			}
		}
		return tokens;
	};

	const walkTokens = tokens => {
		for (let i = 0; i < tokens.length; i++) {
			const token = tokens[i];

			if (typeof token === 'string') {
				const result = wrappedTokenize(token);
				if (typeof result === 'string') {
					tokens[i] = result;
				}
				else {
					tokens.splice(i, 1, ...result);
					i += result.length - 1;
				}
			}
			else if (typeof token.content === 'string') {
				const result = wrappedTokenize(token.content);
				if (typeof result === 'string') {
					token.content = result;
				}
				else {
					token.content = result;
					walkTokens(token.content);
				}
			}
			else {
				walkTokens(token.content);
			}
		}
	};

	walkTokens(tokens);
}

/**
 * @typedef {import('../types.d.ts').TokenStream} TokenStream
 */
