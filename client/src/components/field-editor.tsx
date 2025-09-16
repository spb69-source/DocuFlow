import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Document, FieldUpdate } from "@shared/schema";

interface FieldEditorProps {
  document: Document;
  onUpdate: () => void;
}

export function FieldEditor({ document, onUpdate }: FieldEditorProps) {
  const [formData, setFormData] = useState<FieldUpdate>({
    personalInfo: {
      name: "",
      email: "",
      phone: "",
      address: "",
      dateOfBirth: "",
      ssn: "",
      documentNumber: "",
    },
    dates: {
      issueDate: "",
      expirationDate: "",
      startDate: "",
      endDate: "",
    },
    documentInfo: {
      documentType: "",
      issuingAuthority: "",
    },
    aiPrompt: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateFieldsMutation = useMutation({
    mutationFn: async (updates: FieldUpdate) => {
      const response = await apiRequest('PATCH', `/api/documents/${document.id}/fields`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents", document.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      onUpdate();
      toast({
        title: "Fields updated successfully",
        description: "Document has been updated with your changes.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFieldsMutation.mutate(formData);
  };

  const handleReset = () => {
    setFormData({
      personalInfo: { name: "", email: "", phone: "", address: "", dateOfBirth: "", ssn: "", documentNumber: "" },
      dates: { issueDate: "", expirationDate: "", startDate: "", endDate: "" },
      documentInfo: { documentType: "", issuingAuthority: "" },
      aiPrompt: "",
    });
  };

  const handleInputChange = (section: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...(prev[section as keyof FieldUpdate] as object || {}),
        [field]: value,
      },
    }));
  };

  return (
    <Card className="shadow-sm" data-testid="card-field-editor">
      <div className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Edit Fields</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Personal Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Personal Information</h4>
            
            <div>
              <Label htmlFor="name" className="text-sm font-medium text-foreground">Full Name</Label>
              <Input
                id="name"
                type="text"
                value={formData.personalInfo?.name || ""}
                onChange={(e) => handleInputChange("personalInfo", "name", e.target.value)}
                className="mt-1"
                data-testid="input-name"
              />
            </div>
            
            <div>
              <Label htmlFor="email" className="text-sm font-medium text-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.personalInfo?.email || ""}
                onChange={(e) => handleInputChange("personalInfo", "email", e.target.value)}
                className="mt-1"
                data-testid="input-email"
              />
            </div>
            
            <div>
              <Label htmlFor="phone" className="text-sm font-medium text-foreground">Phone</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.personalInfo?.phone || ""}
                onChange={(e) => handleInputChange("personalInfo", "phone", e.target.value)}
                className="mt-1"
                data-testid="input-phone"
              />
            </div>
            
            <div>
              <Label htmlFor="address" className="text-sm font-medium text-foreground">Address</Label>
              <Textarea
                id="address"
                value={formData.personalInfo?.address || ""}
                onChange={(e) => handleInputChange("personalInfo", "address", e.target.value)}
                rows={2}
                className="mt-1"
                data-testid="textarea-address"
              />
            </div>
            
            <div>
              <Label htmlFor="dateOfBirth" className="text-sm font-medium text-foreground">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.personalInfo?.dateOfBirth || ""}
                onChange={(e) => handleInputChange("personalInfo", "dateOfBirth", e.target.value)}
                className="mt-1"
                data-testid="input-date-of-birth"
              />
            </div>
            
            <div>
              <Label htmlFor="ssn" className="text-sm font-medium text-foreground">SSN / ID Number</Label>
              <Input
                id="ssn"
                type="text"
                value={formData.personalInfo?.ssn || ""}
                onChange={(e) => handleInputChange("personalInfo", "ssn", e.target.value)}
                className="mt-1"
                placeholder="XXX-XX-XXXX"
                data-testid="input-ssn"
              />
            </div>
            
            <div>
              <Label htmlFor="documentNumber" className="text-sm font-medium text-foreground">Document Number</Label>
              <Input
                id="documentNumber"
                type="text"
                value={formData.personalInfo?.documentNumber || ""}
                onChange={(e) => handleInputChange("personalInfo", "documentNumber", e.target.value)}
                className="mt-1"
                placeholder="License/ID/Document Number"
                data-testid="input-document-number"
              />
            </div>
          </div>

          {/* Date Fields */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Important Dates</h4>
            
            <div>
              <Label htmlFor="issueDate" className="text-sm font-medium text-foreground">Issue Date</Label>
              <Input
                id="issueDate"
                type="date"
                value={formData.dates?.issueDate || ""}
                onChange={(e) => handleInputChange("dates", "issueDate", e.target.value)}
                className="mt-1"
                data-testid="input-issue-date"
              />
            </div>
            
            <div>
              <Label htmlFor="expirationDate" className="text-sm font-medium text-foreground">Expiration Date</Label>
              <Input
                id="expirationDate"
                type="date"
                value={formData.dates?.expirationDate || ""}
                onChange={(e) => handleInputChange("dates", "expirationDate", e.target.value)}
                className="mt-1"
                data-testid="input-expiration-date"
              />
            </div>
            
            <div>
              <Label htmlFor="startDate" className="text-sm font-medium text-foreground">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.dates?.startDate || ""}
                onChange={(e) => handleInputChange("dates", "startDate", e.target.value)}
                className="mt-1"
                data-testid="input-start-date"
              />
            </div>
            
            <div>
              <Label htmlFor="endDate" className="text-sm font-medium text-foreground">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.dates?.endDate || ""}
                onChange={(e) => handleInputChange("dates", "endDate", e.target.value)}
                className="mt-1"
                data-testid="input-end-date"
              />
            </div>
          </div>

          {/* Document Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Document Information</h4>
            
            <div>
              <Label htmlFor="documentType" className="text-sm font-medium text-foreground">Document Type</Label>
              <Input
                id="documentType"
                type="text"
                value={formData.documentInfo?.documentType || ""}
                onChange={(e) => handleInputChange("documentInfo", "documentType", e.target.value)}
                className="mt-1"
                placeholder="Driver's License, Passport, etc."
                data-testid="input-document-type"
              />
            </div>
            
            <div>
              <Label htmlFor="issuingAuthority" className="text-sm font-medium text-foreground">Issuing Authority</Label>
              <Input
                id="issuingAuthority"
                type="text"
                value={formData.documentInfo?.issuingAuthority || ""}
                onChange={(e) => handleInputChange("documentInfo", "issuingAuthority", e.target.value)}
                className="mt-1"
                placeholder="State DMV, US Government, etc."
                data-testid="input-issuing-authority"
              />
            </div>
          </div>

          {/* AI Prompt */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">AI Instructions</h4>
            <Textarea
              value={formData.aiPrompt || ""}
              onChange={(e) => setFormData(prev => ({ ...prev, aiPrompt: e.target.value }))}
              rows={3}
              placeholder="Describe the changes you want AI to make..."
              className="mt-1"
              data-testid="textarea-ai-prompt"
            />
          </div>

          <div className="flex space-x-2 pt-4">
            <Button 
              type="submit" 
              className="flex-1"
              disabled={updateFieldsMutation.isPending}
              data-testid="button-apply-changes"
            >
              {updateFieldsMutation.isPending ? "Applying..." : "Apply Changes"}
            </Button>
            <Button 
              type="button" 
              variant="outline"
              onClick={handleReset}
              data-testid="button-reset-form"
            >
              Reset
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}
