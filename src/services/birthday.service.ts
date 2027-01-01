import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { HttpError } from "@/lib/api-response";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { Birthday } from "@/models";
import type {
  CreateBirthdayInput,
  UpdateBirthdayInput,
} from "@/schemas/birthday.schema";
import { slugify } from "@/services/blog.service";

export const BIRTHDAYS_CACHE_TAG = "birthdays";

export const DEFAULT_NO_MESSAGES = [
  "Nope! 😝",
  "No চলবে না 🙅‍♀️",
  "আবার চেষ্টা? 😂",
  "Yes টাই চাপো 🥺",
  "পারবে না ধরতে 🏃",
];

export const DEFAULT_MUSIC_URL = "/audio/birthday-music.mp3";

export interface BirthdayPhotoDTO {
  src: string;
  caption: string;
}

export interface BirthdayDTO {
  _id: string;
  recipientName: string;
  shortName: string;
  slug: string;
  birthDate: string;
  age: number | null;
  computedAge: number;
  passcode: string;
  passcodeHint: string;
  startTitle: string;
  wishPrompt: string;
  noMessages: string[];
  photos: BirthdayPhotoDTO[];
  letterTitle: string;
  letterParagraphs: string[];
  signOff: string;
  senderName: string;
  musicEnabled: boolean;
  musicUrl: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export type PublicBirthdayDTO = Omit<BirthdayDTO, "passcode"> & {
  passcodeLength: number;
};

export function computeAgeFromBirthDate(birthDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!match) return 18;
  const birthYear = Number(match[1]);
  const birthMonth = Number(match[2]);
  const birthDay = Number(match[3]);
  const now = new Date();
  let age = now.getFullYear() - birthYear;
  const m = now.getMonth() + 1 - birthMonth;
  if (m < 0 || (m === 0 && now.getDate() < birthDay)) {
    age -= 1;
  }
  return Math.max(0, age);
}

function serializeBirthday(doc: Record<string, unknown>): BirthdayDTO {
  const birthDate = String(doc.birthDate ?? "2008-01-01");
  const ageVal =
    typeof doc.age === "number" && Number.isFinite(doc.age) ? doc.age : null;
  const noMsgs = Array.isArray(doc.noMessages)
    ? doc.noMessages.map(String).filter(Boolean)
    : [];
  const photos = Array.isArray(doc.photos)
    ? doc.photos
        .map((p) => {
          const item = p as Record<string, unknown>;
          return {
            src: String(item?.src ?? ""),
            caption: String(item?.caption ?? ""),
          };
        })
        .filter((p) => p.src)
    : [];
  const paragraphs = Array.isArray(doc.letterParagraphs)
    ? doc.letterParagraphs.map(String).filter(Boolean)
    : [];

  return {
    _id: String(doc._id),
    recipientName: String(doc.recipientName ?? ""),
    shortName: String(doc.shortName ?? ""),
    slug: String(doc.slug ?? ""),
    birthDate,
    age: ageVal,
    computedAge: ageVal ?? computeAgeFromBirthDate(birthDate),
    passcode: String(doc.passcode ?? birthDate.slice(0, 4)),
    passcodeHint: String(doc.passcodeHint ?? "Hint: your birth year 🙈"),
    startTitle: String(doc.startTitle ?? "A surprise for you"),
    wishPrompt: String(doc.wishPrompt ?? "Are you excited for what's next?"),
    noMessages: noMsgs.length > 0 ? noMsgs : DEFAULT_NO_MESSAGES,
    photos,
    letterTitle: String(doc.letterTitle ?? "A Message From My Heart"),
    letterParagraphs: paragraphs,
    signOff: String(doc.signOff ?? ""),
    senderName: String(doc.senderName ?? "Asad ❤️"),
    musicEnabled: doc.musicEnabled !== false,
    musicUrl:
      typeof doc.musicUrl === "string" && doc.musicUrl.trim()
        ? doc.musicUrl.trim()
        : DEFAULT_MUSIC_URL,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt as string | Date).toISOString()
      : null,
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt as string | Date).toISOString()
      : null,
  };
}

export function toPublicBirthday(dto: BirthdayDTO): PublicBirthdayDTO {
  const { passcode, ...rest } = dto;
  return {
    ...rest,
    passcodeLength: Math.max(4, passcode.length),
  };
}

export function invalidateBirthdaysCache(slug?: string) {
  revalidateTag(BIRTHDAYS_CACHE_TAG, "max");
  if (slug) {
    revalidatePath(`/birthday/${slug}`);
  }
}

async function ensureUniqueSlug(
  base: string,
  excludeId?: string
): Promise<string> {
  const cleaned = slugify(base) || `birthday-${Date.now()}`;
  let candidate = cleaned;
  let counter = 2;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId && isValidObjectId(excludeId)) {
      query._id = { $ne: excludeId };
    }
    const existing = await Birthday.exists(query);
    if (!existing) return candidate;
    candidate = `${cleaned}-${counter}`;
    counter += 1;
  }
}

