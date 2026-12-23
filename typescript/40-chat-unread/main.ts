/** A morning in the team chat. */

import { label, sidebar } from './badges.ts';
import { ChatServer } from './chat.ts';

const PEOPLE = ['alice', 'bob', 'cem'];

function printSidebars(server: ChatServer, title: string): void {
  console.log(`\n[${title}]`);
  for (const person of PEOPLE) {
    const cells = sidebar(server, person).map(({ name, badge }) => `#${name} ${label(badge) || '-'}`);
    console.log(`  ${person.padEnd(6)} ${cells.join('   ')}`);
  }
}

function main(): void {
  const server = new ChatServer();
  server.createChannel('C01', 'general', ['alice', 'bob', 'cem']);
  server.createChannel('C02', 'random', ['alice', 'bob']);
  server.createChannel('C03', 'release', ['alice', 'cem']);

  server.post('bob', '#general', 'Morning! Standup moved to 10:30');
  server.post('alice', '#general', 'Thanks, see you there');
  server.post('cem', '#general', '@alice can you review the release notes?');
  server.post('bob', '#random', 'Anyone up for lunch at the new place?');
  server.post('cem', '#release', 'Build 4.2 is green');
  server.post('cem', '#release', '@here tagging the release at 14:00');
  server.post('bob', '#general', 'Room changed to Atlas');
  printSidebars(server, '09:45');

  for (const message of server.openChannel('alice', '#general')) {
    console.log(`  alice reads: ${message.author}: ${message.text}`);
  }
  server.openChannel('alice', '#release');
  server.openChannel('bob', '#random');
  printSidebars(server, '10:00, after alice opened #general and #release, bob opened #random');

  server.post('alice', '#release', 'Notes reviewed, all good');
  server.post('bob', '#general', 'Starting in 5');
  printSidebars(server, '10:25');
}

main();
