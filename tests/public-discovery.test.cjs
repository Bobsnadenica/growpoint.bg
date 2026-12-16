const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const source = path => readFileSync(require.resolve(`../${path}`), "utf8");
const legacy = source("src/app/legacy/SiteAppLegacy.tsx");
const file = ts.createSourceFile("legacy.tsx", legacy, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const compile = text => ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
function find(predicate, root = file) {
  let found;
  const visit = node => { if (!found && predicate(node)) found = node; else if (!found) ts.forEachChild(node, visit); };
  visit(root); assert.ok(found, "Expected discovery source node"); return found;
}
const fn = name => find(node => ts.isFunctionDeclaration(node) && node.name?.text === name);
function run(node, context) {
  vm.runInNewContext(compile(`this.run = ${node.getText(file)};`), context);
  return context.run;
}
function helpers() {
  const context = { exports: {}, Intl, Date };
  vm.runInNewContext(compile(source("src/lib/expert-package-display.ts")), context);
  context.expertPackageRank = context.exports.expertPackageRank;
  const declarations = file.statements.filter(node => ts.isVariableStatement(node) && node.declarationList.declarations.some(item => item.name.getText(file).startsWith("MATCH_")));
  const names = ["tokenizeText", "formatSignalLabel", "getConsultantProfileType", "getConsultantPackageRank", "getConsultantIdealFor", "getConsultationTopics", "getProfileSignalTokens", "getConsultantSignalTokens", "getConsultantMatch", "getPersonaMatch"];
  vm.runInNewContext(compile([...declarations, ...names.map(fn)].map(node => node.getText(file)).join("\n") + `\nthis.helpers = { ${names.join(",")} };`), context);
  return Object.assign(context, context.helpers);
}
const presetsContext = { exports: {} };
vm.runInNewContext(compile(source("src/lib/personas.ts")), presetsContext);
const presets = presetsContext.exports.personaPresets;
const expert = (consultantId, overrides = {}) => ({ consultantId, profileType: "consultant", packageTier: "start", headline: "", bio: "", experienceSummary: "", specializations: [], tags: [], idealFor: [], consultationTopics: [], rating: 4.9, reviewCount: 3, featured: false, ...overrides });
const plain = value => JSON.parse(JSON.stringify(value));

test("discovery retains AI and CV without accepting arbitrary two-letter noise", () => {
  const tokens = helpers().tokenizeText("AI CV on to xx and for the with Кариера");
  assert.ok(tokens.includes("ai")); assert.ok(tokens.includes("cv")); assert.ok(tokens.includes("кариера"));
  for (const noise of ["on", "to", "xx", "and", "for", "the", "with"]) assert.ok(!tokens.includes(noise), noise);
});

test("topic matching accepts AI-only expertise, rejects generic skills, and respects persona type", () => {
  const { getPersonaMatch } = helpers();
  const ai = presets.find(preset => preset.id === "ai-technology");
  const career = presets.find(preset => preset.id === "career-leadership");
  const creative = presets.find(preset => preset.id === "creative-practical");
  assert.ok(getPersonaMatch(ai, expert("ai", { headline: "AI" })));
  assert.ok(getPersonaMatch(career, expert("cv", { headline: "CV" })));
  assert.equal(getPersonaMatch(ai, expert("unrelated", { headline: "Лидерство" })), null);
  assert.equal(getPersonaMatch(creative, expert("generic", { headline: "Лидерски умения и skills" })), null);
  assert.equal(getPersonaMatch({ ...ai, type: "mentor" }, expert("wrong-type", { headline: "AI" })), null);
  assert.equal(getPersonaMatch(null, expert("no-topic")), null);
});

test("actual directory ranking excludes unrelated paid experts and combines topic, type and rating", () => {
  const declaration = find(node => ts.isVariableDeclaration(node) && node.name.getText(file) === "rankedConsultants");
  const callback = declaration.initializer.arguments[0];
  const context = { ...helpers(), persona: presets.find(preset => preset.id === "ai-technology"), kind: "all", recommendedOnly: false, profile: null,
    consultants: [expert("start", { headline: "AI" }), expert("unrelated-spotlight", { headline: "Лидерство", packageTier: "spotlight", rating: 5 }), expert("spotlight", { headline: "AI", packageTier: "spotlight", rating: 4.5 }), expert("mentor", { headline: "AI", profileType: "mentor" }), expert("low-grow", { headline: "AI", packageTier: "grow", rating: 4.49 })] };
  const rank = run(callback, context);
  const ids = () => Array.from(rank(), item => item.consultant.consultantId);
  assert.deepEqual(ids(), ["spotlight", "low-grow", "start", "mentor"]);
  context.recommendedOnly = true;
  assert.deepEqual(ids(), ["spotlight", "start", "mentor"]);
  context.consultants.push(expert("unreviewed", { headline: "AI", packageTier: "spotlight", rating: 5, reviewCount: 0 }));
  assert.deepEqual(ids(), ["spotlight", "start", "mentor"]);
  context.kind = "mentor";
  assert.deepEqual(ids(), ["mentor"]);
  context.persona = null; context.kind = "all";
  assert.ok(ids().includes("unrelated-spotlight"));
});

test("committed URL filters preserve other selections and explicit reset removes all filters", () => {
  const context = { withinWeek: false, query: "AI", city: "София", queryDraft: "unsubmitted query", cityDraft: "unsubmitted city", kind: "mentor", recommendedOnly: true, persona: { id: "ai-technology" } };
  const build = run(fn("buildSearchParams"), context);
  assert.deepEqual(plain(build({ persona: "finance" })), { q: "AI", city: "София", kind: "mentor", recommended: "1", persona: "finance" });
  assert.deepEqual(plain(build({ query: "CV", city: "" })), { q: "CV", kind: "mentor", recommended: "1", persona: "ai-technology" });
  assert.deepEqual(plain(build({ query: "", city: "", kind: "all", recommendedOnly: false, persona: null })), {});
  const calls = [];
  context.buildSearchParams = build;
  context.setSearchParams = value => calls.push(plain(value));
  context.applyDirectoryFilters = run(fn("applyDirectoryFilters"), context);
  run(fn("selectPersona"), context)(presets.find(preset => preset.id === "finance"));
  assert.deepEqual(calls, [{ q: "AI", city: "София", kind: "mentor", recommended: "1", persona: "finance" }]);
});

test("native search submission trims and commits once while URL navigation resynchronizes drafts", () => {
  const calls = [];
  const context = { withinWeek: false, closeDirectoryFilters() {}, query: "old", city: "old city", queryDraft: "  CV  ", cityDraft: "  София  ", kind: "mentor", recommendedOnly: true, persona: { id: "career-leadership" }, setSearchParams: value => calls.push(plain(value)) };
  context.buildSearchParams = run(fn("buildSearchParams"), context);
  context.applyDirectoryFilters = run(fn("applyDirectoryFilters"), context);
  let prevented = false;
  run(fn("handleDirectorySearch"), context)({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.deepEqual(calls, [{ q: "CV", city: "София", kind: "mentor", recommended: "1", persona: "career-leadership" }]);
  const users = fn("UsersPage");
  const sync = (field, setter) => {
    const effect = find(node => ts.isCallExpression(node) && node.expression.getText(file) === "useEffect" &&
      node.arguments[0]?.getText(file).includes(setter), users);
    assert.deepEqual(effect.arguments[1].elements.map(item => item.getText(file)), [field]);
    run(effect.arguments[0], syncContext)();
  };
  const drafts = { query: "new typing" };
  const syncContext = { query: "back query", city: "back city", setQueryDraft: value => drafts.query = value, setCityDraft: value => drafts.city = value };
  sync("city", "setCityDraft(city)");
  assert.deepEqual(drafts, { query: "new typing", city: "back city" });
  sync("query", "setQueryDraft(query)");
  assert.deepEqual(drafts, { query: "back query", city: "back city" });
  const load = find(node => ts.isCallExpression(node) && node.expression.getText(file) === "useEffect" && node.arguments[0]?.getText(file).includes(".listConsultants({ query: directorySearchTerm(query), city })"), users);
  assert.deepEqual(load.arguments[1].elements.map(item => item.getText(file)), ["city", "query", "publicRevision"]);
});

test("directory controls expose real form and pressed states without the retired no-op filter", () => {
  const users = fn("UsersPage").getText(file);
  assert.match(users, /<form\b[^>]*onSubmit=\{handleDirectorySearch\}/);
  assert.match(users, /onChange=\{\(event\) => setQueryDraft\(event\.target\.value\)\}/);
  assert.match(users, /onChange=\{\(event\) => setCityDraft\(event\.target\.value\)\}/);
  assert.match(users, /aria-pressed=\{kind === option\.value\}/);
  assert.match(users, /aria-pressed=\{recommendedOnly\}/);
  assert.match(users, /С оценка 4\.5\+/);
  assert.doesNotMatch(users, /topOnly|params\.top|searchParams\.get\("top"\)|Водещи профили/);
  assert.match(users, /actionTo=\{hasActiveFilters \? undefined : "\/(?:contact|#how-it-works)"\}/);
  assert.match(users, /onAction=\{hasActiveFilters/);
  assert.match(users, /role="status"[^>]*aria-live="polite"/);
});

test("topic results follow offered expertise, not incidental biographical mentions", () => {
  const { getPersonaMatch } = helpers();
  const match = (id, fields) => getPersonaMatch(presets.find(p => p.id === id), expert("sample", fields));
  assert.equal(match("finance", { bio: "Проекти с разумен бюджет.", experienceSummary: "Управление на бюджет" }), null);
  assert.equal(match("communication-growth", { experienceSummary: "Ясна комуникация за проекта." }), null);
  assert.equal(match("creative-practical", { idealFor: ["Специалисти по дизайн"] }), null);
  assert.ok(match("finance", { specializations: ["Финансово планиране"] }));
  assert.ok(match("career-leadership", { consultationTopics: ["Кариерно развитие в Cloud"] }));
  assert.ok(match("ai-technology", { tags: ["AWS"] }));
});

test("career searches match Bulgarian variations and retain unrelated queries as typed", () => {
  const term = run(fn("directorySearchTerm"), {});
  for (const word of ["Кариера", "КАРИЕРНО", "кариерни", "кариерна"]) assert.equal(term(word), "кариер");
  for (const literal of ["Cloud", "CV", "кариерна промяна", "AWS", ""]) assert.equal(term(literal), literal);
});

test("week filter excludes expired and too-close slots and keeps the selected filters in the URL", () => {
  const now = Date.parse("2026-12-15T10:00:00Z");
  const inMinutes = n => new Date(now + n * 60000).toISOString();
  const available = run(fn("hasUpcomingWeekSlot"), {});
  assert.equal(available(["invalid", inMinutes(-5), inMinutes(5), inMinutes(10081)], now), false);
  assert.equal(available([inMinutes(10080)], now), true);
  assert.equal(available([inMinutes(12000), inMinutes(6)], now), true);
  const build = run(fn("buildSearchParams"), { query:"AI", city:"", kind:"all", persona:null, recommendedOnly:false, withinWeek:true });
  assert.deepEqual(plain(build({kind:"mentor"})), {q:"AI", kind:"mentor", week:"1"});
  assert.deepEqual(plain(build({withinWeek:false})), {q:"AI"});
});

test("previews represent only unfilled topics and never add to public counts", () => {
  const overview = run(fn("discoveryTopics"), { ...helpers(), personaPresets: presets });
  const missing = items => Array.from(overview(items).filter(({count}) => !count), ({topic}) => topic.id);
  const items = [expert("mentor", { tags: ["Кариера", "Бизнес", "AI"] })];
  assert.deepEqual(missing(items), ["communication-growth", "finance", "creative-practical"]);
  for (const [id, tag] of [["finance", "Финанси"], ["creative-practical", "Фотография"], ["communication-growth", "Презентации"]]) {
    const actual = expert(id, { consultationTopics: [tag] });
    items.push(actual);
    assert.ok(!missing(items).includes(id));
    assert.equal(overview(items).find(item => item.topic.id === id).count, 1);
  }
  assert.deepEqual(missing(items), []);
  items.pop();
  assert.deepEqual(missing(items), ["communication-growth"]);
});

test("filtered results, pending requests and API failures cannot surface samples", () => {
  const show = find(node => ts.isVariableDeclaration(node) && node.name.getText(file) === "showPreviews");
  const ready = { loading: false, error: "", query: "", city: "", kind: "all", recommendedOnly: false, withinWeek: false };
  const enabled = overrides => Boolean(run(show.initializer, { ...ready, ...overrides }));
  assert.equal(enabled({}), true);
  for (const filter of [{loading:true}, {error:"Offline"}, {query:"AI"}, {city:"София"}, {kind:"mentor"}, {kind:"consultant"}, {recommendedOnly:true}, {withinWeek:true}]) {
    assert.equal(enabled(filter), false);
  }
});

test("preview cards share a local portrait and only link to topics, invitations and the directory", () => {
  const { createElement } = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { StaticRouter } = require("react-router-dom");
  const exports = {};
  const code = ts.transpileModule(source("src/app/components/TopicPreviews.tsx"), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }
  }).outputText;
  vm.runInNewContext(code, { exports, require: name => name.endsWith(".css") ? {} : require(name) });
  const render = (component, props) => renderToStaticMarkup(
    createElement(StaticRouter, {location:"/users"}, createElement(component, props))
  );
  const topics = presets.filter(topic => topic.preview);
  const list = render(exports.TopicPreviewList, { topics });
  const portrait = "/assets/mentors/topic-preview.jpg";
  assert.equal(readFileSync(require.resolve("../public" + portrait)).readUInt16BE(), 0xffd8);
  assert.deepEqual(Array.from(list.matchAll(/<img[^>]*src="([^"]+)"/g), m => m[1]), Array.from(topics, () => portrait));
  assert.match(list, /Това може да си ти/);
  for (const { id, preview } of topics) {
    assert.ok(list.includes(`href="/users?persona=${id}"`));
    const detail = render(exports.TopicPreviewDetail, { preview });
    assert.match(detail, /Примерен профил/);
    assert.ok(detail.includes(preview.role));
    assert.equal((detail.match(/<li>/g) || []).length, 3);
    assert.deepEqual(Array.from(detail.matchAll(/href="([^"]+)"/g), m => m[1]), ["/contact?topic=expert", "/users"]);
    assert.doesNotMatch(detail + list, /<form|<button|\/consultants\/|#booking|consultant-slot-pill|rating-pill/);
  }
});
