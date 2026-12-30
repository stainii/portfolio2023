import { marked } from 'marked';

const imageRenderer = {
	name: 'image',
	renderer: ({ href, title, text }) => {
		if (href.endsWith('.mov') || href.endsWith('.mp4')) {
			return `
					<video controls><source src='${href}'></video>
				`;
		}

		const altAttribute = text ? `alt='${text}'` : '';
		const titleAttribute = title ? `title={title}` : '';

		// noinspection HtmlRequiredAltAttribute
		return `
						<img src='${href}' ${altAttribute} ${titleAttribute}>
				`;
	}
};

marked.use({
	extensions: [imageRenderer]
});

export const portfolioMarked = marked;
