// Loads each given entry in Node, as a server does.
for (const path of process.argv.slice(2)) {
  const names = Object.keys(await import(path));
  if (names.length === 0) throw new Error(`${path} exports nothing`);
}
