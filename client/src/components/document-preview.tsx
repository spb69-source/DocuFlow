import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ZoomIn, ZoomOut, FileText } from "lucide-react";
import type { Document } from "@shared/schema";

interface DocumentPreviewProps {
  document?: Document;
}

export function DocumentPreview({ document }: DocumentPreviewProps) {
  const [zoom, setZoom] = useState(75);
  const [activeTab, setActiveTab] = useState("original");

  if (!document) {
    return (
      <Card className="shadow-sm" data-testid="card-document-preview-empty">
        <div className="h-96 lg:h-[600px] flex items-center justify-center bg-muted/20 rounded-lg">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-foreground font-medium">No document selected</p>
            <p className="text-sm text-muted-foreground">Upload a file or select one from recent files</p>
          </div>
        </div>
      </Card>
    );
  }

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 25, 200));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 25, 25));

  return (
    <div className="space-y-6">
      {/* Document Header */}
      <Card className="shadow-sm" data-testid="card-document-header">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground" data-testid="text-document-name">
                  {document.name}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Last modified {document.updatedAt ? new Date(document.updatedAt).toLocaleDateString() : 'Unknown'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" onClick={handleZoomOut} data-testid="button-zoom-out">
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground">{zoom}%</span>
              <Button variant="ghost" size="sm" onClick={handleZoomIn} data-testid="button-zoom-in">
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Document Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="original" data-testid="tab-original">Original</TabsTrigger>
            <TabsTrigger value="preview" data-testid="tab-preview">Preview Changes</TabsTrigger>
            <TabsTrigger value="analysis" data-testid="tab-analysis">AI Analysis</TabsTrigger>
          </TabsList>
        </Tabs>
      </Card>

      {/* Document Preview Area */}
      <Card className="shadow-sm overflow-hidden" data-testid="card-document-content">
        <div className="h-96 lg:h-[600px] overflow-auto bg-muted/20">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="original" className="mt-0">
              <div 
                className="max-w-2xl mx-auto bg-white shadow-lg my-8 p-8 rounded-lg"
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                data-testid="document-content-original"
              >
                <div className="whitespace-pre-wrap text-gray-900 leading-relaxed">
                  {document.content || "No content available"}
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="preview" className="mt-0">
              <div 
                className="max-w-2xl mx-auto bg-white shadow-lg my-8 p-8 rounded-lg"
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                data-testid="document-content-preview"
              >
                <div className="text-center py-16">
                  <p className="text-muted-foreground">Preview changes will appear here after modifications</p>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="analysis" className="mt-0">
              <div 
                className="max-w-2xl mx-auto bg-white shadow-lg my-8 p-8 rounded-lg"
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                data-testid="document-content-analysis"
              >
                {document.aiAnalysis ? (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Summary</h3>
                      <p className="text-gray-700">
                        {(document.aiAnalysis as any).summary || "No summary available"}
                      </p>
                    </div>
                    
                    {(document.aiAnalysis as any).suggestions && (document.aiAnalysis as any).suggestions.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Suggestions</h3>
                        <ul className="text-gray-700 space-y-1">
                          {(document.aiAnalysis as any).suggestions.map((suggestion: string, index: number) => (
                            <li key={index} className="flex items-start">
                              <span className="mr-2">•</span>
                              <span>{suggestion}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Confidence Score</h3>
                      <div className="flex items-center space-x-3">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${((document.aiAnalysis as any).confidence || 0) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">
                          {Math.round(((document.aiAnalysis as any).confidence || 0) * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <p className="text-muted-foreground">No AI analysis available</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </Card>
    </div>
  );
}
