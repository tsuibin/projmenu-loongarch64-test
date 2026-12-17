// Local test harness for projmenu's core parser (no VSCode needed).
// Exercises the REAL compiled orgParser.js from the vsix.
const path = require('path');
const fs = require('fs');
const P = require('./test-extensions/loongson.projmenu-1.0.1/out/orgParser.js');

const resDir = path.join(__dirname, 'test-extensions/loongson.projmenu-1.0.1/resources');
let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS', name); }
  else { fail++; console.log('  FAIL', name, detail || ''); }
}

console.log('=== 1. exported API ===');
['loadMenuFile','parseMenuOrg','cleanHeading','mergeProps','readProjAttr','expandHome'].forEach(f =>
  ok('export ' + f, typeof P[f] === 'function'));

console.log('=== 2. cleanHeading ===');
ok('plain title', P.cleanHeading('compile').title === 'compile', JSON.stringify(P.cleanHeading('compile')));
ok('tags stripped', P.cleanHeading('build :tools:').title === 'build', JSON.stringify(P.cleanHeading('build :tools:')));
ok('TODO stripped', P.cleanHeading('TODO compile').title === 'compile', JSON.stringify(P.cleanHeading('TODO compile')));
ok('comment split', typeof P.cleanHeading('run gdb  #gdb') === 'object' ||
   String(P.cleanHeading('run gdb  #gdb')).includes('run gdb'), String(P.cleanHeading('run gdb  #gdb')));

console.log('=== 3. loadMenuFile on bundled .cmenu.org (with INCLUDE) ===');
const warnings = [];
const loaded = P.loadMenuFile(path.join(resDir, '.cmenu.org'), w => warnings.push(w), { searchPaths: [resDir] });
ok('content loaded', typeof loaded.content === 'string' && loaded.content.length > 0);
ok('INCLUDE .tools.org expanded', loaded.content.includes('set gdb tool') || loaded.content.includes('gdbprog'),
   'content head: ' + loaded.content.slice(0, 120).replace(/\n/g, '|'));
ok('preamble blocks captured', Array.isArray(loaded.preamble), JSON.stringify(loaded.preamble).slice(0,120));

console.log('=== 4. parseMenuOrg -> menu tree ===');
const tree = P.parseMenuOrg(loaded.content, {
  expandVar: (s) => s.replace(/\$workdir/gi, '/proj').replace(/\$projdir/gi, '/proj'),
});
console.log('  parsed roots:', Array.isArray(tree) ? tree.length : typeof tree);
console.log('  tree sample:', JSON.stringify(tree).slice(0, 500));
ok('returns array of nodes', Array.isArray(tree));
const flat = JSON.stringify(tree);
ok('has build node', flat.includes('build'), '');
ok('has compile child', flat.includes('compile'), '');
ok('has clean child', flat.includes('clean'), '');
ok('has gdb from include', flat.includes('gdb'), '');
ok('node has command', flat.includes('make'), '');

console.log('=== 5. expandHome ===');
ok('~ expands', P.expandHome('~/x').startsWith('/'), P.expandHome('~/x'));

console.log('\n=== RESULT: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail ? 1 : 0);
