import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Booking {
  id: string;
  venueName: string;
  showDate: string;
  showTime?: string;
  status: string;
}

interface BookingCalendarProps {
  bookings: Booking[];
  selectedDate?: Date;
  onDateSelect?: (date: Date | undefined) => void;
}

export default function BookingCalendar({ bookings, selectedDate, onDateSelect }: BookingCalendarProps) {
  const [date, setDate] = useState<Date | undefined>(selectedDate);

  const handleDateSelect = (newDate: Date | undefined) => {
    setDate(newDate);
    onDateSelect?.(newDate);
  };

  // Get bookings for selected date
  const selectedDateBookings = bookings.filter(booking => {
    if (!date) return false;
    const bookingDate = new Date(booking.showDate);
    return bookingDate.toDateString() === date.toDateString();
  });

  // Create a map of dates with bookings for styling
  const bookingDates = new Set(
    bookings.map(booking => new Date(booking.showDate).toDateString())
  );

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

  return (
    <div className="space-y-6" data-testid="booking-calendar">
      {/* Calendar */}
      <div className="flex justify-center">
        <Calendar
          mode="single"
          selected={date}
          onSelect={handleDateSelect}
          className="rounded-md border border-slate-700 bg-slate-800"
          classNames={{
            months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
            month: "space-y-4",
            caption: "flex justify-center pt-1 relative items-center text-white",
            caption_label: "text-sm font-medium text-white",
            nav: "space-x-1 flex items-center",
            nav_button: cn(
              "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 text-white"
            ),
            nav_button_previous: "absolute left-1",
            nav_button_next: "absolute right-1",
            table: "w-full border-collapse space-y-1",
            head_row: "flex",
            head_cell: "text-slate-400 rounded-md w-9 font-normal text-[0.8rem]",
            row: "flex w-full mt-2",
            cell: cn(
              "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-slate-700",
              "first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
            ),
            day: cn(
              "h-9 w-9 p-0 font-normal aria-selected:opacity-100 text-white hover:bg-slate-700 hover:text-white focus:bg-slate-700 focus:text-white",
              "aria-selected:bg-primary-600 aria-selected:text-white"
            ),
            day_today: "bg-slate-700 text-white",
            day_outside: "text-slate-500 opacity-50",
            day_disabled: "text-slate-500 opacity-50",
            day_range_middle: "aria-selected:bg-slate-700 aria-selected:text-white",
            day_hidden: "invisible",
          }}
          modifiers={{
            hasBooking: (date) => bookingDates.has(date.toDateString()),
          }}
          modifiersClassNames={{
            hasBooking: "bg-primary-600/20 text-primary-300 font-bold",
          }}
          data-testid="calendar-widget"
        />
      </div>

      {/* Selected Date Details */}
      {date && (
        <Card className="bg-slate-700 border-slate-600">
          <CardContent className="p-4">
            <h4 className="font-medium text-white mb-3" data-testid="selected-date-title">
              {date.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </h4>
            
            {selectedDateBookings.length === 0 ? (
              <p className="text-slate-400 text-sm" data-testid="no-bookings-message">
                No bookings for this date
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDateBookings.map((booking) => (
                  <div 
                    key={booking.id} 
                    className="flex items-center justify-between p-3 bg-slate-800 rounded-lg"
                    data-testid={`date-booking-${booking.id}`}
                  >
                    <div>
                      <h5 className="font-medium text-white" data-testid={`date-booking-venue-${booking.id}`}>
                        {booking.venueName}
                      </h5>
                      {booking.showTime && (
                        <p className="text-sm text-slate-400" data-testid={`date-booking-time-${booking.id}`}>
                          {booking.showTime}
                        </p>
                      )}
                    </div>
                    <Badge 
                      className={getStatusColor(booking.status)}
                      data-testid={`date-booking-status-${booking.id}`}
                    >
                      {booking.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
