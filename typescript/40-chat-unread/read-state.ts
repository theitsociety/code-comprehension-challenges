/** Read markers: per member and channel, the id of the last message they've seen. */

export class ReadState {
  private markers = new Map<string, number>(); // key: "member/channel"

  markRead(member: string, channel: string, messageId: number): void {
    // Markers only move forward: an old tab can't make messages unread again.
    if (messageId > this.lastSeen(member, channel)) {
      this.markers.set(`${member}/${channel}`, messageId);
    }
  }

  lastSeen(member: string, channel: string): number {
    return this.markers.get(`${member}/${channel}`) ?? 0;
  }
}
