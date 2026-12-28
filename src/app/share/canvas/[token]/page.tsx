import { SharedCanvasClient } from "@/components/share/shared-canvas-client";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ token: string }>;
}

/** Public standalone route for viewing or editing a shared Excalidraw canvas. */
export default async function SharedCanvasPage({ params }: PageProps) {
  const { token } = await params;
  return <SharedCanvasClient token={token} />;
}
