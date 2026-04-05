// Minimal, opinionated logger. No external deps — just ANSI codes and vibes.

const RESET  = '\x1b[0m';
const BOLD   = '\x1b[1m';
const DIM    = '\x1b[2m';

const fg = {
  cyan:    '\x1b[36m',
  green:   '\x1b[32m',
  yellow:  '\x1b[33m',
  red:     '\x1b[31m',
  magenta: '\x1b[35m',
  white:   '\x1b[37m',
  gray:    '\x1b[90m',
};

function timestamp() {
  return `${DIM}${new Date().toLocaleTimeString('en-US', { hour12: false })}${RESET}`;
}

function label(text, color) {
  return `${BOLD}${color}${text}${RESET}`;
}

const logger = {
  info:    (...args) => console.log(`${timestamp()} ${label(' INFO ', fg.cyan)}`, ...args),
  success: (...args) => console.log(`${timestamp()} ${label('  OK  ', fg.green)}`, ...args),
  warn:    (...args) => console.warn(`${timestamp()} ${label(' WARN ', fg.yellow)}`, ...args),
  error:   (...args) => console.error(`${timestamp()} ${label(' ERR  ', fg.red)}`, ...args),
  debug:   (...args) => console.log(`${timestamp()} ${label(' DEBUG', fg.magenta)}`, ...args),
  db:      (...args) => console.log(`${timestamp()} ${label('  DB  ', fg.green)}`, ...args),
  cmd:     (...args) => console.log(`${timestamp()} ${label('  CMD ', fg.white)}`, ...args),

  // Startup banner — called once in index.js
  banner(tag) {
    const line = '─'.repeat(44);
    console.log(`\n${fg.cyan}${BOLD}  ╔${line}╗`);
    console.log(`  ║  ${tag.padEnd(42)}║`);
    console.log(`  ╚${line}╝${RESET}\n`);
  },
};

module.exports = logger;
