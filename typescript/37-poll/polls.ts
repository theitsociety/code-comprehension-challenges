/** Polls and votes. Each member gets one vote per poll. */

export class AlreadyVoted extends Error {
  override name = 'AlreadyVoted';
}

export class UnknownOption extends Error {
  override name = 'UnknownOption';
}

const NO_BALLOTS = new Map<string, string>();

export class Poll {
  readonly id: string;
  readonly question: string;
  readonly options: string[];
  readonly ballots: Map<string, string>;
  closed = false;

  /** `ballots` maps member -> chosen option; pass it when loading a poll that already has votes. */
  constructor(id: string, question: string, options: string[], ballots: Map<string, string> = NO_BALLOTS) {
    this.id = id;
    this.question = question;
    this.options = options;
    this.ballots = ballots;
  }

  vote(member: string, option: string): void {
    if (this.closed) {
      throw new Error(`poll ${this.id} is closed`);
    }
    const choice = this.matchOption(option);
    if (this.ballots.has(member)) {
      throw new AlreadyVoted(`${member} already voted on ${this.id}`);
    }
    this.ballots.set(member, choice);
  }

  /** Members type options by hand, so 'friday' matches 'Friday'. */
  private matchOption(option: string): string {
    const typed = option.trim().toLowerCase();
    const known = this.options.find((o) => o.toLowerCase() === typed);
    if (known === undefined) {
      throw new UnknownOption(option);
    }
    return known;
  }
}

export class PollBoard {
  readonly polls = new Map<string, Poll>();

  create(question: string, options: string[]): Poll {
    const poll = new Poll(`poll-${this.polls.size + 1}`, question, options);
    this.polls.set(poll.id, poll);
    return poll;
  }
}
