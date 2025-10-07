import { createClient } from 'redis';

// Create and configure Redis client
const client = createClient({ url: process.env.REDIS_URL });
client.on('error', err => console.log('Redis Client Error', err));

// Connect to Redis
await client.connect();

export class RedisService {
    // Function to set a key-value pair in Redis
    public set = async (key: string, value: string): Promise<void> => {
        await client.set(key, value);
    };

    // Function to retrieve a value by key from Redis
    public get = async (key: string): Promise<string | null> => {
        return await client.get(key);
    };

    // Function to add a member to a sorted set in Redis
    public zAdd = async (key: string, score: number, member: string): Promise<void> => {
        await client.zAdd(key, { score: score, value: member });
    };

    // Function to retrieve a range of members from a sorted set in Redis
    public zRange = async (
        key: string,
        min: number,
        max: number,
        options: object
    ): Promise<string[]> => {
        return await client.zRange(key, min, max, options);
    };

    // Function to remove members from a sorted set in Redis
    public zRem = async (key: string, members: string[]): Promise<void> => {
        await client.zRem(key, members);
    };

    // Function to watch a key in Redis
    public watch = async (key: string): Promise<void> => {
        await client.watch(key);
    };

    // Function to start a zRem transaction in Redis
    public transactionalZRem = async (key: string, members: string[]): Promise<number[]> => {
        return (await client.multi().zRem(key, members).exec()) as number[];
    };
}
