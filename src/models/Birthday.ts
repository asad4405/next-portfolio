import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const BirthdayPhotoSchema = new Schema(
  {
    src: { type: String, required: true, trim: true },
    caption: { type: String, default: "", trim: true, maxlength: 160 },
  },
  { _id: false }
);

const BirthdaySchema = new Schema(
  {
    recipientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    shortName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    birthDate: {
      type: String,
      required: true,
      trim: true, // YYYY-MM-DD
    },
    age: {
      type: Number,
      default: null,
      min: 0,
      max: 150,
    },
    passcode: {
      type: String,
      required: true,
      trim: true,
      minlength: 4,
      maxlength: 8,
    },
    passcodeHint: {
      type: String,
      default: "Hint: your birth year 🙈",
      trim: true,
      maxlength: 200,
    },
    startTitle: {
      type: String,
      default: "A surprise for you",
      trim: true,
      maxlength: 120,
    },
    wishPrompt: {
      type: String,
      default: "Are you excited for what's next?",
      trim: true,
      maxlength: 200,
    },
    noMessages: {
      type: [String],
      default: [
        "Nope! 😝",
        "No চলবে না 🙅‍♀️",
        "আবার চেষ্টা? 😂",
        "Yes টাই চাপো 🥺",
        "পারবে না ধরতে 🏃",
      ],
    },
    photos: {
      type: [BirthdayPhotoSchema],
      default: [],
    },
    letterTitle: {
      type: String,
      default: "A Message From My Heart",
      trim: true,
      maxlength: 160,
    },
    letterParagraphs: {
      type: [String],
      default: [],
    },
    signOff: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    senderName: {
      type: String,
      default: "Asad ❤️",
      trim: true,
      maxlength: 80,
    },
    musicEnabled: {
      type: Boolean,
      default: true,
    },
    musicUrl: {
      type: String,
      default: "/audio/birthday-music.mp3",
      trim: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type BirthdayDocument = InferSchemaType<typeof BirthdaySchema>;

export const Birthday: Model<BirthdayDocument> =
  mongoose.models.Birthday ||
  mongoose.model<BirthdayDocument>("Birthday", BirthdaySchema);
