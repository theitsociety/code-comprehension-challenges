/** An event at a venue with a fixed capacity. Guests reply to their invitation and may change their reply. */

import { type Invitation, partySize } from './guests.ts';

export class EventFull extends Error {}

export class Event {
  readonly title: string;
  readonly capacity: number;
  readonly invitations = new Map<string, Invitation>(); // key: guest name
  private seatsTaken = 0;

  constructor(title: string, capacity: number) {
    this.title = title;
    this.capacity = capacity;
  }

  invite(name: string, plusOnesAllowed = 0): Invitation {
    const invitation: Invitation = { name, plusOnesAllowed, response: 'pending', plusOnes: 0 };
    this.invitations.set(name, invitation);
    return invitation;
  }

  seatsLeft(): number {
    return this.capacity - this.seatsTaken;
  }

  /** Records a reply (a new one, or a change of mind). Throws EventFull if the party doesn't fit. */
  rsvp(name: string, attending: boolean, plusOnes = 0): void {
    const invitation = this.invitations.get(name);
    if (!invitation) {
      throw new Error(`${name} wasn't invited`);
    }
    if (plusOnes > invitation.plusOnesAllowed) {
      throw new RangeError(`${name} may bring ${invitation.plusOnesAllowed} plus-one(s), not ${plusOnes}`);
    }
    const party = attending ? 1 + plusOnes : 0;
    if (party > this.seatsLeft()) {
      throw new EventFull(`${name} needs ${party} seat(s), only ${this.seatsLeft()} left`);
    }
    invitation.response = attending ? 'yes' : 'no';
    invitation.plusOnes = attending ? plusOnes : 0;
    this.seatsTaken += party;
  }

  guestList(): Invitation[] {
    return [...this.invitations.values()]
      .filter((invitation) => invitation.response === 'yes')
      .sort((a, b) => (a.name < b.name ? -1 : 1));
  }

  headcount(): number {
    return [...this.invitations.values()].reduce((seats, invitation) => seats + partySize(invitation), 0);
  }
}
