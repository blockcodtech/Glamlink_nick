import magazineListingService from '@/lib/pages/magazine/server/magazineListingService';
import MagazineIssueCard from '@/lib/pages/magazine/components/MagazineIssueCard';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAuthenticatedAppForUser } from '@/lib/firebase/serverApp';

// Revalidate every 300 seconds (5 minutes) for ISR
export const revalidate = 300;

// Also keep dynamic as fallback
export const dynamic = 'force-dynamic';

export default async function MagazineListingPage() {
  // Check authentication
  const { currentUser } = await getAuthenticatedAppForUser();
  
  if (!currentUser) {
    // Redirect to login with message
    redirect('/login?redirect=/magazine&message=magazine');
  }

  // Fetch magazine issues directly from Firebase on the server
  const issues = await magazineListingService.getPublicIssues();
  
  // Sort issues by date (newest first)
  const sortedIssues = [...issues].sort((a, b) => 
    new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
  );
  
  // Group issues by year
  const issuesByYear = sortedIssues.reduce((acc, issue) => {
    const year = new Date(issue.issueDate).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(issue);
    return acc;
  }, {} as Record<number, typeof issues>);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-grey shadow-sm">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Glamlink Magazine
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Your weekly source for beauty trends, expert insights, and industry innovations
            </p>
            
            {/* Navigation Links */}
            <div className="flex flex-wrap gap-4 justify-center">
              <Link 
                href="/magazine/catalog"
                className="inline-flex items-center px-6 py-3 bg-glamlink-teal text-white rounded-full hover:bg-glamlink-teal-dark transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                Browse by Category
              </Link>
              <Link 
                href="/magazine/editor"
                className="inline-flex items-center px-6 py-3 bg-gray-800 text-white rounded-full hover:bg-gray-900 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Magazine Editor
              </Link>
              <button
                className="inline-flex items-center px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                Subscribe to Updates
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Issues Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 magazine-issues">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-2">Issues</h2>
          
          {sortedIssues.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg mb-4">No magazine issues available at the moment.</p>
              <p className="text-gray-400">Check back soon for new content!</p>
            </div>
          ) : (
            <>
              {/* Year Groups */}
              {Object.entries(issuesByYear)
                .sort(([yearA], [yearB]) => Number(yearB) - Number(yearA))
                .map(([year, yearIssues]) => (
                  <div key={year} className="mb-16">
                    {/* Year Header */}
                    <div className="flex items-center gap-4 mb-8">
                      <h3 className="text-3xl font-bold text-gray-900">{year}</h3>
                      <span className="text-gray-500 text-lg">{yearIssues.length} ISSUES</span>
                    </div>
                    
                    {/* Issues Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
                      {yearIssues.map((issue) => (
                        <div key={issue.id}>
                          <MagazineIssueCard issue={issue} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </>
          )}
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="py-16 bg-glamlink-teal">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Never Miss an Issue
            </h2>
            <p className="text-white/90 mb-8">
              Subscribe to our newsletter and get the latest beauty insights delivered to your inbox every week.
            </p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-3 rounded-full text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
              />
              <button
                type="submit"
                className="px-8 py-3 bg-white text-glamlink-teal font-medium rounded-full hover:bg-gray-100 transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

// Generate metadata for the page
export async function generateMetadata() {
  return {
    title: 'Magazine - Glamlink',
    description: 'Explore Glamlink Magazine for the latest beauty trends, expert insights, and industry innovations delivered weekly.',
    openGraph: {
      title: 'Glamlink Magazine',
      description: 'Your weekly source for beauty trends, expert insights, and industry innovations',
      type: 'website',
    },
  };
}