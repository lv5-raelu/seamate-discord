import { ChatInputCommandInteraction, PermissionsString } from 'discord.js';
import { RateLimiter } from 'discord.js-rate-limiter';

import { CreateGameDto } from '../../models/dto/index.js';
import { GameIndex } from '../../models/elasticsearch/index.js';
import { Language } from '../../models/enum-helpers/index.js';
import { EventData } from '../../models/internal-models.js';
import { DatabaseService, ElasticsearchService, Lang } from '../../services/index.js';
import { InteractionUtils } from '../../utils/index.js';
import { Command, CommandDeferType } from '../index.js';

export class CreateGameCommand implements Command {
    constructor(
        private readonly prisma: DatabaseService,
        private readonly elasticsearch: ElasticsearchService
    ) {}

    public names = [Lang.getRef('chatCommands.createGame', Language.Default)];
    public cooldown = new RateLimiter(1, 5000);
    public deferType = CommandDeferType.HIDDEN;
    public requireClientPerms: PermissionsString[] = [];
    public requireUserPerms: PermissionsString[] = ['ManageGuild'];

    public async execute(intr: ChatInputCommandInteraction, data: EventData): Promise<void> {
        let args = {
            name: intr.options.getString(Lang.getRef('arguments.name', Language.Default)),
        };

        const createGameDto = new CreateGameDto();
        createGameDto.name = args.name;
        createGameDto.guild = {
            name: data.guild.name,
            discordGuildId: data.guild.id,
        };
        const result = await this.prisma.game.create({ data: createGameDto });
        const gameIndex = new GameIndex();
        gameIndex.name = result.name;
        gameIndex.guild = {
            name: result.guild.name,
            discordGuildId: result.guild.discordGuildId,
        };
        await this.elasticsearch.index('games', result.id, gameIndex);
        await InteractionUtils.send(intr, `Successfully created a new game: "${result.name}"`);
    }
}
