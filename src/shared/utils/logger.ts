type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LoggerOptions {
  namespace?: string;
}

const format = (level: LogLevel, namespace: string | undefined, message: string, extra?: unknown) => {
  const ts = new Date().toISOString();
  const ns = namespace ? `[${namespace}]` : '';
  return { ts, level, ns, message, extra };
};

export const createLogger = (options?: LoggerOptions) => {
  const ns = options?.namespace;
  return {
    debug: (message: string, extra?: unknown) => {
      const payload = format('debug', ns, message, extra);
      // eslint-disable-next-line no-console
      console.debug(payload.ts, payload.level, payload.ns, payload.message, payload.extra ?? '');
    },
    info: (message: string, extra?: unknown) => {
      const payload = format('info', ns, message, extra);
      // eslint-disable-next-line no-console
      console.info(payload.ts, payload.level, payload.ns, payload.message, payload.extra ?? '');
    },
    warn: (message: string, extra?: unknown) => {
      const payload = format('warn', ns, message, extra);
      // eslint-disable-next-line no-console
      console.warn(payload.ts, payload.level, payload.ns, payload.message, payload.extra ?? '');
    },
    error: (message: string, extra?: unknown) => {
      const payload = format('error', ns, message, extra);
      // eslint-disable-next-line no-console
      console.error(payload.ts, payload.level, payload.ns, payload.message, payload.extra ?? '');
    }
  };
};

export const appLogger = createLogger({ namespace: 'FlowX' });


