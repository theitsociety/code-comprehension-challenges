/** Invitations and the replies to them. */

export type Reply = 'pending' | 'yes' | 'no';

export interface Invitation {
  readonly name: string;
  readonly plusOnesAllowed: number;
  response: Reply;
  plusOnes: number;
}

/** Seats this invitation uses: the guest and their plus-ones, if they're coming. */
export function partySize(invitation: Invitation): number {
  return invitation.response === 'yes' ? 1 + invitation.plusOnes : 0;
}
