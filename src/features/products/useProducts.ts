import { useEffect, useState, useRef } from 'react';

import type { ProductsResponseSchema } from './product.types';

function getProducts(signal: AbortSignal): Promise<ProductsResponseSchema> {
  return fetch('https://fakestoreapi.com/products', { signal }).then((response) => {
    if (!response.ok) {
      throw new Error(`Error fetching products, status: ${response.status}`);
    }
    return response.json();
  });
}

export default function useProducts() {
  const [products, setProducts] = useState<ProductsResponseSchema>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const lastAttemptRef = useRef(retryCount);
  const retry = () => setRetryCount((prev) => prev + 1);

  useEffect(() => {
    let isActive = true;
    const attemptId = retryCount;
    lastAttemptRef.current = attemptId;
    const controller = new AbortController();
    const isCurent = () => isActive && lastAttemptRef.current === attemptId;
    async function load() {
      setIsLoading(true);
      setError(null);
      const data = await getProducts(controller.signal);

      return data;
    }

    load()
      .then((data) => {
        if (!isCurent()) return;

        setError(null);
        setProducts(data);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || !isCurent()) return;
        const safeError = err instanceof Error ? err : new Error(String(err));
        setError(safeError);
      })
      .finally(() => {
        if (isCurent()) setIsLoading(false);
      });
    return () => {
      isActive = false;
      controller.abort();
    };
  }, [retryCount]);
  return { products, isLoading, error, retry };
}
