import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Music, FileText, Calendar, Mail, BarChart, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-secondary-600 opacity-10"></div>
        <div className="relative container mx-auto px-6 py-20">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                <Music className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-5xl font-bold text-white">ArtistHub Pro</h1>
            </div>
            <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
              The complete virtual music manager platform that automates EPK creation, venue outreach, 
              booking management, and promotional tasks for independent artists.
            </p>
            <Button 
              size="lg" 
              className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 text-lg"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-login"
            >
              Get Started - Sign In
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">Everything You Need to Manage Your Music Career</h2>
          <p className="text-slate-400 text-lg">Professional tools designed specifically for independent artists</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 bg-primary-500/10 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-primary-500" />
              </div>
              <CardTitle className="text-white">EPK Generator</CardTitle>
              <CardDescription className="text-slate-400">
                Create professional Electronic Press Kits with bio, music, photos, and videos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-300 space-y-2">
                <li>• Professional bio templates</li>
                <li>• High-quality media management</li>
                <li>• Streaming platform integration</li>
                <li>• One-click sharing</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <CardTitle className="text-white">Venue Database</CardTitle>
              <CardDescription className="text-slate-400">
                Searchable database of venues with contact information and booking requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-300 space-y-2">
                <li>• Thousands of venues nationwide</li>
                <li>• Contact details & booking info</li>
                <li>• Advanced search filters</li>
                <li>• Venue performance tracking</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mb-4">
                <Mail className="w-6 h-6 text-green-500" />
              </div>
              <CardTitle className="text-white">Email Automation</CardTitle>
              <CardDescription className="text-slate-400">
                Automated email templates for venue outreach and booking inquiries
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-300 space-y-2">
                <li>• Professional email templates</li>
                <li>• Automated follow-up sequences</li>
                <li>• Response tracking</li>
                <li>• Personalization tools</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-purple-500" />
              </div>
              <CardTitle className="text-white">Booking Calendar</CardTitle>
              <CardDescription className="text-slate-400">
                Show scheduling and availability management with calendar integration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-300 space-y-2">
                <li>• Interactive booking calendar</li>
                <li>• Google Calendar sync</li>
                <li>• Show status tracking</li>
                <li>• Availability management</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center mb-4">
                <BarChart className="w-6 h-6 text-yellow-500" />
              </div>
              <CardTitle className="text-white">Analytics Dashboard</CardTitle>
              <CardDescription className="text-slate-400">
                Social media analytics and streaming platform performance tracking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-300 space-y-2">
                <li>• Spotify & Apple Music stats</li>
                <li>• Social media growth tracking</li>
                <li>• Revenue analytics</li>
                <li>• Performance insights</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-orange-500" />
              </div>
              <CardTitle className="text-white">Industry CRM</CardTitle>
              <CardDescription className="text-slate-400">
                Contact relationship management for industry professionals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-300 space-y-2">
                <li>• Press & media contacts</li>
                <li>• Promoter relationships</li>
                <li>• Communication history</li>
                <li>• Follow-up reminders</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-slate-800 border-t border-slate-700">
        <div className="container mx-auto px-6 py-16 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Take Your Music Career to the Next Level?</h2>
          <p className="text-slate-400 text-lg mb-8">Join thousands of artists who are already using ArtistHub Pro to manage their careers</p>
          <Button 
            size="lg" 
            className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 text-lg"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-cta-login"
          >
            Start Your Music Journey
          </Button>
        </div>
      </div>
    </div>
  );
}
