// Editor kode dengan nomor baris, warna sintaks, dan pelengkap otomatis.
import { basicSetup } from 'codemirror';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { indentWithTab } from '@codemirror/commands';
import { tags } from '@lezer/highlight';
import { python } from '@codemirror/lang-python';
import { PostgreSQL, sql } from '@codemirror/lang-sql';

const colors = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword, tags.modifier], color: 'var(--code-keyword)' },
  { tag: [tags.function(tags.variableName), tags.standard(tags.name), tags.className, tags.typeName], color: 'var(--code-function)' },
  { tag: [tags.string, tags.number, tags.bool, tags.null, tags.special(tags.string)], color: 'var(--code-string)' },
  { tag: [tags.comment, tags.meta], color: 'var(--code-comment)' },
]);

const theme = EditorView.theme({
  '&': { color: 'var(--ed-ink)', backgroundColor: 'var(--ed-bg)', height: '100%' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--mono)', fontSize: '16px', lineHeight: '28px', fontVariantLigatures: 'none' },
  '.cm-content': { padding: '12px 0', caretColor: 'var(--ed-ink)' },
  '.cm-line': { padding: '0 16px 0 4px' },
  '.cm-gutters': { backgroundColor: 'var(--ed-bg)', color: 'var(--ed-num)', border: '0' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 16px', minWidth: '44px' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--ed-line)' },
  '.cm-cursor': { borderLeftColor: 'var(--ed-ink)', borderLeftWidth: '2px' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: 'var(--ed-select)' },
  '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': { backgroundColor: 'var(--ed-btn)', outline: '1px solid var(--ed-num)' },
  '.cm-selectionMatch': { backgroundColor: 'var(--ed-btn)' },
  '.cm-tooltip': { backgroundColor: 'var(--ed-tab)', border: '1px solid var(--ed-edge)', color: 'var(--ed-ink)' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--ed-select)', color: 'var(--ed-ink)' },
  '.cm-panels': { backgroundColor: 'var(--ed-tab)', color: 'var(--ed-ink)' },
  '.cm-foldGutter': { display: 'none !important' },
  '.cm-foldPlaceholder': { backgroundColor: 'var(--ed-btn)', border: '0', color: 'var(--ed-ink)' },
  '@media (max-width: 600px)': {
    '.cm-scroller': { fontSize: '14px', lineHeight: '24px' },
    '.cm-lineNumbers .cm-gutterElement': { minWidth: '32px', padding: '0 4px 0 8px' },
  },
});

export function createEditor({ parent, language, value, tables = {}, label, onChange, onRun, onSubmit }) {
  const lang = language === 'sql'
    ? sql({ dialect: PostgreSQL, schema: tables, upperCaseKeywords: true })
    : [python(), indentUnit.of('    ')];
  const shortcuts = Prec.highest(keymap.of([
    { key: 'Mod-Enter', run: () => { onRun?.(); return true; } },
    { key: 'Mod-Shift-Enter', run: () => { onSubmit?.(); return true; } },
  ]));
  // Di ponsel, baris panjang dilipat supaya tidak perlu digeser ke samping.
  const narrow = matchMedia('(max-width: 600px)').matches ? EditorView.lineWrapping : [];
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: value,
      extensions: [shortcuts, basicSetup, keymap.of([indentWithTab]), lang, theme, syntaxHighlighting(colors), narrow,
        EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
        EditorView.updateListener.of((update) => { if (update.docChanged) onChange?.(update.state.doc.toString()); })],
    }),
  });
  return {
    get value() { return view.state.doc.toString(); },
    set(text) { view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } }); },
    insert(text) { view.dispatch(view.state.replaceSelection(text)); view.focus(); },
    goToLine(line) {
      if (line > view.state.doc.lines) return;
      const { from } = view.state.doc.line(line);
      view.dispatch({ selection: { anchor: from }, scrollIntoView: true });
    },
    focus: () => view.focus(),
    destroy: () => view.destroy(),
  };
}
