const formatScore = (score: number | string | undefined): string => {
    if (score === undefined) return '0.00';
    if (typeof score === 'string') return score;
    return score > 0 ? `+${score.toFixed(2)}` : score.toFixed(2);
  };
export default formatScore;