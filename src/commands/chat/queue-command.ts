import { UserGame } from '@prisma/client';
import {
    ApplicationCommandOptionChoiceData,
    AutocompleteFocusedOption,
    AutocompleteInteraction,
    ChannelType,
    ChatInputCommandInteraction,
    Guild,
    PermissionsString,
    User,
} from 'discord.js';
import { RateLimiter } from 'discord.js-rate-limiter';

import { CreateMatchDto, CreateUserDto, CreateUserGameDto } from '../../models/dto/index.js';
import { Language } from '../../models/enum-helpers/index.js';
import { EventData } from '../../models/internal-models.js';
import {
    DatabaseService,
    ElasticsearchService,
    Lang,
    Logger,
    RedisService,
} from '../../services/index.js';
import { ClientUtils, FormatUtils, InteractionUtils, MessageUtils } from '../../utils/index.js';
import { Command, CommandDeferType } from '../index.js';

export class QueueCommand implements Command {
    constructor(
        private readonly prisma: DatabaseService,
        private readonly redis: RedisService,
        private readonly elasticsearch: ElasticsearchService
    ) {}

    public names = [Lang.getRef('chatCommands.queue', Language.Default)];
    public cooldown = new RateLimiter(1, 5000);
    public deferType = CommandDeferType.HIDDEN;
    public requireClientPerms: PermissionsString[] = ['ManageChannels'];
    public requireUserPerms: PermissionsString[] = [];

    public async autocomplete(
        intr: AutocompleteInteraction,
        option: AutocompleteFocusedOption
    ): Promise<ApplicationCommandOptionChoiceData[]> {
        if (option.value === '') {
            const search = await this.elasticsearch.search('games', {
                term: {
                    'guild.discordGuildId': intr.guild.id,
                },
            });
            return search
                .map(record => ({
                    name: record.name,
                    value: record.id,
                }))
                .sort((a, b) =>
                    a.name.localeCompare(b.name, undefined, {
                        sensitivity: 'base',
                        numeric: true,
                        ignorePunctuation: true,
                    })
                );
        }
        const search = await this.elasticsearch.search('games', {
            bool: {
                must: [
                    {
                        term: {
                            'guild.discordGuildId': intr.guild.id,
                        },
                    },
                    {
                        match_phrase_prefix: {
                            name: {
                                query: option.value,
                                slop: 5,
                            },
                        },
                    },
                ],
            },
        });
        const options: ApplicationCommandOptionChoiceData[] = search.map(record => ({
            name: record.name,
            value: record.id,
        }));
        return options;
    }

    public async execute(intr: ChatInputCommandInteraction, data: EventData): Promise<void> {
        let args = {
            gameId: intr.options.getString(Lang.getRef('arguments.game', Language.Default)),
        };

        const discordUserId = data.discordUser.id;
        let user = await this.prisma.user.findUnique({
            where: { discordUserId: discordUserId },
        });
        // If user does not exist, create it
        if (!user) {
            const createUserDto = new CreateUserDto();
            createUserDto.discordUserId = discordUserId;
            user = await this.prisma.user.create({
                data: createUserDto,
            });
        }

        let userGame = await this.prisma.userGame.findFirst({
            where: { userId: user.id, gameId: args.gameId },
            include: { game: true },
        });
        // If userGame does not exist, create it
        if (!userGame) {
            const createUserGameDto = new CreateUserGameDto();
            createUserGameDto.userId = user.id;
            createUserGameDto.gameId = args.gameId;
            userGame = await this.prisma.userGame.create({
                data: createUserGameDto,
                include: {
                    game: true,
                },
            });
        }

        // Add user to matchmaking queue
        let queueKey = `${data.guild.id}_${userGame.gameId}_${process.env.MATCHMAKING_QUEUE_KEY}`;
        await this.redis.zAdd(queueKey, userGame.elo, user.discordUserId);

        // Notify user that they are in the queue
        await InteractionUtils.send(intr, `Queueing for ${userGame.game.name}...`);

        // Check if there is a player in the queue that matches the user's skill level
        let min = userGame.elo - 100;
        let max = userGame.elo + 100;
        let res = await this.matchmake(
            intr,
            data.guild,
            data.discordUser,
            userGame,
            queueKey,
            min,
            max
        );
        // If there is no match, retry every minute
        if (res == 0) {
            const retry = setInterval(async () => {
                min -= 100;
                max += 100;
                res = await this.matchmake(
                    intr,
                    data.guild,
                    data.discordUser,
                    userGame,
                    queueKey,
                    min,
                    max
                );
                // Stop retrying if the user has been matched or a matchmaking error occurred
                if (res == 2 || res == 1) {
                    clearInterval(retry);
                }
            }, 60000);
        }
    }

    private async matchmake(
        intr: ChatInputCommandInteraction,
        guild: Guild,
        user: User,
        userGame: UserGame,
        queueKey: string,
        min: number,
        max: number
    ): Promise<number> {
        let matches = await this.redis.zRange(queueKey, min, max, { BY: 'SCORE' });
        if (matches.includes(user.id)) {
            matches = matches.filter(id => id !== user.id);
        } else {
            // If own user id not in matches, then user has gotten a match
            return 2;
        }
        if (matches.length > 0) {
            let res: number;
            // Remove the matched players from the queue
            await this.redis.watch(queueKey);
            await this.redis.transactionalZRem(queueKey, [matches[0], user.id]).then(
                result => {
                    [res] = result;
                },
                err => {
                    Logger.error(err);
                }
            );
            if (res == 2) {
                // Notify both users that they have been matched
                const opponent = await ClientUtils.findMember(guild, matches[0]);
                const opponentUser = await this.prisma.user.findUnique({
                    where: { discordUserId: opponent.id },
                });
                const opponentUserGame = await this.prisma.userGame.findFirst({
                    where: { userId: opponentUser.id, gameId: userGame.gameId },
                });
                const createMatchDto = new CreateMatchDto();
                createMatchDto.playerIds = [userGame.userId, opponentUser.id];
                createMatchDto.userGameIds = [userGame.id, opponentUserGame.id];
                const match = await this.prisma.match.create({ data: createMatchDto });
                await guild.channels
                    .create({
                        name: `${user.displayName}-vs-${opponent.displayName}`,
                        type: ChannelType.GuildText,
                        permissionOverwrites: [
                            {
                                id: guild.id,
                                allow: ['ViewChannel'],
                            },
                        ],
                    })
                    .then(async channel => {
                        const submitResultCommand = await ClientUtils.findAppCommand(
                            intr.client,
                            Lang.getRef('chatCommands.submitResult', Language.Default)
                        );
                        MessageUtils.send(
                            channel,
                            `Matched ${FormatUtils.userMention(user.id)} with ${FormatUtils.userMention(opponent.id)}!\n` +
                                `Please proceed to play each other in a set (with any amount of matches) and run the ` +
                                `${FormatUtils.commandMention(submitResultCommand)} command after you're all done.\n\n` +
                                `Match ID: ${match.id}`
                        );
                    });
                return 2;
            } else if (res == 1) {
                // Notify the user that an error occurred while queueing
                await InteractionUtils.send(
                    intr,
                    `Error occurred while matchmaking. Please restart the queue.`
                );
                return 1;
            }
        }
        return 0;
    }
}
