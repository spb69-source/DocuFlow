import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Search, FileText, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Document } from "@shared/schema";

interface AiActionsProps {
  document: Document;
}

export function AiActions({ document }: AiActionsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/documents/${document.id}/analyze`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents", document.id] });
      toast({
        title: "Analysis complete",
        description: "AI has analyzed your document and extracted key information.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const improveMutation = useMutation({
    mutationFn: async (prompt: string) => {
      const response = await apiRequest('POST', `/api/documents/${document.id}/improve`, { prompt });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents", document.id] });
      toast({
        title: "Content improved",
        description: "AI has enhanced your document content.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Improvement failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    analyzeMutation.mutate();
  };

  const handleImprove = () => {
    const prompt = "Improve the overall quality, clarity, and professionalism of this document while maintaining its original meaning and structure.";
    improveMutation.mutate(prompt);
  };

  const handleSummarize = () => {
    const prompt = "Create a concise summary of this document highlighting the key points and main themes.";
    improveMutation.mutate(prompt);
  };

  return (
    <Card className="shadow-sm" data-testid="card-ai-actions">
      <div className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          <Bot className="inline mr-2 text-primary" />
          AI Actions
        </h3>
        
        <div className="space-y-3">
          <Button 
            className="w-full"
            onClick={handleAnalyze}
            disabled={analyzeMutation.isPending}
            data-testid="button-ai-analyze"
          >
            <Search className="mr-2 h-4 w-4" />
            {analyzeMutation.isPending ? "Analyzing..." : "Analyze Document"}
          </Button>
          
          <Button 
            variant="secondary"
            className="w-full"
            onClick={handleSummarize}
            disabled={improveMutation.isPending}
            data-testid="button-ai-summarize"
          >
            <FileText className="mr-2 h-4 w-4" />
            {improveMutation.isPending ? "Processing..." : "Generate Summary"}
          </Button>
          
          <Button 
            variant="secondary"
            className="w-full"
            onClick={handleImprove}
            disabled={improveMutation.isPending}
            data-testid="button-ai-improve"
          >
            <Wand2 className="mr-2 h-4 w-4" />
            {improveMutation.isPending ? "Processing..." : "Improve Content"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
