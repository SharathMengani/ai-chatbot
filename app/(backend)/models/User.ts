import mongoose, { Schema, model, models } from "mongoose";

const UserSchema = new Schema({
    name: {
        type: String,
        required: true,
    },

    email: {
        type: String,
        required: true,
        unique: true,
    },

    password: {
        type: String,
        required: false,
    },

    image: {
        type: String,
        default: "",
    },

    resetPasswordToken: {
        type: String,
        default: null,
    },

    resetPasswordExpires: {
        type: Date,
        default: null,
    },
    provider: {
        type: String,
        enum: ["credentials", "google", "github"],
        default: "credentials",
    },
    loginHistory: [
        {
            ip: { type: String },
            userAgent: { type: String },
            loggedInAt: { type: Date, default: Date.now },
        },
    ],
});

export const User =
    models.User || model("User", UserSchema);