import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, Search, Star, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { FEATURED_SLOTS } from '@/lib/featuredBooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

type FeaturedBook = {
  id: string;
  title: string;
  author: string;
  cover_url: string | null;
  featured_slot: number | null;
};

type FeaturedSlot = (typeof FEATURED_SLOTS)[number];

export function FeaturedBookManagement() {
  const queryClient = useQueryClient();
  const [activeSlot, setActiveSlot] = useState<FeaturedSlot | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: featuredBooks = [], isLoading } = useQuery({
    queryKey: ['admin-featured-books'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('books')
        .select('id, title, author, cover_url, featured_slot')
        .not('featured_slot', 'is', null)
        .order('featured_slot');
      if (error) throw error;
      return data as FeaturedBook[];
    },
  });

  const normalizedSearch = searchTerm.trim();
  const { data: searchResults = [], isFetching: isSearching } = useQuery({
    queryKey: ['featured-book-search', normalizedSearch],
    enabled: activeSlot !== null && normalizedSearch.length >= 2,
    queryFn: async () => {
      const pattern = `%${normalizedSearch}%`;
      const [titleMatches, authorMatches] = await Promise.all([
        supabase.from('books').select('id, title, author, cover_url, featured_slot').ilike('title', pattern).order('title').limit(20),
        supabase.from('books').select('id, title, author, cover_url, featured_slot').ilike('author', pattern).order('title').limit(20),
      ]);
      if (titleMatches.error) throw titleMatches.error;
      if (authorMatches.error) throw authorMatches.error;

      return Array.from(new Map(
        [...(titleMatches.data ?? []), ...(authorMatches.data ?? [])].map(book => [book.id, book]),
      ).values()) as FeaturedBook[];
    },
  });

  const refreshFeaturedBooks = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-featured-books'] });
    queryClient.invalidateQueries({ queryKey: ['featured-books'] });
    queryClient.invalidateQueries({ queryKey: ['admin-books'] });
  };

  const updateFeaturedBook = useMutation({
    mutationFn: async ({ slot, bookId }: { slot: FeaturedSlot; bookId: string | null }) => {
      const currentBook = featuredBooks.find(book => book.featured_slot === slot);

      if (!bookId) {
        if (!currentBook) return;
        const { error } = await supabase
          .from('books')
          .update({ featured_slot: null })
          .eq('id', currentBook.id)
          .eq('featured_slot', slot);
        if (error) throw error;
        return;
      }

      const { data: targetBook, error: targetError } = await supabase
        .from('books')
        .select('featured_slot')
        .eq('id', bookId)
        .single();
      if (targetError) throw targetError;
      if (targetBook.featured_slot !== null && targetBook.featured_slot !== slot) {
        throw new Error(`This book is already featured in position ${targetBook.featured_slot}.`);
      }
      if (currentBook?.id === bookId) return;

      if (currentBook) {
        const { error: clearError } = await supabase
          .from('books')
          .update({ featured_slot: null })
          .eq('id', currentBook.id)
          .eq('featured_slot', slot);
        if (clearError) throw clearError;
      }

      const { data: assignedBook, error: assignError } = await supabase
        .from('books')
        .update({ featured_slot: slot })
        .eq('id', bookId)
        .select('id')
        .maybeSingle();

      if (assignError || !assignedBook) {
        if (currentBook) {
          const { error: restoreError } = await supabase
            .from('books')
            .update({ featured_slot: slot })
            .eq('id', currentBook.id);
          if (restoreError) console.error('Could not restore the previous featured book:', restoreError);
        }
        if (assignError) throw assignError;
        throw new Error('The selected book could not be featured. Please try again.');
      }
    },
    onSuccess: (_data, variables) => {
      toast.success(variables.bookId ? 'Featured books updated' : 'Book removed from the homepage');
      setActiveSlot(null);
      setSearchTerm('');
      refreshFeaturedBooks();
    },
    onError: (error: Error) => {
      toast.error('Could not update featured books', { description: error.message });
      refreshFeaturedBooks();
    },
  });

  const closeChooser = (open: boolean) => {
    if (!open && !updateFeaturedBook.isPending) {
      setActiveSlot(null);
      setSearchTerm('');
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            Homepage Featured Books
          </CardTitle>
          <CardDescription>Choose up to three books and arrange them in the homepage featured row.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {FEATURED_SLOTS.map(slot => {
                const book = featuredBooks.find(item => item.featured_slot === slot);
                return (
                  <Card key={slot} className="overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Position {slot}</CardTitle>
                      <CardDescription>{book ? 'Shown on the homepage' : 'This position is empty'}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {book ? (
                        <div className="flex min-h-28 items-center gap-3">
                          {book.cover_url ? (
                            <img src={book.cover_url} alt={book.title} className="h-28 w-20 shrink-0 rounded object-cover" />
                          ) : (
                            <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded bg-muted text-xs text-muted-foreground">No cover</div>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium leading-snug">{book.title}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{book.author}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex min-h-28 flex-col items-center justify-center rounded-md border border-dashed text-center text-sm text-muted-foreground">
                          <Plus className="mb-2 h-5 w-5" />
                          Choose a book for this spot
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button className="flex-1" variant={book ? 'outline' : 'default'} onClick={() => setActiveSlot(slot)}>
                          {book ? 'Change book' : 'Choose book'}
                        </Button>
                        {book && (
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label={`Remove ${book.title} from featured books`}
                            title="Remove from homepage"
                            disabled={updateFeaturedBook.isPending}
                            onClick={() => updateFeaturedBook.mutate({ slot, bookId: null })}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={activeSlot !== null} onOpenChange={closeChooser}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Choose a book for position {activeSlot}</DialogTitle>
            <DialogDescription>Search the library by book title or author. Choosing a replacement removes the current book from this spot.</DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              autoFocus
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
              placeholder="Search title or author..."
              className="pl-9"
              aria-label="Search books by title or author"
            />
          </div>
          <div className="max-h-80 space-y-1 overflow-y-auto rounded-md border p-1">
            {normalizedSearch.length < 2 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Type at least two characters to search.</p>
            ) : isSearching ? (
              <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
            ) : searchResults.length ? (
              searchResults.map(book => {
                const featuredElsewhere = book.featured_slot !== null && book.featured_slot !== activeSlot;
                const alreadyInSlot = book.featured_slot === activeSlot;
                return (
                  <button
                    type="button"
                    key={book.id}
                    disabled={updateFeaturedBook.isPending || featuredElsewhere || alreadyInSlot}
                    onClick={() => activeSlot !== null && updateFeaturedBook.mutate({ slot: activeSlot, bookId: book.id })}
                    className="flex w-full items-center gap-3 rounded px-2 py-2 text-left hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {book.cover_url ? (
                      <img src={book.cover_url} alt="" className="h-14 w-10 shrink-0 rounded object-cover" />
                    ) : (
                      <div className="h-14 w-10 shrink-0 rounded bg-muted" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{book.title}</span>
                      <span className="block truncate text-sm text-muted-foreground">{book.author}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {alreadyInSlot ? 'Current book' : featuredElsewhere ? `Featured in position ${book.featured_slot}` : 'Select'}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No books found. Try another title or author.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}