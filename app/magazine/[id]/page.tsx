import { notFound, redirect } from 'next/navigation';
import magazineServerService from '@/lib/services/firebase/magazineServerService';
import MagazineIssuePageScrollable from '@/lib/pages/magazine/components/magazine/MagazineIssuePage';
import MagazineIssuePagePaginated from '@/lib/pages/magazine/components/magazine-format-contained/MagazineIssuePage';
import { getAuthenticatedAppForUser } from '@/lib/firebase/serverApp';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface MagazineIssuePageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function MagazineIssue({ params, searchParams }: MagazineIssuePageProps) {
  const { id } = await params;
  const searchParamsValue = await searchParams;
  
  // Check authentication and get db instance
  const { currentUser, db } = await getAuthenticatedAppForUser();
  
  if (!currentUser || !db) {
    // Redirect to login with message and the specific magazine issue URL
    redirect(`/login?redirect=/magazine/${id}&message=magazine`);
  }
  
  // First try to find by urlId, then fall back to regular id
  // Check visibility to ensure hidden issues are not accessible
  let issue = await magazineServerService.getIssueByUrlId(db, id, true);
  
  if (!issue) {
    // Try regular id as fallback, also checking visibility
    issue = await magazineServerService.getIssueById(db, id, true);
  }

  if (!issue) {
    notFound();
  }

  // Extract page parameter from search params (for backward compatibility)
  const pageParam = searchParamsValue.page;
  const initialPage = typeof pageParam === 'string' ? parseInt(pageParam, 10) : undefined;
  
  // If a page parameter is provided and it's > 2, redirect to the section URL
  if (initialPage && initialPage > 2) {
    const pageIndex = initialPage - 1; // Convert to 0-based
    let sectionIndex = pageIndex - 2; // Subtract cover and TOC
    
    // Adjust for editor's note if it exists
    if (issue.editorNote) {
      if (pageIndex === 2) {
        // Redirect to editor's note
        redirect(`/magazine/${issue.urlId || id}/editors-note`);
      }
      sectionIndex = pageIndex - 3;
    }
    
    // Redirect to the section
    if (sectionIndex >= 0 && sectionIndex < issue.sections.length) {
      const section = issue.sections[sectionIndex];
      // Use urlSlug, type, or id - never use numeric index
      const sectionSlug = section.urlSlug || section.type || section.id;
      redirect(`/magazine/${issue.urlId || id}/${sectionSlug}`);
    }
  }
  
  // Use scrollable version by default, paginated if mode=paginated
  const mode = searchParamsValue.mode === 'paginated' ? 'paginated' : 'scrollable';
  
  return mode === 'scrollable' 
    ? <MagazineIssuePageScrollable issue={issue} initialPage={initialPage} />
    : <MagazineIssuePagePaginated issue={issue} initialPage={initialPage} />;
}

// Generate metadata for the page
export async function generateMetadata({ params }: MagazineIssuePageProps) {
  const { id } = await params;
  
  // Get authenticated db instance for metadata generation
  const { db } = await getAuthenticatedAppForUser();
  
  // If no db, we can't fetch the issue
  if (!db) {
    return {
      title: 'Magazine Issue - Glamlink',
      description: 'Please log in to view this magazine issue',
    };
  }
  
  // Try to find by urlId first
  // Note: For metadata generation, we don't check visibility to avoid 404 on hidden pages
  // This allows proper metadata even if the page itself will 404
  let issue = await magazineServerService.getIssueByUrlId(db, id, false);
  
  if (!issue) {
    // Try regular id as fallback
    issue = await magazineServerService.getIssueById(db, id, false);
  }

  if (!issue) {
    return {
      title: 'Issue Not Found - Glamlink Magazine',
    };
  }

  return {
    title: `${issue.title} - Issue #${issue.issueNumber} | Glamlink Magazine`,
    description: issue.description,
    openGraph: {
      title: `${issue.title} - Glamlink Magazine`,
      description: issue.description,
      type: 'article',
      publishedTime: issue.issueDate,
      images: [
        {
          url: issue.coverImage,
          width: 1200,
          height: 1600,
          alt: issue.coverImageAlt,
        },
      ],
    },
  };
}

// Note: We don't use generateStaticParams here since this is a dynamic, authenticated page
// The 'force-dynamic' export ensures the page is always rendered server-side with fresh data