import { notFound } from "next/navigation";
import { LESSONS, LESSON_BY_ID } from "@/lib/curriculum";
import { LessonView } from "@/components/lesson/lesson-view";

export const dynamicParams = false;

export function generateStaticParams() {
  return LESSONS.map((l) => ({ id: l.id }));
}

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!LESSON_BY_ID[id]) notFound();
  return <LessonView id={id} />;
}
