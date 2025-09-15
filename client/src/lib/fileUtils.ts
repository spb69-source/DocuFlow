export function getFileIcon(mimeType: string): string {
  switch (mimeType) {
    case 'application/pdf':
      return 'fas fa-file-pdf';
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return 'fas fa-file-word';
    case 'text/plain':
      return 'fas fa-file-alt';
    case 'image/jpeg':
    case 'image/png':
      return 'fas fa-file-image';
    default:
      return 'fas fa-file';
  }
}

export function getFileIconColor(mimeType: string): string {
  switch (mimeType) {
    case 'application/pdf':
      return 'text-red-600';
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return 'text-blue-600';
    case 'text/plain':
      return 'text-gray-600';
    case 'image/jpeg':
    case 'image/png':
      return 'text-purple-600';
    default:
      return 'text-gray-500';
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function isValidFileType(file: File): boolean {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/jpeg',
    'image/png'
  ];
  
  return allowedTypes.includes(file.type);
}

export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}
