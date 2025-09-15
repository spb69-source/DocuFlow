import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CloudUpload, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Document } from "@shared/schema";

interface FileUploadProps {
  onDocumentUploaded: (document: Document) => void;
}

export function FileUpload({ onDocumentUploaded }: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await apiRequest('POST', '/api/documents/upload', formData);
      return response.json();
    },
    onSuccess: (document: Document) => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      onDocumentUploaded(document);
      toast({
        title: "File uploaded successfully",
        description: `${document.name} has been processed and analyzed.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    
    setIsUploading(true);
    try {
      for (const file of acceptedFiles) {
        await uploadMutation.mutateAsync(file);
      }
    } finally {
      setIsUploading(false);
    }
  }, [uploadMutation]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    multiple: true,
  });

  return (
    <Card className="shadow-sm" data-testid="card-file-upload">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Upload Documents</h2>
        
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
            isDragActive 
              ? 'border-primary bg-primary/5 drag-active' 
              : 'border-border hover:border-primary/50'
          }`}
          data-testid="dropzone"
        >
          <input {...getInputProps()} />
          <div className="space-y-3">
            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
              <CloudUpload className={`text-xl ${isUploading ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                {isUploading 
                  ? 'Processing files...' 
                  : isDragActive 
                    ? 'Drop files here' 
                    : 'Drop files here or click to browse'
                }
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Supports PDF, DOCX, TXT, JPG, PNG
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <Button 
            className="w-full" 
            onClick={() => document.querySelector<HTMLInputElement>('[type="file"]')?.click()}
            disabled={isUploading}
            data-testid="button-select-files"
          >
            <Plus className="mr-2 h-4 w-4" />
            {isUploading ? 'Uploading...' : 'Select Files'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
