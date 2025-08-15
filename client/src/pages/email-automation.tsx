import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import TemplateEditor from "@/components/email/template-editor";
import { Plus, Mail, Send, Edit, Trash2, Copy, BarChart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function EmailAutomation() {
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [activeTab, setActiveTab] = useState("templates");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/email-templates"],
    retry: false,
  });

  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ["/api/email-campaigns"],
    retry: false,
  });

  const createTemplateMutation = useMutation({
    mutationFn: async (templateData: any) => {
      if (selectedTemplate) {
        return await apiRequest("PATCH", `/api/email-templates/${selectedTemplate.id}`, templateData);
      } else {
        return await apiRequest("POST", "/api/email-templates", templateData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/email-templates"] });
      toast({
        title: "Success",
        description: selectedTemplate ? "Template updated successfully" : "Template created successfully",
      });
      setShowEditor(false);
      setSelectedTemplate(null);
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
        description: "Failed to save template",
        variant: "destructive",
      });
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      await apiRequest("DELETE", `/api/email-templates/${templateId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/email-templates"] });
      toast({
        title: "Success",
        description: "Template deleted successfully",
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
        description: "Failed to delete template",
        variant: "destructive",
      });
    },
  });

  const handleCreateTemplate = () => {
    setSelectedTemplate(null);
    setShowEditor(true);
  };

  const handleEditTemplate = (template: any) => {
    setSelectedTemplate(template);
    setShowEditor(true);
  };

  const handleSaveTemplate = (templateData: any) => {
    createTemplateMutation.mutate(templateData);
  };

  const handleDeleteTemplate = (templateId: string) => {
    if (confirm("Are you sure you want to delete this template? This action cannot be undone.")) {
      deleteTemplateMutation.mutate(templateId);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-blue-500/10 text-blue-500';
      case 'delivered':
        return 'bg-green-500/10 text-green-500';
      case 'opened':
        return 'bg-purple-500/10 text-purple-500';
      case 'replied':
        return 'bg-green-600/10 text-green-600';
      case 'bounced':
        return 'bg-red-500/10 text-red-500';
      default:
        return 'bg-gray-500/10 text-gray-500';
    }
  };

  const getTypeLabel = (type: string) => {
    const typeMap: { [key: string]: string } = {
      venue_inquiry: "Venue Inquiry",
      press_outreach: "Press Outreach",
      booking_confirmation: "Booking Confirmation",
      collaboration: "Collaboration",
      follow_up: "Follow Up",
      thank_you: "Thank You",
    };
    return typeMap[type] || type;
  };

  if (showEditor) {
    return (
      <TemplateEditor 
        template={selectedTemplate}
        onSave={handleSaveTemplate}
        onCancel={() => {
          setShowEditor(false);
          setSelectedTemplate(null);
        }}
        isLoading={createTemplateMutation.isPending}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title="Email Automation" 
          description="Manage email templates and outreach campaigns"
          action={
            <Button 
              onClick={handleCreateTemplate}
              className="bg-primary-600 hover:bg-primary-700"
              data-testid="button-create-template"
            >
              <Plus className="mr-2" size={16} />
              Create Template
            </Button>
          }
        />

        <main className="flex-1 p-8 overflow-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-slate-800 border border-slate-700">
              <TabsTrigger 
                value="templates" 
                className="data-[state=active]:bg-primary-600"
                data-testid="tab-templates"
              >
                <Mail className="mr-2" size={16} />
                Templates
              </TabsTrigger>
              <TabsTrigger 
                value="campaigns" 
                className="data-[state=active]:bg-primary-600"
                data-testid="tab-campaigns"
              >
                <Send className="mr-2" size={16} />
                Campaigns
              </TabsTrigger>
              <TabsTrigger 
                value="analytics" 
                className="data-[state=active]:bg-primary-600"
                data-testid="tab-analytics"
              >
                <BarChart className="mr-2" size={16} />
                Analytics
              </TabsTrigger>
            </TabsList>

            {/* Templates Tab */}
            <TabsContent value="templates">
              {templatesLoading ? (
                <div className="text-white text-center py-8">Loading templates...</div>
              ) : !templates || templates.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Mail className="text-slate-400" size={32} />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">No Email Templates</h3>
                  <p className="text-slate-400 mb-6 max-w-md mx-auto">
                    Create your first email template to streamline your venue outreach and industry communication.
                  </p>
                  <Button 
                    onClick={handleCreateTemplate}
                    className="bg-primary-600 hover:bg-primary-700"
                    data-testid="button-create-first-template"
                  >
                    <Plus className="mr-2" size={16} />
                    Create Your First Template
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {templates.map((template: any) => (
                    <Card key={template.id} className="bg-slate-800 border-slate-700" data-testid={`template-card-${template.id}`}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-white text-lg" data-testid={`text-template-name-${template.id}`}>
                              {template.name}
                            </CardTitle>
                            <CardDescription className="text-slate-400">
                              <Badge 
                                variant="outline" 
                                className="border-slate-600 text-slate-300 mt-2"
                                data-testid={`badge-template-type-${template.id}`}
                              >
                                {getTypeLabel(template.templateType)}
                              </Badge>
                            </CardDescription>
                          </div>
                          <Badge 
                            className={template.isActive ? 'bg-green-500/10 text-green-500' : 'bg-gray-500/10 text-gray-500'}
                            data-testid={`badge-template-status-${template.id}`}
                          >
                            {template.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-sm text-slate-400">Subject:</p>
                          <p className="text-slate-300 text-sm font-medium" data-testid={`text-template-subject-${template.id}`}>
                            {template.subject}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-slate-400">Content Preview:</p>
                          <p className="text-slate-300 text-sm line-clamp-3" data-testid={`text-template-content-${template.id}`}>
                            {template.content.substring(0, 100)}...
                          </p>
                        </div>

                        <div className="text-xs text-slate-500">
                          Created: {new Date(template.createdAt).toLocaleDateString()}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => handleEditTemplate(template)}
                              className="text-slate-300 hover:text-white"
                              data-testid={`button-edit-template-${template.id}`}
                            >
                              <Edit size={14} className="mr-1" />
                              Edit
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-slate-300 hover:text-white"
                              data-testid={`button-duplicate-template-${template.id}`}
                            >
                              <Copy size={14} className="mr-1" />
                              Copy
                            </Button>
                          </div>
                          
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              className="bg-primary-600 hover:bg-primary-700"
                              data-testid={`button-use-template-${template.id}`}
                            >
                              <Send size={14} className="mr-1" />
                              Use
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleDeleteTemplate(template.id)}
                              disabled={deleteTemplateMutation.isPending}
                              className="text-red-400 hover:text-red-300"
                              data-testid={`button-delete-template-${template.id}`}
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
            </TabsContent>

            {/* Campaigns Tab */}
            <TabsContent value="campaigns">
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Email Campaigns</CardTitle>
                  <CardDescription className="text-slate-400">
                    Track your sent emails and campaign performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {campaignsLoading ? (
                    <div className="text-white text-center py-8">Loading campaigns...</div>
                  ) : !campaigns || campaigns.length === 0 ? (
                    <div className="text-center py-12">
                      <Send className="mx-auto h-16 w-16 text-slate-400 mb-4" />
                      <h3 className="text-lg font-semibold text-white mb-2">No Campaigns Yet</h3>
                      <p className="text-slate-400 mb-6">
                        Start sending emails using your templates to see campaign data here
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {campaigns.map((campaign: any) => (
                        <div key={campaign.id} className="p-4 bg-slate-700 rounded-lg" data-testid={`campaign-${campaign.id}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium text-white" data-testid={`text-campaign-subject-${campaign.id}`}>
                                {campaign.subject}
                              </h4>
                              <p className="text-sm text-slate-400" data-testid={`text-campaign-recipient-${campaign.id}`}>
                                To: {campaign.recipientEmail}
                              </p>
                              <p className="text-xs text-slate-500" data-testid={`text-campaign-sent-${campaign.id}`}>
                                Sent: {new Date(campaign.sentAt).toLocaleString()}
                              </p>
                            </div>
                            <div className="flex items-center space-x-3">
                              <Badge 
                                className={getStatusColor(campaign.status)}
                                data-testid={`badge-campaign-status-${campaign.id}`}
                              >
                                {campaign.status}
                              </Badge>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="text-slate-400"
                                data-testid={`button-view-campaign-${campaign.id}`}
                              >
                                View Details
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">Total Sent</p>
                        <p className="text-2xl font-bold text-white" data-testid="text-total-sent">
                          {campaigns?.length || 0}
                        </p>
                      </div>
                      <Send className="text-blue-500" size={20} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">Delivered</p>
                        <p className="text-2xl font-bold text-white" data-testid="text-total-delivered">
                          {campaigns?.filter((c: any) => c.status === 'delivered').length || 0}
                        </p>
                      </div>
                      <Mail className="text-green-500" size={20} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">Opened</p>
                        <p className="text-2xl font-bold text-white" data-testid="text-total-opened">
                          {campaigns?.filter((c: any) => c.status === 'opened').length || 0}
                        </p>
                      </div>
                      <div className="w-5 h-5 bg-purple-500 rounded"></div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">Replied</p>
                        <p className="text-2xl font-bold text-white" data-testid="text-total-replied">
                          {campaigns?.filter((c: any) => c.status === 'replied').length || 0}
                        </p>
                      </div>
                      <div className="w-5 h-5 bg-green-600 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-slate-800 border-slate-700 mt-6">
                <CardHeader>
                  <CardTitle className="text-white">Campaign Performance</CardTitle>
                  <CardDescription className="text-slate-400">
                    Detailed analytics for your email campaigns
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <BarChart className="mx-auto h-16 w-16 text-slate-400 mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">Analytics Coming Soon</h3>
                    <p className="text-slate-400">
                      Detailed performance metrics and charts will be available here
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
