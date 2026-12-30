const MAX_LENGTH = 160;

/**
 * Turns the first paragraph of a Markdown text into plain text, short enough for a search result.
 * @param {string | undefined} markdown
 */
export function toSummary(markdown) {
	const text = (markdown ?? '')
		.trim()
		.split(/\n\s*\n/)[0]
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links
		.replace(/[*`]/g, '')
		.replace(/\s+/g, ' ');

	if (text.length <= MAX_LENGTH) {
		return text;
	}
	const cut = text.slice(0, MAX_LENGTH);
	return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}
