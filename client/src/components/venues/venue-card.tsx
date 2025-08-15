import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Globe, Phone, Mail, Music } from "lucide-react";

interface VenueCardProps {
  venue: {
    id: string;
    name: string;
    city: string;
    state: string;
    capacity?: number;
    venueType?: string;
    genres?: string;
    contactEmail?: string;
    contactPhone?: string;
    website?: string;
    address?: string;
  };
}

export default function VenueCard({ venue }: VenueCardProps) {
  const handleContact = () => {
    if (venue.contactEmail) {
      window.location.href = `mailto:${venue.contactEmail}`;
    }
  };

  const handleWebsite = () => {
    if (venue.website) {
      window.open(venue.website, '_blank');
    }
  };

  const genres = venue.genres ? JSON.parse(venue.genres).slice(0, 3) : [];

  return (
    <Card className="bg-slate-800 border-slate-700 hover-lift" data-testid={`venue-card-${venue.id}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-white text-lg" data-testid={`text-venue-name-${venue.id}`}>
              {venue.name}
            </CardTitle>
            <CardDescription className="text-slate-400 flex items-center mt-1">
              <MapPin className="mr-1" size={14} />
              <span data-testid={`text-venue-location-${venue.id}`}>
                {venue.city}, {venue.state}
              </span>
            </CardDescription>
          </div>
          {venue.venueType && (
            <Badge 
              variant="outline" 
              className="border-slate-600 text-slate-300"
              data-testid={`badge-venue-type-${venue.id}`}
            >
              {venue.venueType}
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Capacity and Genres */}
        <div className="flex items-center justify-between">
          {venue.capacity && (
            <div className="flex items-center text-slate-300">
              <Users className="mr-2" size={16} />
              <span className="text-sm" data-testid={`text-venue-capacity-${venue.id}`}>
                {venue.capacity.toLocaleString()} capacity
              </span>
            </div>
          )}
        </div>

        {/* Genres */}
        {genres.length > 0 && (
          <div>
            <div className="flex items-center mb-2">
              <Music className="mr-2 text-slate-400" size={16} />
              <span className="text-sm text-slate-400">Genres</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {genres.map((genre: string, index: number) => (
                <Badge 
                  key={index} 
                  className="bg-primary-600/10 text-primary-400 text-xs"
                  data-testid={`badge-venue-genre-${venue.id}-${index}`}
                >
                  {genre}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Address */}
        {venue.address && (
          <p className="text-slate-400 text-sm" data-testid={`text-venue-address-${venue.id}`}>
            {venue.address}
          </p>
        )}

        {/* Contact Information */}
        <div className="space-y-2">
          {venue.contactEmail && (
            <div className="flex items-center text-slate-300 text-sm">
              <Mail className="mr-2" size={14} />
              <span data-testid={`text-venue-email-${venue.id}`}>{venue.contactEmail}</span>
            </div>
          )}
          {venue.contactPhone && (
            <div className="flex items-center text-slate-300 text-sm">
              <Phone className="mr-2" size={14} />
              <span data-testid={`text-venue-phone-${venue.id}`}>{venue.contactPhone}</span>
            </div>
          )}
          {venue.website && (
            <div className="flex items-center text-slate-300 text-sm">
              <Globe className="mr-2" size={14} />
              <button 
                onClick={handleWebsite}
                className="text-primary-400 hover:text-primary-300 underline"
                data-testid={`link-venue-website-${venue.id}`}
              >
                Visit Website
              </button>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2 pt-2">
          <Button 
            onClick={handleContact}
            disabled={!venue.contactEmail}
            className="flex-1 bg-primary-600 hover:bg-primary-700"
            data-testid={`button-contact-venue-${venue.id}`}
          >
            <Mail className="mr-2" size={16} />
            Contact
          </Button>
          <Button 
            variant="outline" 
            className="border-slate-600 text-slate-300"
            data-testid={`button-save-venue-${venue.id}`}
          >
            Save
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
