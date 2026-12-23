/** The chat server: channels, members, messages and read markers. */

import type { Channel, Message } from './models.ts';
import { ReadState } from './read-state.ts';

export class ChatServer {
  readonly channels = new Map<string, Channel>();
  readonly members = new Map<string, Set<string>>(); // key: channel id
  readonly messages: Message[] = [];
  readonly readState = new ReadState();
  private nextId = 1;

  createChannel(channelId: string, name: string, members: string[]): Channel {
    const channel: Channel = { id: channelId, name };
    this.channels.set(channelId, channel);
    this.members.set(channelId, new Set(members));
    return channel;
  }

  find(channelName: string): Channel {
    for (const channel of this.channels.values()) {
      if (channel.name === channelName.replace(/^#/, '')) {
        return channel;
      }
    }
    throw new Error(`no channel ${channelName}`);
  }

  isMember(person: string, channelId: string): boolean {
    return this.members.get(channelId)?.has(person) ?? false;
  }

  history(channelId: string): Message[] {
    return this.messages.filter((message) => message.channelId === channelId);
  }

  post(author: string, channelName: string, text: string): Message {
    const channel = this.find(channelName);
    if (!this.isMember(author, channel.id)) {
      throw new Error(`${author} isn't in #${channel.name}`);
    }
    const message: Message = { id: this.nextId++, channelId: channel.id, author, text };
    this.messages.push(message);
    // You've obviously read your own message.
    this.readState.markRead(author, channel.id, message.id);
    return message;
  }

  /** What the app calls when you click a channel: returns its history and marks it read. */
  openChannel(member: string, channelName: string): Message[] {
    const channel = this.find(channelName);
    const history = this.history(channel.id);
    const latest = history.at(-1);
    if (latest) {
      this.readState.markRead(member, channelName, latest.id);
    }
    return history;
  }
}
