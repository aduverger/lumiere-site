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

export interface DiffCodeRow {
	readonly kind: "code";
	readonly id: string;
	readonly change: "equal" | "added" | "deleted" | "modified";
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
	readonly comments: readonly TwinComment[];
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
	readonly initialViewed?: boolean;
	readonly rows: readonly DiffRow[];
}

function s(text: string, kind: SyntaxKind = "plain", emphasis = false): CodeSpan {
	return emphasis ? { text, kind, emphasis } : { text, kind };
}

const CART_ROWS: readonly DiffRow[] = [
	{
		kind: "code",
		id: "cart-1",
		change: "modified",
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
		fullOnly: true,
		old: { number: 3, spans: [] },
		new: { number: 4, spans: [] },
	},
	{
		kind: "code",
		id: "cart-5",
		change: "equal",
		fullOnly: true,
		old: {
			number: 4,
			spans: [s("export interface", "kw"), s(" "), s("CartLine", "type"), s(" {")],
		},
		new: {
			number: 5,
			spans: [s("export interface", "kw"), s(" "), s("CartLine", "type"), s(" {")],
		},
	},
	{ kind: "fold", id: "cart-fold-1", hiddenCount: 6 },
	{
		kind: "code",
		id: "cart-full-6",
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
		id: "cart-full-7",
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
		id: "cart-full-8",
		change: "equal",
		fullOnly: true,
		old: { number: 7, spans: [s("}", "punct")] },
		new: { number: 8, spans: [s("}", "punct")] },
	},
	{
		kind: "code",
		id: "cart-9",
		change: "equal",
		fullOnly: true,
		old: { number: 8, spans: [] },
		new: { number: 9, spans: [] },
	},
	{
		kind: "code",
		id: "cart-10",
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
		id: "cart-11",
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
		new: {
			number: 12,
			spans: [s("  private", "kw"), s(" coupon?: "), s("Coupon", "type"), s(";", "punct")],
		},
	},
	{
		kind: "code",
		id: "cart-13",
		change: "equal",
		fullOnly: true,
		old: { number: 11, spans: [] },
		new: { number: 13, spans: [] },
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
		id: "cart-15",
		change: "equal",
		fullOnly: true,
		old: {
			number: 13,
			spans: [
				s("    const", "kw"),
				s(" existing "),
				s("=", "op"),
				s(" "),
				s("this", "kw"),
				s(".lines."),
				s("find", "fn"),
				s("((line) => line.product.id "),
				s("===", "op"),
				s(" product.id);"),
			],
		},
		new: {
			number: 15,
			spans: [
				s("    const", "kw"),
				s(" existing "),
				s("=", "op"),
				s(" "),
				s("this", "kw"),
				s(".lines."),
				s("find", "fn"),
				s("((line) => line.product.id "),
				s("===", "op"),
				s(" product.id);"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-16",
		change: "added",
		new: {
			number: 16,
			spans: [s("    if", "kw"), s(" (quantity "), s("<=", "op"), s(" "), s("0", "num"), s(") {")],
		},
	},
	{
		kind: "code",
		id: "cart-17",
		change: "added",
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
		new: {
			number: 18,
			spans: [s("    }", "punct")],
		},
	},
	{
		kind: "code",
		id: "cart-19",
		change: "equal",
		fullOnly: true,
		old: {
			number: 14,
			spans: [s("    if", "kw"), s(" (existing) {")],
		},
		new: {
			number: 19,
			spans: [s("    if", "kw"), s(" (existing) {")],
		},
	},
	{
		kind: "code",
		id: "cart-20",
		change: "equal",
		fullOnly: true,
		old: {
			number: 15,
			spans: [
				s("      existing."),
				s("quantity", "member"),
				s(" "),
				s("+=", "op"),
				s(" quantity;"),
			],
		},
		new: {
			number: 20,
			spans: [
				s("      existing."),
				s("quantity", "member"),
				s(" "),
				s("+=", "op"),
				s(" quantity;"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-21",
		change: "equal",
		fullOnly: true,
		old: {
			number: 16,
			spans: [s("      return", "kw"), s(";", "punct")],
		},
		new: {
			number: 21,
			spans: [s("      return", "kw"), s(";", "punct")],
		},
	},
	{ kind: "fold", id: "cart-fold-2", hiddenCount: 34 },
	{
		kind: "code",
		id: "cart-full-22",
		change: "equal",
		fullOnly: true,
		old: { number: 17, spans: [s("    }", "punct")] },
		new: { number: 22, spans: [s("    }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-full-23",
		change: "equal",
		fullOnly: true,
		old: {
			number: 18,
			spans: [s("    this", "kw"), s(".lines."), s("push", "fn"), s("({ product, quantity });")],
		},
		new: {
			number: 23,
			spans: [s("    this", "kw"), s(".lines."), s("push", "fn"), s("({ product, quantity });")],
		},
	},
	{
		kind: "code",
		id: "cart-full-24",
		change: "equal",
		fullOnly: true,
		old: { number: 19, spans: [s("  }", "punct")] },
		new: { number: 24, spans: [s("  }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-full-25",
		change: "equal",
		fullOnly: true,
		old: { number: 20, spans: [] },
		new: { number: 25, spans: [] },
	},
	{
		kind: "code",
		id: "cart-full-26",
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
		id: "cart-full-27",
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
				s("((line) => line.product.id "),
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
				s("((line) => line.product.id "),
				s("!==", "op"),
				s(" productId);"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-full-28",
		change: "equal",
		fullOnly: true,
		old: { number: 23, spans: [s("  }", "punct")] },
		new: { number: 28, spans: [s("  }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-full-29",
		change: "equal",
		fullOnly: true,
		old: { number: 24, spans: [] },
		new: { number: 29, spans: [] },
	},
	{
		kind: "code",
		id: "cart-full-30",
		change: "equal",
		fullOnly: true,
		old: {
			number: 25,
			spans: [s("  get ", "kw"), s("isEmpty", "fn"), s("(): "), s("boolean", "type"), s(" {")],
		},
		new: {
			number: 30,
			spans: [s("  get ", "kw"), s("isEmpty", "fn"), s("(): "), s("boolean", "type"), s(" {")],
		},
	},
	{
		kind: "code",
		id: "cart-full-31",
		change: "equal",
		fullOnly: true,
		old: {
			number: 26,
			spans: [
				s("    return", "kw"),
				s(" "),
				s("this", "kw"),
				s(".lines.length "),
				s("===", "op"),
				s(" "),
				s("0", "num"),
				s(";", "punct"),
			],
		},
		new: {
			number: 31,
			spans: [
				s("    return", "kw"),
				s(" "),
				s("this", "kw"),
				s(".lines.length "),
				s("===", "op"),
				s(" "),
				s("0", "num"),
				s(";", "punct"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-full-32",
		change: "equal",
		fullOnly: true,
		old: { number: 27, spans: [s("  }", "punct")] },
		new: { number: 32, spans: [s("  }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-full-33",
		change: "equal",
		fullOnly: true,
		old: { number: 28, spans: [] },
		new: { number: 33, spans: [] },
	},
	{
		kind: "code",
		id: "cart-full-34",
		change: "equal",
		fullOnly: true,
		old: {
			number: 34,
			spans: [s("  subtotal", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
		new: {
			number: 39,
			spans: [s("  subtotal", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
	},
	{
		kind: "code",
		id: "cart-full-35",
		change: "equal",
		fullOnly: true,
		old: {
			number: 35,
			spans: [
				s("    return", "kw"),
				s(" "),
				s("this", "kw"),
				s(".lines."),
				s("reduce", "fn"),
				s("("),
			],
		},
		new: {
			number: 40,
			spans: [
				s("    return", "kw"),
				s(" "),
				s("this", "kw"),
				s(".lines."),
				s("reduce", "fn"),
				s("("),
			],
		},
	},
	{
		kind: "code",
		id: "cart-full-36",
		change: "equal",
		fullOnly: true,
		old: {
			number: 36,
			spans: [
				s("      (sum, line) => "),
				s("add", "fn"),
				s("(sum, "),
				s("multiply", "fn"),
				s("(line.product.price, line.quantity)),"),
			],
		},
		new: {
			number: 41,
			spans: [
				s("      (sum, line) => "),
				s("add", "fn"),
				s("(sum, "),
				s("multiply", "fn"),
				s("(line.product.price, line.quantity)),"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-42",
		change: "equal",
		fullOnly: true,
		old: { number: 37, spans: [s("    );", "punct")] },
		new: { number: 42, spans: [s("    );", "punct")] },
	},
	{
		kind: "code",
		id: "cart-43",
		change: "equal",
		fullOnly: true,
		old: { number: 38, spans: [s("  }", "punct")] },
		new: { number: 43, spans: [s("  }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-44",
		change: "equal",
		fullOnly: true,
		old: { number: 39, spans: [] },
		new: { number: 44, spans: [] },
	},
	{
		kind: "code",
		id: "cart-45",
		change: "equal",
		fullOnly: true,
		old: {
			number: 40,
			spans: [
				s("  apply", "fn"),
				s("(coupon: "),
				s("Coupon", "type"),
				s("): "),
				s("void", "type"),
				s(" {"),
			],
		},
		new: {
			number: 45,
			spans: [
				s("  apply", "fn"),
				s("(coupon: "),
				s("Coupon", "type"),
				s("): "),
				s("void", "type"),
				s(" {"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-46",
		change: "equal",
		fullOnly: true,
		old: {
			number: 41,
			spans: [s("    this", "kw"), s(".coupon "), s("=", "op"), s(" coupon;")],
		},
		new: {
			number: 46,
			spans: [s("    this", "kw"), s(".coupon "), s("=", "op"), s(" coupon;")],
		},
	},
	{
		kind: "code",
		id: "cart-47",
		change: "equal",
		fullOnly: true,
		old: { number: 42, spans: [s("  }", "punct")] },
		new: { number: 47, spans: [s("  }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-48",
		change: "equal",
		fullOnly: true,
		old: { number: 43, spans: [] },
		new: { number: 48, spans: [] },
	},
	{
		kind: "code",
		id: "cart-49",
		change: "equal",
		fullOnly: true,
		old: {
			number: 44,
			spans: [s("  discount", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
		new: {
			number: 49,
			spans: [s("  discount", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
	},
	{
		kind: "code",
		id: "cart-50",
		change: "equal",
		fullOnly: true,
		old: {
			number: 45,
			spans: [s("    if", "kw"), s(" (!"), s("this", "kw"), s(".coupon) {")],
		},
		new: {
			number: 50,
			spans: [s("    if", "kw"), s(" (!"), s("this", "kw"), s(".coupon) {")],
		},
	},
	{
		kind: "code",
		id: "cart-51",
		change: "equal",
		fullOnly: true,
		old: {
			number: 46,
			spans: [s("      return", "kw"), s(" "), s("zero", "fn"), s("("), s('"EUR"', "str"), s(");")],
		},
		new: {
			number: 51,
			spans: [s("      return", "kw"), s(" "), s("zero", "fn"), s("("), s('"EUR"', "str"), s(");")],
		},
	},
	{
		kind: "code",
		id: "cart-52",
		change: "equal",
		fullOnly: true,
		old: { number: 47, spans: [s("    }", "punct")] },
		new: { number: 52, spans: [s("    }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-53",
		change: "equal",
		fullOnly: true,
		old: {
			number: 48,
			spans: [
				s("    return", "kw"),
				s(" "),
				s("multiply", "fn"),
				s("("),
				s("this", "kw"),
				s("."),
				s("subtotal", "fn"),
				s("(), "),
				s("this", "kw"),
				s(".coupon.rate);"),
			],
		},
		new: {
			number: 53,
			spans: [
				s("    return", "kw"),
				s(" "),
				s("multiply", "fn"),
				s("("),
				s("this", "kw"),
				s("."),
				s("subtotal", "fn"),
				s("(), "),
				s("this", "kw"),
				s(".coupon.rate);"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-54",
		change: "equal",
		fullOnly: true,
		old: { number: 49, spans: [s("  }", "punct")] },
		new: { number: 54, spans: [s("  }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-55",
		change: "equal",
		fullOnly: true,
		old: { number: 50, spans: [] },
		new: { number: 55, spans: [] },
	},
	{
		kind: "code",
		id: "cart-56",
		change: "equal",
		old: {
			number: 51,
			spans: [s("  shipping", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
		new: {
			number: 56,
			spans: [s("  shipping", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
	},
	{
		kind: "code",
		id: "cart-57",
		change: "added",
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
		old: {
			number: 52,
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
		old: { number: 53, spans: [s("  }", "punct")] },
		new: { number: 59, spans: [s("  }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-60",
		change: "equal",
		fullOnly: true,
		old: { number: 54, spans: [] },
		new: { number: 60, spans: [] },
	},
	{
		kind: "code",
		id: "cart-61",
		change: "equal",
		fullOnly: true,
		old: {
			number: 55,
			spans: [s("  total", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
		new: {
			number: 61,
			spans: [s("  total", "fn"), s("(): "), s("Money", "type"), s(" {")],
		},
	},
	{
		kind: "code",
		id: "cart-62",
		change: "equal",
		fullOnly: true,
		old: {
			number: 56,
			spans: [
				s("    return", "kw"),
				s(" "),
				s("add", "fn"),
				s("("),
				s("this", "kw"),
				s("."),
				s("subtotal", "fn"),
				s("(), "),
				s("this", "kw"),
				s("."),
				s("shipping", "fn"),
				s("());"),
			],
		},
		new: {
			number: 62,
			spans: [
				s("    return", "kw"),
				s(" "),
				s("add", "fn"),
				s("("),
				s("this", "kw"),
				s("."),
				s("subtotal", "fn"),
				s("(), "),
				s("this", "kw"),
				s("."),
				s("shipping", "fn"),
				s("());"),
			],
		},
	},
	{
		kind: "code",
		id: "cart-63",
		change: "equal",
		fullOnly: true,
		old: { number: 57, spans: [s("  }", "punct")] },
		new: { number: 63, spans: [s("  }", "punct")] },
	},
	{
		kind: "code",
		id: "cart-64",
		change: "equal",
		fullOnly: true,
		old: { number: 58, spans: [s("}", "punct")] },
		new: { number: 64, spans: [s("}", "punct")] },
	},
];

const TEST_ROWS: readonly DiffRow[] = [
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

export const TWIN_FILES: readonly TwinFile[] = [
	{
		path: "src/cart.ts",
		dir: "src",
		name: "cart.ts",
		status: "M",
		added: 8,
		removed: 2,
		rows: CART_ROWS,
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
				new: {
					number: 1,
					spans: [s("export interface", "kw"), s(" "), s("Coupon", "type"), s(" {")],
				},
			},
			{
				kind: "code",
				id: "coupon-2",
				change: "added",
				new: {
					number: 2,
					spans: [s("  readonly code", "member"), s(": "), s("string", "type"), s(";", "punct")],
				},
			},
			{
				kind: "code",
				id: "coupon-3",
				change: "added",
				new: {
					number: 3,
					spans: [s("  readonly rate", "member"), s(": "), s("number", "type"), s(";", "punct")],
				},
			},
			{
				kind: "code",
				id: "coupon-4",
				change: "added",
				new: { number: 4, spans: [s("}", "punct")] },
			},
			{
				kind: "code",
				id: "coupon-5",
				change: "added",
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
		added: 3,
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
				new: { number: 20, spans: [s("}", "punct")] },
			},
		],
	},
	{
		path: "tests/cart.test.ts",
		dir: "tests",
		name: "cart.test.ts",
		status: "M",
		added: 2,
		removed: 0,
		rows: TEST_ROWS,
	},
];

export const SHIPPING_THREAD_ID = "thread-shipping";
export const COUPON_THREAD_ID = "thread-coupon-rate";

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
	{
		id: COUPON_THREAD_ID,
		filename: "src/coupon.ts",
		anchorLabel: "src/coupon.ts:L6 [new]",
		afterRowId: "coupon-5",
		anchorPreview: [
			[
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
		],
		resolved: true,
		comments: [
			{
				id: "c-coupon-1",
				author: "you",
				role: "human",
				timestamp: "20:41",
				blocks: [
					{
						kind: "paragraph",
						segments: [{ kind: "text", value: "Clamp coupon rate to (0, 1] before normalizing." }],
					},
				],
			},
			{
				id: "c-coupon-2",
				author: "pi",
				role: "agent",
				timestamp: "20:42",
				blocks: [
					{
						kind: "paragraph",
						segments: [
							{ kind: "text", value: "Added " },
							{ kind: "code", value: "isValidRate()" },
							{ kind: "text", value: " rejecting zero, negative, and > 100% rates." },
						],
					},
				],
			},
		],
	},
];
