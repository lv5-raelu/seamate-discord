import repl from 'node:repl';

import { DatabaseService, ElasticsearchService, RedisService } from './services/index.js';

const prisma = new DatabaseService();
const redis = new RedisService();
const elasticsearch = new ElasticsearchService();

const replServer = repl.start({
    prompt: '[Node.js][Console]> ',
});

replServer.context.prisma = prisma;
replServer.context.redis = redis;
replServer.context.elasticsearch = elasticsearch;
