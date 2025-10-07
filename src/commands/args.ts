import { APIApplicationCommandBasicOption, ApplicationCommandOptionType } from 'discord.js';

import { DevCommandName, HelpOption, InfoOption } from '../enums/index.js';
import { Language } from '../models/enum-helpers/index.js';
import { Lang } from '../services/index.js';

export class Args {
    public static readonly DEV_COMMAND: APIApplicationCommandBasicOption = {
        name: Lang.getRef('arguments.command', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('arguments.command'),
        description: Lang.getRef('argDescs.devCommand', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('argDescs.devCommand'),
        type: ApplicationCommandOptionType.String,
        choices: [
            {
                name: Lang.getRef('devCommandNames.info', Language.Default),
                name_localizations: Lang.getRefLocalizationMap('devCommandNames.info'),
                value: DevCommandName.INFO,
            },
        ],
    };
    public static readonly HELP_OPTION: APIApplicationCommandBasicOption = {
        name: Lang.getRef('arguments.option', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('arguments.option'),
        description: Lang.getRef('argDescs.helpOption', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('argDescs.helpOption'),
        type: ApplicationCommandOptionType.String,
        choices: [
            {
                name: Lang.getRef('helpOptionDescs.contactSupport', Language.Default),
                name_localizations: Lang.getRefLocalizationMap('helpOptionDescs.contactSupport'),
                value: HelpOption.CONTACT_SUPPORT,
            },
            {
                name: Lang.getRef('helpOptionDescs.commands', Language.Default),
                name_localizations: Lang.getRefLocalizationMap('helpOptionDescs.commands'),
                value: HelpOption.COMMANDS,
            },
        ],
    };
    public static readonly INFO_OPTION: APIApplicationCommandBasicOption = {
        name: Lang.getRef('arguments.option', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('arguments.option'),
        description: Lang.getRef('argDescs.infoOption', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('argDescs.infoOption'),
        type: ApplicationCommandOptionType.String,
        choices: [
            {
                name: Lang.getRef('infoOptions.about', Language.Default),
                name_localizations: Lang.getRefLocalizationMap('infoOptions.about'),
                value: InfoOption.ABOUT,
            },
            {
                name: Lang.getRef('infoOptions.translate', Language.Default),
                name_localizations: Lang.getRefLocalizationMap('infoOptions.translate'),
                value: InfoOption.TRANSLATE,
            },
        ],
    };
    public static readonly CREATE_GAME_NAME: APIApplicationCommandBasicOption = {
        name: Lang.getRef('arguments.name', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('arguments.name'),
        description: Lang.getRef('argDescs.createGameName', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('argDescs.createGameName'),
        type: ApplicationCommandOptionType.String,
    };
    public static readonly QUEUE_GAME: APIApplicationCommandBasicOption = {
        name: Lang.getRef('arguments.game', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('arguments.game'),
        description: Lang.getRef('argDescs.queueGame', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('argDescs.queueGame'),
        type: ApplicationCommandOptionType.String,
        autocomplete: true,
    };
    public static readonly SUBMIT_RESULT_MATCH_ID: APIApplicationCommandBasicOption = {
        name: Lang.getRef('arguments.matchId', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('arguments.matchId'),
        description: Lang.getRef('argDescs.submitResultMatchId', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('argDescs.submitResultMatchId'),
        type: ApplicationCommandOptionType.String,
    };
    public static readonly SUBMIT_RESULT_WINS: APIApplicationCommandBasicOption = {
        name: Lang.getRef('arguments.wins', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('arguments.wins'),
        description: Lang.getRef('argDescs.submitResultWins', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('argDescs.submitResultWins'),
        type: ApplicationCommandOptionType.String,
    };
    public static readonly SUBMIT_RESULT_LOSSES: APIApplicationCommandBasicOption = {
        name: Lang.getRef('arguments.losses', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('arguments.losses'),
        description: Lang.getRef('argDescs.submitResultLosses', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('argDescs.submitResultLosses'),
        type: ApplicationCommandOptionType.String,
    };
}