export async function listBirthdays(): Promise<BirthdayDTO[]> {
  await connectDB();
  const docs = await Birthday.find().sort({ createdAt: -1 }).lean();
  return docs.map((d) =>
    serializeBirthday(d as unknown as Record<string, unknown>)
  );
}

export async function getBirthdayBySlugOrId(
  slugOrId: string
): Promise<BirthdayDTO> {
  await connectDB();
  const filter = isValidObjectId(slugOrId)
    ? { _id: slugOrId }
    : { slug: slugOrId.toLowerCase() };
  const doc = await Birthday.findOne(filter).lean();
  if (!doc) {
    throw new HttpError(404, "Birthday wish not found");
  }
  return serializeBirthday(doc as unknown as Record<string, unknown>);
}

export async function getCachedPublicBirthdayBySlug(
  slug: string
): Promise<PublicBirthdayDTO | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(BIRTHDAYS_CACHE_TAG);

  try {
    await connectDB();
    const doc = await Birthday.findOne({ slug: slug.toLowerCase() }).lean();
    if (!doc) return null;
    return toPublicBirthday(
      serializeBirthday(doc as unknown as Record<string, unknown>)
    );
  } catch (error) {
    console.warn("[Birthdays] Failed to load birthday:", error);
    return null;
  }
}

export async function verifyBirthdayPasscode(
  slugOrId: string,
  code: string
): Promise<boolean> {
  await connectDB();
  const filter = isValidObjectId(slugOrId)
    ? { _id: slugOrId }
    : { slug: slugOrId.toLowerCase() };
  const doc = await Birthday.findOne(filter, { passcode: 1 }).lean();
  if (!doc) {
    throw new HttpError(404, "Birthday wish not found");
  }
  return String(doc.passcode).trim() === code.trim();
}

export async function createBirthday(
  data: CreateBirthdayInput
): Promise<BirthdayDTO> {
  await connectDB();

  const shortName =
    data.shortName && data.shortName.trim()
      ? data.shortName.trim()
      : data.recipientName.trim().split(/\s+/).slice(-1)[0] ||
        data.recipientName.trim();

  const slug = await ensureUniqueSlug(data.slug || data.recipientName);
  const passcode =
    data.passcode && data.passcode.trim()
      ? data.passcode.trim()
      : data.birthDate.slice(0, 4);

  const noMessages =
    data.noMessages && data.noMessages.length > 0
      ? data.noMessages
      : DEFAULT_NO_MESSAGES;

  const created = await Birthday.create({
    ...data,
    shortName,
    slug,
    passcode,
    noMessages,
    musicUrl:
      data.musicUrl && data.musicUrl.trim()
        ? data.musicUrl.trim()
        : DEFAULT_MUSIC_URL,
  });

  invalidateBirthdaysCache(slug);
  return serializeBirthday(
    created.toObject() as unknown as Record<string, unknown>
  );
}

export async function updateBirthday(
  slugOrId: string,
  data: UpdateBirthdayInput
): Promise<BirthdayDTO> {
  await connectDB();

  const existing = await Birthday.findOne(
    isValidObjectId(slugOrId)
      ? { _id: slugOrId }
      : { slug: slugOrId.toLowerCase() }
  );

  if (!existing) {
    throw new HttpError(404, "Birthday wish not found");
  }

  const previousSlug = existing.slug;
  const updatePayload: Record<string, unknown> = { ...data };

  if (typeof data.slug === "string" && data.slug.trim()) {
    updatePayload.slug = await ensureUniqueSlug(
      data.slug,
      String(existing._id)
    );
  }

  if (typeof data.musicUrl === "string" && !data.musicUrl.trim()) {
    updatePayload.musicUrl = DEFAULT_MUSIC_URL;
  }

  if (Array.isArray(data.noMessages) && data.noMessages.length === 0) {
    updatePayload.noMessages = DEFAULT_NO_MESSAGES;
  }

  const updated = await Birthday.findByIdAndUpdate(
    existing._id,
    { $set: updatePayload },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new HttpError(404, "Birthday wish not found");
  }

  const dto = serializeBirthday(updated as unknown as Record<string, unknown>);
  invalidateBirthdaysCache(previousSlug);
  if (dto.slug !== previousSlug) {
    invalidateBirthdaysCache(dto.slug);
  }
  return dto;
}

export async function deleteBirthday(slugOrId: string): Promise<BirthdayDTO> {
  await connectDB();

  const deleted = await Birthday.findOneAndDelete(
    isValidObjectId(slugOrId)
      ? { _id: slugOrId }
      : { slug: slugOrId.toLowerCase() }
  ).lean();

  if (!deleted) {
    throw new HttpError(404, "Birthday wish not found");
  }

  const dto = serializeBirthday(deleted as unknown as Record<string, unknown>);
  invalidateBirthdaysCache(dto.slug);
  return dto;
}
