/** Score submissions: the board keeps each player's best run. */

export interface ScoreEntry {
  readonly player: string;
  readonly score: number;
  readonly achievedAt: Date;
}

export class ScoreBoard {
  private best = new Map<string, ScoreEntry>();

  /**
   * Records a run. Returns true if it's the player's new best.
   *
   * Matching your own best doesn't count: the earlier time is kept, so you can't
   * jump ahead of a tie by replaying.
   */
  submit(player: string, score: number, at: Date): boolean {
    if (score < 0) {
      throw new Error("score can't be negative");
    }
    const best = this.best.get(player);
    if (best && score <= best.score) {
      return false;
    }
    this.best.set(player, { player, score, achievedAt: at });
    return true;
  }

  entries(): ScoreEntry[] {
    return [...this.best.values()];
  }
}
