import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, X, Eye, Send } from "lucide-react";

const templateSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  subject: z.string().min(1, "Subject is required"),
  content: z.string().min(10, "Content must be at least 10 characters"),
  templateType: z.string().min(1, "Template type is required"),
});

type TemplateFormData = z.infer<typeof templateSchema>;

interface TemplateEditorProps {
  template?: any;
  onSave: (data: TemplateFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const templateTypes = [
  { value: "venue_inquiry", label: "Venue Booking Inquiry" },
  { value: "press_outreach", label: "Press & Media Outreach" },
  { value: "booking_confirmation", label: "Booking Confirmation" },
  { value: "collaboration", label: "Artist Collaboration" },
  { value: "follow_up", label: "Follow-up Email" },
  { value: "thank_you", label: "Thank You Note" },
];

const variables = [
  { name: "{{artist_name}}", description: "Your artist/band name" },
  { name: "{{venue_name}}", description: "Venue name" },
  { name: "{{contact_name}}", description: "Contact person's name" },
  { name: "{{date}}", description: "Current date" },
  { name: "{{epk_link}}", description: "Link to your EPK" },
  { name: "{{website}}", description: "Your website URL" },
  { name: "{{phone}}", description: "Your phone number" },
  { name: "{{email}}", description: "Your email address" },
];

export default function TemplateEditor({ template, onSave, onCancel, isLoading }: TemplateEditorProps) {
  const [showPreview, setShowPreview] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid }
  } = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: template?.name || "",
      subject: template?.subject || "",
      content: template?.content || "",
      templateType: template?.templateType || "",
    },
  });

  const watchedValues = watch();

  const insertVariable = (variable: string) => {
    const currentContent = watchedValues.content || "";
    setValue("content", currentContent + variable);
  };

  const getPreviewContent = (content: string) => {
    return content
      .replace(/\{\{artist_name\}\}/g, "Alex Rivers")
      .replace(/\{\{venue_name\}\}/g, "The Blue Note")
      .replace(/\{\{contact_name\}\}/g, "Sarah Johnson")
      .replace(/\{\{date\}\}/g, new Date().toLocaleDateString())
      .replace(/\{\{epk_link\}\}/g, "https://artisthubpro.com/epk/alex-rivers")
      .replace(/\{\{website\}\}/g, "https://alexriversmusic.com")
      .replace(/\{\{phone\}\}/g, "(555) 123-4567")
      .replace(/\{\{email\}\}/g, "booking@alexriversmusic.com");
  };

  return (
    <div className="space-y-6" data-testid="template-editor">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">
            {template ? "Edit Template" : "Create New Template"}
          </h3>
          <p className="text-slate-400 text-sm">
            Create professional email templates for venue outreach and industry communication
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={() => setShowPreview(!showPreview)}
            className="border-slate-600 text-slate-300"
            data-testid="button-toggle-preview"
          >
            <Eye className="mr-2" size={16} />
            {showPreview ? "Hide Preview" : "Show Preview"}
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            className="border-slate-600 text-slate-300"
            data-testid="button-cancel-template"
          >
            <X className="mr-2" size={16} />
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSave)}
            disabled={!isValid || isLoading}
            className="bg-primary-600 hover:bg-primary-700"
            data-testid="button-save-template"
          >
            <Save className="mr-2" size={16} />
            {isLoading ? "Saving..." : "Save Template"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Template Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Template Details</CardTitle>
              <CardDescription className="text-slate-400">
                Basic information about your email template
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-white">Template Name *</Label>
                <Input
                  id="name"
                  {...register("name")}
                  placeholder="e.g., Venue Booking Inquiry - Rock Venues"
                  className="bg-slate-700 border-slate-600 text-white mt-2"
                  data-testid="input-template-name"
                />
                {errors.name && (
                  <p className="text-red-400 text-sm mt-1" data-testid="error-template-name">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="templateType" className="text-white">Template Type *</Label>
                <Select 
                  value={watchedValues.templateType} 
                  onValueChange={(value) => setValue("templateType", value)}
                >
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-2" data-testid="select-template-type">
                    <SelectValue placeholder="Select template type" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600">
                    {templateTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.templateType && (
                  <p className="text-red-400 text-sm mt-1" data-testid="error-template-type">
                    {errors.templateType.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="subject" className="text-white">Email Subject *</Label>
                <Input
                  id="subject"
                  {...register("subject")}
                  placeholder="e.g., Booking Inquiry - {{artist_name}} at {{venue_name}}"
                  className="bg-slate-700 border-slate-600 text-white mt-2"
                  data-testid="input-template-subject"
                />
                {errors.subject && (
                  <p className="text-red-400 text-sm mt-1" data-testid="error-template-subject">
                    {errors.subject.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Email Content</CardTitle>
              <CardDescription className="text-slate-400">
                Write your email content using variables for personalization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="content" className="text-white">Email Body *</Label>
                <Textarea
                  id="content"
                  {...register("content")}
                  placeholder="Hello {{contact_name}},&#10;&#10;I hope this email finds you well. I am {{artist_name}}, a {{genre}} artist based in {{location}}..."
                  className="bg-slate-700 border-slate-600 text-white mt-2 min-h-[300px] font-mono text-sm"
                  data-testid="textarea-template-content"
                />
                {errors.content && (
                  <p className="text-red-400 text-sm mt-1" data-testid="error-template-content">
                    {errors.content.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Variables */}
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-sm">Available Variables</CardTitle>
              <CardDescription className="text-slate-400 text-xs">
                Click to insert into your template
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {variables.map((variable) => (
                  <div key={variable.name} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => insertVariable(variable.name)}
                      className="w-full text-left p-2 bg-slate-700 hover:bg-slate-600 rounded text-xs text-primary-400 font-mono transition-colors"
                      data-testid={`button-variable-${variable.name.replace(/[{}]/g, '')}`}
                    >
                      {variable.name}
                    </button>
                    <p className="text-xs text-slate-500 px-2">{variable.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Template Tips */}
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-sm">Email Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-xs text-slate-300 space-y-2">
                <li>• Keep subject lines under 50 characters</li>
                <li>• Personalize with contact name and venue</li>
                <li>• Include your EPK link</li>
                <li>• Be concise and professional</li>
                <li>• Always include contact information</li>
                <li>• Follow up within 1-2 weeks</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Preview */}
      {showPreview && (
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Email Preview</CardTitle>
            <CardDescription className="text-slate-400">
              Preview how your email will look with sample data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-white rounded-lg p-6 text-black">
              <div className="border-b pb-4 mb-4">
                <p className="text-sm text-gray-600">Subject:</p>
                <p className="font-medium" data-testid="preview-subject">
                  {getPreviewContent(watchedValues.subject || "")}
                </p>
              </div>
              <div className="whitespace-pre-line" data-testid="preview-content">
                {getPreviewContent(watchedValues.content || "")}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
