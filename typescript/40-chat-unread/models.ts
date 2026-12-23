/** Channels and messages. */

const MENTION = /@(\w+)/g;

export interface Channel {
  readonly id: string; // stable, e.g. "C01"
  readonly name: string; // what people see and type, e.g. "general"; can be renamed
}

export interface Message {
  readonly id: number; // increases across the whole server
  readonly channelId: string;
  readonly author: string;
  readonly text: string;
}

export function mentions(message: Message, member: string): boolean {
  const names = [...message.text.matchAll(MENTION)].map((match) => match[1]);
  return names.includes(member) || names.includes('here');
}
