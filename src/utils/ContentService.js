import { env } from '$env/dynamic/private';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { parse } from 'yaml';

const client = new S3Client({});

export class ContentService {

	async load() {
		const response = await client.send(
			new GetObjectCommand({
				Bucket: env.CONFIG_BUCKET_NAME,
				Key: "index.yaml"
			})
		);
		return parse(await response.Body.transformToString()).contents;
	}

	async findMetadata(slug) {
		const allContents = await this.load();
		return allContents
			.flatMap(contents => contents.items)
			.filter(contents => contents.slug === slug)[0];
	}

	async findContents(metadata) {
		if (!metadata?.file) {
			return null;
		}

		const response = await client.send(
			new GetObjectCommand({
				Bucket: env.CONFIG_BUCKET_NAME,
				Key: metadata.file
			})
		);
		return await response.Body.transformToString();
	}

}
