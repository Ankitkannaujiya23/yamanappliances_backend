
import fs from "node:fs";
import path from "node:path";

const logDirectory = path.resolve(
    process.env.LOG_DIR || "logs"
);

// Create directory if it doesn't exist
fs.mkdirSync(logDirectory, { recursive: true });

const logFile = path.join(logDirectory, "app.log");

// Create file immediately if it doesn't exist
if (!fs.existsSync(logFile)) {
    fs.writeFileSync(logFile, "");
}

const serializeError = (error) => {
    if (error instanceof Error) {
        return {
            name: error.name,
            message: error.message,
            stack: error.stack
        };
    }

    return error;
};

const writeLog = (level, message, details = {}) => {
    try {
        const entry = {
            timestamp: new Date().toISOString(),
            level,
            message,
            details: serializeError(details)
        };

        const line = JSON.stringify(
            entry,
            (key, value) => serializeError(value)
        );

        // Save log in file
        fs.appendFileSync(logFile, line + "\n", "utf8");

        // Also show in console
        console[level](line);

    } catch (error) {
        console.error("Logger failed:", error);
    }
};

const logger = {
    info: (message, details = {}) =>
        writeLog("info", message, details),

    warn: (message, details = {}) =>
        writeLog("warn", message, details),

    error: (message, details = {}) =>
        writeLog("error", message, details),

    debug: (message, details = {}) =>
        writeLog("debug", message, details)
};

export default logger;
