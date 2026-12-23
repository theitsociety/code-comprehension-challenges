/** Two polls in the community chat. */

import { AlreadyVoted, PollBoard, UnknownOption, type Poll } from './polls.ts';
import { render } from './results.ts';

function cast(poll: Poll, member: string, option: string): void {
  try {
    poll.vote(member, option);
    console.log(`  ${member} voted '${option}'`);
  } catch (e) {
    if (!(e instanceof AlreadyVoted || e instanceof UnknownOption)) {
      throw e;
    }
    console.log(`  ${member}: vote not counted (${e.name}: ${e.message})`);
  }
}

function main(): void {
  const board = new PollBoard();

  const day = board.create('Which day for the next meetup?', ['Tuesday', 'Thursday', 'Saturday']);
  console.log(`${day.id}: ${day.question}`);
  cast(day, 'ayse', 'Thursday');
  cast(day, 'mehmet', 'saturday');
  cast(day, 'lena', 'Thursday');
  cast(day, 'omar', 'Sunday');
  cast(day, 'ayse', 'Tuesday');

  const topic = board.create('Workshop topic?', ['TypeScript', 'Cloud', 'Interviews']);
  console.log(`\n${topic.id}: ${topic.question}`);
  cast(topic, 'zeynep', 'Interviews');
  cast(topic, 'ayse', 'TypeScript');
  cast(topic, 'omar', 'Cloud');
  cast(topic, 'lena', 'interviews');

  console.log('\nresults:');
  for (const poll of board.polls.values()) {
    for (const line of render(poll)) {
      console.log(`  ${line}`);
    }
  }
}

main();
