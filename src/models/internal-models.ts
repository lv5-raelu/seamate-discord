import { Guild, Locale, User } from 'discord.js';

// This class is used to store and pass data along in events
export class EventData {
    // TODO: Add any data you want to store
    constructor(
        // Discord User
        public discordUser: User,
        // Guild
        public guild: Guild,
        // Event language
        public lang: Locale,
        // Guild language
        public langGuild: Locale
    ) {}
}
