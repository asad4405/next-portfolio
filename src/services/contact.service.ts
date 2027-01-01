import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { HttpError } from "@/lib/api-response";
import { ContactMessage, type ContactMessageDocument } from "@/models";

export async function listContactMessages(unreadOnly = false) {
  await connectDB();
  const filter = unreadOnly ? { read: false } : {};
  return ContactMessage.find(filter).sort({ createdAt: -1 }).lean();
}

export async function getContactMessageById(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid message ID");
  }
  await connectDB();
  const message = await ContactMessage.findById(id).lean();
  if (!message) {
    throw new HttpError(404, "Message not found");
  }
  return message;
}

export async function createContactMessage(
  data: Pick<ContactMessageDocument, "name" | "email" | "message"> & {
    subject?: string;
  }
) {
  await connectDB();
  const created = await ContactMessage.create(data);
  return created.toObject();
}

export async function updateContactMessage(
  id: string,
  data: { read: boolean }
) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid message ID");
  }
  await connectDB();
  const updated = await ContactMessage.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) {
    throw new HttpError(404, "Message not found");
  }
  return updated;
}

export async function deleteContactMessage(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid message ID");
  }
  await connectDB();
  const deleted = await ContactMessage.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new HttpError(404, "Message not found");
  }
  return deleted;
}
