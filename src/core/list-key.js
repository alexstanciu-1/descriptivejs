// The proxy setter and renderer must agree on identity before either mutates a row.
const listKeys = new WeakMap();

export class ListKey {
	constructor(expression, itemName) {
		this.paths = expression.split(',').map(part => {
			const [root, ...path] = part.trim().split('.');
			if (root !== itemName || !path.length || !path.every(name => /^[$\w]+$/.test(name)))
				throw Error('Expected an item property path in :key: ' + part);
			return path;
		});
		this.signature = JSON.stringify(this.paths);
	}

	get(item) {
		const values = this.paths.map(path => {
			let value = item;
			for (const field of path)
				value = value?.[field];
			if (typeof value !== 'string' && !Number.isFinite(value))
				throw Error('Expected a string or finite number for :key ' + path.join('.'));
			return value;
		});
		return values.length === 1 ? values[0] : JSON.stringify(values);
	}

	index(items) {
		const indexed = new Map();
		for (const item of items) {
			const key = this.get(item);
			if (indexed.has(key))
				throw Error('Duplicate :key ' + key);
			indexed.set(key, item);
		}
		return indexed;
	}

	register(items) {
		const previous = listKeys.get(items);
		if (previous && previous.signature !== this.signature)
			throw Error('Conflicting identity keys for the same reactive array');
		listKeys.set(items, this);
	}

	static matchingRecords(raw, incoming) {
		const key = listKeys.get(raw.$p);
		if (!key) return null;
		const previous = key.index(raw);
		return Array.from(key.index(incoming).keys(), id => previous.get(id) ?? null);
	}
}
