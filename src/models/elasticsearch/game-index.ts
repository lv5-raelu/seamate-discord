import { DatabaseService, ElasticsearchService } from '../../services/index.js';

export class GameIndex {
    name: string;
    guild: object;

    public async refreshIndexes(): Promise<void> {
        const prisma = new DatabaseService();
        const elasticsearch = new ElasticsearchService();

        const games = await prisma.game.findMany();
        await elasticsearch.deleteIndex('games');
        for (const game of games) {
            await elasticsearch.index('games', game.id, {
                name: game.name,
                guild: { discordGuildId: game.guild.discordGuildId, name: game.name },
            });
        }
    }
}
