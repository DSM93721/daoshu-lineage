// Deterministic normalization and scoring for the Cycle-03 blind answer.
// Format normalization never changes the reader's substantive fields.
export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const POSITION_TOKENS = ['初', '二', '三', '四', '五', '上'];

export function normalizePosition(value) {
  if (typeof value !== 'string') return null;
  let v = value.trim();
  if (/^(初|二|三|四|五|上)位$/.test(v)) v = v[0];
  return POSITION_TOKENS.includes(v) ? v : null;
}

export function normalizeYinYang(value) {
  if (typeof value !== 'string') return null;
  const v = value.trim().replace(/爻$/, '');
  return v === '阴' || v === '阳' ? v : null;
}

export function normalizeChanging(value) {
  if (value === true || value === '是' || value === 'true' || value === 'yes') return true;
  if (value === false || value === '否' || value === 'false' || value === 'no') return false;
  return null;
}

export function labelOf(positionToken, yinYang) {
  if (!POSITION_TOKENS.includes(positionToken) || !['阴', '阳'].includes(yinYang)) return null;
  const isYang = yinYang === '阳';
  if (positionToken === '初') return isYang ? '初九' : '初六';
  if (positionToken === '上') return isYang ? '上九' : '上六';
  return `${isYang ? '九' : '六'}${positionToken}`;
}

export function scoreBlind(raw, key) {
  const answer = raw && typeof raw === 'object' ? raw : {};
  const predictedChangingRaw = Array.isArray(answer.changing_letters) ? answer.changing_letters : [];
  const rawTokens = predictedChangingRaw.map((x) => String(x).trim().toUpperCase());
  const invalidTokens = rawTokens.filter((x) => !/^[A-F]$/.test(x));
  const predictedChangingLetters = [...new Set(rawTokens.filter((x) => /^[A-F]$/.test(x)))].sort();
  const expectedChangingLetters = [...key.expectedChangingLetters].sort();
  const actualChanging = new Set(expectedChangingLetters);
  const predictedChanging = new Set(predictedChangingLetters);
  const changingExact = invalidTokens.length === 0 && actualChanging.size === predictedChanging.size && [...actualChanging].every((x) => predictedChanging.has(x));

  const perLetter = LETTERS.map((letter) => {
    const actual = key.letters[letter];
    const given = answer[letter] && typeof answer[letter] === 'object' ? answer[letter] : {};
    const predictedPosition = normalizePosition(given.position);
    const predictedYinYang = normalizeYinYang(given.yinYang);
    const predictedChangingBool = normalizeChanging(given.changing);
    const predictedLabel = predictedPosition && predictedYinYang ? labelOf(predictedPosition, predictedYinYang) : null;
    return {
      letter,
      expected: {
        position: actual.positionToken,
        yinYang: actual.yinYang,
        changing: actual.changing,
        label: actual.label,
      },
      predicted: {
        position: predictedPosition,
        yinYang: predictedYinYang,
        changing: predictedChangingBool,
        label: predictedLabel,
      },
      positionCorrect: predictedPosition === actual.positionToken,
      yinYangCorrect: predictedYinYang === actual.yinYang,
      labelCorrect: predictedLabel === actual.label,
      changingCorrect: predictedChangingBool === actual.changing,
    };
  });

  const positionCorrect = perLetter.filter((x) => x.positionCorrect).length;
  const yinYangCorrect = perLetter.filter((x) => x.yinYangCorrect).length;
  const labelCorrect = perLetter.filter((x) => x.labelCorrect).length;
  const gate = labelCorrect >= 5 && changingExact;
  return {
    total: 6,
    positionCorrect,
    yinYangCorrect,
    labelCorrect,
    gateLabelMin: 5,
    changingExact,
    predictedChangingLetters,
    invalidChangingTokens: invalidTokens,
    expectedChangingLetters,
    perLetter,
    verdict: gate ? 'PASS' : 'FAIL',
  };
}
