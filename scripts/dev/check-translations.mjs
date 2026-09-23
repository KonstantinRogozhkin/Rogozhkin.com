import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';

const locales = Object.fromEntries(['en', 'ru'].map(language => [
  language, JSON.parse(readFileSync(`public/locales/${language}/common.json`, 'utf8')),
]));
const missing = [];
for (const file of readdirSync('src', { recursive: true }).filter(file => /\.tsx?$/.test(file))) {
  const source = ts.createSourceFile(file, readFileSync(`src/${file}`, 'utf8'), ts.ScriptTarget.Latest, true);
  const visit = node => {
    if (ts.isCallExpression(node) && node.expression.getText(source) === 't' && node.arguments[0]) {
      const check = argument => {
        if (ts.isStringLiteral(argument)) {
          for (const [language, locale] of Object.entries(locales)) {
            const value = argument.text.split('.').reduce((value, key) => value?.[key], locale);
            if (value === undefined || value === '') missing.push(`${language}: ${argument.text} (${file})`);
          }
        }
        ts.forEachChild(argument, check);
      };
      check(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}
assert.deepEqual(missing, [], `Missing translations:\n${missing.join('\n')}`);
process.stdout.write('All literal translation keys exist in EN and RU.\n');
