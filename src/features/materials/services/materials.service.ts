import { clientApiClient } from '@/lib/api/client-api-client';
import { topicsService } from '@/features/topics/services/topics.service';
import { MOCK_MATERIALS } from '@/mocks/classes/class-data.mock';
import type {
  CreateMaterialPayload,
  Material,
  MaterialProgressResponse,
  TrackMaterialProgressPayload,
  UpdateMaterialPayload,
} from '@/types/material';
import type { Topic } from '@/types/topic';

let localMaterials: Material[] = [...MOCK_MATERIALS];

export const materialsService = {
  getInitialMaterials(topicId?: string): Material[] {
    if (topicId) {
      return localMaterials.filter((m) => m.topicId === topicId);
    }
    return localMaterials;
  },

  async getMaterials(topicId: string): Promise<Material[]> {
    try {
      const res = await clientApiClient<Material[] | Record<string, Material>>(
        `/materials/topics/${topicId}`,
      );
      if (res.success !== false && res.data !== null && res.data !== undefined) {
        const raw = res.data;
        return Array.isArray(raw) ? raw : typeof raw === 'object' ? Object.values(raw) : [];
      }
    } catch {
      // Fallback to mock
    }
    return localMaterials.filter((m) => m.topicId === topicId);
  },

  async getMaterialById(materialId: string): Promise<Material | null> {
    try {
      const res = await clientApiClient<Material>(`/materials/${materialId}`);
      if (res.success !== false && res.data) {
        return res.data;
      }
    } catch {
      // Fallback to local mock
    }
    return localMaterials.find((m) => m.id === materialId) || null;
  },

  async getAllMaterialsWithTopic(
    classId: string,
    topics?: Topic[],
  ): Promise<{
    topics: Topic[];
    materials: (Material & { topicTitle?: string })[];
  }> {
    const topicList =
      topics && topics.length > 0 ? topics : await topicsService.getTopicsWithResources(classId);
    const materialsWithTopic: (Material & { topicTitle?: string })[] = [];

    for (const topic of topicList) {
      const topicMats = Array.isArray(topic.materials)
        ? topic.materials
        : await this.getMaterials(topic.id);
      for (const m of topicMats) {
        materialsWithTopic.push({
          ...m,
          topicTitle: topic.title,
        });
      }
    }

    return {
      topics: topicList,
      materials: materialsWithTopic,
    };
  },

  async createMaterial(topicId: string, payload: CreateMaterialPayload) {
    try {
      const res = await clientApiClient<Material>(`/materials/topics/${topicId}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.success !== false && res.data !== null && res.data !== undefined) {
        return res;
      }
    } catch {
      // Fallback local mutation
    }

    const newMaterial: Material = {
      id: `mat-${Date.now()}`,
      title: payload.title,
      description: payload.description || null,
      materialType: payload.materialType,
      fileUrl: payload.fileUrl || null,
      externalUrl: payload.externalUrl || null,
      structuredContent: payload.structuredContent || null,
      requiredDurationSeconds: payload.requiredDurationSeconds ?? null,
      topicId,
      createdAt: new Date().toISOString(),
    };
    localMaterials.push(newMaterial);
    return { success: true, data: newMaterial, message: 'Tạo bài giảng thành công' };
  },

  async updateMaterial(id: string, payload: UpdateMaterialPayload) {
    try {
      const res = await clientApiClient<Material>(`/materials/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      if (res.success !== false && res.data !== null && res.data !== undefined) {
        return res;
      }
    } catch {
      // Fallback local mutation
    }

    localMaterials = localMaterials.map((m) => (m.id === id ? { ...m, ...payload } : m));
    const updated = localMaterials.find((m) => m.id === id);
    return { success: true, data: updated, message: 'Cập nhật bài giảng thành công' };
  },

  async deleteMaterial(id: string) {
    try {
      const res = await clientApiClient<{ message: string }>(`/materials/${id}`, {
        method: 'DELETE',
      });
      if (res.success !== false) {
        return res;
      }
    } catch {
      // Fallback
    }

    localMaterials = localMaterials.filter((m) => m.id !== id);
    return { success: true, message: 'Xóa bài giảng thành công' };
  },

  async trackMaterialProgress(
    materialId: string,
    input: boolean | TrackMaterialProgressPayload = true,
  ): Promise<{ success: boolean; data?: MaterialProgressResponse }> {
    const body: TrackMaterialProgressPayload =
      typeof input === 'boolean' ? { isCompleted: input } : input;

    try {
      const res = await clientApiClient<MaterialProgressResponse>(
        `/materials/${materialId}/progress`,
        {
          method: 'POST',
          body: JSON.stringify(body),
        },
      );
      return { success: res.success !== false, data: res.data ?? undefined };
    } catch {
      // Ignore background tracking failure
    }
    return {
      success: true,
      data: {
        materialId,
        progressPercent: body.progressPercent ?? (body.isCompleted ? 100 : 0),
        timeSpentSeconds: body.timeSpentDeltaSeconds ?? 0,
        isDownloaded: false,
        isCompleted: Boolean(body.isCompleted || (body.progressPercent ?? 0) >= 100),
      },
    };
  },

  async trackMaterialDownload(
    materialId: string,
  ): Promise<{ success: boolean; data?: MaterialProgressResponse }> {
    try {
      const res = await clientApiClient<MaterialProgressResponse>(
        `/materials/${materialId}/download`,
        {
          method: 'POST',
        },
      );
      return { success: res.success !== false, data: res.data ?? undefined };
    } catch {
      // Ignore fallback error
    }
    return {
      success: true,
      data: {
        materialId,
        progressPercent: 50,
        timeSpentSeconds: 0,
        isDownloaded: true,
        isCompleted: false,
      },
    };
  },
};
