import mongoose from "mongoose";

const recordSchema = new mongoose.Schema({
  amount: Number,
  type: {
    type: String,
    enum: ["income", "expense"]
  },
  category: String,
  date: Date,
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }
}, { timestamps: true });

recordSchema.index({ type: 1, category: 1, date: -1 });

export default mongoose.model("Record", recordSchema);