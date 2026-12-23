/** Sidebar badges: '3' for unread messages, '@1' when some of them mention you. */

import type { ChatServer } from './chat.ts';
import { mentions, type Channel } from './models.ts';

export interface Badge {
  readonly unread: number;
  readonly mentions: number;
}

export function label(badge: Badge): string {
  if (badge.mentions > 0) {
    return `@${badge.mentions}`;
  }
  return badge.unread > 0 ? String(badge.unread) : '';
}

export function badgeFor(server: ChatServer, member: string, channel: Channel): Badge {
  const seen = server.readState.lastSeen(member, channel.id);
  const unread = server.history(channel.id).filter((m) => m.id > seen && m.author !== member);
  return { unread: unread.length, mentions: unread.filter((m) => mentions(m, member)).length };
}

export function sidebar(server: ChatServer, member: string): { name: string; badge: Badge }[] {
  return [...server.channels.values()]
    .filter((channel) => server.isMember(member, channel.id))
    .sort((a, b) => (a.id < b.id ? -1 : 1))
    .map((channel) => ({ name: channel.name, badge: badgeFor(server, member, channel) }));
}
