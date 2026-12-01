#!/usr/bin/env node
// Проверка кулинарной книги: ссылки в README и структура рецептов.
// Запуск: node scripts/check_cookbook.js

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readmePath = path.join(root, 'README.md');
const recipesDir = path.join(root, 'recipes');

const errors = [];
const warnings = [];

if (!fs.existsSync(readmePath)) {
  console.error('Ошибка: не найден README.md');
  process.exit(1);
}

const readme = fs.readFileSync(readmePath, 'utf8');

// 1. Ссылки вида [текст](recipes/xxx.md) в README
const linkRe = /\[[^\]]*\]\((recipes\/[^)\s]+\.md)\)/g;
const linked = new Set();
let match;
while ((match = linkRe.exec(readme)) !== null) {
  const target = match[1];
  linked.add(target);
  if (!fs.existsSync(path.join(root, target))) {
    errors.push(`README ссылается на несуществующий файл: ${target}`);
  }
}

// 2. Все рецепты в папке recipes
const files = fs.existsSync(recipesDir)
  ? fs.readdirSync(recipesDir).filter((f) => f.endsWith('.md'))
  : [];

for (const file of files) {
  const relPath = `recipes/${file}`;
  const text = fs.readFileSync(path.join(recipesDir, file), 'utf8');

  if (!/\*\*Автор:\*\*/.test(text)) {
    errors.push(`${relPath}: нет строки «**Автор:**»`);
  }
  if (!/^##\s+Ингредиенты/m.test(text)) {
    errors.push(`${relPath}: нет раздела «## Ингредиенты»`);
  }
  if (!/^##\s+Приготовление/m.test(text)) {
    errors.push(`${relPath}: нет раздела «## Приготовление»`);
  }
  if (!linked.has(relPath)) {
    warnings.push(`${relPath}: рецепт не добавлен в оглавление README`);
  }
}

console.log(`Проверено рецептов: ${files.length}`);
console.log(`Ссылок в README: ${linked.size}`);

if (warnings.length) {
  console.log('\nПредупреждения:');
  warnings.forEach((w) => console.log('  - ' + w));
}

if (errors.length) {
  console.log('\nОшибки:');
  errors.forEach((e) => console.log('  - ' + e));
  process.exit(1);
}

console.log('\nВсё в порядке: книга собрана корректно.');
