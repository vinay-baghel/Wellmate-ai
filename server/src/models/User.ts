
import { Schema, model, InferSchemaType } from "mongoose";

// 1. Define the User Schema
const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  {
    timestamps: true,
  }
);

// 2. Infer TypeScript type from Schema
export type IUser = InferSchemaType<typeof userSchema>;

// 3. Create Mongoose Model
const UserModel = model("User", userSchema);

export default UserModel;
