import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { handleApiError, ok } from "@/lib/api-response";

export async function GET() {
  try {
    await connectDB();

    const stateMap: Record<number, string> = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };

    const status = stateMap[mongoose.connection.readyState] ?? "unknown";

    return ok({
      status: "healthy",
      database: {
        status,
        name: mongoose.connection.name,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
