import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { ArrowLeft, Save, Eye, Upload, Music, Image, Video, FileText } from "lucide-react";

const epkSchema = z.object({
  title: z.string().min(1, "Title is required"),
  shortBio: z.string().min(50, "Short bio should be at least 50 characters"),
  longBio: z.string().min(200, "Long bio should be at least 200 characters"),
  genre: z.string().min(1, "Genre is required"),
  influences: z.string().optional(),
  achievements: z.string().optional(),
  upcomingReleases: z.string().optional(),
  technicalRequirements: z.string().optional(),
  status: z.enum(["draft", "active", "archived"]).default("draft"),
});

type EpkFormData = z.infer<typeof epkSchema>;

interface EpkBuilderProps {
  epk?: any;
  onClose: () => void;
}

const musicGenres = [
  "Rock", "Pop", "Hip Hop", "R&B", "Country", "Jazz", "Blues", "Folk", "Electronic", 
  "Classical", "Reggae", "Punk", "Metal", "Alternative", "Indie", "Soul", "Funk", 
  "House", "Techno", "Dubstep", "Ambient", "World", "Latin", "Gospel", "Other"
];

export default function EpkBuilder({ epk, onClose }: EpkBuilderProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid }
  } = useForm<EpkFormData>({
    resolver: zodResolver(epkSchema),
    defaultValues: {
      title: epk?.title || "",
      shortBio: epk?.shortBio || "",
      longBio: epk?.longBio || "",
      genre: epk?.genre || "",
      influences: epk?.influences || "",
      achievements: epk?.achievements || "",
      upcomingReleases: epk?.upcomingReleases || "",
      technicalRequirements: epk?.technicalRequirements || "",
      status: epk?.status || "draft",
    },
  });

  const createEpkMutation = useMutation({
    mutationFn: async (data: EpkFormData) => {
      if (epk) {
        return await apiRequest("PATCH", `/api/epks/${epk.id}`, data);
      } else {
        return await apiRequest("POST", "/api/epks", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/epks"] });
      toast({
        title: "Success",
        description: epk ? "EPK updated successfully" : "EPK created successfully",
      });
      onClose();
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
        description: epk ? "Failed to update EPK" : "Failed to create EPK",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EpkFormData) => {
    createEpkMutation.mutate(data);
  };

  const steps = [
    { number: 1, title: "Basic Info", description: "Title, genre, and bio" },
    { number: 2, title: "Content", description: "Detailed information" },
    { number: 3, title: "Media", description: "Photos, music, videos" },
    { number: 4, title: "Review", description: "Final review and publish" },
  ];

  const watchedValues = watch();

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title={epk ? "Edit EPK" : "Create EPK"} 
          description="Build your professional Electronic Press Kit"
          action={
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                onClick={onClose}
                className="border-slate-600 text-slate-300"
                data-testid="button-close-epk-builder"
              >
                <ArrowLeft className="mr-2" size={16} />
                Back
              </Button>
              <Button 
                onClick={handleSubmit(onSubmit)}
                disabled={createEpkMutation.isPending}
                className="bg-primary-600 hover:bg-primary-700"
                data-testid="button-save-epk"
              >
                <Save className="mr-2" size={16} />
                {createEpkMutation.isPending ? "Saving..." : "Save EPK"}
              </Button>
            </div>
          }
        />

        <main className="flex-1 p-8 overflow-auto">
          <div className="max-w-4xl mx-auto">
            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                {steps.map((step) => (
                  <div key={step.number} className="flex items-center" data-testid={`step-${step.number}`}>
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full font-medium ${
                      currentStep >= step.number 
                        ? 'bg-primary-600 text-white' 
                        : 'bg-slate-700 text-slate-400'
                    }`}>
                      {step.number}
                    </div>
                    <div className="ml-3">
                      <p className={`font-medium ${
                        currentStep >= step.number ? 'text-white' : 'text-slate-400'
                      }`}>
                        {step.title}
                      </p>
                      <p className="text-xs text-slate-500">{step.description}</p>
                    </div>
                    {step.number < steps.length && (
                      <div className={`flex-1 h-0.5 mx-4 ${
                        currentStep > step.number ? 'bg-primary-600' : 'bg-slate-700'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* Step 1: Basic Info */}
              {currentStep === 1 && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Basic Information</CardTitle>
                    <CardDescription className="text-slate-400">
                      Essential details about your EPK
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <Label htmlFor="title" className="text-white">EPK Title *</Label>
                      <Input
                        id="title"
                        {...register("title")}
                        placeholder="e.g., Alex Rivers - Press Kit 2025"
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="input-epk-title"
                      />
                      {errors.title && (
                        <p className="text-red-400 text-sm mt-1" data-testid="error-title">
                          {errors.title.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="genre" className="text-white">Genre *</Label>
                      <Select 
                        value={watchedValues.genre} 
                        onValueChange={(value) => setValue("genre", value)}
                      >
                        <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-2" data-testid="select-genre">
                          <SelectValue placeholder="Select your primary genre" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-700 border-slate-600">
                          {musicGenres.map((genre) => (
                            <SelectItem key={genre} value={genre}>
                              {genre}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.genre && (
                        <p className="text-red-400 text-sm mt-1" data-testid="error-genre">
                          {errors.genre.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="shortBio" className="text-white">Short Bio (50-100 words) *</Label>
                      <Textarea
                        id="shortBio"
                        {...register("shortBio")}
                        placeholder="Brief description for quick overviews and social media..."
                        className="bg-slate-700 border-slate-600 text-white mt-2 min-h-[100px]"
                        data-testid="textarea-short-bio"
                      />
                      <div className="flex justify-between mt-1">
                        {errors.shortBio && (
                          <p className="text-red-400 text-sm" data-testid="error-short-bio">
                            {errors.shortBio.message}
                          </p>
                        )}
                        <p className="text-slate-500 text-sm" data-testid="short-bio-count">
                          {watchedValues.shortBio?.length || 0} characters
                        </p>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="longBio" className="text-white">Long Bio (200+ words) *</Label>
                      <Textarea
                        id="longBio"
                        {...register("longBio")}
                        placeholder="Detailed artist biography including background, musical journey, influences, achievements..."
                        className="bg-slate-700 border-slate-600 text-white mt-2 min-h-[200px]"
                        data-testid="textarea-long-bio"
                      />
                      <div className="flex justify-between mt-1">
                        {errors.longBio && (
                          <p className="text-red-400 text-sm" data-testid="error-long-bio">
                            {errors.longBio.message}
                          </p>
                        )}
                        <p className="text-slate-500 text-sm" data-testid="long-bio-count">
                          {watchedValues.longBio?.length || 0} characters
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Content */}
              {currentStep === 2 && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Additional Content</CardTitle>
                    <CardDescription className="text-slate-400">
                      Enhanced information to make your EPK stand out
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <Label htmlFor="influences" className="text-white">Musical Influences</Label>
                      <Textarea
                        id="influences"
                        {...register("influences")}
                        placeholder="List your musical influences and inspirations..."
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="textarea-influences"
                      />
                    </div>

                    <div>
                      <Label htmlFor="achievements" className="text-white">Career Achievements</Label>
                      <Textarea
                        id="achievements"
                        {...register("achievements")}
                        placeholder="Awards, recognition, notable performances, press mentions..."
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="textarea-achievements"
                      />
                    </div>

                    <div>
                      <Label htmlFor="upcomingReleases" className="text-white">Upcoming Releases</Label>
                      <Textarea
                        id="upcomingReleases"
                        {...register("upcomingReleases")}
                        placeholder="Information about upcoming albums, singles, tours..."
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="textarea-upcoming-releases"
                      />
                    </div>

                    <div>
                      <Label htmlFor="technicalRequirements" className="text-white">Technical Requirements</Label>
                      <Textarea
                        id="technicalRequirements"
                        {...register("technicalRequirements")}
                        placeholder="Sound equipment, stage setup, lighting requirements for live performances..."
                        className="bg-slate-700 border-slate-600 text-white mt-2"
                        data-testid="textarea-technical-requirements"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Media */}
              {currentStep === 3 && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Media Assets</CardTitle>
                    <CardDescription className="text-slate-400">
                      Upload high-quality photos, music, and videos
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Media Upload Sections */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center p-6 border-2 border-dashed border-slate-600 rounded-lg">
                        <Image className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                        <h4 className="font-medium text-white mb-2">Photos</h4>
                        <p className="text-sm text-slate-400 mb-4">
                          High-resolution images for press and promotional use
                        </p>
                        <Button 
                          type="button" 
                          variant="outline" 
                          className="border-slate-600 text-slate-300"
                          data-testid="button-upload-photos"
                        >
                          <Upload className="mr-2" size={16} />
                          Upload Photos
                        </Button>
                      </div>

                      <div className="text-center p-6 border-2 border-dashed border-slate-600 rounded-lg">
                        <Music className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                        <h4 className="font-medium text-white mb-2">Music</h4>
                        <p className="text-sm text-slate-400 mb-4">
                          3-5 best tracks that showcase your sound
                        </p>
                        <Button 
                          type="button" 
                          variant="outline" 
                          className="border-slate-600 text-slate-300"
                          data-testid="button-upload-music"
                        >
                          <Upload className="mr-2" size={16} />
                          Upload Music
                        </Button>
                      </div>

                      <div className="text-center p-6 border-2 border-dashed border-slate-600 rounded-lg">
                        <Video className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                        <h4 className="font-medium text-white mb-2">Videos</h4>
                        <p className="text-sm text-slate-400 mb-4">
                          Live performances, music videos, promotional content
                        </p>
                        <Button 
                          type="button" 
                          variant="outline" 
                          className="border-slate-600 text-slate-300"
                          data-testid="button-upload-videos"
                        >
                          <Upload className="mr-2" size={16} />
                          Upload Videos
                        </Button>
                      </div>
                    </div>

                    <div className="bg-slate-700 rounded-lg p-4">
                      <h5 className="font-medium text-white mb-2">Media Guidelines</h5>
                      <ul className="text-sm text-slate-300 space-y-1">
                        <li>• Photos: Minimum 300 DPI, various orientations</li>
                        <li>• Music: High-quality MP3 or WAV files</li>
                        <li>• Videos: HD quality, performance footage preferred</li>
                        <li>• Keep file sizes under 50MB for fast loading</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 4: Review */}
              {currentStep === 4 && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Review & Publish</CardTitle>
                    <CardDescription className="text-slate-400">
                      Review your EPK and set its status
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <Label htmlFor="status" className="text-white">EPK Status</Label>
                      <Select 
                        value={watchedValues.status} 
                        onValueChange={(value) => setValue("status", value as "draft" | "active" | "archived")}
                      >
                        <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-2" data-testid="select-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-700 border-slate-600">
                          <SelectItem value="draft">Draft - Work in progress</SelectItem>
                          <SelectItem value="active">Active - Ready to share</SelectItem>
                          <SelectItem value="archived">Archived - Not currently in use</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* EPK Preview */}
                    <div className="bg-slate-700 rounded-lg p-6">
                      <h5 className="font-medium text-white mb-4">EPK Preview</h5>
                      <div className="space-y-4">
                        <div>
                          <h6 className="text-sm font-medium text-slate-300">Title</h6>
                          <p className="text-white" data-testid="preview-title">{watchedValues.title || "Not set"}</p>
                        </div>
                        <div>
                          <h6 className="text-sm font-medium text-slate-300">Genre</h6>
                          <Badge className="bg-primary-600 text-white" data-testid="preview-genre">
                            {watchedValues.genre || "Not set"}
                          </Badge>
                        </div>
                        <div>
                          <h6 className="text-sm font-medium text-slate-300">Short Bio</h6>
                          <p className="text-slate-300 text-sm" data-testid="preview-short-bio">
                            {watchedValues.shortBio || "Not set"}
                          </p>
                        </div>
                        <div>
                          <h6 className="text-sm font-medium text-slate-300">Status</h6>
                          <Badge 
                            className={
                              watchedValues.status === 'active' ? 'bg-green-600' :
                              watchedValues.status === 'draft' ? 'bg-yellow-600' : 'bg-gray-600'
                            }
                            data-testid="preview-status"
                          >
                            {watchedValues.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                  disabled={currentStep === 1}
                  className="border-slate-600 text-slate-300"
                  data-testid="button-previous-step"
                >
                  Previous
                </Button>
                
                {currentStep < 4 ? (
                  <Button
                    type="button"
                    onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
                    className="bg-primary-600 hover:bg-primary-700"
                    data-testid="button-next-step"
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={!isValid || createEpkMutation.isPending}
                    className="bg-primary-600 hover:bg-primary-700"
                    data-testid="button-submit-epk"
                  >
                    {createEpkMutation.isPending ? "Saving..." : "Save EPK"}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
