const logger = {
    colors: {
        reset: '\x1b[0m',
        blue: '\x1b[34m',
        yellow: '\x1b[33m',
        red: '\x1b[31m',
        green: `\x1b[32m`,
        cyan: '\x1b[36m',
        magenta: '\x1b[35m',
    },

    info(name, message) {
        console.log(`${this.colors.blue}[${name}/INFO]${this.colors.reset} ${message}`);
    },

    warn(name, message) {
        console.warn(`${this.colors.yellow}[${name}/WARN]${this.colors.reset} ${message}`);
    },

    error(name, message) {
        console.error(`${this.colors.red}[${name}/ERROR]${this.colors.reset} ${message}`);
    },

    succes(name, message) {
        console.log(`${this.colors.green}[${name}/INFO]${this.colors.reset} ${message}`);
    },

    cli(name, message) {
        console.log(`${this.colors.cyan}[${name}/INFO]${this.colors.reset} ${message}`);
    }
};

module.exports = logger;