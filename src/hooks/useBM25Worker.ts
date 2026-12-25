import { useCallback, useEffect, useRef, useState } from 'react';
import { ARCHIVE_DOCUMENTS } from '../data/archives';
import { LocalBM25Engine } from '../engine/bm25Engine';
import { BM25SearchResponse, DecadeFilter } from '../types/schema';
import type { WorkerSearchReply, WorkerSearchRequest } from '../workers/bm25.worker';

export function useBM25Worker(unlockedFlags: string[]) {
  const workerRef = useRef<Worker | null>(null);
  const fallbackEngineRef = useRef<LocalBM25Engine | null>(null);
  const reqIdRef = useRef(0);

  const [searchResponse, setSearchResponse] = useState<BM25SearchResponse>(() => {
    const initEngine = new LocalBM25Engine(ARCHIVE_DOCUMENTS);
    return initEngine.search('', {
      decade: 'ALL',
      unlockedFlags,
      topK: 5,
      snapshotYear: 2021,
    });
  });

  useEffect(() => {
    try {
      const worker = new Worker(new URL('../workers/bm25.worker.ts', import.meta.url), {
        type: 'module',
      });
      worker.onmessage = (event: MessageEvent<WorkerSearchReply>) => {
        if (event.data.requestId === reqIdRef.current) {
          setSearchResponse(event.data.response);
        }
      };
      workerRef.current = worker;
      return () => {
        worker.terminate();
        workerRef.current = null;
      };
    } catch {
      fallbackEngineRef.current = new LocalBM25Engine(ARCHIVE_DOCUMENTS);
    }
  }, []);

  const executeSearch = useCallback(
    (query: string, decade: DecadeFilter, snapshotYear = 2021) => {
      const nextId = ++reqIdRef.current;

      if (workerRef.current) {
        const payload: WorkerSearchRequest = {
          requestId: nextId,
          query,
          decade,
          unlockedFlags,
          snapshotYear,
        };
        workerRef.current.postMessage(payload);
      } else {
        if (!fallbackEngineRef.current) {
          fallbackEngineRef.current = new LocalBM25Engine(ARCHIVE_DOCUMENTS);
        }
        const res = fallbackEngineRef.current.search(query, {
          decade,
          unlockedFlags,
          topK: 5,
          snapshotYear,
        });
        setSearchResponse(res);
      }
    },
    [unlockedFlags]
  );

  return {
    searchResponse,
    executeSearch,
  };
}
