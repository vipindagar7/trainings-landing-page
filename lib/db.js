import "server-only";
import mongoose, { Schema } from "mongoose";

const cache = (globalThis.__eitMongo ??= { promise: null });

export const hasDb = () => Boolean(process.env.MONGODB_URI);

export async function connectDb() {
  if (!hasDb()) throw new Error("MONGODB_URI is not set");
  cache.promise ??= mongoose
    .connect(process.env.MONGODB_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 4000,
    })
    .then(async (conn) => {
      // The unique index is what stops duplicates, so wait for it.
      await Registration.init();
      return conn;
    })
    .catch((error) => {
      cache.promise = null; // try again on the next request
      throw error;
    });
  return cache.promise;
}

const registrationSchema = new Schema(
  {
    refNo: { type: String, required: true },
    course: { type: String, required: true },
    kind: { type: String, enum: ["registration", "interest"], required: true },
    student: { type: String, required: true },
    studentKey: { type: String, required: true },
    studentClass: { type: String, required: true },
    school: { type: String, required: true },
    city: { type: String, required: true },
    parent: { type: String, required: true },
    studentPhone: { type: String, required: true },
    phone: { type: String, required: true }, // the parent's number
    email: { type: String, default: null },
    preferredDate: { type: String, default: null }, // null = the scheduled dates suit them
    permissionAt: { type: Date, required: true },
    sheetSynced: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// One entry per student per course. The name is part of the key because
// brothers and sisters often share a parent's phone number.
registrationSchema.index({ phone: 1, studentKey: 1, course: 1 }, { unique: true });
registrationSchema.index({ course: 1, createdAt: -1 });

const courseSettingSchema = new Schema({
  slug: { type: String, required: true, unique: true },
  status: { type: String, enum: ["open", "upcoming", "closed"], required: true },
  seats: { type: Number, default: null }, // null = no limit
  closesOn: { type: String, default: null }, // YYYY-MM-DD, last date to register
  registered: { type: Number, default: 0 },
});

const counterSchema = new Schema({
  _id: String,
  value: { type: Number, default: 0 },
});

const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);

export const Registration = model("Registration", registrationSchema);
export const CourseSetting = model("CourseSetting", courseSettingSchema);
export const Counter = model("Counter", counterSchema);
