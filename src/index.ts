interface IDurationResult {
  milliseconds: number | null;
  seconds: number | null;
  minutes: number | null;
  hours: number | null;
}

type LocaleUnits = string[];

interface INormalizedUnits {
  [key: string]: number;
}

/**
 * Builds a map of locale units to their corresponding durations in
 * milliseconds. The map is keyed by the locale unit and has the
 * duration in milliseconds as the value.
 *
 * @param {Object} localeUnits
 * @property {string[]} localeUnits.minutes
 * @property {string[]} localeUnits.hours
 *
 * @returns {Object} A map of locale units to their corresponding durations
 * in milliseconds.
 */
function buildLocaleMap(localeUnits: { minutes: LocaleUnits; hours: LocaleUnits }): INormalizedUnits {
  const map: INormalizedUnits = {};
  localeUnits.minutes.forEach((k) => (map[k] = 60_000));
  localeUnits.hours.forEach((k) => (map[k] = 3_600_000));
  return map;
}

const defaultEnUnits: { minutes: LocaleUnits; hours: LocaleUnits } = {
  minutes: ['minute', 'minutes', 'min'],
  hours: ['hour', 'hours', 'h'],
};

const emptyDuration: IDurationResult = {
  milliseconds: null,
  seconds: null,
  minutes: null,
  hours: null,
};

/**
 * Parse a duration from a human-readable string. The returned duration
 * object has keys for milliseconds, seconds, minutes, and hours, with
 * values of null where the input does not contain a duration in that
 * unit.
 *
 * @param {string} input The human-readable string to parse.
 * @param {{ minutes: LocaleUnits; hours: LocaleUnits }} [localeUnits]
 *        Optional. An object with keys "minutes" and "hours" that map to
 *        arrays of strings representing the units in the current locale.
 *        Defaults to English units.
 *        {
 *          "minutes": ['minute', 'minutes', 'min'],
 *          "hours": ['hour', 'hours', 'h']
 *        }
 * @return {IDurationResult | { milliseconds: null, seconds: null, minutes: null, hours: null }} The parsed duration, or an empty object if the
 *         input does not contain a valid duration.
 */
const parseDuration = (
  input: string,
  localeUnits: { minutes: LocaleUnits; hours: LocaleUnits } = defaultEnUnits,
): IDurationResult => {
  if (!input || typeof input !== 'string' || input.length === 0) {
    return emptyDuration;
  }

  const unitMap = buildLocaleMap(localeUnits);

  const tokens = input
    .toLowerCase()
    .replace(/[^a-z0-9.,\u0600-\u06FF\u0400-\u04FF\s]/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);

  let totalMs = 0;
  let i = 0;
  while (i < tokens.length) {
    const currentToken = tokens[i];
    if (!currentToken) {
      return emptyDuration;
    }

    const value = Number(currentToken.replace(',', '.'));
    if (!isNaN(value)) {
      if (i + 1 < tokens.length) {
        const unit = tokens[i + 1];
        if (unit && unit in unitMap) {
          totalMs += value * (unitMap[unit] ?? 0);
          i += 2;
        } else {
          return emptyDuration;
        }
      } else {
        return emptyDuration;
      }
    } else {
      const compactMatch = Object.keys(unitMap).find((u) => currentToken.endsWith(u));
      if (compactMatch) {
        const numPart = currentToken.slice(0, currentToken.length - compactMatch.length);
        const val = Number(numPart.replace(',', '.'));
        if (isNaN(val)) {
          return emptyDuration;
        }
        totalMs += val * (unitMap[compactMatch] ?? 0);
        i += 1;
      } else {
        return emptyDuration;
      }
    }
  }

  if (totalMs === 0) {
    return emptyDuration;
  }

  return {
    milliseconds: totalMs,
    seconds: totalMs >= 1000 ? totalMs / 1000 : null,
    minutes: totalMs >= 60_000 ? totalMs / 60_000 : null,
    hours: totalMs >= 3_600_000 ? totalMs / 3_600_000 : null,
  };
};

export default parseDuration;
