// The pipe closes even if the Python parent is killed or its console closes.
process.stdin.on('end', () => process.exit(0));
if (process.argv.includes('--port')) process.stdin.resume();

