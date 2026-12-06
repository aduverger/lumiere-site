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

type RowSpec =
	| {
			readonly kind: "equal";
			readonly id: string;
			readonly spans: readonly CodeSpan[];
			readonly fullOnly?: boolean;
	  }
	| { readonly kind: "added"; readonly id: string; readonly spans: readonly CodeSpan[] }
	| { readonly kind: "deleted"; readonly id: string; readonly spans: readonly CodeSpan[] }
	| {
			readonly kind: "modified";
			readonly id: string;
			readonly oldSpans: readonly CodeSpan[];
			readonly newSpans: readonly CodeSpan[];
	  }
	| { readonly kind: "fold"; readonly id: string };

function s(text: string, kind: SyntaxKind = "plain", emphasis = false): CodeSpan {
	return emphasis ? { text, kind, emphasis } : { text, kind };
}

function eq(id: string, spans: readonly CodeSpan[], fullOnly = false): RowSpec {
	return fullOnly ? { kind: "equal", id, spans, fullOnly: true } : { kind: "equal", id, spans };
}

function add(id: string, spans: readonly CodeSpan[]): RowSpec {
	return { kind: "added", id, spans };
}

function mod(id: string, oldSpans: readonly CodeSpan[], newSpans: readonly CodeSpan[]): RowSpec {
	return { kind: "modified", id, oldSpans, newSpans };
}

function fold(id: string): RowSpec {
	return { kind: "fold", id };
}

function buildFileRows(specs: readonly RowSpec[]): {
	readonly rows: readonly DiffRow[];
	readonly added: number;
	readonly removed: number;
} {
	const rows: DiffRow[] = [];
	let oldLine = 1;
	let newLine = 1;
	let added = 0;
	let removed = 0;

	for (let i = 0; i < specs.length; i++) {
		const spec = specs[i];
		if (!spec) {
			continue;
		}
		if (spec.kind === "fold") {
			let hiddenCount = 0;
			for (let j = i + 1; j < specs.length; j++) {
				const next = specs[j];
				if (next?.kind === "equal" && next.fullOnly) {
					hiddenCount += 1;
				} else {
					break;
				}
			}
			rows.push({ kind: "fold", id: spec.id, hiddenCount });
			continue;
		}
		if (spec.kind === "equal") {
			rows.push({
				kind: "code",
				id: spec.id,
				change: "equal",
				fullOnly: spec.fullOnly,
				old: { number: oldLine++, spans: spec.spans },
				new: { number: newLine++, spans: spec.spans },
			});
		} else if (spec.kind === "added") {
			added += 1;
			rows.push({
				kind: "code",
				id: spec.id,
				change: "added",
				new: { number: newLine++, spans: spec.spans },
			});
		} else if (spec.kind === "deleted") {
			removed += 1;
			rows.push({
				kind: "code",
				id: spec.id,
				change: "deleted",
				old: { number: oldLine++, spans: spec.spans },
			});
		} else {
			added += 1;
			removed += 1;
			rows.push({
				kind: "code",
				id: spec.id,
				change: "modified",
				old: { number: oldLine++, spans: spec.oldSpans },
				new: { number: newLine++, spans: spec.newSpans },
			});
		}
	}

	return { rows, added, removed };
}

