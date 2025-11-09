import tagHandler from '../handlers/tag.handler.js';

/**
 * Register all tag related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function tagApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'GET',
        url: '/',
        onRequest: instance.basicAuth,
        handler: tagHandler.getTags_v1,
    });

    instance.route({
        method: 'GET',
        url: '/:id',
        onRequest: instance.basicAuth,
        handler: tagHandler.getTag_v1,
    });

    instance.route({
        method: 'POST',
        url: '/',
        schema: {
            body: {
                type: 'object',
                required: ['name'],
                additionalProperties: false,
                properties: {
                    name: {
                        type: 'string',
                        minLength: 2,
                        maxLength: 60,
                    },
                },
            },
        },
        onRequest: instance.basicAuth,
        handler: tagHandler.createTag_v1,
    });

    instance.route({
        method: 'DELETE',
        url: '/:id',
        onRequest: instance.basicAuth,
        handler: tagHandler.deleteTag_v1,
    });

    done();
}
