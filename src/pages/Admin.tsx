import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Loader2, Shield, Upload, BookOpen, Users, Eye, MessageSquare, Zap, RefreshCw, Home, Store, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BookManagement } from '@/components/admin/BookManagement';
import { FeaturedBookManagement } from '@/components/admin/FeaturedBookManagement';
import { UserManagement } from '@/components/admin/UserManagement';
import { VendorManager } from '@/components/admin/VendorManager';
import { PrivacyRequests } from '@/components/admin/PrivacyRequests';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export default function Admin() {
  const { user } = useAuth();
  const [enriching, setEnriching] = useState(false);
  const [bookStats, setBookStats] = useState({
    total: 0,
    missingCovers: 0,
    missingSummaries: 0,
    noApiSource: 0
  });

  // Platform-wide analytics queries
  const { data: platformStats, isLoading: statsLoading } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: async () => {
      const [usersRes, booksRes, reviewsRes, viewsRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('books').select('id', { count: 'exact', head: true }),
        supabase.from('reviews').select('id', { count: 'exact', head: true }),
        supabase.from('book_views').select('id', { count: 'exact', head: true })
      ]);

      return {
        totalUsers: usersRes.count || 0,
        totalBooks: booksRes.count || 0,
        totalReviews: reviewsRes.count || 0,
        totalViews: viewsRes.count || 0
      };
    }
  });

  // Load book enrichment stats
  useEffect(() => {
    loadBookStats();
  }, []);

  const loadBookStats = async () => {
    const { data: books } = await supabase
      .from('books')
      .select('cover_url, summary, api_source');
    
    if (books) {
      setBookStats({
        total: books.length,
        missingCovers: books.filter(b => !b.cover_url).length,
        missingSummaries: books.filter(b => !b.summary).length,
        noApiSource: books.filter(b => !b.api_source).length
      });
    }
  };

  const handleQuickEnrich = async () => {
    setEnriching(true);
    try {
      const { data, error } = await supabase.functions.invoke('batch-enrich-books', {
        body: { batchSize: 50, forceRefresh: false }
      });

      if (error) throw error;

      toast.success("Quick update complete", {
        description: `${data?.updated || 0} books updated`
      });
      
      await loadBookStats();
    } catch (error: any) {
      console.error('Quick enrichment error:', error);
      toast.error('Quick enrichment failed');
    } finally {
      setEnriching(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Admin Header */}
        <Card className="mb-8 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle className="text-3xl">Admin Dashboard</CardTitle>
                  <CardDescription className="text-base">
                    {user?.email}
                  </CardDescription>
                </div>
              </div>
              <Button variant="outline" asChild>
                <Link to="/">Back to Site</Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Admin Navigation */}
        <div className="flex gap-2 mb-6">
          <Button variant="outline" size="sm" asChild>
            <Link to="/admin/import">
              <Upload className="h-4 w-4 mr-2" />
              Import & Enrichment Tools
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to="/">
              <Home className="h-4 w-4 mr-2" />
              View Site
            </Link>
          </Button>
        </div>

        <PrivacyRequests />

        {/* Users, subscriptions & revenue */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold mb-4">Users & Revenue</h2>
          <UserManagement />
        </div>

        {/* Quick Actions & Enrichment Tools */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Enrichment Tools */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Book Enrichment
              </CardTitle>
              <CardDescription>Add covers, summaries, and metadata</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div className="p-3 bg-muted rounded-lg">
                  <div className="text-muted-foreground">Missing Covers</div>
                  <div className="text-2xl font-bold">{bookStats.missingCovers}</div>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <div className="text-muted-foreground">Missing Summaries</div>
                  <div className="text-2xl font-bold">{bookStats.missingSummaries}</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Button 
                  className="w-full justify-start"
                  onClick={handleQuickEnrich}
                  disabled={enriching}
                >
                  {enriching ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Zap className="h-4 w-4 mr-2" />
                  )}
                  Quick Enrich (50 Books)
                </Button>
                
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link to="/admin/import">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Advanced Enrichment Tools
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common administrative tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to="/admin/import">
                  <Upload className="h-4 w-4 mr-2" />
                  Import Books from CSV
                </Link>
              </Button>
              
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to="/admin/import">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Recategorize Moods & Tropes
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Platform Statistics */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Platform Statistics</h2>
          {statsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Books</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{platformStats?.totalBooks.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground mt-1">In library</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Profiles</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{platformStats?.totalUsers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground mt-1">Registered accounts</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Book Views</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{platformStats?.totalViews.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground mt-1">Total engagements</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Reviews</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{platformStats?.totalReviews.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground mt-1">User reviews</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Book Management Tabs */}
        <Tabs defaultValue="books" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="books">
              <BookOpen className="h-4 w-4 mr-2" />
              Book Management
            </TabsTrigger>
            <TabsTrigger value="featured-books">
              <Star className="h-4 w-4 mr-2" />
              Featured Books
            </TabsTrigger>
            <TabsTrigger value="vendors">
              <Store className="h-4 w-4 mr-2" />
              Vendor Manager
            </TabsTrigger>
          </TabsList>

          <TabsContent value="vendors" className="mt-6">
            <VendorManager />
          </TabsContent>

          <TabsContent value="featured-books" className="mt-6">
            <FeaturedBookManagement />
          </TabsContent>

          <TabsContent value="books" className="mt-6">
            <BookManagement />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
