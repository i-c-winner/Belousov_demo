import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const dependencies = packageJson.dependencies || {};
const devDependencies = packageJson.devDependencies || {};

const _fileName = fileURLToPath(import.meta.url);
const __dirname = path.dirname(_fileName);
const dependeciesList = Object.entries(dependencies)
  .map(([name, version]) => {
    return `- ${name} ${version}`;
  })
  .join(`\n`);
const devDepenciesList = Object.entries(devDependencies)
  .map(([name, version]) => {
    return `- ${name} ${version}`;
  })
  .join(`\n`);

const content = `/**
 * @module Dependencies
 * @description
 * ## Зависимости:
 * ${dependeciesList}
 * 
 * ## Dev-зависимости:
 * ${devDepenciesList}
 */
  `;
const outputDir = path.resolve(__dirname, 'dependenciesList');
const fullPath = path.resolve(__dirname, 'dependenciesList', 'dependenciesList.ts');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fs.writeFileSync(fullPath, content);
