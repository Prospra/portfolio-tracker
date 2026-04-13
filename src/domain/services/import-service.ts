import type { ImportPreviewResult } from "@/domain/models";

export interface ImportService {
  previewFile(file: File): Promise<ImportPreviewResult>;
  commitPreview(preview: ImportPreviewResult): Promise<{ importedCount: number }>;
}
