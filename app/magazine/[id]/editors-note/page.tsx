import { notFound, redirect } from 'next/navigation';
import magazineServerService from '@/lib/services/firebase/magazineServerService';
import { getAuthenticatedAppForUser } from '@/lib/firebase/serverApp';
import EditorsNotePageComponent from '@/lib/pages/magazine/components/magazine/EditorsNotePage';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface EditorsNotePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditorsNotePage({ params }: EditorsNotePageProps) {
  const { id } = await params;
  
  // Check authentication and get db instance
  const { currentUser, db } = await getAuthenticatedAppForUser();
  
  if (!currentUser || !db) {
    // Redirect to login with message
    redirect(`/login?redirect=/magazine/${id}/editors-note&message=magazine`);
  }
  
  // First try to find by urlId, then fall back to regular id
  let issue = await magazineServerService.getIssueByUrlId(db, id);
  
  if (!issue) {
    // Try regular id as fallback
    issue = await magazineServerService.getIssueById(db, id);
  }

  if (!issue || !issue.editorNote) {
    notFound();
  }

  return <EditorsNotePageComponent issue={issue} />;
}

// Generate metadata for the page
export async function generateMetadata({ params }: EditorsNotePageProps) {
  const { id } = await params;
  
  // Get authenticated db instance for metadata generation
  const { db } = await getAuthenticatedAppForUser();
  
  // If no db, we can't fetch the issue
  if (!db) {
    return {
      title: "Editor's Note - Glamlink Magazine",
      description: 'Please log in to view this content',
    };
  }
  
  // Try to find by urlId first
  let issue = await magazineServerService.getIssueByUrlId(db, id);
  
  if (!issue) {
    // Try regular id as fallback
    issue = await magazineServerService.getIssueById(db, id);
  }

  if (!issue || !issue.editorNote) {
    return {
      title: 'Not Found - Glamlink Magazine',
    };
  }

  return {
    title: `Editor's Note - ${issue.title} | Glamlink Magazine`,
    description: issue.editorNote.substring(0, 160) + '...',
    openGraph: {
      title: `Editor's Note - ${issue.title}`,
      description: issue.editorNote.substring(0, 160) + '...',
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