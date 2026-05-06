import api from './api';

export interface Activity {
  id: number;
  headline: string;
  status: number;
  status_text: string;
  created_date: string;
  location: string;
  priority: number;
  priority_text: string;
  created_name: string;
  attachments: any[];
  content_type: number;
  content_type_text: string;
  locked?: boolean;
}

export interface ActivityListResponse {
  count: number;
  total_records: number;
  results: Activity[];
}

export interface FetchActivitiesParams {
  page?: number;
  limit?: number;
  status?: number | string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  selectedLocations?: string[];
  selectedPriorities?: string[];
}

export const fetchActivities = async (
  params: FetchActivitiesParams
): Promise<ActivityListResponse> => {
  const {
    page = 1,
    limit = 12,
    status,
    search,
    dateFrom,
    dateTo,
    selectedLocations,
    selectedPriorities,
  } = params;

  const offset = (page - 1) * limit;
  const qp: string[] = [`limit=${limit}`, `offset=${offset}`];

  if (status) qp.push(`status=${status}`);
  if (search) qp.push(`headline=${encodeURIComponent(search)}`);
  if (dateFrom) qp.push(`from_date=${dateFrom}`);
  if (dateTo) qp.push(`to_date=${dateTo}`);
  if (selectedLocations?.length) qp.push(`location=${selectedLocations.join(',')}`);
  if (selectedPriorities?.length) qp.push(`priority=${selectedPriorities.join(',')}`);

  const { data } = await api.get(`/api/content/?${qp.join('&')}`);
  return data;
};