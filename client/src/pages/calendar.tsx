import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import BookingCalendar from "@/components/calendar/booking-calendar";
import { Plus, Calendar as CalendarIcon, Clock, MapPin, Music } from "lucide-react";
import { Link } from "wouter";

export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [view, setView] = useState<'calendar' | 'list'>('calendar');

  const { data: bookings, isLoading } = useQuery({
    queryKey: ["/api/bookings"],
    retry: false,
  });

  const { data: upcomingBookings } = useQuery({
    queryKey: ["/api/bookings", "upcoming"],
    retry: false,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500/10 text-green-500';
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-500';
      case 'inquiry':
        return 'bg-blue-500/10 text-blue-500';
      case 'cancelled':
        return 'bg-red-500/10 text-red-500';
      case 'completed':
        return 'bg-gray-500/10 text-gray-500';
      default:
        return 'bg-blue-500/10 text-blue-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return '✓';
      case 'pending':
        return '⏳';
      case 'inquiry':
        return '📧';
      case 'cancelled':
        return '❌';
      case 'completed':
        return '🎵';
      default:
        return '📅';
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title="Booking Calendar" 
          description="Manage your show schedule and availability"
          action={
            <div className="flex space-x-2">
              <Button 
                variant={view === 'calendar' ? 'default' : 'outline'}
                onClick={() => setView('calendar')}
                className={view === 'calendar' ? 'bg-primary-600' : 'border-slate-600 text-slate-300'}
                data-testid="button-calendar-view"
              >
                <CalendarIcon className="mr-2" size={16} />
                Calendar
              </Button>
              <Button 
                variant={view === 'list' ? 'default' : 'outline'}
                onClick={() => setView('list')}
                className={view === 'list' ? 'bg-primary-600' : 'border-slate-600 text-slate-300'}
                data-testid="button-list-view"
              >
                List View
              </Button>
              <Link href="/venues">
                <Button className="bg-primary-600 hover:bg-primary-700" data-testid="button-book-venue">
                  <Plus className="mr-2" size={16} />
                  Book Venue
                </Button>
              </Link>
            </div>
          }
        />

        <main className="flex-1 p-8 overflow-auto">
          {isLoading ? (
            <div className="text-white text-center py-8">Loading calendar...</div>
          ) : view === 'calendar' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Calendar Component */}
              <div className="lg:col-span-2">
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Show Calendar</CardTitle>
                    <CardDescription className="text-slate-400">
                      View and manage your upcoming performances
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <BookingCalendar 
                      bookings={bookings || []}
                      selectedDate={selectedDate}
                      onDateSelect={setSelectedDate}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Upcoming Shows Sidebar */}
              <div>
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Upcoming Shows</CardTitle>
                    <CardDescription className="text-slate-400">
                      Your next performances
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {!upcomingBookings || upcomingBookings.length === 0 ? (
                      <div className="text-center py-6">
                        <Music className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                        <p className="text-slate-400">No upcoming shows</p>
                        <Link href="/venues">
                          <Button size="sm" className="mt-3 bg-primary-600 hover:bg-primary-700" data-testid="button-find-venues">
                            Find Venues
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {upcomingBookings.slice(0, 5).map((booking: any) => (
                          <div key={booking.id} className="p-3 bg-slate-700 rounded-lg" data-testid={`upcoming-booking-${booking.id}`}>
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-medium text-white text-sm" data-testid={`text-upcoming-venue-${booking.id}`}>
                                  {booking.venueName}
                                </h4>
                                <div className="flex items-center text-xs text-slate-400 mt-1">
                                  <CalendarIcon className="mr-1" size={12} />
                                  <span data-testid={`text-upcoming-date-${booking.id}`}>
                                    {new Date(booking.showDate).toLocaleDateString()}
                                  </span>
                                </div>
                                {booking.showTime && (
                                  <div className="flex items-center text-xs text-slate-400 mt-1">
                                    <Clock className="mr-1" size={12} />
                                    <span data-testid={`text-upcoming-time-${booking.id}`}>{booking.showTime}</span>
                                  </div>
                                )}
                              </div>
                              <Badge className={getStatusColor(booking.status)} data-testid={`badge-upcoming-status-${booking.id}`}>
                                {getStatusIcon(booking.status)} {booking.status}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <Card className="bg-slate-800 border-slate-700 mt-6">
                  <CardHeader>
                    <CardTitle className="text-white">Quick Stats</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400">This Month</span>
                        <span className="text-white font-medium" data-testid="text-shows-this-month">
                          {bookings ? bookings.filter((b: any) => {
                            const bookingDate = new Date(b.showDate);
                            const now = new Date();
                            return bookingDate.getMonth() === now.getMonth() && 
                                   bookingDate.getFullYear() === now.getFullYear();
                          }).length : 0} shows
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Confirmed</span>
                        <span className="text-green-400 font-medium" data-testid="text-confirmed-shows">
                          {bookings ? bookings.filter((b: any) => b.status === 'confirmed').length : 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Pending</span>
                        <span className="text-yellow-400 font-medium" data-testid="text-pending-shows">
                          {bookings ? bookings.filter((b: any) => b.status === 'pending').length : 0}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            /* List View */
            <div>
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">All Bookings</CardTitle>
                  <CardDescription className="text-slate-400">
                    Complete list of your shows and inquiries
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!bookings || bookings.length === 0 ? (
                    <div className="text-center py-12">
                      <CalendarIcon className="mx-auto h-16 w-16 text-slate-400 mb-4" />
                      <h3 className="text-lg font-semibold text-white mb-2">No Bookings Yet</h3>
                      <p className="text-slate-400 mb-6">
                        Start booking shows by reaching out to venues in your area
                      </p>
                      <Link href="/venues">
                        <Button className="bg-primary-600 hover:bg-primary-700" data-testid="button-browse-venues">
                          Browse Venues
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bookings.map((booking: any) => (
                        <div key={booking.id} className="p-4 bg-slate-700 rounded-lg" data-testid={`booking-item-${booking.id}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="text-lg font-medium text-white" data-testid={`text-booking-venue-${booking.id}`}>
                                  {booking.venueName}
                                </h3>
                                <Badge className={getStatusColor(booking.status)} data-testid={`badge-booking-status-${booking.id}`}>
                                  {getStatusIcon(booking.status)} {booking.status}
                                </Badge>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                <div className="flex items-center text-slate-300">
                                  <CalendarIcon className="mr-2" size={16} />
                                  <span data-testid={`text-booking-date-full-${booking.id}`}>
                                    {new Date(booking.showDate).toLocaleDateString()}
                                    {booking.showTime && ` at ${booking.showTime}`}
                                  </span>
                                </div>
                                
                                {booking.capacity && (
                                  <div className="flex items-center text-slate-300">
                                    <MapPin className="mr-2" size={16} />
                                    <span data-testid={`text-booking-capacity-full-${booking.id}`}>
                                      Capacity: {booking.capacity}
                                    </span>
                                  </div>
                                )}

                                {booking.guarantee && (
                                  <div className="flex items-center text-slate-300">
                                    <span className="mr-2">💰</span>
                                    <span data-testid={`text-booking-guarantee-${booking.id}`}>
                                      ${booking.guarantee}
                                    </span>
                                  </div>
                                )}
                              </div>

                              {booking.notes && (
                                <p className="text-slate-400 text-sm mt-2" data-testid={`text-booking-notes-${booking.id}`}>
                                  {booking.notes}
                                </p>
                              )}
                            </div>

                            <div className="flex space-x-2 ml-4">
                              <Button size="sm" variant="ghost" className="text-primary-400" data-testid={`button-edit-booking-${booking.id}`}>
                                Edit
                              </Button>
                              <Button size="sm" variant="ghost" className="text-slate-400" data-testid={`button-contact-venue-${booking.id}`}>
                                Contact
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
