import { ContentService } from '../../../../utils/ContentService.js';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export async function load({params}) {
	if (!params['slug']) {
		throw error(404, {
			message: 'Not found'
		});
	}

	let contentService = new ContentService();
	let metadata = await contentService.findMetadata(params['slug']);
	let contents = await contentService.findContents(metadata);
	if (!metadata || !contents) {
		throw error(404, {
			message: 'Not found'
		});
	}

	return {
		metadata: metadata,
		contents: contents
	};
}
