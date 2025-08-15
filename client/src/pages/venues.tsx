import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import VenueCard from "@/components/venues/venue-card";
import { Search, Filter, MapPin, Users, Building } from "lucide-react";

export default function Venues() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [capacityRange, setCapacityRange] = useState("");

  const { data: venues, isLoading } = useQuery({
    queryKey: ["/api/venues", { 
      city: searchTerm, 
      state: selectedState,
      ...(capacityRange && {
        minCapacity: capacityRange.split('-')[0],
        maxCapacity: capacityRange.split('-')[1]
      })
    }],
    retry: false,
  });

  const states = [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
    "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
    "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
    "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico",
    "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania",
    "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
    "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
  ];

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title="Venue Database" 
          description="Discover and connect with venues for your performances"
        />

        <main className="flex-1 p-8 overflow-auto">
          {/* Search and Filters */}
          <Card className="bg-slate-800 border-slate-700 mb-8">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Search className="mr-2" size={20} />
                Search Venues
              </CardTitle>
              <CardDescription className="text-slate-400">
                Find the perfect venues for your music based on location, capacity, and genre preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">City or Venue Name</label>
                  <Input
                    placeholder="Search by city or venue name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white"
                    data-testid="input-search-venues"
                  />
                </div>
                
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">State</label>
                  <Select value={selectedState} onValueChange={setSelectedState}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white" data-testid="select-state">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="">All States</SelectItem>
                      {states.map((state) => (
                        <SelectItem key={state} value={state}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Capacity Range</label>
                  <Select value={capacityRange} onValueChange={setCapacityRange}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white" data-testid="select-capacity">
                      <SelectValue placeholder="Select capacity" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="">Any Size</SelectItem>
                      <SelectItem value="0-100">Under 100</SelectItem>
                      <SelectItem value="100-300">100 - 300</SelectItem>
                      <SelectItem value="300-500">300 - 500</SelectItem>
                      <SelectItem value="500-1000">500 - 1,000</SelectItem>
                      <SelectItem value="1000-5000">1,000 - 5,000</SelectItem>
                      <SelectItem value="5000-">5,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button 
                    className="w-full bg-primary-600 hover:bg-primary-700"
                    data-testid="button-search-venues"
                  >
                    <Filter className="mr-2" size={16} />
                    Search
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {isLoading ? (
            <div className="text-white text-center py-8">Loading venues...</div>
          ) : !venues || venues.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <Building className="text-slate-400" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No Venues Found</h3>
              <p className="text-slate-400 mb-6 max-w-md mx-auto">
                {searchTerm || selectedState || capacityRange 
                  ? "Try adjusting your search filters to find more venues."
                  : "No venues are available in the database yet. Check back later or contact support to add venues."
                }
              </p>
              {(searchTerm || selectedState || capacityRange) && (
                <Button 
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedState("");
                    setCapacityRange("");
                  }}
                  variant="outline"
                  className="border-slate-600 text-slate-300"
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white" data-testid="text-venues-count">
                  {venues.length} venue{venues.length !== 1 ? 's' : ''} found
                </h3>
                <div className="flex space-x-2">
                  <Button variant="outline" className="border-slate-600 text-slate-300" data-testid="button-sort-venues">
                    Sort by Name
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {venues.map((venue: any) => (
                  <VenueCard key={venue.id} venue={venue} />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
