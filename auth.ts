import NextAuth from 'next-auth';
import Discord from 'next-auth/providers/discord';
import { prisma } from '@/lib/prisma';

const GUILD_ID = '1479333966103187468';
const PRIMARY_ADMIN_DISCORD_ID = '774799037458546718';

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: 'jwt' },
  providers: [
    Discord({
      authorization: { params: { scope: 'identify email guilds' } }
    })
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (!account?.access_token || account.provider !== 'discord' || !profile) return false;

      const guildsResponse = await fetch('https://discord.com/api/users/@me/guilds', {
        headers: { Authorization: `Bearer ${account.access_token}` },
        cache: 'no-store'
      });

      if (!guildsResponse.ok) return false;
      const guilds = (await guildsResponse.json()) as Array<{ id: string }>;
      const inGuild = guilds.some((guild) => guild.id === GUILD_ID);
      if (!inGuild) return false;

      const discordProfile = profile as {
        id: string;
        username: string;
        global_name?: string;
        avatar?: string;
        email?: string;
      };

      await prisma.user.upsert({
        where: { discordId: discordProfile.id },
        update: {
          username: discordProfile.global_name ?? discordProfile.username,
          avatar: discordProfile.avatar
            ? `https://cdn.discordapp.com/avatars/${discordProfile.id}/${discordProfile.avatar}.png`
            : null,
          email: discordProfile.email ?? undefined,
          isAdmin: discordProfile.id === PRIMARY_ADMIN_DISCORD_ID
        },
        create: {
          discordId: discordProfile.id,
          username: discordProfile.global_name ?? discordProfile.username,
          avatar: discordProfile.avatar
            ? `https://cdn.discordapp.com/avatars/${discordProfile.id}/${discordProfile.avatar}.png`
            : null,
          email: discordProfile.email,
          isAdmin: discordProfile.id === PRIMARY_ADMIN_DISCORD_ID
        }
      });

      return true;
    },
    async jwt({ token, profile }) {
      if (profile) {
        const discordProfile = profile as { id: string };
        const user = await prisma.user.findUnique({ where: { discordId: discordProfile.id } });
        if (user) {
          token.id = user.id;
          token.discordId = user.discordId;
          token.emailVerified = user.emailVerified;
          token.isAdmin = user.isAdmin;
        }
      }

      if (token.discordId) {
        const user = await prisma.user.findUnique({ where: { discordId: String(token.discordId) } });
        if (user) {
          token.id = user.id;
          token.emailVerified = user.emailVerified;
          token.isAdmin = user.isAdmin;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? '');
        session.user.discordId = String(token.discordId ?? '');
        session.user.emailVerified = Boolean(token.emailVerified);
        session.user.isAdmin = Boolean(token.isAdmin);
      }
      return session;
    }
  },
  pages: {
    signIn: '/'
  }
});
