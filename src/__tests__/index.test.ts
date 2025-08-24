import parseDuration from '../index';

describe('parseDuration', () => {
  // Test 1: Valid English Inputs
  describe('Valid English Inputs', () => {
    test('should correctly parse a single hour', () => {
      const result = parseDuration('1 hour');
      expect(result).toEqual({
        milliseconds: 3600000,
        seconds: 3600,
        minutes: 60,
        hours: 1,
      });
    });

    test('should correctly parse plural hours', () => {
      const result = parseDuration('2 hours');
      expect(result).toEqual({
        milliseconds: 7200000,
        seconds: 7200,
        minutes: 120,
        hours: 2,
      });
    });

    test('should correctly parse minutes', () => {
      const result = parseDuration('30 minutes');
      expect(result).toEqual({
        milliseconds: 1800000,
        seconds: 1800,
        minutes: 30,
        hours: null,
      });
    });

    test('should correctly parse minute shorthand', () => {
      const result = parseDuration('45 min');
      expect(result).toEqual({
        milliseconds: 2700000,
        seconds: 2700,
        minutes: 45,
        hours: null,
      });
    });

    test('should correctly parse hour shorthand', () => {
      const result = parseDuration('10 h');
      expect(result).toEqual({
        milliseconds: 36000000,
        seconds: 36000,
        minutes: 600,
        hours: 10,
      });
    });

    test('should handle decimal values with a period', () => {
      const result = parseDuration('1.5 hours');
      expect(result).toEqual({
        milliseconds: 5400000,
        seconds: 5400,
        minutes: 90,
        hours: 1.5,
      });
    });

    test('should handle decimal values with a comma', () => {
      const result = parseDuration('1,5 hours');
      expect(result).toEqual({
        milliseconds: 5400000,
        seconds: 5400,
        minutes: 90,
        hours: 1.5,
      });
    });
  });

  // Test 2: Invalid or Malformed Inputs
  describe('Invalid or Malformed Inputs', () => {
    test('should return null for an empty string', () => {
      expect(parseDuration('')).toEqual({
        milliseconds: null,
        seconds: null,
        minutes: null,
        hours: null,
      });
    });

    test('should return null for a number without a unit', () => {
      expect(parseDuration('10')).toEqual({
        milliseconds: null,
        seconds: null,
        minutes: null,
        hours: null,
      });
    });

    test('should return null for a unit without a number', () => {
      expect(parseDuration('hours')).toEqual({
        milliseconds: null,
        seconds: null,
        minutes: null,
        hours: null,
      });
    });

    test('should return null for unsupported units', () => {
      expect(parseDuration('5 days')).toEqual({
        milliseconds: null,
        seconds: null,
        minutes: null,
        hours: null,
      });
    });

    test('should return null for invalid text', () => {
      expect(parseDuration('abc')).toEqual({
        milliseconds: null,
        seconds: null,
        minutes: null,
        hours: null,
      });
    });
  });

  // Test 3: Edge Cases
  describe('Edge Cases', () => {
    test('should return null for a zero-value duration', () => {
      expect(parseDuration('0 minutes')).toEqual({ milliseconds: null, seconds: null, minutes: null, hours: null });
    });

    test('should return null for multiple zero-value durations', () => {
      expect(parseDuration('0 hours')).toEqual({ milliseconds: null, seconds: null, minutes: null, hours: null });
    });

    test('should correctly parse compact format with a unit suffix', () => {
      const result = parseDuration('10h');
      expect(result).toEqual({
        milliseconds: 36000000,
        seconds: 36000,
        minutes: 600,
        hours: 10,
      });
    });

    test('should correctly parse compact format with minutes suffix', () => {
      const result = parseDuration('20min');
      expect(result).toEqual({
        milliseconds: 1200000,
        seconds: 1200,
        minutes: 20,
        hours: null,
      });
    });

    test('should handle very large numbers', () => {
      const result = parseDuration('100000000 hours');
      expect(result?.hours).toBe(100000000);
    });
  });

  // Test 4: Custom Locale Units
  describe('Custom Locale Units', () => {
    const germanUnits = {
      minutes: ['minute', 'minuten', 'min'],
      hours: ['stunde', 'stunden', 'h'],
    };

    test('should parse a custom locale minute unit', () => {
      const result = parseDuration('30 minuten', germanUnits);
      expect(result).toEqual({
        milliseconds: 1800000,
        seconds: 1800,
        minutes: 30,
        hours: null,
      });
    });

    test('should parse a custom locale hour unit', () => {
      const result = parseDuration('1 stunde', germanUnits);
      expect(result).toEqual({
        milliseconds: 3600000,
        seconds: 3600,
        minutes: 60,
        hours: 1,
      });
    });

    test('should parse a custom locale shorthand unit', () => {
      const result = parseDuration('1.5h', germanUnits);
      expect(result).toEqual({
        milliseconds: 5400000,
        seconds: 5400,
        minutes: 90,
        hours: 1.5,
      });
    });

    test('should return null if the custom units do not match the input', () => {
      const frenchUnits = {
        minutes: ['minute', 'minutes'],
        hours: ['heure', 'heures'],
      };
      expect(parseDuration('1 hour', frenchUnits)).toEqual({
        milliseconds: null,
        seconds: null,
        minutes: null,
        hours: null,
      });
    });

    test('should return null with empty locale arrays', () => {
      const emptyUnits = {
        minutes: [],
        hours: [],
      };
      expect(parseDuration('1 hour', emptyUnits)).toEqual({
        milliseconds: null,
        seconds: null,
        minutes: null,
        hours: null,
      });
    });
  });
});
