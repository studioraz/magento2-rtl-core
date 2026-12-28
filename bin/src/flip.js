/**
 * Reads a JSON request on stdin, writes RTL CSS to stdout.
 * Request: {css, ignoreSelectors: [regex], contentSelectors: [regex], contentScope: selector|null}
 */
'use strict';

const rtlcss = require('rtlcss');
const postcss = require('postcss');

const OPTIONS = {autoRename: false, clean: true, processUrls: false, useCalc: true};
const matcher = (patterns) => {
    const list = (patterns || []).map((pattern) => new RegExp(pattern));

    return (selector) => list.some((regexp) => regexp.test(selector));
};
const inKeyframes = (rule) => rule.parent && rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name);

/** Rules with a partly matching selector list are split, so only the matching half is treated specially. */
function split(rule, matches) {
    const hit = rule.selectors.filter(matches);

    if (!hit.length || inKeyframes(rule)) {
        return null;
    }
    if (hit.length === rule.selectors.length) {
        return rule;
    }
    const rest = rule.selectors.filter((selector) => !matches(selector));
    const clone = rule.cloneAfter({selectors: hit});

    rule.selectors = rest;

    return clone;
}

/** Covers background positions that RTLCSS skips or mirrors wrongly. */
function prepareBackground(declaration) {
    const position = declaration.value.replace(/url\([^)]*\)/g, '');

    if (/[(,]/.test(position)) {
        return;
    }
    if (/(^|\s)-\.?\d/.test(position) && !/(^|\s)(left|right)(?=\s|$)/i.test(position)) {
        // A negative offset selects a picture in a sprite, unless a side is named.
        declaration.before(postcss.comment({text: 'rtl:ignore'}));

        return;
    }
    declaration.value = declaration.value
        .replace(/(^|\s)(\d*\.?\d+(?:px|rem|em))\s+center(?=\s|$)/, '$1left $2 top 50%');
}

function flip(request) {
    const isIgnored = matcher(request.ignoreSelectors);
    const isContent = matcher(request.contentSelectors);
    const scope = request.contentScope;
    const root = postcss.parse(request.css);
    const directives = new Set();

    root.walkDecls(/^background(-position)?$/i, prepareBackground);

    // walkRules also visits the clones split() inserts, hence the sets.
    root.walkRules((rule) => {
        const target = split(rule, isIgnored);

        if (target) {
            directives.add(target);
        }
    });
    directives.forEach((rule) => rule.before(postcss.comment({text: 'rtl:ignore'})));

    if (scope) {
        const pairs = new Set();

        root.walkRules((rule) => {
            const previous = rule.prev();

            if (previous && previous.type === 'comment' && previous.text === 'rtl:ignore') {
                return;
            }
            const target = split(rule, isContent);

            if (target) {
                pairs.add(target);
            }
        });
        pairs.forEach((rule) => {
            const flipped = rtlcss.process(rule.toString(), OPTIONS);
            const ltr = rule.clone();

            ltr.walkComments((comment) => comment.text === 'rtl:ignore' && comment.remove());

            // Direction-neutral rules need no second copy.
            if (postcss.parse(flipped).first.toString() === ltr.toString()) {
                return;
            }
            const scoped = (direction, source) => source.selectors.map(
                (selector) => `:where(${scope}[dir="${direction}"]) ${selector}`
            );
            const rtl = postcss.parse(flipped).first;

            ltr.selectors = scoped('ltr', rule);
            rtl.selectors = scoped('rtl', rule);
            rule.replaceWith(postcss.comment({text: 'rtl:ignore'}), ltr, postcss.comment({text: 'rtl:ignore'}), rtl);
        });
    }

    return rtlcss.process(root.toString(), OPTIONS);
}

module.exports = flip;

if (require.main === module) {
    const chunks = [];

    process.stdin.on('data', (chunk) => chunks.push(chunk));
    process.stdin.on('end', () => {
        try {
            process.stdout.write(flip(JSON.parse(Buffer.concat(chunks).toString('utf8'))));
        } catch (error) {
            process.stderr.write(String(error && error.message || error));
            process.exitCode = 1;
        }
    });
}
