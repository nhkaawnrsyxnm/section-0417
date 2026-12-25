import { ARCHIVE_DOCUMENTS } from '../data/archives';
import { LocalBM25Engine } from '../engine/bm25Engine';
import { BM25SearchResponse, DecadeFilter } from '../types/schema';

export interface WorkerSearchRequest {
  requestId: number;
  query: string;
  decade: DecadeFilter;
  unlockedFlags: string[];
  snapshotYear: number;
}

export interface WorkerSearchReply {
  requestId: number;
  response: BM25SearchResponse;
}

const engine = new LocalBM25Engine(ARCHIVE_DOCUMENTS);

self.onmessage = (event: MessageEvent<WorkerSearchRequest>) => {
  const { requestId, query, decade, unlockedFlags, snapshotYear } = event.data;
  const response = engine.search(query, {
    decade,
    unlockedFlags,
    topK: 5,
    snapshotYear,
  });

  const reply: WorkerSearchReply = {
    requestId,
    response,
  };
  self.postMessage(reply);
};
