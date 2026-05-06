import api from './api';

export interface StringerCounts {
  draft: number;
  waitList: number;
  waitingInOutput: number;
  inputToStringer: number;
  outputToStringer: number;
  rejected: number;
  published: number;
}

export const fetchCounts = async (): Promise<StringerCounts> => {
  const { data } = await api.get('/api/content/count');
  const d = data?.data ?? data ?? {};

  return {
    draft: Number(d['1']?.count) || 0,
    waitList: Number(d['2']?.count) || 0,
    waitingInOutput: Number(d['3']?.count) || 0,
    rejected: Number(d['4']?.count) || 0,
    published: Number(d['5']?.count) || 0,
    inputToStringer: Number(d['7']?.count) || 0,
    outputToStringer: Number(d['11']?.count) || 0,
  };
};