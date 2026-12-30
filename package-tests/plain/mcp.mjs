// Starts `noda-ui mcp` the way an assistant does and asks it for components, icons and a guide.
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const client = new Client({ name: 'package-test', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: 'npx', args: ['noda-ui', 'mcp'] }));

async function ask(name, args, ...parts) {
  const result = await client.callTool({ name, arguments: args });
  const text = result.content.map((item) => item.text).join('\n');
  for (const part of parts)
    if (!text.includes(part)) throw new Error(`${name} ${JSON.stringify(args)}: no "${part}" in\n${text}`);
  return result;
}
const { tools } = await client.listTools();
if (tools.length !== 4) throw new Error(`4 tools expected: ${tools.map((tool) => tool.name).join(', ')}`);
if (!client.getInstructions()?.includes('search_components')) throw new Error('The server sent no instructions');

await ask('search_components', { query: 'confirm deleting' }, 'Alert Dialog');
await ask('search_components', { query: 'pick a date range', limit: 3 }, 'Date Range Field');
await ask('get_component', { name: 'IconButton' }, '# Icon Button', "from 'noda-ui'", '## Props', '## Examples');
await ask('search_icons', { query: 'search user' }, 'MagnifyingGlass', 'UserCircle');
await ask('get_guide', { topic: 'setup' }, 'noda-ui/styles.css', 'data-theme');
for (const topic of ['choosing', 'layout', 'patterns', 'tokens']) await ask('get_guide', { topic }, '# ');

const unknown = await ask('get_component', { name: 'Date Wheel' }, 'no component', 'Date Picker');
if (!unknown.isError) throw new Error('An unknown component has to be an error');
await client.close();
