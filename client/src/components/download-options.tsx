import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, Archive } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Document } from "@shared/schema";

interface DownloadOptionsProps {
  document: Document;
}

export function DownloadOptions({ document }: DownloadOptionsProps) {
  const { toast } = useToast();

  const handleDownload = async (format: 'pdf' | 'docx' | 'txt') => {
    try {
      const response = await fetch(`/api/documents/${document.id}/download/${format}`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = `${document.name}.${format}`;
      window.document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      window.document.body.removeChild(a);

      toast({
        title: "Download started",
        description: `${document.name}.${format} is being downloaded.`,
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Unable to download the document.",
        variant: "destructive",
      });
    }
  };

  const handleDownloadAll = async () => {
    const formats: ('pdf' | 'docx' | 'txt')[] = ['pdf', 'docx', 'txt'];
    for (const format of formats) {
      await handleDownload(format);
      // Add a small delay between downloads
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  return (
    <Card className="shadow-sm" data-testid="card-download-options">
      <div className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          <Download className="inline mr-2 text-green-600" />
          Download
        </h3>
        
        <div className="space-y-2">
          <Button
            variant="ghost"
            className="w-full justify-between text-left"
            onClick={() => handleDownload('pdf')}
            data-testid="button-download-pdf"
          >
            <span>
              <FileText className="inline mr-2 text-red-600" />
              PDF Format
            </span>
            <Download className="h-4 w-4 text-muted-foreground" />
          </Button>
          
          <Button
            variant="ghost"
            className="w-full justify-between text-left"
            onClick={() => handleDownload('docx')}
            data-testid="button-download-docx"
          >
            <span>
              <FileText className="inline mr-2 text-blue-600" />
              Word Document
            </span>
            <Download className="h-4 w-4 text-muted-foreground" />
          </Button>
          
          <Button
            variant="ghost"
            className="w-full justify-between text-left"
            onClick={() => handleDownload('txt')}
            data-testid="button-download-txt"
          >
            <span>
              <FileText className="inline mr-2 text-gray-600" />
              Plain Text
            </span>
            <Download className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <Button 
            className="w-full bg-green-600 hover:bg-green-700"
            onClick={handleDownloadAll}
            data-testid="button-download-all"
          >
            <Archive className="mr-2 h-4 w-4" />
            Download All Formats
          </Button>
        </div>
      </div>
    </Card>
  );
}
