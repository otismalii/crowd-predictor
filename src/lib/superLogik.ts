export type OutcomeProbabilities = Record<string, number>;

const poissonMass = (lambda: number, goals: number): number => {
  let factorial = 1;
  for (let i = 2; i <= goals; i += 1) factorial *= i;
  return Math.exp(-lambda) * Math.pow(lambda, goals) / factorial;
};

export function buildPoissonOutcomeProbabilities(lambdaHome: number, lambdaAway: number) {
  if (!Number.isFinite(lambdaHome) || !Number.isFinite(lambdaAway) || lambdaHome <= 0 || lambdaAway <= 0) {
    throw new Error("Expected-goals parameters must be finite positive numbers.");
  }
  const scores = Array.from({ length: 9 }, (_, home) =>
    Array.from({ length: 9 }, (_, away) => ({
      home,
      away,
      probability: poissonMass(lambdaHome, home) * poissonMass(lambdaAway, away),
    })),
  ).flat();
  const mass = scores.reduce((sum, score) => sum + score.probability, 0);
  if (!Number.isFinite(mass) || mass <= 0) throw new Error("Poisson score grid has no probability mass.");
  const probability = (predicate: (score: (typeof scores)[number]) => boolean) =>
    scores.filter(predicate).reduce((sum, score) => sum + score.probability, 0) / mass;
  const over25 = probability((score) => score.home + score.away >= 3);
  const bttsYes = probability((score) => score.home > 0 && score.away > 0);
  return {
    "1x2": {
      home: probability((score) => score.home > score.away),
      draw: probability((score) => score.home === score.away),
      away: probability((score) => score.home < score.away),
    },
    over_under_2_5: { over: over25, under: 1 - over25 },
    btts: { yes: bttsYes, no: 1 - bttsYes },
  };
}

export function scoreOutcome(probabilities: OutcomeProbabilities, outcomeKey: string) {
  const entries = Object.entries(probabilities);
  if (!entries.length || entries.some(([, value]) => !Number.isFinite(value) || value < 0 || value > 1)) {
    throw new Error("Prediction probabilities must be finite values between zero and one.");
  }
  const actualProbability = probabilities[outcomeKey];
  if (actualProbability === undefined) throw new Error("Outcome key is not present in the probability distribution.");
  const brierScore = entries.reduce((sum, [key, value]) => sum + Math.pow(value - (key === outcomeKey ? 1 : 0), 2), 0);
  const logLoss = -Math.log(Math.max(actualProbability, 1e-15));
  return { brierScore, logLoss };
}
