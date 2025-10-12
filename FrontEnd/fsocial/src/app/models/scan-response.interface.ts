export interface ScanResponse {
  success: boolean;
  message: string;
  extractedText: string | null;
  fileType: string | null;
  pageCount: number;
  violations: string[]; 
}
