export interface ProcessedImage {
  id: string;
  dataUrl: string;
  prompt: string;
  timestamp: number;
}

export interface EditState {
  originalImage: string | null; // Base64 data URL
  mimeType: string;
  isProcessing: boolean;
  currentResult: string | null; // Base64 data URL of the latest edit
  error: string | null;
  history: ProcessedImage[];
}

export enum ViewMode {
  Split = 'SPLIT',
  Compare = 'COMPARE',
  Single = 'SINGLE'
}
