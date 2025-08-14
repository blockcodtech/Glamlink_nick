import magazineIssueService from '@/lib/pages/magazine/services/magazineIssueService';
import MagazineIssueCard from '@/lib/pages/magazine/components/MagazineIssueCard';
import Link from 'next/link';

// Force dynamic rendering to ensure fresh content
export const dynamic = 'force-dynamic';

export default async function MagazineListingPage() {
  // Fetch all magazine issues
  const issues = await magazineIssueService.getAllIssues();
  
  // Separate featured and regular issues
  const featuredIssue = issues.find(issue => issue.featured);
  const regularIssues = issues.filter(issue => !issue.featured);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-white shadow-sm">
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

      {/* Featured Issue */}
      {featuredIssue && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Featured Issue</h2>
              <div className="h-px flex-1 bg-gray-200 ml-6"></div>
            </div>
            
            {/* Featured issue with larger display */}
            <div className="max-w-4xl mx-auto">
              <Link href={`/magazine/${featuredIssue.id}`} className="group block">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl">
                  <div className="md:flex">
                    {/* Cover Image */}
                    <div className="md:w-1/2 relative aspect-[3/4] md:aspect-auto">
                      <img
                        src={featuredIssue.coverImage}
                        alt={featuredIssue.coverImageAlt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                      <div className="absolute bottom-6 left-6">
                        <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-glamlink-teal text-white">
                          Latest Issue
                        </span>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
                      <p className="text-sm text-gray-500 mb-3">
                        Issue #{featuredIssue.issueNumber} • {magazineIssueService.formatIssueDate(featuredIssue.issueDate)}
                      </p>
                      <h3 className="text-3xl font-bold text-gray-900 mb-3 group-hover:text-glamlink-teal transition-colors">
                        {featuredIssue.title}
                      </h3>
                      <p className="text-lg font-medium text-gray-700 mb-4">{featuredIssue.subtitle}</p>
                      <p className="text-gray-600 mb-6">{featuredIssue.description}</p>
                      
                      <div className="flex items-center text-glamlink-teal font-medium group-hover:gap-3 transition-all">
                        <span>Read Now</span>
                        <svg className="w-5 h-5 ml-2 group-hover:ml-3 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Previous Issues */}
      {regularIssues.length > 0 && (
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Previous Issues</h2>
              <div className="h-px flex-1 bg-gray-200 ml-6"></div>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {regularIssues.map((issue) => (
                <MagazineIssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          </div>
        </section>
      )}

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