const CART_DIFF = buildFileRows([
	mod(
		"cart-1",
		[
			s("import", "kw"),
			s(" { "),
			s("Money", "type"),
			s(", add, multiply, zero } "),
			s("from", "kw"),
			s(" "),
			s('"./money"', "str"),
			s(";", "punct"),
		],
		[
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
	),
	add("cart-2", [
		s("import", "kw"),
		s(" { "),
		s("Coupon", "type"),
		s(" } "),
		s("from", "kw"),
		s(" "),
		s('"./coupon"', "str"),
		s(";", "punct"),
	]),
	eq("cart-3", [
		s("import", "kw"),
		s(" { "),
		s("Product", "type"),
		s(" } "),
		s("from", "kw"),
		s(" "),
		s('"./catalog"', "str"),
		s(";", "punct"),
	]),
	fold("cart-fold-1"),
	eq("cart-4", [], true),
	eq("cart-5", [s("export interface", "kw"), s(" "), s("CartLine", "type"), s(" {")], true),
	eq("cart-6", [s("  product", "member"), s(": "), s("Product", "type"), s(";", "punct")], true),
	eq("cart-7", [s("  quantity", "member"), s(": "), s("number", "type"), s(";", "punct")], true),
	eq("cart-8", [s("}", "punct")], true),
	eq("cart-9", [], true),
	eq("cart-10", [s("export class", "kw"), s(" "), s("Cart", "type"), s(" {")]),
	eq("cart-11", [
		s("  private", "kw"),
		s(" lines: "),
		s("CartLine", "type"),
		s("[] "),
		s("=", "op"),
		s(" [];"),
	]),
	add("cart-12", [s("  private", "kw"), s(" coupon?: "), s("Coupon", "type"), s(";", "punct")]),
	eq("cart-13", [], true),
	eq("cart-14", [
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
	]),
	eq(
		"cart-15",
		[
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
		true,
	),
	add("cart-16", [
		s("    if", "kw"),
		s(" (quantity "),
		s("<=", "op"),
		s(" "),
		s("0", "num"),
		s(") {"),
	]),
	add("cart-17", [
		s("      throw new", "kw"),
		s(" "),
		s("RangeError", "type"),
		s("("),
		s('"quantity must be positive"', "str"),
		s(");"),
	]),
	add("cart-18", [s("    }", "punct")]),
	fold("cart-fold-2"),
	eq("cart-19", [s("    if", "kw"), s(" (existing) {")], true),
	eq(
		"cart-20",
		[s("      existing."), s("quantity", "member"), s(" "), s("+=", "op"), s(" quantity;")],
		true,
	),
	eq("cart-21", [s("      return", "kw"), s(";", "punct")], true),
	eq("cart-22", [s("    }", "punct")], true),
	eq(
		"cart-23",
		[s("    this", "kw"), s(".lines."), s("push", "fn"), s("({ product, quantity });")],
		true,
	),
	eq("cart-24", [s("  }", "punct")], true),
	eq("cart-25", [], true),
	eq(
		"cart-26",
		[
			s("  remove", "fn"),
			s("(productId: "),
			s("string", "type"),
			s("): "),
			s("void", "type"),
			s(" {"),
		],
		true,
	),
	eq(
		"cart-27",
		[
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
		true,
	),
	eq("cart-28", [s("  }", "punct")], true),
	eq("cart-29", [], true),
	eq(
		"cart-30",
		[s("  get ", "kw"), s("isEmpty", "fn"), s("(): "), s("boolean", "type"), s(" {")],
		true,
	),
	eq(
		"cart-31",
		[
			s("    return", "kw"),
			s(" "),
			s("this", "kw"),
			s(".lines.length "),
			s("===", "op"),
			s(" "),
			s("0", "num"),
			s(";", "punct"),
		],
		true,
	),
	eq("cart-32", [s("  }", "punct")], true),
	eq("cart-33", [], true),
	eq("cart-34", [s("  clear", "fn"), s("(): "), s("void", "type"), s(" {")], true),
	eq("cart-35", [s("    this", "kw"), s(".lines "), s("=", "op"), s(" [];")], true),
	eq("cart-36", [s("    this", "kw"), s(".coupon "), s("=", "op"), s(" undefined;")], true),
	eq("cart-37", [s("  }", "punct")], true),
	eq("cart-38", [], true),
	eq("cart-39", [s("  subtotal", "fn"), s("(): "), s("Money", "type"), s(" {")], true),
	eq(
		"cart-40",
		[s("    return", "kw"), s(" "), s("this", "kw"), s(".lines."), s("reduce", "fn"), s("(")],
		true,
	),
	eq(
		"cart-41",
		[
			s("      (sum, line) => "),
			s("add", "fn"),
			s("(sum, "),
			s("multiply", "fn"),
			s("(line.product.price, line.quantity)),"),
		],
		true,
	),
	eq("cart-42", [s("      "), s("zero", "fn"), s("("), s('"EUR"', "str"), s("),")], true),
	eq("cart-43", [s("    );", "punct")], true),
	eq("cart-44", [s("  }", "punct")], true),
	eq("cart-45", [], true),
	eq(
		"cart-46",
		[s("  apply", "fn"), s("(coupon: "), s("Coupon", "type"), s("): "), s("void", "type"), s(" {")],
		true,
	),
	eq("cart-47", [s("    this", "kw"), s(".coupon "), s("=", "op"), s(" coupon;")], true),
	eq("cart-48", [s("  }", "punct")], true),
	eq("cart-49", [], true),
	eq("cart-50", [s("  discount", "fn"), s("(): "), s("Money", "type"), s(" {")], true),
	eq("cart-51", [s("    if", "kw"), s(" (!"), s("this", "kw"), s(".coupon) {")], true),
	eq(
		"cart-52",
		[s("      return", "kw"), s(" "), s("zero", "fn"), s("("), s('"EUR"', "str"), s(");")],
		true,
	),
	eq("cart-53", [s("    }", "punct")], true),
	eq(
		"cart-54",
		[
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
		true,
	),
	eq("cart-55", [s("  }", "punct")], true),
	eq("cart-56", [], true),
	eq("cart-57", [s("  shipping", "fn"), s("(): "), s("Money", "type"), s(" {")]),
	add("cart-58", [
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
	]),
	mod(
		"cart-59",
		[
			s("    return", "kw"),
			s(" { amount: "),
			s("490", "num", true),
			s(", currency: "),
			s('"EUR"', "str"),
			s(" };"),
		],
		[
			s("    return", "kw"),
			s(" { amount: "),
			s("free ? 0 : 490", "num", true),
			s(", currency: "),
			s('"EUR"', "str"),
			s(" };"),
		],
	),
	eq("cart-60", [s("  }", "punct")]),
	eq("cart-61", [], true),
	eq("cart-62", [s("  total", "fn"), s("(): "), s("Money", "type"), s(" {")], true),
	eq(
		"cart-63",
		[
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
		true,
	),
	eq("cart-64", [s("  }", "punct")], true),
	eq("cart-65", [s("}", "punct")], true),
]);

const COUPON_DIFF = buildFileRows([
	add("coupon-1", [s("export interface", "kw"), s(" "), s("Coupon", "type"), s(" {")]),
	add("coupon-2", [s("  readonly code", "member"), s(": "), s("string", "type"), s(";", "punct")]),
	add("coupon-3", [s("  readonly rate", "member"), s(": "), s("number", "type"), s(";", "punct")]),
	add("coupon-4", [s("}", "punct")]),
	add("coupon-5", []),
	add("coupon-6", [
		s("export function", "kw"),
		s(" "),
		s("isValidRate", "fn"),
		s("(rate: "),
		s("number", "type"),
		s("): "),
		s("boolean", "type"),
		s(" {"),
	]),
	add("coupon-7", [
		s("  return", "kw"),
		s(" rate "),
		s(">", "op"),
		s(" "),
		s("0", "num"),
		s(" && rate "),
		s("<=", "op"),
		s(" "),
		s("1", "num"),
		s(";", "punct"),
	]),
	add("coupon-8", [s("}", "punct")]),
	add("coupon-9", []),
	add("coupon-10", [
		s("export function", "kw"),
		s(" "),
		s("parseCoupon", "fn"),
		s("(code: "),
		s("string", "type"),
		s(", rate: "),
		s("number", "type"),
		s("): "),
		s("Coupon", "type"),
		s(" {"),
	]),
	add("coupon-11", [s("  if", "kw"), s(" (!"), s("isValidRate", "fn"), s("(rate)) {")]),
	add("coupon-12", [
		s("    throw new", "kw"),
		s(" "),
		s("RangeError", "type"),
		s("("),
		s('"invalid coupon rate"', "str"),
		s(");"),
	]),
	add("coupon-13", [s("  }", "punct")]),
	add("coupon-14", [
		s("  return", "kw"),
		s(" { code: code."),
		s("trim", "fn"),
		s("()."),
		s("toUpperCase", "fn"),
		s("(), rate };"),
	]),
	add("coupon-15", [s("}", "punct")]),
]);

const MONEY_DIFF = buildFileRows([
	fold("money-fold-1"),
	eq(
		"money-1",
		[
			s("export type", "kw"),
			s(" "),
			s("Currency", "type"),
			s(" "),
			s("=", "op"),
			s(" "),
			s('"EUR"', "str"),
			s(" | "),
			s('"USD"', "str"),
			s(";", "punct"),
		],
		true,
	),
	eq("money-2", [], true),
	eq("money-3", [s("export interface", "kw"), s(" "), s("Money", "type"), s(" {")], true),
	eq(
		"money-4",
		[s("  readonly amount", "member"), s(": "), s("number", "type"), s(";", "punct")],
		true,
	),
	eq(
		"money-5",
		[s("  readonly currency", "member"), s(": "), s("Currency", "type"), s(";", "punct")],
		true,
	),
	eq("money-6", [s("}", "punct")], true),
	eq("money-7", [], true),
	eq(
		"money-8",
		[
			s("export function", "kw"),
			s(" "),
			s("zero", "fn"),
			s("(currency: "),
			s("Currency", "type"),
			s("): "),
			s("Money", "type"),
			s(" {"),
		],
		true,
	),
	eq("money-9", [s("  return", "kw"), s(" { amount: "), s("0", "num"), s(", currency };")], true),
	eq("money-10", [s("}", "punct")], true),
	eq("money-11", [], true),
	eq(
		"money-12",
		[
			s("export function", "kw"),
			s(" "),
			s("multiply", "fn"),
			s("(money: "),
			s("Money", "type"),
			s(", factor: "),
			s("number", "type"),
			s("): "),
			s("Money", "type"),
			s(" {"),
		],
		true,
	),
	eq(
		"money-13",
		[
			s("  return", "kw"),
			s(" { amount: "),
			s("Math", "type"),
			s("."),
			s("round", "fn"),
			s("(money."),
			s("amount", "member"),
			s(" "),
			s("*", "op"),
			s(" factor), currency: money."),
			s("currency", "member"),
			s(" };"),
		],
		true,
	),
	eq("money-14", [s("}", "punct")], true),
	eq("money-15", [], true),
	eq("money-16", [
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
	]),
	eq("money-17", [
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
	]),
	eq("money-18", [s("}", "punct")]),
	eq("money-19", []),
	add("money-20", [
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
	]),
	add("money-21", [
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
	]),
	add("money-22", [s("}", "punct")]),
]);

const TEST_DIFF = buildFileRows([
	fold("test-fold-1"),
	eq(
		"test-1",
		[
			s("import", "kw"),
			s(" { describe, expect, it } "),
			s("from", "kw"),
			s(" "),
			s('"vitest"', "str"),
			s(";", "punct"),
		],
		true,
	),
	eq(
		"test-2",
		[
			s("import", "kw"),
			s(" { "),
			s("Cart", "type"),
			s(" } "),
			s("from", "kw"),
			s(" "),
			s('"../src/cart"', "str"),
			s(";", "punct"),
		],
		true,
	),
	eq("test-3", [], true),
	eq(
		"test-4",
		[
			s("const", "kw"),
			s(" notebook "),
			s("=", "op"),
			s(" { id: "),
			s('"nb-1"', "str"),
			s(", price: { amount: "),
			s("2600", "num"),
			s(", currency: "),
			s('"EUR"', "str"),
			s(" as const", "kw"),
			s(" } };"),
		],
		true,
	),
	eq("test-5", [], true),
	eq("test-6", [s("describe", "fn"), s("("), s('"Cart"', "str"), s(", () => {")], true),
	eq(
		"test-7",
		[
			s("  it", "fn"),
			s("("),
			s('"computes subtotal across multiple units"', "str"),
			s(", () => {"),
		],
		true,
	),
	eq(
		"test-8",
		[
			s("    const", "kw"),
			s(" cart "),
			s("=", "op"),
			s(" new ", "kw"),
			s("Cart", "type"),
			s("();"),
		],
		true,
	),
	eq(
		"test-9",
		[s("    cart."), s("addProduct", "fn"), s("(notebook, "), s("2", "num"), s(");")],
		true,
	),
	eq(
		"test-10",
		[
			s("    expect", "fn"),
			s("(cart."),
			s("subtotal", "fn"),
			s("()."),
			s("amount", "member"),
			s(")."),
			s("toBe", "fn"),
			s("("),
			s("5200", "num"),
			s(");"),
		],
		true,
	),
	eq("test-11", [s("  });", "punct")], true),
	eq("test-12", [], true),
	eq(
		"test-13",
		[s("  it", "fn"), s("("), s('"charges flat shipping below 50 EUR"', "str"), s(", () => {")],
		true,
	),
	eq(
		"test-14",
		[
			s("    const", "kw"),
			s(" cart "),
			s("=", "op"),
			s(" new ", "kw"),
			s("Cart", "type"),
			s("();"),
		],
		true,
	),
	eq(
		"test-15",
		[s("    cart."), s("addProduct", "fn"), s("(notebook, "), s("1", "num"), s(");")],
		true,
	),
	eq(
		"test-16",
		[
			s("    expect", "fn"),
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
		true,
	),
	eq("test-17", [s("  });", "punct")], true),
	eq("test-18", [], true),
	eq("test-19", [
		s("  it", "fn"),
		s("("),
		s('"applies percentage coupons"', "str"),
		s(", () => {"),
	]),
	add("test-20", [
		s("    const", "kw"),
		s(" cart "),
		s("=", "op"),
		s(" "),
		s("new", "kw"),
		s(" "),
		s("Cart", "type"),
		s("();"),
	]),
	add("test-21", [s("    cart."), s("addProduct", "fn"), s("(notebook, "), s("2", "num"), s(");")]),
	add("test-22", [
		s("    cart."),
		s("apply", "fn"),
		s("({ code: "),
		s('"SAVE10"', "str"),
		s(", rate: "),
		s("0.1", "num"),
		s(" });"),
	]),
	add("test-23", [
		s("    expect", "fn"),
		s("(cart."),
		s("discount", "fn"),
		s("()."),
		s("amount", "member"),
		s(")."),
		s("toBe", "fn"),
		s("("),
		s("520", "num"),
		s(");"),
	]),
	eq("test-24", [s("  });", "punct")]),
	eq("test-25", [s("});", "punct")]),
]);

export const TWIN_FILES: readonly TwinFile[] = [
	{
		path: "src/cart.ts",
		dir: "src",
		name: "cart.ts",
		status: "M",
		...CART_DIFF,
	},
	{
		path: "src/coupon.ts",
		dir: "src",
		name: "coupon.ts",
		status: "A",
		isNewFile: true,
		...COUPON_DIFF,
	},
	{
		path: "src/money.ts",
		dir: "src",
		name: "money.ts",
		status: "M",
		initialViewed: true,
		...MONEY_DIFF,
	},
	{
		path: "tests/cart.test.ts",
		dir: "tests",
		name: "cart.test.ts",
		status: "M",
		...TEST_DIFF,
	},
];

export const SHIPPING_THREAD_ID = "thread-shipping";
export const COUPON_THREAD_ID = "thread-coupon-rate";

export const INITIAL_TWIN_THREADS: readonly TwinThread[] = [
	{
		id: SHIPPING_THREAD_ID,
		filename: "src/cart.ts",
		anchorLabel: "src/cart.ts:L58-59 [new]",
		afterRowId: "cart-59",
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
				id: "c-0a",
				author: "you",
				role: "human",
				timestamp: "20:44",
				blocks: [
					{
						kind: "paragraph",
						segments: [
							{
								kind: "text",
								value: "Does free shipping apply to gift cards too, or only physical items?",
							},
						],
					},
				],
			},
			{
				id: "c-0b",
				author: "pi",
				role: "agent",
				timestamp: "20:44",
				blocks: [
					{
						kind: "paragraph",
						segments: [
							{ kind: "text", value: "Right now " },
							{ kind: "code", value: "subtotal()" },
							{ kind: "text", value: " sums every " },
							{ kind: "code", value: "CartLine" },
							{ kind: "text", value: "; products do not carry a fulfillment flag yet." },
						],
					},
				],
			},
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
		anchorLabel: "src/coupon.ts:L6-8 [new]",
		afterRowId: "coupon-8",
		anchorPreview: [
			[
				s("export function", "kw"),
				s(" "),
				s("isValidRate", "fn"),
				s("(rate: "),
				s("number", "type"),
				s("): "),
				s("boolean", "type"),
				s(" {"),
			],
			[
				s("  return", "kw"),
				s(" rate "),
				s(">", "op"),
				s(" "),
				s("0", "num"),
				s(" && rate "),
				s("<=", "op"),
				s(" "),
				s("1", "num"),
				s(";", "punct"),
			],
			[s("}", "punct")],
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
