type SyntaxKind =
	| "plain"
	| "kw"
	| "fn"
	| "type"
	| "str"
	| "num"
	| "member"
	| "op"
	| "punct"
	| "comment";

export interface CodeSpan {
	readonly text: string;
	readonly kind?: SyntaxKind;
	readonly emphasis?: boolean;
}

interface DiffSideLine {
	readonly number: number;
	readonly spans: readonly CodeSpan[];
}

interface DiffCodeRow {
	readonly kind: "code";
	readonly id: string;
	readonly change: "equal" | "added" | "deleted" | "modified";
	readonly hunkIndex?: number;
	readonly fullOnly?: boolean;
	readonly old?: DiffSideLine;
	readonly new?: DiffSideLine;
}

interface DiffFoldRow {
	readonly kind: "fold";
	readonly id: string;
	readonly hiddenCount: number;
}

export type DiffRow = DiffCodeRow | DiffFoldRow;

interface ThreadSegment {
	readonly kind: "text" | "code" | "bold";
	readonly value: string;
}

export type ThreadBlock =
	| { readonly kind: "paragraph"; readonly segments: readonly ThreadSegment[] }
	| { readonly kind: "bullets"; readonly items: readonly (readonly ThreadSegment[])[] }
	| {
			readonly kind: "codeblock";
			readonly language: string;
			readonly lines: readonly (readonly CodeSpan[])[];
	  };

export interface TwinComment {
	readonly id: string;
	readonly author: string;
	readonly role: "human" | "agent";
	readonly timestamp: string;
	readonly blocks: readonly ThreadBlock[];
}

export interface TwinThread {
	readonly id: string;
	readonly filename: string;
	readonly anchorLabel: string;
	readonly afterRowId: string;
	readonly anchorPreview: readonly (readonly CodeSpan[])[];
	readonly patchedAnchorPreview: readonly (readonly CodeSpan[])[];
	readonly comments: readonly TwinComment[];
	readonly awaitingAgent: boolean;
	readonly resolved: boolean;
}

export interface TwinFile {
	readonly path: string;
	readonly dir: string;
	readonly name: string;
	readonly status: "M" | "A" | "D";
	readonly isNewFile?: boolean;
	readonly added: number;
	readonly removed: number;
	readonly patchedAdded?: number;
	readonly patchedRemoved?: number;
	readonly initialViewed?: boolean;
	readonly rows: readonly DiffRow[];
	readonly patchedRows?: readonly DiffRow[];
}

function s(text: string, kind: SyntaxKind = "plain", emphasis = false): CodeSpan {
	return emphasis ? { text, kind, emphasis } : { text, kind };
}

