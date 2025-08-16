import fs from 'fs';
import path from 'path';

const logFile = path.join(process.cwd(), 'logs/server.log');

function logToFile(message: string) {
  const logLine = `[${new Date().toISOString()}] ${message}\n`;
  fs.appendFileSync(logFile, logLine);
}

function clearLogFile() {
  // Записываем пустую строку в файл. Если файл существует, он будет очищен.
  // Если файла нет, он будет создан как пустой файл.
  fs.writeFileSync(logFile, '');
  console.log(`Log file '${logFile}' cleared.`);
}

export { logToFile, clearLogFile };
