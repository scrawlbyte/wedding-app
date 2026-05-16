import { getServerSession } from "next-auth";
import { authOptions } from "../app/api/auth/[...nextauth]/authOptions";
import { connectMongoDB } from "./mongodb";
import User from "../models/User";
import { getBearerToken, verifyAccessToken } from "./mobileAuth";

export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profile?: string;
};

export async function getAuthUser(req?: Request): Promise<AuthUser | null> {
  await connectMongoDB();

  const session = await getServerSession(authOptions);
  if (session?.user?.email) {
    const user = await User.findOne({ email: session.user.email });
    if (user) {
      return formatAuthUser(user);
    }
  }

  if (req) {
    const bearer = getBearerToken(req);
    if (bearer) {
      const payload = verifyAccessToken(bearer);
      if (payload?.sub) {
        const user = await User.findById(payload.sub);
        if (user) {
          return formatAuthUser(user);
        }
      }
    }
  }

  return null;
}

function formatAuthUser(user: {
  _id: { toString(): string };
  email: string;
  firstName: string;
  lastName: string;
  profile?: string;
}): AuthUser {
  return {
    id: user._id.toString(),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    profile: user.profile,
  };
}
