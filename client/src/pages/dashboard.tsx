import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Plus, Play, Calendar, Users, DollarSign, ArrowUp, Check, Inbox, ChartLine, Upload, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  const { data: epks, isLoading: epksLoading } = useQuery({
    queryKey: ["/api/epks"],
    retry: false,
  });

  const { data: upcomingBookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ["/api/bookings", "upcoming"],
    retry: false,
  });

  const { data: venues, isLoading: venuesLoading } = useQuery({
    queryKey: ["/api/venues"],
    retry: false,
  });

  const { data: streamingStats, isLoading: streamingLoading } = useQuery({
    queryKey: ["/api/analytics", "streaming"],
    retry: false,
  });

  const { data: socialStats, isLoading: socialLoading } = useQuery({
    queryKey: ["/api/analytics", "social"],
    retry: false,
  });

  // Calculate stats from real data
  const totalStreams = streamingStats?.reduce((sum: number, stat: any) => sum + (stat.streams || 0), 0) || 0;
  const totalFollowers = socialStats?.reduce((sum: number, stat: any) => sum + (stat.followers || 0), 0) || 0;
  const upcomingShowsCount = upcomingBookings?.length || 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title="Dashboard" 
          description="Welcome back! Here's your music career overview." 
        />

        <main className="flex-1 p-8 space-y-8 overflow-auto">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-slate-800 border-slate-700" data-testid="card-total-streams">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Total Streams</p>
                    <p className="text-2xl font-bold text-white" data-testid="text-total-streams">
                      {totalStreams > 0 ? `${(totalStreams / 1000).toFixed(1)}K` : '0'}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                    <Play className="text-green-500" size={20} />
                  </div>
                </div>
                {streamingLoading ? (
                  <div className="text-slate-400 text-sm mt-4">Loading...</div>
                ) : totalStreams > 0 ? (
                  <div className="flex items-center mt-4 text-sm">
                    <ArrowUp className="text-green-500 mr-1" size={12} />
                    <span className="text-green-500 font-medium">Growing</span>
                    <span className="text-slate-400 ml-2">across platforms</span>
                  </div>
                ) : (
                  <div className="text-slate-400 text-sm mt-4">Connect streaming platforms</div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700" data-testid="card-upcoming-shows">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Upcoming Shows</p>
                    <p className="text-2xl font-bold text-white" data-testid="text-upcoming-shows">
                      {upcomingShowsCount}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                    <Calendar className="text-blue-500" size={20} />
                  </div>
                </div>
                {bookingsLoading ? (
                  <div className="text-slate-400 text-sm mt-4">Loading...</div>
                ) : upcomingShowsCount > 0 ? (
                  <div className="flex items-center mt-4 text-sm">
                    <span className="text-slate-400">Next show coming soon</span>
                  </div>
                ) : (
                  <div className="text-slate-400 text-sm mt-4">
                    <Link href="/venues">
                      <span className="text-primary-400 hover:text-primary-300 cursor-pointer">Find venues to book</span>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700" data-testid="card-social-followers">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Social Followers</p>
                    <p className="text-2xl font-bold text-white" data-testid="text-social-followers">
                      {totalFollowers > 0 ? `${(totalFollowers / 1000).toFixed(1)}K` : '0'}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                    <Users className="text-purple-500" size={20} />
                  </div>
                </div>
                {socialLoading ? (
                  <div className="text-slate-400 text-sm mt-4">Loading...</div>
                ) : totalFollowers > 0 ? (
                  <div className="flex items-center mt-4 text-sm">
                    <ArrowUp className="text-green-500 mr-1" size={12} />
                    <span className="text-green-500 font-medium">Growing</span>
                    <span className="text-slate-400 ml-2">engagement</span>
                  </div>
                ) : (
                  <div className="text-slate-400 text-sm mt-4">Connect social accounts</div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700" data-testid="card-revenue">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Revenue (30d)</p>
                    <p className="text-2xl font-bold text-white" data-testid="text-revenue">$0</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                    <DollarSign className="text-yellow-500" size={20} />
                  </div>
                </div>
                <div className="text-slate-400 text-sm mt-4">Connect payment tracking</div>
              </CardContent>
            </Card>
          </div>

          {/* EPK Quick Setup & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white">EPK Generator</CardTitle>
                    <Link href="/epk">
                      <Button variant="ghost" size="sm" className="text-primary-400 hover:text-primary-300" data-testid="button-view-epks">
                        View All
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {epksLoading ? (
                    <div className="text-slate-400">Loading EPKs...</div>
                  ) : !epks || epks.length === 0 ? (
                    <div className="bg-slate-700 rounded-lg p-6 text-center">
                      <h4 className="font-medium text-white mb-2">Create Your First EPK</h4>
                      <p className="text-slate-400 text-sm mb-4">
                        Get started with a professional Electronic Press Kit to showcase your music
                      </p>
                      <Link href="/epk">
                        <Button className="bg-primary-600 hover:bg-primary-700" data-testid="button-create-epk">
                          <Plus className="mr-2" size={16} />
                          Create EPK
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="bg-slate-700 rounded-lg p-4">
                      <h4 className="font-medium text-white mb-2">Latest EPK: {epks[0]?.title}</h4>
                      <p className="text-slate-400 text-sm mb-4">
                        Status: <span className="capitalize text-green-400">{epks[0]?.status}</span>
                      </p>
                      <Link href="/epk">
                        <Button className="bg-primary-600 hover:bg-primary-700" data-testid="button-manage-epk">
                          Manage EPKs
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Link href="/venues">
                    <Button variant="ghost" className="w-full justify-start bg-slate-700 hover:bg-slate-600" data-testid="button-search-venues">
                      <Users className="mr-3 text-blue-400" size={16} />
                      Search Venues
                    </Button>
                  </Link>
                  
                  <Link href="/email">
                    <Button variant="ghost" className="w-full justify-start bg-slate-700 hover:bg-slate-600" data-testid="button-send-outreach">
                      <Inbox className="mr-3 text-green-400" size={16} />
                      Send Outreach Email
                    </Button>
                  </Link>
                  
                  <Link href="/calendar">
                    <Button variant="ghost" className="w-full justify-start bg-slate-700 hover:bg-slate-600" data-testid="button-schedule-show">
                      <Calendar className="mr-3 text-purple-400" size={16} />
                      Schedule Show
                    </Button>
                  </Link>
                  
                  <Link href="/media">
                    <Button variant="ghost" className="w-full justify-start bg-slate-700 hover:bg-slate-600" data-testid="button-upload-media">
                      <Upload className="mr-3 text-yellow-400" size={16} />
                      Upload Media
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Featured Venues & Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Featured Venues</CardTitle>
                  <Link href="/venues">
                    <Button variant="ghost" size="sm" className="text-primary-400 hover:text-primary-300" data-testid="button-browse-venues">
                      Browse All
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {venuesLoading ? (
                  <div className="text-slate-400">Loading venues...</div>
                ) : !venues || venues.length === 0 ? (
                  <div className="text-slate-400 text-center py-4">
                    <p>No venues available yet.</p>
                    <Link href="/venues" className="text-primary-400 hover:text-primary-300 text-sm">
                      Add some venues to get started
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {venues.slice(0, 3).map((venue: any) => (
                      <div key={venue.id} className="flex items-center justify-between p-3 bg-slate-700 rounded-lg" data-testid={`venue-${venue.id}`}>
                        <div>
                          <h4 className="font-medium text-white" data-testid={`text-venue-name-${venue.id}`}>{venue.name}</h4>
                          <p className="text-sm text-slate-400" data-testid={`text-venue-location-${venue.id}`}>
                            {venue.city}, {venue.state}
                          </p>
                          {venue.capacity && (
                            <p className="text-xs text-slate-500" data-testid={`text-venue-capacity-${venue.id}`}>
                              Capacity: {venue.capacity}
                            </p>
                          )}
                        </div>
                        <Button size="sm" className="bg-primary-600 hover:bg-primary-700" data-testid={`button-contact-venue-${venue.id}`}>
                          Contact
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {upcomingBookings && upcomingBookings.length > 0 ? (
                    upcomingBookings.slice(0, 3).map((booking: any) => (
                      <div key={booking.id} className="flex items-start space-x-3" data-testid={`activity-booking-${booking.id}`}>
                        <div className="w-8 h-8 bg-green-500/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="text-green-500" size={14} />
                        </div>
                        <div>
                          <p className="text-white font-medium">Show scheduled</p>
                          <p className="text-slate-400 text-sm" data-testid={`text-booking-venue-${booking.id}`}>
                            {booking.venueName} - {new Date(booking.showDate).toLocaleDateString()}
                          </p>
                          <p className="text-slate-500 text-xs">Status: {booking.status}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-blue-500/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <ChartLine className="text-blue-500" size={14} />
                        </div>
                        <div>
                          <p className="text-white font-medium">Welcome to ArtistHub Pro</p>
                          <p className="text-slate-400 text-sm">Start by creating your first EPK</p>
                          <p className="text-slate-500 text-xs">Just now</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Shows Calendar Preview */}
          {upcomingBookings && upcomingBookings.length > 0 && (
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Upcoming Shows</CardTitle>
                  <Link href="/calendar">
                    <Button variant="ghost" size="sm" className="text-primary-400 hover:text-primary-300" data-testid="button-view-calendar">
                      View Full Calendar
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left py-3 px-4 font-medium text-slate-400">Date</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-400">Venue</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-400">City</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-400">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcomingBookings.slice(0, 3).map((booking: any) => (
                        <tr key={booking.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors" data-testid={`booking-row-${booking.id}`}>
                          <td className="py-3 px-4">
                            <div className="text-white font-medium" data-testid={`text-booking-date-${booking.id}`}>
                              {new Date(booking.showDate).toLocaleDateString()}
                            </div>
                            {booking.showTime && (
                              <div className="text-slate-400 text-sm" data-testid={`text-booking-time-${booking.id}`}>
                                {booking.showTime}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-white font-medium" data-testid={`text-booking-venue-name-${booking.id}`}>
                              {booking.venueName}
                            </div>
                            {booking.capacity && (
                              <div className="text-slate-400 text-sm" data-testid={`text-booking-capacity-${booking.id}`}>
                                {booking.capacity} capacity
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-300">Location info</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-md text-sm font-medium ${
                              booking.status === 'confirmed' ? 'bg-green-500/10 text-green-500' :
                              booking.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                              'bg-blue-500/10 text-blue-500'
                            }`} data-testid={`status-booking-${booking.id}`}>
                              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
