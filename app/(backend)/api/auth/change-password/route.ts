import { connectDB } from "@/app/(backend)/lib/mongodb";
import { authOptions } from "@/app/(backend)/lib/auth";
import { User } from "@/app/(backend)/models/User";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

const bcrypt = await import("bcrypt");

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const { currentPassword, newPassword } = await req.json();

    if (!newPassword) {
      return NextResponse.json(
        {
          error: "New password is required",
        },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({
      email: session.user.email,
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const hadPassword = !!existingUser.password;

    // User already has a password → validate current password
    if (hadPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Current password is required" },
          { status: 400 }
        );
      }

      const isCurrentPasswordValid = await bcrypt.compare(
        currentPassword,
        existingUser.password
      );

      if (!isCurrentPasswordValid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 401 }
        );
      }
    }

    // Hash and save new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    existingUser.password = hashedPassword;

    // Optional:
    // existingUser.provider = "credentials";

    await existingUser.save();

    return NextResponse.json(
      {
        message: hadPassword
          ? "Password changed successfully"
          : "Password set successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Change password error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}