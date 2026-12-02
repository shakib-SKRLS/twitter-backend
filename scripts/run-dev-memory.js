// Dev-only runner: starts an in-memory MongoDB, points the app at it, then
// starts the server. No system MongoDB needed.
// Usage: npm run dev:memory
// Requires the mongodb-memory-server devDependency.
const { MongoMemoryServer } = require('mongodb-memory-server');

async function main() {
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    process.env.MONGODB_URI = uri;
    console.log(`In-memory MongoDB started at ${uri}`);

    // The app reads MONGODB_URI when it connects (after listen in start()).
    require('../src/index');

    const shutdown = async () => {
        console.log('\nStopping in-memory MongoDB...');
        await mongod.stop();
        process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

main().catch((err) => {
    console.error('Failed to start in-memory MongoDB:', err);
    process.exit(1);
});
