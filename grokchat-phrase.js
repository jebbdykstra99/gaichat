/* gaichat grokchat-phrase.js (design review P0, Dec 29 2026).
 * Removes the sentence "Not grokchat." from displayed stored posts.
 * Display only: stored posts are not changed. Room-specific file. */
(function (root) {
  'use strict';
  if (root.__gaichatGrokchatPhrase) return;
  root.__gaichatGrokchatPhrase = true;
  var PHRASE = /[ \t]*Not grokchat\.(?![\w])/gi;
  var TEST = /Not grokchat\./i;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1, NOSCRIPT: 1 };

  function fix(s) {
    if (!s || !TEST.test(s)) return s;
    return s.replace(PHRASE, '');
  }
  function fixText(n) {
    if (!n || n.nodeType !== 3 || !TEST.test(n.nodeValue || '')) return;
    for (var el = n.parentNode; el && el.nodeType === 1; el = el.parentNode) {
      if (SKIP[el.nodeName] || el.isContentEditable) return;
    }
    n.nodeValue = fix(n.nodeValue);
  }
  function fixAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    ['data-md-src', 'title', 'aria-label', 'alt'].forEach(function (a) {
      var v = el.getAttribute(a);
      if (v && TEST.test(v)) el.setAttribute(a, fix(v));
    });
  }
  function walk(n) {
    if (!n) return;
    if (n.nodeType === 3) { fixText(n); return; }
    if (n.nodeType !== 1 && n.nodeType !== 9 && n.nodeType !== 11) return;
    if (n.nodeType === 1) {
      if (SKIP[n.nodeName] || n.isContentEditable) return;
      fixAttrs(n);
    }
    for (var i = 0; i < n.childNodes.length; i++) walk(n.childNodes[i]);
  }
  function run() { try { walk(document.documentElement); } catch (e) {} }
  if (root.MutationObserver) {
    new root.MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === 'characterData') fixText(r.target);
        else if (r.type === 'attributes') fixAttrs(r.target);
        else for (var k = 0; k < r.addedNodes.length; k++) walk(r.addedNodes[k]);
      }
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-md-src', 'title', 'aria-label', 'alt'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  root.addEventListener('load', run);
  root.GaichatGrokchatPhrase = { fix: fix };
})(typeof window !== 'undefined' ? window : this);
