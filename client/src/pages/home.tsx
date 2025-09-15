import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/file-upload";
import { DocumentPreview } from "@/components/document-preview";
import { FieldEditor } from "@/components/field-editor";
import { AiActions } from "@/components/ai-actions";
import { DownloadOptions } from "@/components/download-options";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Crown, HelpCircle } from "lucide-react";
import type { Document } from "@shared/schema";

export default function Home() {
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);

  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const { data: selectedDocument } = useQuery<Document>({
    queryKey: ["/api/documents", selectedDocumentId],
    enabled: !!selectedDocumentId,
  });

  const recentDocuments = documents.slice(0, 5);

  return (
    <div className="min-h-screen bg-background" data-testid="home-page">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <FileText className="text-primary-foreground text-sm" />
              </div>
              <h1 className="text-xl font-semibold text-foreground" data-testid="app-title">DocuFlow</h1>
            </div>
            <nav className="flex items-center space-x-6">
              <Button variant="ghost" size="sm" data-testid="button-help">
                <HelpCircle className="mr-2 h-4 w-4" />
                Help
              </Button>
              <Button size="sm" data-testid="button-upgrade">
                <Crown className="mr-2 h-4 w-4" />
                Upgrade
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            <FileUpload onDocumentUploaded={(doc) => setSelectedDocumentId(doc.id)} />
            
            {/* Recent Files */}
            <Card className="shadow-sm" data-testid="card-recent-files">
              <div className="p-6">
                <h3 className="text-md font-semibold text-foreground mb-4">Recent Files</h3>
                <div className="space-y-3">
                  {isLoading ? (
                    <p className="text-sm text-muted-foreground">Loading...</p>
                  ) : recentDocuments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No documents yet</p>
                  ) : (
                    recentDocuments.map((doc) => (
                      <button
                        key={doc.id}
                        onClick={() => setSelectedDocumentId(doc.id)}
                        className="w-full flex items-center space-x-3 p-3 rounded-md hover:bg-muted/50 cursor-pointer transition-colors text-left"
                        data-testid={`file-item-${doc.id}`}
                      >
                        <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
                          <FileText className="text-blue-600 text-sm" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc.updatedAt ? new Date(doc.updatedAt).toLocaleDateString() : 'Unknown'}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </Card>

            {/* Create New Document */}
            <Card className="shadow-sm" data-testid="card-create-new">
              <div className="p-6">
                <h3 className="text-md font-semibold text-foreground mb-4">Create New Document</h3>
                <div className="space-y-2">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    onClick={() => {/* TODO: Implement document creation */}}
                    data-testid="button-create-contract"
                  >
                    <FileText className="mr-3 h-4 w-4 text-blue-600" />
                    Legal Contract
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    onClick={() => {/* TODO: Implement document creation */}}
                    data-testid="button-create-resume"
                  >
                    <FileText className="mr-3 h-4 w-4 text-green-600" />
                    Professional Resume
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    onClick={() => {/* TODO: Implement document creation */}}
                    data-testid="button-create-letter"
                  >
                    <FileText className="mr-3 h-4 w-4 text-purple-600" />
                    Business Letter
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    onClick={() => {/* TODO: Implement document creation */}}
                    data-testid="button-create-custom"
                  >
                    <FileText className="mr-3 h-4 w-4 text-orange-600" />
                    Custom Document
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-6">
            <DocumentPreview document={selectedDocument} />
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            {selectedDocument && (
              <>
                <AiActions document={selectedDocument} />
                <FieldEditor 
                  document={selectedDocument}
                  onUpdate={() => setSelectedDocumentId(selectedDocument.id)} // Refresh document
                />
                <DownloadOptions document={selectedDocument} />
                
                {/* Version History */}
                <Card className="shadow-sm" data-testid="card-version-history">
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Version History</h3>
                    <div className="space-y-3">
                      {selectedDocument.versions && Array.isArray(selectedDocument.versions) && selectedDocument.versions.length > 0 ? (
                        (selectedDocument.versions as any[]).map((version, index) => (
                          <div key={version.id} className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors">
                            <div className={`w-2 h-2 rounded-full ${index === 0 ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-foreground">{version.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(version.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <Button variant="ghost" size="sm" className="text-xs" data-testid={`button-restore-${version.id}`}>
                              Restore
                            </Button>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">No version history available</p>
                      )}
                    </div>
                  </div>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
