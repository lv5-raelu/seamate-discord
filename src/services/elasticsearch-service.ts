import { Client } from '@elastic/elasticsearch';

const client = new Client({ node: 'http://localhost:9200' });

export class ElasticsearchService {
    public createIndex = async (index: string): Promise<void> => {
        await client.indices.create({ index });
    };

    public deleteIndex = async (index: string): Promise<void> => {
        await client.indices.delete({ index });
    };

    public index = async (
        index: string,
        id: string,
        document: Record<string, any>
    ): Promise<void> => {
        await client.index({ index, id, document });
    };

    public search = async (
        index: string,
        query: Record<string, any>
    ): Promise<Record<string, any>[]> => {
        const response = await client.search({ index, query, size: 25 });
        return response.hits.hits.map((hit: any) => ({ id: hit._id, ...hit._source }));
    };

    public get = async (index: string, id: string): Promise<Record<string, any>> => {
        const response = await client.get({ index, id });
        return response._source;
    };

    public update = async (
        index: string,
        id: string,
        document: Record<string, any>
    ): Promise<void> => {
        await client.update({ index, id, body: { doc: document } });
    };

    public delete = async (index: string, id: string): Promise<void> => {
        await client.delete({ index, id });
    };
}
