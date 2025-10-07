import { ChatInputCommandInteraction, PermissionsString } from 'discord.js';
import { RateLimiter } from 'discord.js-rate-limiter';

import { Language } from '../../models/enum-helpers/index.js';
import { EventData } from '../../models/internal-models.js';
import { DatabaseService, Lang } from '../../services/index.js';
import { MatchmakingUtils } from '../../utils/index.js';
import { Command, CommandDeferType } from '../index.js';

export class SubmitResultCommand implements Command {
    constructor(private readonly prisma: DatabaseService) {}

    public names = [Lang.getRef('chatCommands.submitResult', Language.Default)];
    public cooldown = new RateLimiter(1, 5000);
    public deferType = CommandDeferType.HIDDEN;
    public requireClientPerms: PermissionsString[] = ['ManageChannels'];
    public requireUserPerms: PermissionsString[] = [];

    public async execute(intr: ChatInputCommandInteraction, data: EventData): Promise<void> {
        let args = {
            matchId: intr.options.getString(Lang.getRef('arguments.matchId', Language.Default)),
            wins: intr.options.getInteger(Lang.getRef('arguments.wins', Language.Default)),
            losses: intr.options.getInteger(Lang.getRef('arguments.losses', Language.Default)),
        };

        const discordUserId = data.discordUser.id;
        const user = await this.prisma.user.findUnique({
            where: { discordUserId: discordUserId },
        });
        const userGame = await this.prisma.userGame.findFirst({
            where: {
                userId: user.id,
            },
        });
        const match = await this.prisma.match.findUnique({
            where: {
                id: args.matchId,
            },
            include: { userGames: true },
        });
        const opponentUserGame = match.userGames.filter(
            oppUserGame => oppUserGame.id !== userGame.id
        )[0];

        const score = MatchmakingUtils.getScore(args.wins, args.wins + args.losses);
        const isWinner = score > 0.5 ? true : false;
        const kFactor = MatchmakingUtils.calculateKFactor(userGame.elo, isWinner);
        const expectedWinProbability = MatchmakingUtils.calculateExpectedWinProbability(
            userGame.elo,
            opponentUserGame.elo
        );
        const newRating = MatchmakingUtils.calculateNewRating(
            userGame.elo,
            kFactor,
            score,
            expectedWinProbability
        );

        await this.prisma.match.update({
            where: {
                id: match.id,
            },
            data: {
                winnerId: isWinner ? user.id : opponentUserGame.userId,
                loserId: isWinner ? opponentUserGame.userId : user.id,
                winnerElo: isWinner ? newRating : 0,
            },
        });
    }
}
