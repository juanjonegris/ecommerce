import { ConfigSchema } from './configuration';

const REQUIRED = {
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
  REDIS_URL: 'redis://localhost:6379',
  JWT_SECRET: 'jwt-secret',
  JWT_REFRESH_SECRET: 'jwt-refresh-secret',
};

describe('ConfigSchema', () => {
  describe('THROTTLE_ENABLED', () => {
    it('defaults to true when unset', () => {
      expect(ConfigSchema.parse(REQUIRED).THROTTLE_ENABLED).toBe(true);
    });

    it('parses the string "false" as false', () => {
      const config = ConfigSchema.parse({
        ...REQUIRED,
        THROTTLE_ENABLED: 'false',
      });

      expect(config.THROTTLE_ENABLED).toBe(false);
    });

    it('parses the string "true" as true', () => {
      const config = ConfigSchema.parse({
        ...REQUIRED,
        THROTTLE_ENABLED: 'true',
      });

      expect(config.THROTTLE_ENABLED).toBe(true);
    });

    it('rejects a value that is not a boolean string', () => {
      const result = ConfigSchema.safeParse({
        ...REQUIRED,
        THROTTLE_ENABLED: 'maybe',
      });

      expect(result.success).toBe(false);
    });
  });
});
