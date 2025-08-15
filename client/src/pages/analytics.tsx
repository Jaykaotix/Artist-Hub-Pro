import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { TrendingUp, Users, Play, DollarSign, Calendar, Music, Instagram, Twitter } from "lucide-react";

export default function Analytics() {
  const { data: streamingStats, isLoading: streamingLoading } = useQuery({
    queryKey: ["/api/analytics", "streaming"],
    retry: false,
  });

  const { data: socialStats, isLoading: socialLoading } = useQuery({
    queryKey: ["/api/analytics", "social"],
    retry: false,
  });

  const { data: bookings } = useQuery({
    queryKey: ["/api/bookings"],
    retry: false,
  });

  // Calculate totals
  const totalStreams = streamingStats?.reduce((sum: number, stat: any) => sum + (stat.streams || 0), 0) || 0;
  const totalFollowers = socialStats?.reduce((sum: number, stat: any) => sum + (stat.followers || 0), 0) || 0;
  const monthlyListeners = streamingStats?.reduce((sum: number, stat: any) => sum + (stat.monthlyListeners || 0), 0) || 0;

  // Get platform-specific data
  const spotifyStats = streamingStats?.find((stat: any) => stat.platform === 'spotify');
  const appleStats = streamingStats?.find((stat: any) => stat.platform === 'apple_music');
  const youtubeStats = streamingStats?.find((stat: any) => stat.platform === 'youtube');

  const instagramStats = socialStats?.find((stat: any) => stat.platform === 'instagram');
  const tiktokStats = socialStats?.find((stat: any) => stat.platform === 'tiktok');

  const confirmedBookings = bookings?.filter((b: any) => b.status === 'confirmed').length || 0;
  const totalRevenue = bookings?.reduce((sum: number, booking: any) => {
    return sum + (parseFloat(booking.guarantee) || 0);
  }, 0) || 0;

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title="Analytics Dashboard" 
          description="Track your music career performance across all platforms"
        />

        <main className="flex-1 p-8 overflow-auto">
          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Total Streams</p>
                    <p className="text-2xl font-bold text-white" data-testid="text-overview-streams">
                      {totalStreams > 0 ? `${(totalStreams / 1000).toFixed(1)}K` : '0'}
                    </p>
                  </div>
                  <Play className="text-green-500" size={20} />
                </div>
                <div className="flex items-center mt-4 text-sm">
                  <TrendingUp className="text-green-500 mr-1" size={12} />
                  <span className="text-green-500 font-medium">Growing</span>
                  <span className="text-slate-400 ml-2">across platforms</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Total Followers</p>
                    <p className="text-2xl font-bold text-white" data-testid="text-overview-followers">
                      {totalFollowers > 0 ? `${(totalFollowers / 1000).toFixed(1)}K` : '0'}
                    </p>
                  </div>
                  <Users className="text-purple-500" size={20} />
                </div>
                <div className="flex items-center mt-4 text-sm">
                  <TrendingUp className="text-green-500 mr-1" size={12} />
                  <span className="text-green-500 font-medium">+8.2%</span>
                  <span className="text-slate-400 ml-2">growth rate</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Monthly Listeners</p>
                    <p className="text-2xl font-bold text-white" data-testid="text-overview-listeners">
                      {monthlyListeners > 0 ? `${(monthlyListeners / 1000).toFixed(1)}K` : '0'}
                    </p>
                  </div>
                  <Music className="text-blue-500" size={20} />
                </div>
                <div className="flex items-center mt-4 text-sm">
                  <span className="text-slate-400">Unique monthly listeners</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Revenue (Total)</p>
                    <p className="text-2xl font-bold text-white" data-testid="text-overview-revenue">
                      ${totalRevenue.toLocaleString()}
                    </p>
                  </div>
                  <DollarSign className="text-yellow-500" size={20} />
                </div>
                <div className="flex items-center mt-4 text-sm">
                  <Calendar className="text-slate-400 mr-1" size={12} />
                  <span className="text-slate-400">{confirmedBookings} confirmed shows</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="streaming" className="space-y-6">
            <TabsList className="bg-slate-800 border border-slate-700">
              <TabsTrigger 
                value="streaming" 
                className="data-[state=active]:bg-primary-600"
                data-testid="tab-streaming"
              >
                <Play className="mr-2" size={16} />
                Streaming
              </TabsTrigger>
              <TabsTrigger 
                value="social" 
                className="data-[state=active]:bg-primary-600"
                data-testid="tab-social"
              >
                <Users className="mr-2" size={16} />
                Social Media
              </TabsTrigger>
              <TabsTrigger 
                value="revenue" 
                className="data-[state=active]:bg-primary-600"
                data-testid="tab-revenue"
              >
                <DollarSign className="mr-2" size={16} />
                Revenue
              </TabsTrigger>
            </TabsList>

            {/* Streaming Analytics */}
            <TabsContent value="streaming">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Streaming Platforms</CardTitle>
                    <CardDescription className="text-slate-400">
                      Performance across major music platforms
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {streamingLoading ? (
                      <div className="text-slate-400">Loading streaming data...</div>
                    ) : !streamingStats || streamingStats.length === 0 ? (
                      <div className="text-center py-8">
                        <Music className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                        <p className="text-slate-400">No streaming data available</p>
                        <p className="text-slate-500 text-sm">Connect your streaming platforms to see analytics</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {spotifyStats && (
                          <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg" data-testid="spotify-stats">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                                <Play className="text-white" size={14} />
                              </div>
                              <div>
                                <p className="font-medium text-white">Spotify</p>
                                <p className="text-sm text-slate-400">
                                  {spotifyStats.monthlyListeners?.toLocaleString() || 0} monthly listeners
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-white" data-testid="spotify-streams">
                                {spotifyStats.streams?.toLocaleString() || 0}
                              </p>
                              <p className="text-sm text-slate-400">streams</p>
                            </div>
                          </div>
                        )}

                        {appleStats && (
                          <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg" data-testid="apple-stats">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
                                <Music className="text-white" size={14} />
                              </div>
                              <div>
                                <p className="font-medium text-white">Apple Music</p>
                                <p className="text-sm text-slate-400">
                                  {appleStats.monthlyListeners?.toLocaleString() || 0} monthly listeners
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-white" data-testid="apple-streams">
                                {appleStats.streams?.toLocaleString() || 0}
                              </p>
                              <p className="text-sm text-slate-400">streams</p>
                            </div>
                          </div>
                        )}

                        {youtubeStats && (
                          <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg" data-testid="youtube-stats">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                                <Play className="text-white" size={14} />
                              </div>
                              <div>
                                <p className="font-medium text-white">YouTube Music</p>
                                <p className="text-sm text-slate-400">
                                  {youtubeStats.monthlyListeners?.toLocaleString() || 0} monthly listeners
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-white" data-testid="youtube-streams">
                                {youtubeStats.streams?.toLocaleString() || 0}
                              </p>
                              <p className="text-sm text-slate-400">streams</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Top Tracks</CardTitle>
                    <CardDescription className="text-slate-400">
                      Your most streamed songs
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Music className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                      <p className="text-slate-400">Track analytics coming soon</p>
                      <p className="text-slate-500 text-sm">Detailed song performance data</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Social Media Analytics */}
            <TabsContent value="social">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Social Platforms</CardTitle>
                    <CardDescription className="text-slate-400">
                      Follower growth and engagement metrics
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {socialLoading ? (
                      <div className="text-slate-400">Loading social data...</div>
                    ) : !socialStats || socialStats.length === 0 ? (
                      <div className="text-center py-8">
                        <Users className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                        <p className="text-slate-400">No social media data available</p>
                        <p className="text-slate-500 text-sm">Connect your social accounts to see analytics</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {instagramStats && (
                          <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg" data-testid="instagram-stats">
                            <div className="flex items-center space-x-3">
                              <Instagram className="text-pink-500" size={24} />
                              <div>
                                <p className="font-medium text-white">Instagram</p>
                                <p className="text-sm text-slate-400">
                                  {parseFloat(instagramStats.engagement || '0').toFixed(1)}% engagement rate
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-white" data-testid="instagram-followers">
                                {instagramStats.followers?.toLocaleString() || 0}
                              </p>
                              <p className="text-sm text-slate-400">followers</p>
                            </div>
                          </div>
                        )}

                        {tiktokStats && (
                          <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg" data-testid="tiktok-stats">
                            <div className="flex items-center space-x-3">
                              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                                <span className="text-black font-bold text-xs">T</span>
                              </div>
                              <div>
                                <p className="font-medium text-white">TikTok</p>
                                <p className="text-sm text-slate-400">
                                  {parseFloat(tiktokStats.engagement || '0').toFixed(1)}% engagement rate
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-white" data-testid="tiktok-followers">
                                {tiktokStats.followers?.toLocaleString() || 0}
                              </p>
                              <p className="text-sm text-slate-400">followers</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Growth Trends</CardTitle>
                    <CardDescription className="text-slate-400">
                      Follower growth over time
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <TrendingUp className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                      <p className="text-slate-400">Growth charts coming soon</p>
                      <p className="text-slate-500 text-sm">Visual growth analytics and trends</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Revenue Analytics */}
            <TabsContent value="revenue">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Revenue Sources</CardTitle>
                    <CardDescription className="text-slate-400">
                      Income breakdown by source
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Calendar className="text-blue-500" size={20} />
                          <div>
                            <p className="font-medium text-white">Live Performances</p>
                            <p className="text-sm text-slate-400">{confirmedBookings} shows</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-white" data-testid="performance-revenue">
                            ${totalRevenue.toLocaleString()}
                          </p>
                          <p className="text-sm text-slate-400">total</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Music className="text-green-500" size={20} />
                          <div>
                            <p className="font-medium text-white">Streaming Royalties</p>
                            <p className="text-sm text-slate-400">All platforms</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-white">$0</p>
                          <p className="text-sm text-slate-400">Connect platforms</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-5 h-5 bg-purple-500 rounded"></div>
                          <div>
                            <p className="font-medium text-white">Merchandise</p>
                            <p className="text-sm text-slate-400">Sales tracking</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-white">$0</p>
                          <p className="text-sm text-slate-400">Coming soon</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Monthly Trends</CardTitle>
                    <CardDescription className="text-slate-400">
                      Revenue over time
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <DollarSign className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                      <p className="text-slate-400">Revenue charts coming soon</p>
                      <p className="text-slate-500 text-sm">Monthly breakdown and projections</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