const CART_COMMON_TOP: readonly DiffRow[] = [
	{
		kind: "code",
		id: "cart-1",
		change: "modified",
		hunkIndex: 0,
		old: {
			number: 1,
			spans: [
				s("import", "kw"),
				s(" { "),
				s("Money", "type"),
				s(", add, multiply, zero } "),
				s("from", "kw"),
				s(" "),
				s('"./money"', "str"),
				s(";", "punct"),
			],
		},
		new: {
			number: 1,
			spans: [
				s("import", "kw"),
				s(" { "),
				s("Money", "type"),
				s(", add, multiply, "),
				s("subtract, ", "plain", true),
				s("zero } "),
				s("from", "kw"),
				s(" "),
				s('"./money"', "str"),
				s(";", "punct"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-2",
		change: "added",
		hunkIndex: 0,
		new: {
			number: 2,
			spans: [
				s("import", "kw"),
				s(" { "),
				s("Coupon", "type"),
				s(" } "),
				s("from", "kw"),
				s(" "),
				s('"./coupon"', "str"),
				s(";", "punct"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-3",
		change: "equal",
		old: {
			number: 2,
			spans: [
				s("import", "kw"),
				s(" { "),
				s("Product", "type"),
				s(" } "),
				s("from", "kw"),
				s(" "),
				s('"./catalog"', "str"),
				s(";", "punct"),
			],
		},
		new: {
			number: 3,
			spans: [
				s("import", "kw"),
				s(" { "),
				s("Product", "type"),
				s(" } "),
				s("from", "kw"),
				s(" "),
				s('"./catalog"', "str"),
				s(";", "punct"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-4",
		change: "equal",
		old: {
			number: 4,
			spans: [s("export interface", "kw"), s(" "), s("CartLine", "type"), s(" {")],
		},
		new: {
			number: 5,
			spans: [s("export interface", "kw"), s(" "), s("CartLine", "type"), s(" {")],
		},
	},
	{ kind: "fold", id: "cart-fold-1", hiddenCount: 3 },
	{
		kind: "code",
		id: "cart-full-5",
		change: "equal",
		fullOnly: true,
		old: {
			number: 5,
			spans: [s("  product", "member"), s(": "), s("Product", "type"), s(";", "punct")],
		},
		new: {
			number: 6,
			spans: [s("  product", "member"), s(": "), s("Product", "type"), s(";", "punct")],
		},
	},
	{
		kind: "code",
		id: "cart-full-6",
		change: "equal",
		fullOnly: true,
		old: {
			number: 6,
			spans: [s("  quantity", "member"), s(": "), s("number", "type"), s(";", "punct")],
		},
		new: {
			number: 7,
			spans: [s("  quantity", "member"), s(": "), s("number", "type"), s(";", "punct")],
		},
	},
	{
		kind: "code",
		id: "cart-full-7",
		change: "equal",
		fullOnly: true,
		old: { number: 7, spans: [s("}", "punct")] },
		new: { number: 8, spans: [s("}", "punct")] },
	},
	{
		kind: "code",
		id: "cart-9",
		change: "equal",
		old: {
			number: 9,
			spans: [s("export class", "kw"), s(" "), s("Cart", "type"), s(" {")],
		},
		new: {
			number: 10,
			spans: [s("export class", "kw"), s(" "), s("Cart", "type"), s(" {")],
		},
	},
	{
		kind: "code",
		id: "cart-10",
		change: "equal",
		old: {
			number: 10,
			spans: [
				s("  private", "kw"),
				s(" lines: "),
				s("CartLine", "type"),
				s("[] "),
				s("=", "op"),
				s(" [];"),
			],
		},
		new: {
			number: 11,
			spans: [
				s("  private", "kw"),
				s(" lines: "),
				s("CartLine", "type"),
				s("[] "),
				s("=", "op"),
				s(" [];"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-12",
		change: "added",
		hunkIndex: 1,
		new: {
			number: 12,
			spans: [s("  private", "kw"), s(" coupon?: "), s("Coupon", "type"), s(";", "punct")],
		},
	},
	{
		kind: "code",
		id: "cart-14",
		change: "equal",
		old: {
			number: 12,
			spans: [
				s("  addProduct", "fn"),
				s("(product: "),
				s("Product", "type"),
				s(", quantity "),
				s("=", "op"),
				s(" "),
				s("1", "num"),
				s("): "),
				s("void", "type"),
				s(" {"),
			],
		},
		new: {
			number: 14,
			spans: [
				s("  addProduct", "fn"),
				s("(product: "),
				s("Product", "type"),
				s(", quantity "),
				s("=", "op"),
				s(" "),
				s("1", "num"),
				s("): "),
				s("void", "type"),
				s(" {"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-16",
		change: "added",
		hunkIndex: 1,
		new: {
			number: 16,
			spans: [s("    if", "kw"), s(" (quantity "), s("<=", "op"), s(" "), s("0", "num"), s(") {")],
		},
	},
	{
		kind: "code",
		id: "cart-17",
		change: "added",
		hunkIndex: 1,
		new: {
			number: 17,
			spans: [
				s("      throw new", "kw"),
				s(" "),
				s("RangeError", "type"),
				s("("),
				s('"quantity must be positive"', "str"),
				s(");"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-18",
		change: "added",
		hunkIndex: 1,
		new: {
			number: 18,
			spans: [s("    }", "punct")],
		},
	},
	{ kind: "fold", id: "cart-fold-2", hiddenCount: 18 },
	{
		kind: "code",
		id: "cart-full-21",
		change: "equal",
		fullOnly: true,
		old: {
			number: 21,
			spans: [
				s("  remove", "fn"),
				s("(productId: "),
				s("string", "type"),
				s("): "),
				s("void", "type"),
				s(" {"),
			],
		},
		new: {
			number: 26,
			spans: [
				s("  remove", "fn"),
				s("(productId: "),
				s("string", "type"),
				s("): "),
				s("void", "type"),
				s(" {"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-full-22",
		change: "equal",
		fullOnly: true,
		old: {
			number: 22,
			spans: [
				s("    this", "kw"),
				s(".lines "),
				s("=", "op"),
				s(" "),
				s("this", "kw"),
				s(".lines."),
				s("filter", "fn"),
				s("((l) => l.product.id "),
				s("!==", "op"),
				s(" productId);"),
			],
		},
		new: {
			number: 27,
			spans: [
				s("    this", "kw"),
				s(".lines "),
				s("=", "op"),
				s(" "),
				s("this", "kw"),
				s(".lines."),
				s("filter", "fn"),
				s("((l) => l.product.id "),
				s("!==", "op"),
				s(" productId);"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-full-23",
		change: "equal",
		fullOnly: true,
		old: { number: 23, spans: [s("  }", "punct")] },
		new: { number: 28, spans: [s("  }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-56",
		change: "equal",
		old: {
			number: 40,
			spans: [s("  shipping", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
		new: {
			number: 56,
			spans: [s("  shipping", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
	},
];

const CART_SHIPPING_INITIAL: readonly DiffRow[] = [
	{
		kind: "code",
		id: "cart-57",
		change: "added",
		hunkIndex: 2,
		new: {
			number: 57,
			spans: [
				s("    const", "kw"),
				s(" free "),
				s("=", "op"),
				s(" "),
				s("this", "kw"),
				s("."),
				s("subtotal", "fn"),
				s("()."),
				s("amount", "member"),
				s(" "),
				s(">=", "op"),
				s(" "),
				s("5000", "num"),
				s(";", "punct"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-58",
		change: "modified",
		hunkIndex: 2,
		old: {
			number: 41,
			spans: [
				s("    return", "kw"),
				s(" { amount: "),
				s("490", "num", true),
				s(", currency: "),
				s('"EUR"', "str"),
				s(" };"),
			],
		},
		new: {
			number: 58,
			spans: [
				s("    return", "kw"),
				s(" { amount: "),
				s("free ? 0 : 490", "num", true),
				s(", currency: "),
				s('"EUR"', "str"),
				s(" };"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-59",
		change: "equal",
		old: { number: 42, spans: [s("  }", "punct")] },
		new: { number: 59, spans: [s("  }", "punct")] },
	},
];

const CART_SHIPPING_PATCHED: readonly DiffRow[] = [
	{
		kind: "code",
		id: "cart-57a",
		change: "added",
		hunkIndex: 2,
		new: {
			number: 57,
			spans: [
				s("    const", "kw"),
				s(" net "),
				s("=", "op"),
				s(" "),
				s("subtract", "fn", true),
				s("("),
				s("this", "kw"),
				s("."),
				s("subtotal", "fn"),
				s("(), "),
				s("this", "kw"),
				s("."),
				s("discount", "fn", true),
				s("());"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-57",
		change: "added",
		hunkIndex: 2,
		new: {
			number: 58,
			spans: [
				s("    const", "kw"),
				s(" free "),
				s("=", "op"),
				s(" net."),
				s("amount", "member"),
				s(" "),
				s(">=", "op"),
				s(" "),
				s("5000", "num"),
				s(";", "punct"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-58",
		change: "modified",
		hunkIndex: 2,
		old: {
			number: 41,
			spans: [
				s("    return", "kw"),
				s(" { amount: "),
				s("490", "num", true),
				s(", currency: "),
				s('"EUR"', "str"),
				s(" };"),
			],
		},
		new: {
			number: 59,
			spans: [
				s("    return", "kw"),
				s(" { amount: "),
				s("free ? 0 : 490", "num", true),
				s(", currency: "),
				s('"EUR"', "str"),
				s(" };"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-59",
		change: "equal",
		old: { number: 42, spans: [s("  }", "punct")] },
		new: { number: 60, spans: [s("  }", "punct")] },
	},
];

const TEST_BASE_ROWS: readonly DiffRow[] = [
	{
		kind: "code",
		id: "test-1",
		change: "equal",
		old: {
			number: 18,
			spans: [s("it", "fn"), s("("), s('"applies percentage coupons"', "str"), s(", () => {")],
		},
		new: {
			number: 18,
			spans: [s("it", "fn"), s("("), s('"applies percentage coupons"', "str"), s(", () => {")],
		},
	},
	{
		kind: "code",
		id: "test-2",
		change: "added",
		hunkIndex: 0,
		new: {
			number: 19,
			spans: [
				s("  const", "kw"),
				s(" cart "),
				s("=", "op"),
				s(" "),
				s("new", "kw"),
				s(" "),
				s("Cart", "type"),
				s("();"),
			],
		},
	},
	{
		kind: "code",
		id: "test-3",
		change: "added",
		hunkIndex: 0,
		new: {
			number: 20,
			spans: [
				s("  cart."),
				s("apply", "fn"),
				s("({ code: "),
				s('"SAVE10"', "str"),
				s(", rate: "),
				s("0.1", "num"),
				s(" });"),
			],
		},
	},
	{
		kind: "code",
		id: "test-4",
		change: "equal",
		old: { number: 19, spans: [s("});", "punct")] },
		new: { number: 21, spans: [s("});", "punct")] },
	},
];

const TEST_PATCHED_ROWS: readonly DiffRow[] = [
	...TEST_BASE_ROWS,
	{
		kind: "code",
		id: "test-5",
		change: "added",
		hunkIndex: 1,
		new: {
			number: 23,
			spans: [
				s("it", "fn"),
				s("("),
				s('"checks free shipping after discount"', "str"),
				s(", () => {"),
			],
		},
	},
	{
		kind: "code",
		id: "test-6",
		change: "added",
		hunkIndex: 1,
		new: {
			number: 24,
			spans: [
				s("  const", "kw"),
				s(" cart "),
				s("=", "op"),
				s(" "),
				s("cartWithSubtotal", "fn"),
				s("("),
				s("5200", "num"),
				s(");"),
			],
		},
	},
	{
		kind: "code",
		id: "test-7",
		change: "added",
		hunkIndex: 1,
		new: {
			number: 25,
			spans: [
				s("  cart."),
				s("apply", "fn"),
				s("({ code: "),
				s('"SAVE10"', "str"),
				s(", rate: "),
				s("0.1", "num"),
				s(" });"),
			],
		},
	},
	{
		kind: "code",
		id: "test-8",
		change: "added",
		hunkIndex: 1,
		new: {
			number: 26,
			spans: [
				s("  expect", "fn"),
				s("(cart."),
				s("shipping", "fn"),
				s("()."),
				s("amount", "member"),
				s(")."),
				s("toBe", "fn"),
				s("("),
				s("490", "num"),
				s(");"),
			],
		},
	},
	{
		kind: "code",
		id: "test-9",
		change: "added",
		hunkIndex: 1,
		new: { number: 27, spans: [s("});", "punct")] },
	},
];

export const TWIN_FILES: readonly TwinFile[] = [
	{
		path: "src/cart.ts",
		dir: "src",
		name: "cart.ts",
		status: "M",
		added: 20,
		removed: 3,
		patchedAdded: 21,
		patchedRemoved: 3,
		rows: [...CART_COMMON_TOP, ...CART_SHIPPING_INITIAL],
		patchedRows: [...CART_COMMON_TOP, ...CART_SHIPPING_PATCHED],
	},
	{
		path: "src/coupon.ts",
		dir: "src",
		name: "coupon.ts",
		status: "A",
		isNewFile: true,
		added: 6,
		removed: 0,
		rows: [
			{
				kind: "code",
				id: "coupon-1",
				change: "added",
				hunkIndex: 0,
				new: {
					number: 1,
					spans: [s("export interface", "kw"), s(" "), s("Coupon", "type"), s(" {")],
				},
			},
			{
				kind: "code",
				id: "coupon-2",
				change: "added",
				hunkIndex: 0,
				new: {
					number: 2,
					spans: [s("  readonly code", "member"), s(": "), s("string", "type"), s(";", "punct")],
				},
			},
			{
				kind: "code",
				id: "coupon-3",
				change: "added",
				hunkIndex: 0,
				new: {
					number: 3,
					spans: [s("  readonly rate", "member"), s(": "), s("number", "type"), s(";", "punct")],
				},
			},
			{
				kind: "code",
				id: "coupon-4",
				change: "added",
				hunkIndex: 0,
				new: { number: 4, spans: [s("}", "punct")] },
			},
			{
				kind: "code",
				id: "coupon-5",
				change: "added",
				hunkIndex: 0,
				new: {
					number: 6,
					spans: [
						s("export function", "kw"),
						s(" "),
						s("isValidRate", "fn"),
						s("(rate: "),
						s("number", "type"),
						s("): "),
						s("boolean", "type"),
						s(" { "),
						s("return", "kw"),
						s(" rate "),
						s(">", "op"),
						s(" "),
						s("0", "num"),
						s(" && rate "),
						s("<=", "op"),
						s(" "),
						s("1", "num"),
						s("; }"),
					],
				},
			},
		],
	},
	{
		path: "src/money.ts",
		dir: "src",
		name: "money.ts",
		status: "M",
		added: 5,
		removed: 0,
		initialViewed: true,
		rows: [
			{
				kind: "code",
				id: "money-1",
				change: "equal",
				old: {
					number: 14,
					spans: [
						s("export function", "kw"),
						s(" "),
						s("add", "fn"),
						s("(a: "),
						s("Money", "type"),
						s(", b: "),
						s("Money", "type"),
						s("): "),
						s("Money", "type"),
						s(" {"),
					],
				},
				new: {
					number: 14,
					spans: [
						s("export function", "kw"),
						s(" "),
						s("add", "fn"),
						s("(a: "),
						s("Money", "type"),
						s(", b: "),
						s("Money", "type"),
						s("): "),
						s("Money", "type"),
						s(" {"),
					],
				},
			},
			{
				kind: "code",
				id: "money-2",
				change: "equal",
				old: {
					number: 15,
					spans: [
						s("  return", "kw"),
						s(" { amount: a."),
						s("amount", "member"),
						s(" "),
						s("+", "op"),
						s(" b."),
						s("amount", "member"),
						s(", currency: a."),
						s("currency", "member"),
						s(" };"),
					],
				},
				new: {
					number: 15,
					spans: [
						s("  return", "kw"),
						s(" { amount: a."),
						s("amount", "member"),
						s(" "),
						s("+", "op"),
						s(" b."),
						s("amount", "member"),
						s(", currency: a."),
						s("currency", "member"),
						s(" };"),
					],
				},
			},
			{
				kind: "code",
				id: "money-3",
				change: "equal",
				old: { number: 16, spans: [s("}", "punct")] },
				new: { number: 16, spans: [s("}", "punct")] },
			},
			{
				kind: "code",
				id: "money-4",
				change: "added",
				hunkIndex: 0,
				new: {
					number: 18,
					spans: [
						s("export function", "kw"),
						s(" "),
						s("subtract", "fn"),
						s("(a: "),
						s("Money", "type"),
						s(", b: "),
						s("Money", "type"),
						s("): "),
						s("Money", "type"),
						s(" {"),
					],
				},
			},
			{
				kind: "code",
				id: "money-5",
				change: "added",
				hunkIndex: 0,
				new: {
					number: 19,
					spans: [
						s("  return", "kw"),
						s(" { amount: "),
						s("Math", "type"),
						s("."),
						s("max", "fn"),
						s("("),
						s("0", "num"),
						s(", a."),
						s("amount", "member"),
						s(" "),
						s("-", "op"),
						s(" b."),
						s("amount", "member"),
						s("), currency: a."),
						s("currency", "member"),
						s(" };"),
					],
				},
			},
			{
				kind: "code",
				id: "money-6",
				change: "added",
				hunkIndex: 0,
				new: { number: 20, spans: [s("}", "punct")] },
			},
		],
	},
	{
		path: "tests/cart.test.ts",
		dir: "tests",
		name: "cart.test.ts",
		status: "M",
		added: 3,
		removed: 0,
		patchedAdded: 8,
		patchedRemoved: 0,
		rows: TEST_BASE_ROWS,
		patchedRows: TEST_PATCHED_ROWS,
	},
];

export const SHIPPING_THREAD_ID = "thread-shipping";

export const INITIAL_TWIN_THREADS: readonly TwinThread[] = [
	{
		id: SHIPPING_THREAD_ID,
		filename: "src/cart.ts",
		anchorLabel: "src/cart.ts:L57-58 [new]",
		afterRowId: "cart-58",
		anchorPreview: [
			[
				s("const", "kw"),
				s(" free "),
				s("=", "op"),
				s(" "),
				s("this", "kw"),
				s("."),
				s("subtotal", "fn"),
				s("()."),
				s("amount", "member"),
				s(" "),
				s(">=", "op"),
				s(" "),
				s("5000", "num"),
				s(";", "punct"),
			],
			[
				s("return", "kw"),
				s(" { amount: free ? "),
				s("0", "num"),
				s(" : "),
				s("490", "num"),
				s(", currency: "),
				s('"EUR"', "str"),
				s(" };"),
			],
		],
		patchedAnchorPreview: [
			[
				s("const", "kw"),
				s(" net "),
				s("=", "op"),
				s(" "),
				s("subtract", "fn"),
				s("("),
				s("this", "kw"),
				s("."),
				s("subtotal", "fn"),
				s("(), "),
				s("this", "kw"),
				s("."),
				s("discount", "fn"),
				s("());"),
			],
			[
				s("const", "kw"),
				s(" free "),
				s("=", "op"),
				s(" net."),
				s("amount", "member"),
				s(" "),
				s(">=", "op"),
				s(" "),
				s("5000", "num"),
				s(";", "punct"),
			],
		],
		awaitingAgent: false,
		resolved: false,
		comments: [
			{
				id: "c-1",
				author: "you",
				role: "human",
				timestamp: "20:47",
				blocks: [
					{
						kind: "paragraph",
						segments: [
							{ kind: "text", value: "Free shipping from 50 EUR: should the threshold check " },
							{ kind: "code", value: "subtotal()" },
							{ kind: "text", value: " before or after " },
							{ kind: "code", value: "discount()" },
							{ kind: "text", value: "?" },
						],
					},
				],
			},
			{
				id: "c-2",
				author: "pi",
				role: "agent",
				timestamp: "20:47",
				blocks: [
					{
						kind: "paragraph",
						segments: [
							{ kind: "text", value: "Apply the threshold " },
							{ kind: "bold", value: "after" },
							{ kind: "text", value: " " },
							{ kind: "code", value: "discount()" },
							{ kind: "text", value: "." },
						],
					},
					{
						kind: "bullets",
						items: [
							[
								{
									kind: "text",
									value: "A 52 EUR cart with a 10% coupon totals 46.80 EUR, so checking ",
								},
								{ kind: "code", value: "subtotal()" },
								{ kind: "text", value: " alone still ships free." },
							],
							[{ kind: "text", value: "Anchor the check to net amount:" }],
						],
					},
					{
						kind: "codeblock",
						language: "ts",
						lines: [
							[
								s("const", "kw"),
								s(" net "),
								s("=", "op"),
								s(" "),
								s("subtract", "fn"),
								s("("),
								s("this", "kw"),
								s("."),
								s("subtotal", "fn"),
								s("(), "),
								s("this", "kw"),
								s("."),
								s("discount", "fn"),
								s("());"),
							],
							[
								s("const", "kw"),
								s(" free "),
								s("=", "op"),
								s(" net."),
								s("amount", "member"),
								s(" "),
								s(">=", "op"),
								s(" "),
								s("5000", "num"),
								s(";", "punct"),
							],
						],
					},
					{
						kind: "paragraph",
						segments: [
							{ kind: "text", value: "Want me to update " },
							{ kind: "code", value: "shipping()" },
							{ kind: "text", value: " and add a test?" },
						],
					},
				],
			},
		],
	},
];

export const HUMAN_APPLY_COMMENT: TwinComment = {
	id: "c-3",
	author: "you",
	role: "human",
	timestamp: "20:48",
	blocks: [
		{
			kind: "paragraph",
			segments: [
				{ kind: "text", value: "Yes — update " },
				{ kind: "code", value: "shipping()" },
				{ kind: "text", value: " and add a regression test." },
			],
		},
	],
};

export const AGENT_PATCHED_COMMENT: TwinComment = {
	id: "c-4",
	author: "pi",
	role: "agent",
	timestamp: "20:48",
	blocks: [
		{
			kind: "paragraph",
			segments: [
				{ kind: "text", value: "Updated " },
				{ kind: "code", value: "shipping()" },
				{ kind: "text", value: " to subtract " },
				{ kind: "code", value: "discount()" },
				{ kind: "text", value: " before the 50 EUR threshold and added a test in " },
				{ kind: "code", value: "tests/cart.test.ts" },
				{ kind: "text", value: "." },
			],
		},
	],
};
