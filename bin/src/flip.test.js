'use strict';

const test = require('node:test');
const assert = require('node:assert');
const {spawnSync} = require('node:child_process');
const path = require('node:path');

const run = (css, extra = {}) => spawnSync('node', [path.join(__dirname, '..', 'flip.js')], {
    input: JSON.stringify({css, ignoreSelectors: ['-rtl\\b'], contentSelectors: ['^\\.pb-'], contentScope: '.stage', ...extra}),
    encoding: 'utf8'
});
const flat = (css) => run(css).stdout.replace(/\s+/g, '');

test('flips directional declarations', () => assert.equal(flat('a{left:1px}'), 'a{right:1px}'));
test('keeps ignored selectors', () => assert.equal(flat('.x-rtl{float:left}'), '.x-rtl{float:left}'));
test('splits partly ignored lists', () => assert.equal(flat('a,.x-rtl{float:left}'), 'a{float:right}.x-rtl{float:left}'));
test('splits three-way lists', () => assert.equal(flat('a,.x-rtl,b,.y-rtl{float:left}'), 'a,b{float:right}.x-rtl,.y-rtl{float:left}'));
test('ignore does not leak to the next rule', () => assert.equal(flat('.x-rtl{left:0}b{left:0}'), '.x-rtl{left:0}b{right:0}'));
test('emits content rules for both directions', () => assert.equal(
    flat('.pb-a{left:0}'),
    ':where(.stage[dir="ltr"]).pb-a{left:0}:where(.stage[dir="rtl"]).pb-a{right:0}'
));
test('splits partly matching content lists', () => assert.equal(
    flat('a,.pb-a{left:0}'),
    'a{right:0}:where(.stage[dir="ltr"]).pb-a{left:0}:where(.stage[dir="rtl"]).pb-a{right:0}'
));
test('keeps neutral content rules single', () => assert.equal(flat('.pb-a{color:red}'), '.pb-a{color:red}'));
test('keeps sprite-only content rules single', () => assert.equal(
    flat('.pb-a{background-position:-20px 0}'), '.pb-a{background-position:-20px0}'
));
test('works inside media queries', () => assert.equal(
    flat('@media print{.x-rtl{left:0}a{left:0}}'), '@mediaprint{.x-rtl{left:0}a{right:0}}'
));
test('mirrors positions RTLCSS skips', () => {
    assert.equal(flat('a{background-position:15px center}'), 'a{background-position:right15pxtop50%}');
    assert.equal(flat('a{background:url(b.png) no-repeat 0 50%/9rem auto}'), 'a{background:url(b.png)no-repeat100%50%/9remauto}');
});
test('keeps sprite offsets', () => {
    assert.equal(flat('a{background-position:-20px -40px;left:0}'), 'a{background-position:-20px-40px;right:0}');
    assert.equal(flat('a{background:url(b-1.png) no-repeat 0 -18px}'), 'a{background:url(b-1.png)no-repeat0-18px}');
});
test('mirrors a named side when the other offset is negative', () => {
    assert.equal(flat('a{background-position:right -48px}'), 'a{background-position:left-48px}');
    assert.equal(flat('a{background:url(b.png) no-repeat left -8px}'), 'a{background:url(b.png)no-repeatright-8px}');
    assert.equal(flat('a{background-position:left -80px bottom}'), 'a{background-position:right-80pxbottom}');
});

test('keeps sprite offsets in content rules', () => assert.equal(
    flat('.pb-a{background-position:-20px 0;left:0}'),
    ':where(.stage[dir="ltr"]).pb-a{background-position:-20px0;left:0}'
    + ':where(.stage[dir="rtl"]).pb-a{background-position:-20px0;right:0}'
));
test('fails on invalid CSS', () => assert.notEqual(run('a{left').status, 0));
