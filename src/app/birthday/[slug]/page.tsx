import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BirthdayExperience } from "@/components/birthday/BirthdayExperience";
import { getCachedPublicBirthdayBySlug } from "@/services/birthday.service";

interface BirthdayPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BirthdayPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCachedPublicBirthdayBySlug(slug);

  if (!data) {
    return {
      title: "Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Happy Birthday ${data.shortName || data.recipientName}`,
    description: "A special birthday surprise.",
    robots: { index: false, follow: false },
  };
}

async function BirthdayLoader({ params }: BirthdayPageProps) {
  const { slug } = await params;
  const data = await getCachedPublicBirthdayBySlug(slug);

  if (!data) {
    notFound();
  }

  return <BirthdayExperience data={data} />;
}

export default function BirthdayPage({ params }: BirthdayPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-linear-to-br from-pink-100 via-rose-50 to-fuchsia-100 text-rose-700">
          <p className="text-sm font-medium">Loading surprise...</p>
        </div>
      }
    >
      <BirthdayLoader params={params} />
    </Suspense>
  );
}
