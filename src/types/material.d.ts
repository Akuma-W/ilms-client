import { FileType } from './enum';

export interface Material {
  id: string;
  title: string;
  description?: string | null;
  materialType: FileType;
  fileUrl: string | null;
  externalUrl: string | null;
  structuredContent?: Record<string, unknown> | null;
  requiredDurationSeconds?: number | null;
  topicId: string;
  topic?: {
    id: string;
    title: string;
    classId: string;
  };
  createdAt: string;
  updatedAt?: string | null;
  progressPercent?: number;
  timeSpentSeconds?: number;
  isDownloaded?: boolean;
  downloadedAt?: string | null;
  lastViewedAt?: string | null;
  isCompleted?: boolean;
}

export interface CreateMaterialPayload {
  title: string;
  description?: string | null;
  materialType: FileType;
  fileUrl?: string | null;
  externalUrl?: string | null;
  structuredContent?: Record<string, unknown> | null;
  requiredDurationSeconds?: number | null;
}

export type UpdateMaterialPayload = Partial<CreateMaterialPayload>;

export interface TrackMaterialProgressPayload {
  progressPercent?: number;
  timeSpentDeltaSeconds?: number;
  isCompleted?: boolean;
}

export interface MaterialProgressResponse {
  id?: string;
  materialId: string;
  studentId?: string;
  progressPercent: number;
  timeSpentSeconds: number;
  isDownloaded: boolean;
  downloadedAt?: string | null;
  lastViewedAt?: string;
  isCompleted: boolean;
  appliedFloorPercent?: number;
}

export interface MaterialWithTopic extends Material {
  topicTitle?: string;
}

export interface MaterialBadgeConfig {
  label: string;
  bg: string;
  text: string;
  border: string;
}

export interface StagedMaterialItem {
  id: string;
  file?: File;
  title: string;
  description?: string;
  materialType: FileType;
  fileUrl?: string;
  externalUrl?: string;
  subtitle?: string;
  fileSizeFormatted?: string;
  pageCount?: number | null;
  requiredDurationSeconds?: number | null;
  progress: number;
  status: 'idle' | 'uploading' | 'success' | 'error';
  error?: string;
}
