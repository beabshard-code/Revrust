import { NextAuthOptions } from "next-auth";
import SteamProvider from "next-auth-steam";
import { prisma } from "./prisma";

export function getAuthOptions(req?: any): NextAuthOptions {
  // Более надежное определение хоста и URL для App Router
  const host = req?.headers?.get?.("host") || 
               req?.headers?.host || 
               process.env.NEXTAUTH_URL?.replace(/^https?:\/\//, "") || 
               "localhost:3000";

  // next-auth-steam ожидает объект запроса в стиле Node.js (IncomingMessage)
  // В App Router мы получаем Web Request, поэтому делаем "фейковый" объект
  const proto = req?.headers?.get?.("x-forwarded-proto") || "https";
  const fullUrl = req?.url || `${proto}://${host}`;

  const request = {
    url: fullUrl,
    method: "GET",
    headers: {
      host,
      "x-forwarded-host": host,
      "x-forwarded-proto": proto,
    },
  };

  return {
    providers: [
      SteamProvider(request as any, {
        clientSecret: process.env.STEAM_API_KEY!,
        callbackUrl: `${process.env.NEXTAUTH_URL}/api/auth/callback/steam`,
      }),
    ],
    secret: process.env.NEXTAUTH_SECRET || "REVENANT_RUST_SECRET_KEY_12345",
    callbacks: {
      async session({ session, token }: any) {
        if (token.steamId) {
          session.user.steamId = token.steamId;
          
          let user = await prisma.user.findUnique({
            where: { steamId: token.steamId },
          });

          if (!user) {
            user = await prisma.user.create({
              data: {
                steamId: token.steamId,
                username: session.user?.name || "Unknown Ghost",
                avatar: session.user?.image,
                isAdmin: ["76561199841653079", "76561198793802087"].includes(token.steamId),
              },
            });
          }

          session.user.id = user.id;
          session.user.isAdmin = user.isAdmin;
          session.user.balance = user.balance;
        }
        return session;
      },
      async jwt({ token, profile }: any) {
        if (profile) {
          token.steamId = profile.steamid;
        }
        return token;
      },
    },
  };
}
