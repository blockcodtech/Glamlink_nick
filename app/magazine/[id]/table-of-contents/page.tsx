import { notFound, redirect } from 'next/navigation';
import magazineServerService from '@/lib/services/firebase/magazineServerService';
import { getAuthenticatedAppForUser } from '@/lib/firebase/serverApp';
import TableOfContentsPageComponent from '@/lib/pages/magazine/components/magazine/TableOfContentsPageStandalone';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface TableOfContentsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function TableOfContentsPage({ params }: TableOfContentsPageProps) {
  const { id } = await params;
  
  // Check authentication and get db instance
  const { currentUser, db } = await getAuthenticatedAppForUser();
  
  if (!currentUser || !db) {
    // Redirect to login with message
    redirect(`/login?redirect=/magazine/${id}/table-of-contents&message=magazine`);
  }
  
  // First try to find by urlId, then fall back to regular id
  let issue = await magazineServerService.getIssueByUrlId(db, id);
  
  if (!issue) {
    // Try regular id as fallback
    issue = await magazineServerService.getIssueById(db, id);
  }

  if (!issue) {
    notFound();
  }

  return <TableOfContentsPageComponent issue={issue} />;
}

// Generate metadata for the page
export async function generateMetadata({ params }: TableOfContentsPageProps) {
  const { id } = await params;
  
  // Get authenticated db instance for metadata generation
  const { db } = await getAuthenticatedAppForUser();
  
  // If no db, we can't fetch the issue
  if (!db) {
    return {
      title: "Table of Contents - Glamlink Magazine",
      description: 'Please log in to view this content',
    };
  }
  
  // Try to find by urlId first
  let issue = await magazineServerService.getIssueByUrlId(db, id);
  
  if (!issue) {
    // Try regular id as fallback
    issue = await magazineServerService.getIssueById(db, id);
  }

  if (!issue) {
    return {
      title: 'Not Found - Glamlink Magazine',
    };
  }

  return {
    title: `Table of Contents - ${issue.title} | Glamlink Magazine`,
    description: `Browse all sections in ${issue.title} - Issue #${issue.issueNumber}`,
    openGraph: {
      title: `Table of Contents - ${issue.title}`,
      description: `Browse all sections in ${issue.title}`,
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