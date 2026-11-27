// Read-only code/content audit. No player data, network, or game file changes.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const game = path.join(root, 'game');
const staging = path.join(root, 'game-staging');
const mainRef = 'a681f7c97c2290ed25bbb4d4088795c1c527087a';
const stagingRef = 'a0d2db20923c2ae6b5d9c0932a89a9697a88fe39';
const ts = require(require.resolve('typescript', {paths: [staging]}));
const read = (repo, ref, file) => execFileSync('git', ['show', `${ref}:${file}`], {cwd: repo, encoding: 'utf8', maxBuffer: 20e6});
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const module = {exports: {}};
  cache.set(file, module);
  const js = ts.transpileModule(read(game, mainRef, file), {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  }}).outputText;
  const localRequire = name => {
    if (!name.startsWith('.')) return require(name);
    return load(path.posix.normalize(path.posix.join(path.posix.dirname(file), name)) + '.ts');
  };
  vm.runInThisContext(`(function(require,module,exports){${js}\n})`, {filename: file})(localRequire, module, module.exports);
  return module.exports;
}
const {SKILLS} = load('src/engine/skills.ts');
const {createRng} = load('src/engine/rng.ts');
const {budgetMsForD} = load('src/engine/speed.ts');
const {pointsForD} = load('src/engine/modes.ts');
const catalog = JSON.parse(read(staging, stagingRef, 'src/training/catalog.json'));
const content = JSON.parse(read(staging, stagingRef, 'server/training-content.json'));
const paths = JSON.parse(read(staging, stagingRef, 'server/training-paths.json'));
function canonical(text) {
  const m = /^(\d+) ([+×]) (\d+)$/.exec(text);
  if (m) return [Number(m[1]), Number(m[3])].sort((a,b)=>a-b).join(m[2]);
  const unknown = /^(?:\? \+ (\d+)|(\d+) \+ \?) = (\d+)$/.exec(text);
  if (unknown) return `missing:${unknown[1]??unknown[2]}:${unknown[3]}`;
  const order = /^(\d+) ([+−]) (\d+) × (\d+)$/.exec(text);
  if (order) return `${order[1]}${order[2]}${[+order[3],+order[4]].sort((a,b)=>a-b).join('×')}`;
  const bracket = /^\((\d+) \+ (\d+)\) × (\d+)$/.exec(text);
  if (bracket) return `(${[+bracket[1],+bracket[2]].sort((a,b)=>a-b).join('+')})×${bracket[3]}`;
  return text.replace(/\s/g, '');
}
function render([a, op, b]) {
  if (['+','−','×','÷'].includes(op)) return `${a} ${op} ${b}`;
  if (op === '%') return `${b}% của ${a}`;
  if (op === 'frac') return `${b} của ${a}`;
  if (op === '²') return `${a}²`;
  if (op === '√') return `√${a}`;
  if (op === '?+L') return `? + ${a} = ${b}`;
  if (op === '?+R' || op === '+?=') return `${a} + ? = ${b}`;
  const [x,y] = b.split(',').map(Number);
  if (op === '+×') return `${a} + ${x} × ${y}`;
  if (op === '−×') return `${a} − ${x} × ${y}`;
  if (op === '(+)×') return `(${a} + ${x}) × ${y}`;
  if (op === '(−)×') return `(${a} − ${x}) × ${y}`;
  throw Error(op);
}
const observationsPerCoveredSkill = 20000;
const rows = SKILLS.map((skill, index) => {
  const item = catalog.find(x=>x.id===skill.id);
  const rng = createRng(20261023 + index);
  const example = skill.gen(rng);
  const result = {id: skill.id, track: skill.track, name: skill.name, d: skill.d,
    example: example.text, covered: !!item, budgetMs: budgetMsForD(skill.d),
    strictSpeedTargetMs: 0.6 * budgetMsForD(skill.d)};
  if (!item) return result;
  const set = new Set(Object.values(content[skill.id]).flat().map(render).map(canonical));
  let missing = 0;
  const missingExamples = [];
  for (let i=0; i<observationsPerCoveredSkill; i++) {
    const generated = skill.gen(rng);
    if (!set.has(canonical(generated.text))) {
      missing++;
      if (missingExamples.length < 3) missingExamples.push(generated.text);
    }
  }
  const typeIds = Object.keys(content[skill.id]);
  const stageTypes = new Set(item.stages.flatMap(s=>s.types));
  const branches = paths[skill.id];
  return {...result, learningStages: item.stages.map(s=>({id:s.id,title:s.title,kind:s.kind,types:s.types})),
    branchIds: branches.map(b=>b.id), contentTypes:typeIds.length,
    contentTypesWithoutStage: typeIds.filter(t=>!stageTypes.has(t)),
    stageTypesWithoutContent: [...stageTypes].filter(t=>!typeIds.includes(t)),
    speedSlots: item.speedBlueprint.length,
    blueprintTypesOutsideContent: item.speedBlueprint.flat().filter(t=>!typeIds.includes(t)),
    sprintBenchmarks: (item.benchmarks??[]).map(b=>({scope:b.scope,targetMs:b.targetMs})),
    sampled: observationsPerCoveredSkill, missing, missingExamples};
});
const covered = rows.filter(x=>x.covered);
const audit = {
  auditedAtVn: new Date().toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}),
  refs:{game:mainRef,staging:stagingRef},
  counts:{gameSkillCatalog:rows.length, practiceSkills:catalog.length,shared:covered.length,
    missing:rows.length-covered.length, stages:catalog.reduce((n,c)=>n+c.stages.length,0),
    types:covered.reduce((n,x)=>n+x.contentTypes,0),
    generatedQuestionsChecked:covered.length*observationsPerCoveredSkill,
    generatedQuestionsOutsidePractice:covered.reduce((n,x)=>n+x.missing,0),
    enabledSprintSpeed:catalog.filter(c=>c.benchmarks?.length).length,
    sprintSpeedScopes:catalog.reduce((n,c)=>n+(c.benchmarks?.length??0),0),
    blitzSpeedScopes:catalog.flatMap(c=>c.benchmarks??[]).filter(b=>b.scope.startsWith('blitz')).length},
  rows,
  caveats:[
    'The full skill catalog is potential engine content, not evidence every skill appears in a normal 60-second play.',
    '20,000 seeded generated questions per covered skill check compatibility, not exhaustive coverage of all possible random sequences.',
    'S2 practice includes sqrt(169), beyond the current game S2 generator.',
    'Eight slots represent content strata; one batch does not test all 146 types.',
    'Sprint speed configurations are not Blitz configurations or a proof of learning benefit.'
  ],
  c8Example:{budgetMs:budgetMsForD(4),targetMs:0.6*budgetMsForD(4),
    sameCombo:5,slowMs:7000,fasterMs:5000,
    slowPoints:pointsForD(4,5,7000),fasterPoints:pointsForD(4,5,5000)},
};
fs.writeFileSync(path.join(__dirname,'audit.json'),JSON.stringify(audit,null,2)+'\n');
const mismatches=covered.filter(x=>x.missing||x.contentTypesWithoutStage.length||x.stageTypesWithoutContent.length||x.blueprintTypesOutsideContent.length);
process.stdout.write(JSON.stringify({counts:audit.counts,missing:rows.filter(x=>!x.covered).map(x=>x.id),mismatches:mismatches.map(x=>({id:x.id,missing:x.missing,examples:x.missingExamples,types:x.contentTypesWithoutStage})),c8Example:audit.c8Example},null,2)+'\n');
if (mismatches.length) process.exitCode=1;
