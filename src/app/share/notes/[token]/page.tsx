import { SharedNoteClient } from "@/components/share/shared-note-client";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ token: string }>;
}

/** Public standalone route for viewing or editing a shared Markdown note. */
export default async function SharedNotePage({ params }: PageProps) {
  const { token } = await params;
  return <SharedNoteClient token={token} />;
}
