const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const context = {
  console,
  currentLang: 'en',
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  typeName(type) { return type; },
  natureName(nature) { return nature; },
  t(key) { return key; }
};

['types.js', 'data.js', 'competitive-builds.js', 'team.js'].forEach((file) => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8');
  vm.runInNewContext(source, context, { filename: file });
});

const data = vm.runInNewContext('COMPETITIVE_BUILD_DATA', context);
const categories = vm.runInNewContext('COMPETITIVE_CATEGORIES', context).map((category) => category.key);
const roles = vm.runInNewContext('COMPETITIVE_ROLES', context);
const getByKey = (key) => vm.runInNewContext(`findCompetitiveBuildByKey(${JSON.stringify(key)})`, context);

assert.strictEqual(new Set(data.map((build) => build.key)).size, data.length, 'build keys should be unique');
data.forEach((build) => {
  assert.ok(build.name && build.apiName && build.item && build.ability && build.nature && build.evs && build.ivs && build.gameplan);
  assert.strictEqual(build.moves.length, 4, `${build.name} should have four moves`);
  assert.ok(build.alternatives.length > 0, `${build.name} should include alternatives`);
  assert.ok(categories.includes(build.category), `${build.name} should have a filter category`);
  assert.ok(roles.includes(build.role), `${build.name} should have a filter role`);
});
assert.deepStrictEqual(Array.from(categories), ['all','standard','legendary','mythical','paradox','ultra-beast','mega-form']);
assert.deepStrictEqual(Array.from(roles), ['Sweeper','Wallbreaker','Pivot','Tank','Hazard / Support']);

[
  'koraidon','miraidon','calyrex-shadow','calyrex-ice','zacian-crowned','zamazenta-crowned',
  'urshifu-single','urshifu-rapid','ogerpon-wellspring','ogerpon-hearthflame','ogerpon-cornerstone',
  'terapagos','landorus-therian','heatran','ting-lu','chien-pao','chi-yu','enamorus-therian',
  'great-tusk','roaring-moon','raging-bolt','gouging-fire','flutter-mane','iron-valiant',
  'iron-treads','iron-crown','iron-hands','iron-moth','iron-bundle','kartana','celesteela',
  'mega-scizor','alolan-ninetales','hisuian-samurott'
].forEach((key) => assert.ok(getByKey(key), `${key} should be in the curated catalog`));

const ogerponWater = getByKey('ogerpon-wellspring');
const ogerponFire = getByKey('ogerpon-hearthflame');
assert.notDeepStrictEqual(Array.from(ogerponWater.types), Array.from(ogerponFire.types), 'alternate forms should retain distinct typing');
assert.strictEqual(ogerponWater.tera, 'Water');
assert.strictEqual(getByKey('iron-crown').moves[0], 'Tachyon Cutter');
assert.strictEqual(getByKey('raging-bolt').moves[0], 'Thunderclap');
assert.strictEqual(getByKey('great-tusk').moves[0], 'Headlong Rush');

const showdown = vm.runInNewContext('formatShowdownSet(findCompetitiveBuildByKey("iron-crown"))', context);
assert.ok(showdown.includes('Iron Crown @ Booster Energy'));
assert.ok(showdown.includes('Ability: Quark Drive'));
assert.ok(showdown.includes('Tera Type: Water'));
assert.strictEqual((showdown.match(/^- /gm) || []).length, 4);

vm.runInNewContext(`teamSlots = [
  {id: 149, name: 'dragonite', types: ['dragon','flying'], buildKey: 'dragonite'},
  {id: 1000, name: 'gholdengo', types: ['steel','ghost'], buildKey: 'gholdengo'}
]`, context);
const defense = vm.runInNewContext('computeTeamDefense()', context);
assert.strictEqual(defense.ice.weak4, 1, 'Dragonite should contribute a 4x Ice weakness');
assert.strictEqual(vm.runInNewContext('getDetailedTeamRoles()["Sweeper"]', context), 1);
assert.strictEqual(vm.runInNewContext('getDetailedTeamRoles()["Wallbreaker"]', context), 1);
assert.ok(vm.runInNewContext('renderTeamSynergy(computeTeamDefense())', context).includes('Rapid Spin / Defog'));

console.log(`competitive builds test passed (${data.length} curated builds)`);
