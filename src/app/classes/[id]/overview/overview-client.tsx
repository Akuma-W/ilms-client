'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { CreateTopicModal } from '@/features/topics/components/create-topic-modal';
import {
  ClassResourceModals,
  type ClassResourceDeleteState,
} from '@/features/topics/components/class-resource-modals';
import { TopicItem } from '@/features/topics/components/topic-item';
import { ClassTabToolbar } from '@/features/classes/components/layout/class-tab-toolbar';
import { topicsService } from '@/features/topics/services/topics.service';
import { materialsService } from '@/features/materials/services/materials.service';
import { referencesService } from '@/features/references/services/references.service';
import { OverviewMeetingBanner } from '@/features/meetings/components/overview-meeting-banner';
import { UrgentAlertsSection } from '@/features/notifications/components/urgent-alerts-section';
import type { ResourceCreationType, Topic, UnifiedResource } from '@/types/topic';
import type { Material } from '@/types/material';
import type { Reference } from '@/types/reference';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';

interface OverviewClientProps {
  classId: string;
  initialTopics: Topic[];
  isTeacher: boolean;
  isArchived?: boolean;
}

export function OverviewClient({
  classId,
  initialTopics,
  isTeacher,
  isArchived = false,
}: OverviewClientProps) {
  const router = useRouter();
  const { user: currentUser } = useCurrentUser();
  const roleCanEdit = isTeacher || currentUser?.role === 'admin';

  const [searchQuery, setSearchQuery] = useState('');
  const [previewResource, setPreviewResource] = useState<UnifiedResource | null>(null);

  const [createMaterialState, setCreateMaterialState] = useState<{
    isOpen: boolean;
    topicId?: string;
  }>({ isOpen: false });

  const [editMaterialState, setEditMaterialState] = useState<{
    isOpen: boolean;
    material: Material | null;
  }>({ isOpen: false, material: null });

  const [referenceModal, setReferenceModal] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    topicId?: string;
    reference?: Reference | null;
  }>({ isOpen: false, mode: 'create' });

  const [topicModal, setTopicModal] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    topic?: Topic | null;
  }>({ isOpen: false, mode: 'create', topic: null });

  const [deleteModal, setDeleteModal] = useState<ClassResourceDeleteState>({
    isOpen: false,
    type: 'material',
    id: '',
    name: '',
    isDeleting: false,
  });

  // SWR for reactive topics with service-encapsulated fallback
  const { data: topics = [], mutate } = useSWR(
    `classes/${classId}/overview-data`,
    () => topicsService.getTopicsWithResources(classId),
    {
      fallbackData: initialTopics,
    },
  );

  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const source = topics.length > 0 ? topics : initialTopics;
    if (source.length > 0) {
      initial[source[0].id] = true;
    }
    return initial;
  });

  const toggleExpand = (topicId: string) => {
    setExpandedTopics((prev) => ({
      ...prev,
      [topicId]: !prev[topicId],
    }));
  };

  const toggleExpandAll = () => {
    const allExpanded = topics.every((t) => expandedTopics[t.id]);
    const nextState: Record<string, boolean> = {};
    topics.forEach((t) => {
      nextState[t.id] = !allExpanded;
    });
    setExpandedTopics(nextState);
  };

  const handleAddResource = (topicId: string, type?: ResourceCreationType) => {
    if (type === 'reference') {
      setReferenceModal({ isOpen: true, mode: 'create', topicId, reference: null });
    } else if (type === 'assignment') {
      router.push(`/classes/${classId}/assignments?topicId=${topicId}`);
    } else if (type === 'quiz') {
      router.push(`/classes/${classId}/quizzes?topicId=${topicId}`);
    } else {
      setCreateMaterialState({ isOpen: true, topicId });
    }
  };

  const handleEditResource = (resource: UnifiedResource) => {
    if (resource.kind === 'material') {
      setEditMaterialState({ isOpen: true, material: resource.data });
    } else if (resource.kind === 'reference') {
      setReferenceModal({
        isOpen: true,
        mode: 'edit',
        topicId: resource.data.topicId,
        reference: resource.data,
      });
    } else if (resource.kind === 'assignment') {
      router.push(`/classes/${classId}/assignments/${resource.data.id}`);
    } else if (resource.kind === 'quiz') {
      router.push(`/classes/${classId}/quizzes/${resource.data.id}`);
    }
  };

  const handleDeleteResource = (resource: UnifiedResource) => {
    if (resource.kind === 'material' || resource.kind === 'reference') {
      setDeleteModal({
        isOpen: true,
        type: resource.kind,
        id: resource.data.id,
        name: resource.data.title,
        isDeleting: false,
      });
    } else {
      toast.info('Vui lòng quản lý bài tập/trắc nghiệm tại tab chuyên biệt.');
    }
  };

  const handleDeleteTopic = (topicId: string) => {
    const targetTopic = topics.find((t) => t.id === topicId);
    setDeleteModal({
      isOpen: true,
      type: 'topic',
      id: topicId,
      name: targetTopic?.title || 'Chủ đề này',
      isDeleting: false,
    });
  };

  const handleConfirmDelete = async () => {
    setDeleteModal((prev) => ({ ...prev, isDeleting: true }));
    try {
      const { type, id } = deleteModal;
      const res =
        type === 'material'
          ? await materialsService.deleteMaterial(id)
          : type === 'reference'
            ? await referencesService.deleteReference(id)
            : await topicsService.deleteTopic(id);

      if (!res.success) throw new Error(res.message);
      const label =
        type === 'topic' ? 'chủ đề' : type === 'material' ? 'bài giảng' : 'tài liệu tham khảo';
      toast.success(`Xóa ${label} thành công!`);
      mutate();
      setDeleteModal((prev) => ({ ...prev, isOpen: false, isDeleting: false }));
    } catch (error) {
      toast.error('Xóa thất bại', {
        description: error instanceof Error ? error.message : 'Vui lòng thử lại.',
      });
      setDeleteModal((prev) => ({ ...prev, isDeleting: false }));
    }
  };

  // Filter topics by title or nested resources
  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return topics;
    const query = searchQuery.toLowerCase();
    return topics.filter(
      (topic) =>
        topic.title.toLowerCase().includes(query) ||
        topic.description?.toLowerCase().includes(query) ||
        topic.materials?.some((m) => m.title.toLowerCase().includes(query)) ||
        topic.references?.some((r) => r.title.toLowerCase().includes(query)),
    );
  }, [topics, searchQuery]);

  return (
    <div className="w-full space-y-6">
      {/* 0. Live or Upcoming Virtual Meeting Session Banner */}
      <OverviewMeetingBanner classId={classId} isTeacher={roleCanEdit} isArchived={isArchived} />

      {/* 0.1 Urgent Action Alerts Section for this classroom */}
      <UrgentAlertsSection classId={classId} />

      {/* 1. Topic Header Toolbar (Unified ClassTabToolbar) */}
      <ClassTabToolbar
        title="Tổng quan Chủ đề bài giảng"
        description="Lộ trình học tập được sắp xếp theo từng chủ đề bài học."
        icon={BookOpen}
        iconColorClassName="text-cyan-600 dark:text-cyan-400"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Tìm kiếm tài nguyên..."
        onToggleExpandAll={toggleExpandAll}
        showExpandAll={topics.length > 0}
        actions={
          roleCanEdit &&
          !isArchived && <CreateTopicModal classId={classId} onSuccess={() => mutate()} />
        }
      />

      {/* 2. Topics Accordion List */}
      {filteredTopics.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-xl border border-dashed border-border bg-card/50">
          <div className="flex items-center justify-center size-12 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 mx-auto mb-3">
            <BookOpen className="size-6" />
          </div>
          <h3 className="text-sm font-medium text-foreground">
            {searchQuery ? 'Không tìm thấy tài nguyên nào phù hợp' : 'Chưa có chủ đề nào'}
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">
            {searchQuery
              ? 'Vui lòng thử tìm kiếm với từ khóa khác.'
              : roleCanEdit && !isArchived
                ? 'Hãy bấm nút "Thêm chủ đề" để thiết lập lộ trình học tập cho sinh viên.'
                : 'Giảng viên chưa đăng tải nội dung bài giảng cho học phần này.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTopics.map((topic) => (
            <TopicItem
              key={topic.id}
              topic={topic}
              classId={classId}
              isExpanded={!!expandedTopics[topic.id]}
              isTeacher={roleCanEdit && !isArchived}
              mode="overview"
              onToggleExpand={() => toggleExpand(topic.id)}
              onAddResource={handleAddResource}
              onEditTopic={(topic) =>
                setTopicModal({
                  isOpen: true,
                  mode: 'edit',
                  topic,
                })
              }
              onEditResource={handleEditResource}
              onDeleteResource={handleDeleteResource}
              onDeleteTopic={handleDeleteTopic}
              onPreviewResource={(item) => setPreviewResource(item)}
            />
          ))}
        </div>
      )}

      <ClassResourceModals
        classId={classId}
        topics={topics}
        previewResource={previewResource}
        onClearPreview={() => setPreviewResource(null)}
        createMaterialState={createMaterialState}
        onCreateMaterialOpenChange={(open) =>
          setCreateMaterialState((prev) => ({ ...prev, isOpen: open }))
        }
        editMaterialState={editMaterialState}
        onEditMaterialOpenChange={(open) =>
          setEditMaterialState((prev) => ({ ...prev, isOpen: open }))
        }
        referenceModal={referenceModal}
        onReferenceOpenChange={(open) => setReferenceModal((prev) => ({ ...prev, isOpen: open }))}
        topicModal={topicModal}
        onTopicOpenChange={(open) => setTopicModal((prev) => ({ ...prev, isOpen: open }))}
        deleteModal={deleteModal}
        onDeleteOpenChange={(open) => setDeleteModal((prev) => ({ ...prev, isOpen: open }))}
        onConfirmDelete={handleConfirmDelete}
        onSuccess={() => mutate()}
      />
    </div>
  );
}
