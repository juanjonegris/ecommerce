import { ConfigSchema } from './configuration';

const required = {
  DATABASE_URL: 'postgresql://localhost:5432/test',
  REDIS_URL: 'redis://localhost:6379',
  JWT_SECRET: 'secret',
  JWT_REFRESH_SECRET: 'refresh-secret',
};

const booleanFlags = [
  'NEWSLETTER_DOUBLE_OPT_IN',
  'S3_FORCE_PATH_STYLE',
  'SEARCH_HIGHLIGHT_ENABLED',
  'THROTTLE_ENABLED',
] as const;

describe('ConfigSchema boolean flags', () => {
  describe.each(booleanFlags)('%s', (key) => {
    it('defaults to true when unset', () => {
      expect(ConfigSchema.parse(required)[key]).toBe(true);
    });

    it('parses "false" as false', () => {
      expect(ConfigSchema.parse({ ...required, [key]: 'false' })[key]).toBe(
        false,
      );
    });

    it('parses "true" as true', () => {
      expect(ConfigSchema.parse({ ...required, [key]: 'true' })[key]).toBe(
        true,
      );
    });

    it('rejects a value that is not a boolean string', () => {
      expect(
        ConfigSchema.safeParse({ ...required, [key]: 'maybe' }).success,
      ).toBe(false);
    });
  });
});
