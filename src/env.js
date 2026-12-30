import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	CONFIG_BUCKET_NAME: {
		description: 'The S3 bucket that contains index.yaml and the markdown files',
		// not known yet during the build, but required to start the app
		schema: (value) => {
			if (!value && !building) {
				throw new Error('Set CONFIG_BUCKET_NAME to the name of the S3 bucket with the content');
			}
			return value;
		}
	}
});
