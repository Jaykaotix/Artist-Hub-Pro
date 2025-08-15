import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import EpkBuilder from "@/components/epk/epk-builder";
import { Plus, FileText, Edit, Trash2, Eye, Download, Share } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function EpkManager() {
  const [selectedEpk, setSelectedEpk] = useState<any>(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: epks, isLoading } = useQuery({
    queryKey: ["/api/epks"],
    retry: false,
  });

  const deleteEpkMutation = useMutation({
    mutationFn: async (epkId: string) => {
      await apiRequest("DELETE", `/api/epks/${epkId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/epks"] });
      toast({
        title: "Success",
        description: "EPK deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete EPK",
        variant: "destructive",
      });
    },
  });

  const handleEditEpk = (epk: any) => {
    setSelectedEpk(epk);
    setShowBuilder(true);
  };

  const handleCreateNew = () => {
    setSelectedEpk(null);
    setShowBuilder(true);
  };

  const handleDeleteEpk = (epkId: string) => {
    if (confirm("Are you sure you want to delete this EPK? This action cannot be undone.")) {
      deleteEpkMutation.mutate(epkId);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/10 text-green-500';
      case 'draft':
        return 'bg-yellow-500/10 text-yellow-500';
      case 'archived':
        return 'bg-gray-500/10 text-gray-500';
      default:
        return 'bg-blue-500/10 text-blue-500';
    }
  };

  if (showBuilder) {
    return (
      <EpkBuilder 
        epk={selectedEpk} 
        onClose={() => {
          setShowBuilder(false);
          setSelectedEpk(null);
        }} 
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title="EPK Manager" 
          description="Create and manage your Electronic Press Kits"
          action={
            <Button 
              onClick={handleCreateNew}
              className="bg-primary-600 hover:bg-primary-700"
              data-testid="button-create-epk"
            >
              <Plus className="mr-2" size={16} />
              Create EPK
            </Button>
          }
        />

        <main className="flex-1 p-8 overflow-auto">
          {isLoading ? (
            <div className="text-white">Loading EPKs...</div>
          ) : !epks || epks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="text-slate-400" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No EPKs Yet</h3>
              <p className="text-slate-400 mb-6 max-w-md mx-auto">
                Create your first Electronic Press Kit to showcase your music, bio, photos, and videos to venues and industry professionals.
              </p>
              <Button 
                onClick={handleCreateNew}
                className="bg-primary-600 hover:bg-primary-700"
                data-testid="button-create-first-epk"
              >
                <Plus className="mr-2" size={16} />
                Create Your First EPK
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {epks.map((epk: any) => (
                <Card key={epk.id} className="bg-slate-800 border-slate-700" data-testid={`epk-card-${epk.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-white text-lg" data-testid={`text-epk-title-${epk.id}`}>
                          {epk.title}
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                          {epk.genre && (
                            <span className="text-sm" data-testid={`text-epk-genre-${epk.id}`}>{epk.genre}</span>
                          )}
                        </CardDescription>
                      </div>
                      <Badge className={getStatusColor(epk.status)} data-testid={`badge-epk-status-${epk.id}`}>
                        {epk.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {epk.shortBio && (
                      <p className="text-slate-300 text-sm mb-4 line-clamp-3" data-testid={`text-epk-bio-${epk.id}`}>
                        {epk.shortBio}
                      </p>
                    )}
                    
                    <div className="text-xs text-slate-500 mb-4">
                      Created: {new Date(epk.createdAt).toLocaleDateString()}
                      {epk.updatedAt !== epk.createdAt && (
                        <span> • Updated: {new Date(epk.updatedAt).toLocaleDateString()}</span>
                      )}
                    </div>

                    <Separator className="my-4 bg-slate-700" />

                    <div className="flex items-center justify-between">
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => handleEditEpk(epk)}
                          className="text-slate-300 hover:text-white"
                          data-testid={`button-edit-epk-${epk.id}`}
                        >
                          <Edit size={14} className="mr-1" />
                          Edit
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="text-slate-300 hover:text-white"
                          data-testid={`button-preview-epk-${epk.id}`}
                        >
                          <Eye size={14} className="mr-1" />
                          Preview
                        </Button>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="text-primary-400 hover:text-primary-300"
                          data-testid={`button-share-epk-${epk.id}`}
                        >
                          <Share size={14} />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="text-slate-400 hover:text-white"
                          data-testid={`button-download-epk-${epk.id}`}
                        >
                          <Download size={14} />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => handleDeleteEpk(epk.id)}
                          disabled={deleteEpkMutation.isPending}
                          className="text-red-400 hover:text-red-300"
                          data-testid={`button-delete-epk-${epk.id}`}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
