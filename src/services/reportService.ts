import api from './api';

export interface MyReportFilters {
  start_date?: string;
  end_date?: string;
  status?: number[];
}

export interface MyReportItem {
  id: number;
  headline: string;
  status: number;
  status_text: string;
  priority: number;
  priority_text: string;
  location: string;
  content_type: string;
  created_date: string;
  published_at?: string[];
}

export interface MyReportResponse {
  total: number;
  by_status: Record<string, number>;
  items: MyReportItem[];
}

export interface MonthlyEarning {
  month: string;        // 'YYYY-MM'
  monthLabel: string;   // 'Jan 2025'
  totalContent: number;
  totalPrice: number;
}

const formatYMD = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

function monthLabelFromYMD(ymd: string): string {
  const [y, m] = ymd.split('-');
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${monthNames[parseInt(m, 10) - 1]} ${y}`;
}

export const reportService = {
 async fetchMyReport(filters: MyReportFilters): Promise<MyReportResponse> {
  try {
    // Reuse the same pagination service that powers the list screens
    const { fetchActivities } = await import('./paginationService');

    // Fetch all statuses by iterating
    const allItems: any[] = [];
    const statuses = filters.status?.length
      ? filters.status
      : [1, 2, 3, 4, 5, 7, 11]; // all stringer-visible statuses

    for (const status of statuses) {
      const params: any = {
        page: 1,
        limit: 100,
        status,
      };
      if (filters.start_date) params.dateFrom = filters.start_date;
      if (filters.end_date) params.dateTo = filters.end_date;

      const data = await fetchActivities(params);
      const results = data?.results || [];
      allItems.push(...results);
    }

    const items: MyReportItem[] = allItems.map((row: any) => ({
      id: row.id,
      headline: row.headline,
      status: row.status,
      status_text: row.status_text,
      priority: row.priority,
      priority_text: row.priority_text,
      location: row.location,
      content_type: row.content_type_text,
      created_date: row.created_date,
      published_at: row.published_at,
    }));

    // Sort newest first
    items.sort(
      (a, b) =>
        new Date(b.created_date).getTime() - new Date(a.created_date).getTime()
    );

    const by_status: Record<string, number> = {};
    items.forEach((it) => {
      const k = it.status_text || 'Unknown';
      by_status[k] = (by_status[k] || 0) + 1;
    });

    return {
      total: items.length,
      by_status,
      items,
    };
  } catch (e: any) {
    console.error('reportService.fetchMyReport failed:', e);
    return { total: 0, by_status: {}, items: [] };
  }
},

  /**
   * Fetch monthly earnings for the logged-in stringer.
   * Calls /api/content/author-wise-count once per month for the last N months.
   */
  async fetchMonthlyEarnings(
    userId: string | number,
    months = 6
  ): Promise<MonthlyEarning[]> {
    const today = new Date();
    const results: MonthlyEarning[] = [];

    for (let i = months - 1; i >= 0; i--) {
      const monthStart = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthEnd = new Date(
        monthStart.getFullYear(),
        monthStart.getMonth() + 1,
        0
      );
      const monthKey = `${monthStart.getFullYear()}-${String(
        monthStart.getMonth() + 1
      ).padStart(2, '0')}`;

      try {
        const queryParts = [
          `start_date=${formatYMD(monthStart)}`,
          `end_date=${formatYMD(monthEnd)}`,
          `author_id=${Number(userId)}`,
        ];

        const { data } = await api.get(
          `/api/content/author-wise-count?${queryParts.join('&')}`
        );

        // Backend can return either { data: [...], total: n } OR a plain array
        const rows: any[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : [];

        const totalContent = rows.reduce(
          (sum, r) => sum + (Number(r.total_content) || 0),
          0
        );
        const totalPrice = rows.reduce(
          (sum, r) => sum + (Number(r.total_price) || 0),
          0
        );

        results.push({
          month: monthKey,
          monthLabel: monthLabelFromYMD(monthKey),
          totalContent,
          totalPrice,
        });
      } catch (e) {
        console.warn(`Monthly fetch failed for ${monthKey}:`, e);
        results.push({
          month: monthKey,
          monthLabel: monthLabelFromYMD(monthKey),
          totalContent: 0,
          totalPrice: 0,
        });
      }
    }

    return results;
  },
};

export default reportService;