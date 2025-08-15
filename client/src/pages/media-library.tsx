import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Image, Music, Video, Upload, Search, Edit, Trash2, Download, Share, Eye, FolderOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

const mediaFileSchema = z.object({
  fileName: z.string().min(1, "File name is required"),
  fileUrl: z.string().url("Valid URL is required"),
  fileType: z.enum(["image", "audio", "video"]),
  description: z.string().optional(),
  isPublic: z.boolean().default(true),
});

type MediaFileFormData = z.infer<typeof mediaFileSchema>;

const fileTypeLabels: { [key: string]: string } = {
  image: "Photos",
  audio: "Music", 
  video: "Videos"
};

const fileTypeIcons: { [key: string]: any } = {
  image: Image,
  audio: Music,
  video: Video
};

export default function MediaLibrary() {
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: mediaFiles, isLoading } = useQuery({
    queryKey: ["/api/media"],
    retry: false,
  });

  const { data: epks } = useQuery({
    queryKey: ["/api/epks"],
    retry: false,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isValid }
  } = useForm<MediaFileFormData>({
    resolver: zodResolver(mediaFileSchema),
    defaultValues: {
      fileName: "",
      fileUrl: "",
      fileType: "image",
      description: "",
      isPublic: true,
    },
  });

  const uploadMediaMutation = useMutation({
    mutationFn: async (mediaData: MediaFileFormData) => {
      if (selectedFile) {
        return await apiRequest("PATCH", `/api/media/${selectedFile.id}`, mediaData);
      } else {
        return await apiRequest("POST", "/api/media", mediaData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media"] });
      toast({
        title: "Success",
        description: selectedFile ? "Media file updated successfully" : "Media file uploaded successfully",
      });
      setShowUploadDialog(false);
      setSelectedFile(null);
      reset();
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
        description: "Failed to upload media file",
        variant: "destructive",
      });
    },
  });

  const deleteMediaMutation = useMutation({
    mutationFn: async (mediaId: string) => {
      await apiRequest("DELETE", `/api/media/${mediaId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media"] });
      toast({
        title: "Success",
        description: "Media file deleted successfully",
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
        description: "Failed to delete media file",
        variant: "destructive",
      });
    },
  });

  const handleUpload = () => {
    setSelectedFile(null);
    reset();
    setShowUploadDialog(true);
  };

  const handleEditFile = (file: any) => {
    setSelectedFile(file);
    setValue("fileName", file.fileName || "");
    setValue("fileUrl", file.fileUrl || "");
    setValue("fileType", file.fileType || "image");
    setValue("description", file.description || "");
    setValue("isPublic", file.isPublic !== false);
    setShowUploadDialog(true);
  };

  const handleDeleteFile = (fileId: string) => {
    if (confirm("Are you sure you want to delete this media file? This action cannot be undone.")) {
      deleteMediaMutation.mutate(fileId);
    }
  };

  const onSubmit = (data: MediaFileFormData) => {
    uploadMediaMutation.mutate(data);
  };

  const getFileTypeColor = (type: string) => {
    const colorMap: { [key: string]: string } = {
      image: 'bg-blue-500/10 text-blue-500',
      audio: 'bg-green-500/10 text-green-500',
      video: 'bg-purple-500/10 text-purple-500',
    };
    return colorMap[type] || 'bg-gray-500/10 text-gray-500';
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Filter media files
  const filteredFiles = mediaFiles?.filter((file: any) => {
    const matchesSearch = file.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedType === "" || file.fileType === selectedType;
    
    const matchesTab = activeTab === "all" || file.fileType === activeTab;
    
    return matchesSearch && matchesType && matchesTab;
  }) || [];

  // Group files by type
  const filesByType = mediaFiles?.reduce((acc: any, file: any) => {
    if (!acc[file.fileType]) acc[file.fileType] = [];
    acc[file.fileType].push(file);
    return acc;
  }, {}) || {};

  const watchedValues = watch();

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title="Media Library" 
          description="Organize and manage your photos, music, and videos for EPKs"
          action={
            <Button 
              onClick={handleUpload}
              className="bg-primary-600 hover:bg-primary-700"
              data-testid="button-upload-media"
            >
              <Upload className="mr-2" size={16} />
              Upload Media
            </Button>
          }
        />

        <main className="flex-1 p-8 overflow-auto">
          {/* Search and Filters */}
          <Card className="bg-slate-800 border-slate-700 mb-8">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm text-slate-300 mb-2 block">Search Media</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                    <Input
                      placeholder="Search by filename or description..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-slate-700 border-slate-600 text-white"
                      data-testid="input-search-media"
                    />
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm text-slate-300 mb-2 block">Filter by Type</Label>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white" data-testid="select-type-filter">
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="">All Types</SelectItem>
                      <SelectItem value="image">Photos</SelectItem>
                      <SelectItem value="audio">Music</SelectItem>
                      <SelectItem value="video">Videos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button 
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedType("");
                    }}
                    variant="outline"
                    className="w-full border-slate-600 text-slate-300"
                    data-testid="button-clear-media-filters"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Media Content */}
          {isLoading ? (
            <div className="text-white text-center py-8">Loading media library...</div>
          ) : !mediaFiles || mediaFiles.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <FolderOpen className="text-slate-400" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No Media Files Yet</h3>
              <p className="text-slate-400 mb-6 max-w-md mx-auto">
                Start building your media library by uploading high-quality photos, music tracks, and videos for your EPKs.
              </p>
              <Button 
                onClick={handleUpload}
                className="bg-primary-600 hover:bg-primary-700"
                data-testid="button-upload-first-media"
              >
                <Upload className="mr-2" size={16} />
                Upload Your First File
              </Button>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="bg-slate-800 border border-slate-700">
                <TabsTrigger 
                  value="all" 
                  className="data-[state=active]:bg-primary-600"
                  data-testid="tab-all-media"
                >
                  All ({mediaFiles.length})
                </TabsTrigger>
                {Object.entries(filesByType).map(([type, typeFiles]: [string, any]) => {
                  const Icon = fileTypeIcons[type];
                  return (
                    <TabsTrigger 
                      key={type}
                      value={type} 
                      className="data-[state=active]:bg-primary-600"
                      data-testid={`tab-${type}`}
                    >
                      <Icon className="mr-2" size={16} />
                      {fileTypeLabels[type]} ({typeFiles.length})
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              <TabsContent value={activeTab}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-white" data-testid="text-media-count">
                    {filteredFiles.length} file{filteredFiles.length !== 1 ? 's' : ''} found
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredFiles.map((file: any) => {
                    const Icon = fileTypeIcons[file.fileType];
                    return (
                      <Card key={file.id} className="bg-slate-800 border-slate-700 group hover:border-slate-600 transition-colors" data-testid={`media-card-${file.id}`}>
                        <CardHeader className="pb-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <Icon className="text-slate-400" size={16} />
                                <Badge 
                                  className={getFileTypeColor(file.fileType)}
                                  data-testid={`badge-media-type-${file.id}`}
                                >
                                  {fileTypeLabels[file.fileType]}
                                </Badge>
                              </div>
                              <CardTitle className="text-white text-sm font-medium" data-testid={`text-media-filename-${file.id}`}>
                                {file.fileName}
                              </CardTitle>
                            </div>
                            <Badge 
                              variant={file.isPublic ? "default" : "outline"}
                              className={file.isPublic ? 'bg-green-500/10 text-green-500' : 'border-slate-600 text-slate-400'}
                              data-testid={`badge-media-visibility-${file.id}`}
                            >
                              {file.isPublic ? 'Public' : 'Private'}
                            </Badge>
                          </div>
                        </CardHeader>
                        
                        <CardContent className="space-y-4">
                          {/* File Preview/Thumbnail */}
                          <div className="aspect-video bg-slate-700 rounded-lg flex items-center justify-center">
                            {file.fileType === 'image' ? (
                              <img 
                                src={file.fileUrl} 
                                alt={file.fileName}
                                className="w-full h-full object-cover rounded-lg"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                }}
                                data-testid={`image-preview-${file.id}`}
                              />
                            ) : (
                              <Icon className="text-slate-400" size={32} />
                            )}
                            <div className="hidden flex items-center justify-center w-full h-full">
                              <Icon className="text-slate-400" size={32} />
                            </div>
                          </div>

                          {/* File Info */}
                          <div className="space-y-2">
                            {file.description && (
                              <p className="text-slate-400 text-sm line-clamp-2" data-testid={`text-media-description-${file.id}`}>
                                {file.description}
                              </p>
                            )}
                            
                            <div className="flex items-center justify-between text-xs text-slate-500">
                              <span data-testid={`text-media-size-${file.id}`}>
                                {formatFileSize(file.fileSize)}
                              </span>
                              <span data-testid={`text-media-date-${file.id}`}>
                                {new Date(file.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>

                          {/* Associated EPKs */}
                          {file.epkId && epks && (
                            <div>
                              <p className="text-xs text-slate-500 mb-1">Used in EPK:</p>
                              <Badge variant="outline" className="border-slate-600 text-slate-400 text-xs">
                                {epks.find((epk: any) => epk.id === file.epkId)?.title || 'Unknown EPK'}
                              </Badge>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex space-x-2">
                            <Button 
                              size="sm"
                              onClick={() => window.open(file.fileUrl, '_blank')}
                              className="flex-1 bg-primary-600 hover:bg-primary-700"
                              data-testid={`button-view-media-${file.id}`}
                            >
                              <Eye className="mr-1" size={12} />
                              View
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => handleEditFile(file)}
                              className="border-slate-600 text-slate-300"
                              data-testid={`button-edit-media-${file.id}`}
                            >
                              <Edit size={12} />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => window.open(file.fileUrl, '_blank')}
                              className="border-slate-600 text-slate-300"
                              data-testid={`button-download-media-${file.id}`}
                            >
                              <Download size={12} />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleDeleteFile(file.id)}
                              disabled={deleteMediaMutation.isPending}
                              className="border-red-600 text-red-400 hover:bg-red-600/10"
                              data-testid={`button-delete-media-${file.id}`}
                            >
                              <Trash2 size={12} />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>
            </Tabs>
          )}

          {/* Upload Dialog */}
          <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
            <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {selectedFile ? "Edit Media File" : "Upload Media File"}
                </DialogTitle>
                <DialogDescription className="text-slate-400">
                  {selectedFile ? "Update media file information" : "Add a new file to your media library"}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fileName" className="text-white">File Name *</Label>
                    <Input
                      id="fileName"
                      {...register("fileName")}
                      placeholder="concert-photo-1.jpg"
                      className="bg-slate-700 border-slate-600 text-white mt-2"
                      data-testid="input-media-filename"
                    />
                    {errors.fileName && (
                      <p className="text-red-400 text-sm mt-1" data-testid="error-media-filename">
                        {errors.fileName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="fileType" className="text-white">File Type *</Label>
                    <Select 
                      value={watchedValues.fileType} 
                      onValueChange={(value) => setValue("fileType", value as "image" | "audio" | "video")}
                    >
                      <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-2" data-testid="select-media-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        <SelectItem value="image">Photo/Image</SelectItem>
                        <SelectItem value="audio">Music/Audio</SelectItem>
                        <SelectItem value="video">Video</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.fileType && (
                      <p className="text-red-400 text-sm mt-1" data-testid="error-media-type">
                        {errors.fileType.message}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="fileUrl" className="text-white">File URL *</Label>
                    <Input
                      id="fileUrl"
                      type="url"
                      {...register("fileUrl")}
                      placeholder="https://example.com/path/to/file.jpg"
                      className="bg-slate-700 border-slate-600 text-white mt-2"
                      data-testid="input-media-url"
                    />
                    {errors.fileUrl && (
                      <p className="text-red-400 text-sm mt-1" data-testid="error-media-url">
                        {errors.fileUrl.message}
                      </p>
                    )}
                    <p className="text-slate-500 text-xs mt-1">
                      Upload your file to a cloud service and paste the public URL here
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="description" className="text-white">Description</Label>
                    <Textarea
                      id="description"
                      {...register("description")}
                      placeholder="Description of the file, usage context, or notes..."
                      className="bg-slate-700 border-slate-600 text-white mt-2 min-h-[100px]"
                      data-testid="textarea-media-description"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="isPublic"
                        {...register("isPublic")}
                        className="rounded border-slate-600 bg-slate-700"
                        data-testid="checkbox-media-public"
                      />
                      <Label htmlFor="isPublic" className="text-white">
                        Make this file public (visible in shared EPKs)
                      </Label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowUploadDialog(false)}
                    className="border-slate-600 text-slate-300"
                    data-testid="button-cancel-media"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={!isValid || uploadMediaMutation.isPending}
                    className="bg-primary-600 hover:bg-primary-700"
                    data-testid="button-save-media"
                  >
                    {uploadMediaMutation.isPending ? "Saving..." : selectedFile ? "Update File" : "Upload File"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}
