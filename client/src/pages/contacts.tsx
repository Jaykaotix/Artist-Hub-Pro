import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Users, Search, Edit, Trash2, Mail, Phone, Building, UserCheck, Calendar, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required").optional().or(z.literal("")),
  phone: z.string().optional(),
  company: z.string().optional(),
  role: z.string().min(1, "Role is required"),
  notes: z.string().optional(),
  tags: z.string().optional(),
});

type ContactFormData = z.infer<typeof contactSchema>;

const contactRoles = [
  "venue_owner",
  "booking_agent", 
  "press",
  "promoter",
  "record_label",
  "artist",
  "manager",
  "publicist",
  "radio_dj",
  "blogger",
  "photographer",
  "sound_engineer",
  "other"
];

const roleLabels: { [key: string]: string } = {
  venue_owner: "Venue Owner",
  booking_agent: "Booking Agent",
  press: "Press/Media",
  promoter: "Promoter", 
  record_label: "Record Label",
  artist: "Artist/Musician",
  manager: "Manager",
  publicist: "Publicist",
  radio_dj: "Radio DJ",
  blogger: "Blogger/Influencer",
  photographer: "Photographer",
  sound_engineer: "Sound Engineer",
  other: "Other"
};

export default function Contacts() {
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: contacts, isLoading } = useQuery({
    queryKey: ["/api/contacts"],
    retry: false,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isValid }
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      role: "",
      notes: "",
      tags: "",
    },
  });

  const createContactMutation = useMutation({
    mutationFn: async (contactData: ContactFormData) => {
      const dataToSend = {
        ...contactData,
        tags: contactData.tags ? JSON.stringify(contactData.tags.split(',').map(tag => tag.trim())) : null,
      };

      if (selectedContact) {
        return await apiRequest("PATCH", `/api/contacts/${selectedContact.id}`, dataToSend);
      } else {
        return await apiRequest("POST", "/api/contacts", dataToSend);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
      toast({
        title: "Success",
        description: selectedContact ? "Contact updated successfully" : "Contact created successfully",
      });
      setShowContactDialog(false);
      setSelectedContact(null);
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
        description: "Failed to save contact",
        variant: "destructive",
      });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (contactId: string) => {
      await apiRequest("DELETE", `/api/contacts/${contactId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
      toast({
        title: "Success",
        description: "Contact deleted successfully",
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
        description: "Failed to delete contact",
        variant: "destructive",
      });
    },
  });

  const handleCreateContact = () => {
    setSelectedContact(null);
    reset();
    setShowContactDialog(true);
  };

  const handleEditContact = (contact: any) => {
    setSelectedContact(contact);
    setValue("name", contact.name || "");
    setValue("email", contact.email || "");
    setValue("phone", contact.phone || "");
    setValue("company", contact.company || "");
    setValue("role", contact.role || "");
    setValue("notes", contact.notes || "");
    setValue("tags", contact.tags ? JSON.parse(contact.tags).join(", ") : "");
    setShowContactDialog(true);
  };

  const handleDeleteContact = (contactId: string) => {
    if (confirm("Are you sure you want to delete this contact? This action cannot be undone.")) {
      deleteContactMutation.mutate(contactId);
    }
  };

  const onSubmit = (data: ContactFormData) => {
    createContactMutation.mutate(data);
  };

  const getRoleColor = (role: string) => {
    const colorMap: { [key: string]: string } = {
      venue_owner: 'bg-blue-500/10 text-blue-500',
      booking_agent: 'bg-green-500/10 text-green-500',
      press: 'bg-purple-500/10 text-purple-500',
      promoter: 'bg-yellow-500/10 text-yellow-500',
      record_label: 'bg-red-500/10 text-red-500',
      artist: 'bg-pink-500/10 text-pink-500',
      manager: 'bg-indigo-500/10 text-indigo-500',
      publicist: 'bg-orange-500/10 text-orange-500',
      radio_dj: 'bg-cyan-500/10 text-cyan-500',
      blogger: 'bg-emerald-500/10 text-emerald-500',
      photographer: 'bg-violet-500/10 text-violet-500',
      sound_engineer: 'bg-teal-500/10 text-teal-500',
      other: 'bg-gray-500/10 text-gray-500',
    };
    return colorMap[role] || 'bg-gray-500/10 text-gray-500';
  };

  // Filter contacts
  const filteredContacts = contacts?.filter((contact: any) => {
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.company?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = selectedRole === "" || contact.role === selectedRole;
    
    const matchesTab = activeTab === "all" || contact.role === activeTab;
    
    return matchesSearch && matchesRole && matchesTab;
  }) || [];

  // Group contacts by role for tabs
  const contactsByRole = contacts?.reduce((acc: any, contact: any) => {
    if (!acc[contact.role]) acc[contact.role] = [];
    acc[contact.role].push(contact);
    return acc;
  }, {}) || {};

  const watchedValues = watch();

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title="Contacts CRM" 
          description="Manage your industry relationships and professional network"
          action={
            <Button 
              onClick={handleCreateContact}
              className="bg-primary-600 hover:bg-primary-700"
              data-testid="button-create-contact"
            >
              <Plus className="mr-2" size={16} />
              Add Contact
            </Button>
          }
        />

        <main className="flex-1 p-8 overflow-auto">
          {/* Search and Filters */}
          <Card className="bg-slate-800 border-slate-700 mb-8">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm text-slate-300 mb-2 block">Search Contacts</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                    <Input
                      placeholder="Search by name, email, or company..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-slate-700 border-slate-600 text-white"
                      data-testid="input-search-contacts"
                    />
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm text-slate-300 mb-2 block">Filter by Role</Label>
                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white" data-testid="select-role-filter">
                      <SelectValue placeholder="All roles" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="">All Roles</SelectItem>
                      {contactRoles.map((role) => (
                        <SelectItem key={role} value={role}>
                          {roleLabels[role]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button 
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedRole("");
                    }}
                    variant="outline"
                    className="w-full border-slate-600 text-slate-300"
                    data-testid="button-clear-filters"
                  >
                    <Filter className="mr-2" size={16} />
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contacts Content */}
          {isLoading ? (
            <div className="text-white text-center py-8">Loading contacts...</div>
          ) : !contacts || contacts.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="text-slate-400" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No Contacts Yet</h3>
              <p className="text-slate-400 mb-6 max-w-md mx-auto">
                Start building your professional network by adding contacts from venues, press, promoters, and other industry professionals.
              </p>
              <Button 
                onClick={handleCreateContact}
                className="bg-primary-600 hover:bg-primary-700"
                data-testid="button-create-first-contact"
              >
                <Plus className="mr-2" size={16} />
                Add Your First Contact
              </Button>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="bg-slate-800 border border-slate-700">
                <TabsTrigger 
                  value="all" 
                  className="data-[state=active]:bg-primary-600"
                  data-testid="tab-all-contacts"
                >
                  All ({contacts.length})
                </TabsTrigger>
                {Object.entries(contactsByRole).map(([role, roleContacts]: [string, any]) => (
                  <TabsTrigger 
                    key={role}
                    value={role} 
                    className="data-[state=active]:bg-primary-600"
                    data-testid={`tab-${role}`}
                  >
                    {roleLabels[role]} ({roleContacts.length})
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={activeTab}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-white" data-testid="text-contacts-count">
                    {filteredContacts.length} contact{filteredContacts.length !== 1 ? 's' : ''} found
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredContacts.map((contact: any) => (
                    <Card key={contact.id} className="bg-slate-800 border-slate-700" data-testid={`contact-card-${contact.id}`}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-white text-lg" data-testid={`text-contact-name-${contact.id}`}>
                              {contact.name}
                            </CardTitle>
                            {contact.company && (
                              <CardDescription className="text-slate-400 flex items-center mt-1">
                                <Building className="mr-1" size={14} />
                                <span data-testid={`text-contact-company-${contact.id}`}>{contact.company}</span>
                              </CardDescription>
                            )}
                          </div>
                          <Badge 
                            className={getRoleColor(contact.role)}
                            data-testid={`badge-contact-role-${contact.id}`}
                          >
                            {roleLabels[contact.role]}
                          </Badge>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        {/* Contact Information */}
                        <div className="space-y-2">
                          {contact.email && (
                            <div className="flex items-center text-slate-300 text-sm">
                              <Mail className="mr-2" size={14} />
                              <span data-testid={`text-contact-email-${contact.id}`}>{contact.email}</span>
                            </div>
                          )}
                          {contact.phone && (
                            <div className="flex items-center text-slate-300 text-sm">
                              <Phone className="mr-2" size={14} />
                              <span data-testid={`text-contact-phone-${contact.id}`}>{contact.phone}</span>
                            </div>
                          )}
                        </div>

                        {/* Tags */}
                        {contact.tags && (
                          <div>
                            <div className="flex flex-wrap gap-1">
                              {JSON.parse(contact.tags).slice(0, 3).map((tag: string, index: number) => (
                                <Badge 
                                  key={index} 
                                  variant="outline" 
                                  className="border-slate-600 text-slate-300 text-xs"
                                  data-testid={`badge-contact-tag-${contact.id}-${index}`}
                                >
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Notes Preview */}
                        {contact.notes && (
                          <p className="text-slate-400 text-sm line-clamp-2" data-testid={`text-contact-notes-${contact.id}`}>
                            {contact.notes}
                          </p>
                        )}

                        {/* Last Contact */}
                        {contact.lastContactDate && (
                          <div className="flex items-center text-slate-500 text-xs">
                            <Calendar className="mr-1" size={12} />
                            <span data-testid={`text-contact-last-contact-${contact.id}`}>
                              Last contact: {new Date(contact.lastContactDate).toLocaleDateString()}
                            </span>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex space-x-2 pt-2">
                          <Button 
                            size="sm"
                            onClick={() => contact.email && window.open(`mailto:${contact.email}`)}
                            disabled={!contact.email}
                            className="flex-1 bg-primary-600 hover:bg-primary-700"
                            data-testid={`button-email-contact-${contact.id}`}
                          >
                            <Mail className="mr-2" size={14} />
                            Email
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => handleEditContact(contact)}
                            className="border-slate-600 text-slate-300"
                            data-testid={`button-edit-contact-${contact.id}`}
                          >
                            <Edit size={14} />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleDeleteContact(contact.id)}
                            disabled={deleteContactMutation.isPending}
                            className="border-red-600 text-red-400 hover:bg-red-600/10"
                            data-testid={`button-delete-contact-${contact.id}`}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          )}

          {/* Contact Dialog */}
          <Dialog open={showContactDialog} onOpenChange={setShowContactDialog}>
            <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {selectedContact ? "Edit Contact" : "Add New Contact"}
                </DialogTitle>
                <DialogDescription className="text-slate-400">
                  {selectedContact ? "Update contact information" : "Add a new professional contact to your network"}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name" className="text-white">Full Name *</Label>
                    <Input
                      id="name"
                      {...register("name")}
                      placeholder="John Smith"
                      className="bg-slate-700 border-slate-600 text-white mt-2"
                      data-testid="input-contact-name"
                    />
                    {errors.name && (
                      <p className="text-red-400 text-sm mt-1" data-testid="error-contact-name">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="email" className="text-white">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      {...register("email")}
                      placeholder="john@venue.com"
                      className="bg-slate-700 border-slate-600 text-white mt-2"
                      data-testid="input-contact-email"
                    />
                    {errors.email && (
                      <p className="text-red-400 text-sm mt-1" data-testid="error-contact-email">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="phone" className="text-white">Phone Number</Label>
                    <Input
                      id="phone"
                      {...register("phone")}
                      placeholder="(555) 123-4567"
                      className="bg-slate-700 border-slate-600 text-white mt-2"
                      data-testid="input-contact-phone"
                    />
                  </div>

                  <div>
                    <Label htmlFor="company" className="text-white">Company/Venue</Label>
                    <Input
                      id="company"
                      {...register("company")}
                      placeholder="The Blue Note"
                      className="bg-slate-700 border-slate-600 text-white mt-2"
                      data-testid="input-contact-company"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="role" className="text-white">Role/Position *</Label>
                    <Select 
                      value={watchedValues.role} 
                      onValueChange={(value) => setValue("role", value)}
                    >
                      <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-2" data-testid="select-contact-role">
                        <SelectValue placeholder="Select contact role" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        {contactRoles.map((role) => (
                          <SelectItem key={role} value={role}>
                            {roleLabels[role]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.role && (
                      <p className="text-red-400 text-sm mt-1" data-testid="error-contact-role">
                        {errors.role.message}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="tags" className="text-white">Tags</Label>
                    <Input
                      id="tags"
                      {...register("tags")}
                      placeholder="indie rock, new york, festival (comma-separated)"
                      className="bg-slate-700 border-slate-600 text-white mt-2"
                      data-testid="input-contact-tags"
                    />
                    <p className="text-slate-500 text-xs mt-1">Separate multiple tags with commas</p>
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="notes" className="text-white">Notes</Label>
                    <Textarea
                      id="notes"
                      {...register("notes")}
                      placeholder="Additional notes about this contact..."
                      className="bg-slate-700 border-slate-600 text-white mt-2 min-h-[100px]"
                      data-testid="textarea-contact-notes"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowContactDialog(false)}
                    className="border-slate-600 text-slate-300"
                    data-testid="button-cancel-contact"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={!isValid || createContactMutation.isPending}
                    className="bg-primary-600 hover:bg-primary-700"
                    data-testid="button-save-contact"
                  >
                    {createContactMutation.isPending ? "Saving..." : selectedContact ? "Update Contact" : "Add Contact"}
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
