// Reuse the repository's actual VersusFlow hook harness without editing source.
// Run: node outputs/versus-entry-investigation-2026-11-18/reproduce.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createRequire} = require('node:module');
const root = path.resolve(__dirname, '../..');
const original = path.join(root, 'work/web-qa40-20261118/server/versusinviteclienttest.cjs');
let code = fs.readFileSync(original, 'utf8');
const marker = "console.log('PASS real invite flow hooks:";
if (!code.includes(marker)) throw Error('Repository hook harness changed; review before rerunning.');
const extra = `
h=host('');await h.flush();h.entry().onNameChange('Khách');h.render();
h.entry().onJoin();h.render();h.tick();
assert.equal(h.ctx.joins.length,0);
assert.equal(h.ctx.events.filter(e=>e[0]==='invite_join_manual').length,0);
h.ctx.v.status='offline';h.ctx.v.error='Chưa kết nối được server. Bấm Thử lại để tiếp tục.';
h.render();h.tick();
assert.equal(h.ctx.events.filter(e=>e[0]==='invite_join_failed').length,0);
assert.equal(h.ctx.events.filter(e=>e[0]==='invite_join_manual').length,0);
console.log('REPRODUCED: pressing Join before connection, then offline, records neither the manual attempt nor invite_join_failed.');
h.close();
h=host();await h.flush();h.ctx.v.room={code:'123456',players:[]};h.ctx.v.status='online';
h.render();h.render();h.tick();
assert.equal(h.ctx.joins.length,0);
assert.equal(h.ctx.events.filter(e=>e[0]==='invite_join_ok').length,0);
assert.equal(h.ctx.events.filter(e=>e[0]==='invite_join_auto').length,0);
console.log('REPRODUCED: restored membership can enter RoomView without a new join-auto or join-ok event.');
h.close();
`;
code = code.replace(marker, extra + '\n' + marker);
const run = vm.runInThisContext('(function(require,__dirname,__filename){\n'+code+'\n})', {filename:original});
run(createRequire(original),path.dirname(original),original);
