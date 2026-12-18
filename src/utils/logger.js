import fs from "node:fs";
import path from "node:path";

const logDirectory = path.resolve(process.env.LOG_DIR || "logs");
fs.mkdirSync(logDirectory, { recursive: true });

const logFile = path.join(logDirectory, "app.log");

const serializeError = (error) => {
    if (!(error instanceof Error)) return error;
    return { name: error.name, message: error.message, stack: error.stack };
};

const writeLog = (level, message, details = {}) => {
    const entry = {
        timestamp: new Date().toISOString(),
        level,
        message,
        ...details,
    };
    const line = `${JSON.stringify(entry, (_key, value) => serializeError(value))}\n`;

    // Keep platform log collection while persisting a copy to disk.
    console[level](line.trimEnd());
    fs.appendFile(logFile, line, (error) => {
        if (error) console.error(`Unable to write application log file: ${error.message}`);
    });
};

const logger = {
    info: (message, details) => writeLog("info", message, details),
    warn: (message, details) => writeLog("warn", message, details),
    error: (message, details) => writeLog("error", message, details),
};

export default logger;
