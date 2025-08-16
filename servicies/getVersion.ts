import { version } from '../package.json';

function getVersion() {
  console.log(version);
  return version;
}

export { getVersion };
