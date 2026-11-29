'use client';

import { ConfirmDeleteModal } from '@/components/common/confirm-delete-modal';
import { CreateMaterialsModal } from '@/features/materials/components/create-materials-modal';
import { MaterialFormModal } from '@/features/materials/components/material-form-modal';
import { ReferenceModal } from '@/features/references/components/reference-modal';
import { ResourcePreviewModal } from './resource-preview-modal';
import { TopicModal } from './topic-modal';
import type { Material } from '@/types/material';
import type { Reference } from '@/types/reference';
import type { Topic, UnifiedResource } from '@/types/topic';

export interface ClassResourceDeleteState {
  isOpen: boolean;
  type: 'material' | 'reference' | 'topic';
  id: string;
  name: string;
  isDeleting: boolean;
}

interface ClassResourceModalsProps {
  classId: string;
  topics: Topic[];
  previewResource: UnifiedResource | null;
  onClearPreview: () => void;
  createMaterialState: { isOpen: boolean; topicId?: string };
  onCreateMaterialOpenChange: (open: boolean) => void;
  editMaterialState: { isOpen: boolean; material: Material | null };
  onEditMaterialOpenChange: (open: boolean) => void;
  referenceModal: {
    isOpen: boolean;
    mode: 'create' | 'edit';
    topicId?: string;
    reference?: Reference | null;
  };
  onReferenceOpenChange: (open: boolean) => void;
  topicModal: {
    isOpen: boolean;
    mode: 'create' | 'edit';
    topic?: Topic | null;
  };
  onTopicOpenChange: (open: boolean) => void;
  deleteModal: ClassResourceDeleteState;
  onDeleteOpenChange: (open: boolean) => void;
  onConfirmDelete: () => void;
  onSuccess: () => void;
}

// Shared modal suite (preview, create/edit material, reference, topic, delete) for class tabs
export function ClassResourceModals({
  classId,
  topics,
  previewResource,
  onClearPreview,
  createMaterialState,
  onCreateMaterialOpenChange,
  editMaterialState,
  onEditMaterialOpenChange,
  referenceModal,
  onReferenceOpenChange,
  topicModal,
  onTopicOpenChange,
  deleteModal,
  onDeleteOpenChange,
  onConfirmDelete,
  onSuccess,
}: ClassResourceModalsProps) {
  return (
    <>
      <ResourcePreviewModal
        classId={classId}
        resource={previewResource}
        isOpen={Boolean(previewResource)}
        onOpenChange={(open) => !open && onClearPreview()}
      />

      <CreateMaterialsModal
        topicId={createMaterialState.topicId}
        topics={topics}
        isOpen={createMaterialState.isOpen}
        onOpenChange={onCreateMaterialOpenChange}
        onSuccess={onSuccess}
      />

      {editMaterialState.material && (
        <MaterialFormModal
          topicId={editMaterialState.material.topicId}
          topics={topics}
          isOpen={editMaterialState.isOpen}
          initialData={editMaterialState.material}
          onOpenChange={onEditMaterialOpenChange}
          onSuccess={onSuccess}
        />
      )}

      <ReferenceModal
        topicId={referenceModal.topicId}
        topics={topics}
        isOpen={referenceModal.isOpen}
        mode={referenceModal.mode}
        initialData={referenceModal.reference}
        onOpenChange={onReferenceOpenChange}
        onSuccess={onSuccess}
      />

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        onOpenChange={onDeleteOpenChange}
        title={
          deleteModal.type === 'topic'
            ? 'Xác nhận xóa chủ đề'
            : deleteModal.type === 'material'
              ? 'Xác nhận xóa bài giảng'
              : 'Xác nhận xóa tài liệu tham khảo'
        }
        description={
          deleteModal.type === 'topic'
            ? 'Toàn bộ bài giảng và tài liệu học tập thuộc chủ đề này sẽ bị xóa vĩnh viễn.'
            : undefined
        }
        itemTypeLabel={
          deleteModal.type === 'topic'
            ? 'chủ đề bài học'
            : deleteModal.type === 'material'
              ? 'bài giảng học tập'
              : 'tài liệu tham khảo'
        }
        itemName={deleteModal.name}
        isDeleting={deleteModal.isDeleting}
        onConfirm={onConfirmDelete}
      />

      <TopicModal
        classId={classId}
        isOpen={topicModal.isOpen}
        mode={topicModal.mode}
        initialData={topicModal.topic}
        onOpenChange={onTopicOpenChange}
        onSuccess={onSuccess}
      />
    </>
  );
}
