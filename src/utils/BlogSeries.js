const PART_OF_SERIES = /^(.+) - part (\d+): (.+)$/;

const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

/**
 * Posts titled "<series> - part <number>: <title>" become one entry, with the parts in reading order.
 * All other posts keep their place in the list.
 */
export function groupBySeries(blogposts) {
	const entries = [];
	for (const { title, slug, period } of blogposts) {
		const year = period.slice(0, 4);
		const [, series, number, partTitle] = title.match(PART_OF_SERIES) ?? [];
		if (!series) {
			entries.push({ title, slug, year });
			continue;
		}

		let entry = entries.find((other) => other.parts && other.title === series);
		if (!entry) {
			entry = { title: series, year, parts: [] };
			entries.push(entry);
		}
		entry.parts.push({ title: capitalize(partTitle), slug, number: Number(number) });
		entry.parts.sort((part1, part2) => part1.number - part2.number);
	}
	return entries;
}
