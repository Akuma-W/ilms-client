'use client';

import { Button } from '@/components/ui/button';
import type { StagedMaterialItem } from '@/types/material';
import type { Topic } from '@/types/topic';
import { ResourceBatchToolbar } from './resource-batch-toolbar';
import { ResourceDropzone } from './resource-dropzone';
import { ResourceLinkInput } from './resource-link-input';
import { ResourceQueueRow } from './resource-queue-row';
import { ResourceTopicSelect } from './resource-topic-select';

interface ResourceBatchShellProps {
  topicId?: string;
  topics: Topic[];
  selectedTopicId: string;
  onTopicChange: (topicId: string) => void;
  stagedItems: StagedMaterialItem[];
  onFilesSelected: (files: File[]) => void;
  onAddLink: (url: string, title?: string, description?: string) => void;
  onApplyBatchTitle: (title: string, numbered: boolean) => void;
  onTitleChange: (id: string, newTitle: string) => void;
  onDescriptionChange?: (id: string, newDescription: string) => void;
  descriptionPlaceholder?: string;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  isEdit?: boolean;
  disabled?: boolean;
  dropzoneHint?: string;
  linkPlaceholder?: string;
  showLinkDescription?: boolean;
  queueHeaderLabel?: string;
}

// Shared batch file/link upload shell reused across Material and Reference modals
export function ResourceBatchShell({
  topicId,
  topics,
  selectedTopicId,
  onTopicChange,
  stagedItems,
  onFilesSelected,
  onAddLink,
  onApplyBatchTitle,
  onTitleChange,
  onDescriptionChange,
  descriptionPlaceholder,
  onRemoveItem,
  onClearAll,
  isEdit = false,
  disabled = false,
  dropzoneHint,
  linkPlaceholder,
  showLinkDescription = false,
  queueHeaderLabel = 'Danh sách chuẩn bị lưu',
}: ResourceBatchShellProps) {
  return (
    <div className="space-y-3.5">
      <ResourceTopicSelect
        topics={topics}
        selectedTopicId={selectedTopicId}
        onTopicChange={onTopicChange}
        disabled={disabled}
        isReadOnly={Boolean(topicId || isEdit)}
      />

      {(!isEdit || stagedItems.length === 0) && (
        <div className="space-y-2.5">
          <ResourceDropzone
            onFilesSelected={onFilesSelected}
            disabled={disabled}
            multiple={!isEdit}
            hintText={dropzoneHint}
          />
          <ResourceLinkInput
            onAddLink={onAddLink}
            disabled={disabled}
            showDescription={showLinkDescription}
            placeholder={linkPlaceholder}
          />
        </div>
      )}

      {stagedItems.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-border/50">
          {!isEdit && (
            <ResourceBatchToolbar
              itemCount={stagedItems.length}
              onApplyBatchTitle={onApplyBatchTitle}
              disabled={disabled}
            />
          )}

          <div className="flex items-center justify-between text-xs text-muted-foreground font-semibold px-1">
            <span>
              {queueHeaderLabel} ({stagedItems.length}):
            </span>
            {!isEdit && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClearAll}
                disabled={disabled}
                className="h-7 px-2 text-xs text-destructive hover:text-destructive"
              >
                Xóa tất cả
              </Button>
            )}
          </div>

          <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
            {stagedItems.map((item) => (
              <ResourceQueueRow
                key={item.id}
                id={item.id}
                title={item.title}
                materialType={item.materialType}
                subtitle={item.subtitle}
                description={item.description}
                descriptionPlaceholder={descriptionPlaceholder}
                status={item.status}
                progress={item.progress}
                error={item.error}
                onRemove={() => onRemoveItem(item.id)}
                onTitleChange={(newTitle) => onTitleChange(item.id, newTitle)}
                onDescriptionChange={
                  onDescriptionChange
                    ? (newDescription) => onDescriptionChange(item.id, newDescription)
                    : undefined
                }
                disabled={disabled}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
