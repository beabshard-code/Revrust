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

  const steamProvider = SteamProvider(request as any, {
    // Библиотека требует непустой clientSecret, но для OpenID-входа
    // нам достаточно steamId из callback. Если Web API ответит HTML,
    // ниже сработает fallback и вход не сломается.
    clientSecret: process.env.STEAM_API_KEY || "steam-openid-fallback",
    callbackUrl: `${process.env.NEXTAUTH_URL}/api/auth/callback`,
  });

  steamProvider.userinfo = {
    async request(ctx: any) {
      const steamId = ctx?.tokens?.steamId;

      if (!steamId) {
        throw new Error("Steam ID not found in callback token");
      }

      if (process.env.STEAM_API_KEY) {
        try {
          const url = new URL("https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002");
          url.searchParams.set("key", process.env.STEAM_API_KEY);
          url.searchParams.set("steamids", steamId);

          const response = await fetch(url.toString(), {
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
          });

          const raw = await response.text();
          console.log("Steam API Raw Response:", raw);

          try {
            const data = JSON.parse(raw);
            const player = data?.response?.players?.[0];
            if (player) {
              console.log("Steam API Player Data:", player);
              return {
                steamid: player.steamid,
                personaname: player.personaname,
                avatarfull: player.avatarfull,
              };
            }
          } catch (e) {
            console.error("Steam profile API JSON parse error:", e);
          }
        } catch (error) {
          console.error("Steam profile API request failed:", error);
        }
      }

      // Fallback: даем войти даже если Steam Web API не вернул профиль.
      return {
        steamid: steamId,
        personaname: `Steam ${steamId}`,
        avatarfull: null,
      };
    },
  };

  return {
    providers: [
      steamProvider,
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
                username: session.user?.name || `Steam ${token.steamId}`,
                avatar: session.user?.image,
                isAdmin: ["76561199841653079", "76561198793802087"].includes(token.steamId),
              },
            });
          } else {
            // Update username and avatar if they changed or were fallback values
            await prisma.user.update({
              where: { id: user.id },
              data: {
                username: session.user?.name || user.username,
                avatar: session.user?.image || user.avatar,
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
