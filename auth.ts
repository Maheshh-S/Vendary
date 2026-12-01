import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { PrismaAdapter } from "@auth/prisma-adapter";
import authConfig from "@/auth.config";
import { GetUserByEmail, GetUserById } from "./actions/user";
import { LoginSchema } from "./schemas/auth/login-schema";
import { getDummyHash } from "@/lib/dummy-hash";
const db = prisma;

export const { auth, handlers, signIn, signOut, unstable_update } = NextAuth({
  ...authConfig,
  pages: {
    signIn: "/login",
    error: "/error",
  },
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt",
  },
  providers: [
    ...authConfig.providers,
    CredentialsProvider({
      name: "credentials",
      async authorize(credentials) {
        const { success, data } = LoginSchema.safeParse(credentials);

        if (!success) {
          return null;
        }

        const user = await GetUserByEmail(data?.email);

        // Always run a bcrypt compare (dummy hash when user not found)
        // so timing does not reveal whether the account exists.
        const hashToCompare = user?.password ?? (await getDummyHash());
        const password_match = await bcrypt.compare(data.password, hashToCompare);

        if (user && password_match) {
          return user;
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      const existingUser = await GetUserById(user.id);
      if (account?.provider !== "credentials") {
        //allow OAuth users to login without email verification
        return true;
      }
      if (!existingUser || !existingUser?.emailVerified) {
        //dont allow non verified users to login
        return false;
      }
      // TODO : Add 2FA check
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (!token.sub) return token; // User Logged Out

      if (trigger === "update" && session?.user) {
        if (typeof session.user.name === "string" || session.user.name === null) {
          token.name = session.user.name;
        }
        if (typeof session.user.image === "string" || session.user.image === null) {
          token.picture = session.user.image;
        }
        token.refreshedAt = Date.now();
        return token;
      }

      const JWT_REFRESH_TTL_MS = 5 * 60 * 1000;
      const isStale =
        typeof token.refreshedAt !== "number" ||
        Date.now() - token.refreshedAt > JWT_REFRESH_TTL_MS;

      if (!user && trigger !== "update" && !isStale) {
        return token;
      }

      const existingUser = await GetUserById(token.sub);
      if (!existingUser) return token;
      token.role = existingUser.role;
      token.email = existingUser.email;
      const nameParts = [existingUser.firstName, existingUser.lastName]
        .map((part) => part?.trim())
        .filter((part): part is string => Boolean(part));
      // Prefer the stored display name; otherwise join only the parts that
      // exist so an OAuth user without a first/last name never shows
      // "null null" in the header.
      token.name = existingUser.name?.trim() || (nameParts.length > 0 ? nameParts.join(" ") : null);
      token.picture = existingUser.image ?? existingUser.profilePic ?? null;
      token.refreshedAt = Date.now();

      return token;
    },
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }
      if (token.role && session.user) {
        session.user.role = token.role;
      }
      if (token.picture && session.user) {
        session.user.image = token.picture;
      }
      if (session.user && token.email) {
        session.user.name = token.name;
        session.user.email = token.email;
      }
      return session;
    },
  },
});
