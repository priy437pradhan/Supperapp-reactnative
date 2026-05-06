export interface Tag {
  id: string;
  name: string;
}

export interface LocationOption {
  id: string;
  name: string;
}

export interface ContentType {
  id: string;
  content_type: string;
}

export interface Attachment {
  path: string;
  mime: string;
}

export interface Comment {
  id: number;
  comment_text: string;
  content_id: number;
  created_by: number;
  created_date: string;
  user_name?: string;
}

export interface Story {
  id: number;
  headline: string;
  description: string;
  priority?: string;
  priority_text?: string;
  content_type?: string;
  content_type_text?: string;
  location?: string | LocationOption;
  tags?: Tag[];
  attachments?: Attachment[];
  status: number;
  status_text: string;
  created_by: number;
  created_name: string;
  created_date: string;
  updated_date?: string;
  version_number?: number;
  comments?: Comment[];
  locked?: number;
  lock?: { locked_by: number; locked_by_name: string };
}