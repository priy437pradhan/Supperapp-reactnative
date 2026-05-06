export interface User {
  user_id: string;
  email: string;
  name: string;
  phone: string;
  role_id: string;
  role_name: string;
  role_data: {
    status_can_see?: number[];
    status_can_edit?: number[];
    route?: Record<string, any>;
    [key: string]: any;
  };
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  status?: number;
  data?: {
    access_token: string;
  };
}