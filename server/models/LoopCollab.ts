import mongoose, { Schema } from "mongoose";
import type { CollabCursor, CollabRun } from "../../src/lib/developer-pro/collab-shared";

export interface ILoopCollabPeer {
  clientId: string;
  userId: string;
  name: string;
  imageUrl: string | null;
  color: number;
  cursor: CollabCursor | null;
  running: boolean;
  seenAt: Date;
}

export interface ILoopCollab {
  roomId: string;
  slug: string;
  hostId: string;
  ended: boolean;
  /** Merged Yjs document, base64. */
  state: string;
  rev: number;
  /** Recent updates so clients that are slightly behind get a small delta. */
  log: { rev: number; update: string }[];
  peers: ILoopCollabPeer[];
  /** Stable color per user for the life of the room. */
  seats: { userId: string; color: number }[];
  run: CollabRun | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const cursorSchema = new Schema(
  { lang: String, anchor: String, head: String },
  { _id: false },
);

const peerSchema = new Schema(
  {
    clientId: { type: String, required: true },
    userId: { type: String, required: true },
    name: { type: String, default: "" },
    imageUrl: { type: String, default: null },
    color: { type: Number, default: 0 },
    cursor: { type: cursorSchema, default: null },
    running: { type: Boolean, default: false },
    seenAt: { type: Date, required: true },
  },
  { _id: false },
);

const runSchema = new Schema(
  { id: String, clientId: String, name: String, color: Number, mode: String, lang: String, summary: String },
  { _id: false },
);

const schema = new Schema<ILoopCollab>(
  {
    roomId: { type: String, required: true, unique: true },
    slug: { type: String, required: true },
    hostId: { type: String, required: true, index: true },
    ended: { type: Boolean, default: false },
    state: { type: String, default: "" },
    rev: { type: Number, default: 0 },
    log: { type: [new Schema({ rev: Number, update: String }, { _id: false })], default: [] },
    peers: { type: [peerSchema], default: [] },
    seats: { type: [new Schema({ userId: String, color: Number }, { _id: false })], default: [] },
    run: { type: runSchema, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const LoopCollab =
  (mongoose.models.LoopCollab as mongoose.Model<ILoopCollab>) ||
  mongoose.model<ILoopCollab>("LoopCollab", schema);
