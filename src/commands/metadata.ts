import {
    ApplicationCommandType,
    PermissionFlagsBits,
    PermissionsBitField,
    RESTPostAPIChatInputApplicationCommandsJSONBody,
    RESTPostAPIContextMenuApplicationCommandsJSONBody,
} from 'discord.js';

import { Args } from './index.js';
import { Language } from '../models/enum-helpers/index.js';
import { Lang } from '../services/index.js';

export const ChatCommandMetadata: {
    [command: string]: RESTPostAPIChatInputApplicationCommandsJSONBody;
} = {
    DEV: {
        type: ApplicationCommandType.ChatInput,
        name: Lang.getRef('chatCommands.dev', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('chatCommands.dev'),
        description: Lang.getRef('commandDescs.dev', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('commandDescs.dev'),
        dm_permission: true,
        default_member_permissions: PermissionsBitField.resolve([
            PermissionFlagsBits.Administrator,
        ]).toString(),
        options: [
            {
                ...Args.DEV_COMMAND,
                required: true,
            },
        ],
    },
    HELP: {
        type: ApplicationCommandType.ChatInput,
        name: Lang.getRef('chatCommands.help', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('chatCommands.help'),
        description: Lang.getRef('commandDescs.help', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('commandDescs.help'),
        dm_permission: true,
        default_member_permissions: undefined,
        options: [
            {
                ...Args.HELP_OPTION,
                required: true,
            },
        ],
    },
    INFO: {
        type: ApplicationCommandType.ChatInput,
        name: Lang.getRef('chatCommands.info', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('chatCommands.info'),
        description: Lang.getRef('commandDescs.info', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('commandDescs.info'),
        dm_permission: true,
        default_member_permissions: undefined,
        options: [
            {
                ...Args.INFO_OPTION,
                required: true,
            },
        ],
    },
    TEST: {
        type: ApplicationCommandType.ChatInput,
        name: Lang.getRef('chatCommands.test', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('chatCommands.test'),
        description: Lang.getRef('commandDescs.test', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('commandDescs.test'),
        dm_permission: true,
        default_member_permissions: undefined,
    },
    CREATE_GAME: {
        type: ApplicationCommandType.ChatInput,
        name: Lang.getRef('chatCommands.createGame', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('chatCommands.createGame'),
        description: Lang.getRef('commandDescs.createGame', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('commandDescs.createGame'),
        dm_permission: true,
        default_member_permissions: undefined,
        options: [
            {
                ...Args.CREATE_GAME_NAME,
                required: true,
            },
        ],
    },
    QUEUE: {
        type: ApplicationCommandType.ChatInput,
        name: Lang.getRef('chatCommands.queue', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('chatCommands.queue'),
        description: Lang.getRef('commandDescs.queue', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('commandDescs.queue'),
        dm_permission: true,
        default_member_permissions: undefined,
        options: [
            {
                ...Args.QUEUE_GAME,
                required: true,
            },
        ],
    },
    SUBMIT_RESULT: {
        type: ApplicationCommandType.ChatInput,
        name: Lang.getRef('chatCommands.submitResult', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('chatCommands.submitResult'),
        description: Lang.getRef('commandDescs.submitResult', Language.Default),
        description_localizations: Lang.getRefLocalizationMap('commandDescs.submitResult'),
        dm_permission: true,
        default_member_permissions: undefined,
        options: [
            {
                ...Args.SUBMIT_RESULT_MATCH_ID,
                required: true,
            },
            {
                ...Args.SUBMIT_RESULT_WINS,
                required: true,
            },
            {
                ...Args.SUBMIT_RESULT_LOSSES,
                required: true,
            },
        ],
    },
};

export const MessageCommandMetadata: {
    [command: string]: RESTPostAPIContextMenuApplicationCommandsJSONBody;
} = {
    VIEW_DATE_SENT: {
        type: ApplicationCommandType.Message,
        name: Lang.getRef('messageCommands.viewDateSent', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('messageCommands.viewDateSent'),
        default_member_permissions: undefined,
        dm_permission: true,
    },
};

export const UserCommandMetadata: {
    [command: string]: RESTPostAPIContextMenuApplicationCommandsJSONBody;
} = {
    VIEW_DATE_JOINED: {
        type: ApplicationCommandType.User,
        name: Lang.getRef('userCommands.viewDateJoined', Language.Default),
        name_localizations: Lang.getRefLocalizationMap('userCommands.viewDateJoined'),
        default_member_permissions: undefined,
        dm_permission: true,
    },
};
