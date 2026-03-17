import { useState, useEffect } from 'react';

// Simple in-memory cache: currency → { rate, fetchedAt }
const cache: Record<string, { rate: number; fetchedAt: number }> = {};
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

export interface ExchangeRateResult {
  rate: number | null;   // 1 unit of `currency` in KRW
  loading: boolean;
  error: boolean;
}

export function useExchangeRate(currency: string | null | undefined): ExchangeRateResult {
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!currency) return;

    if (currency === 'KRW') {
      setRate(1);
      return;
    }

    const cached = cache[currency];
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
      setRate(cached.rate);
      return;
    }

    setLoading(true);
    setError(false);

    fetch(`https://open.er-api.com/v6/latest/${currency}`)
      .then(r => r.json())
      .then(data => {
        const krwRate = data?.rates?.KRW;
        if (data?.result === 'success' && krwRate) {
          cache[currency] = { rate: krwRate, fetchedAt: Date.now() };
          setRate(krwRate);
        } else {
          setError(true);
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [currency]);

  return { rate, loading, error };
}
