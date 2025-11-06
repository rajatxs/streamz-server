import postHandlers from '../handlers/post.handler.js';

/**
 * Register all post related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function postApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'GET',
        url: '/',
        onRequest: instance.basicAuth,
        handler: postHandlers.getPosts_v1,
    });

    instance.route({
        method: 'GET',
        url: '/:id',
        onRequest: instance.basicAuth,
        handler: postHandlers.getPost_v1,
    });

    instance.route({
        method: 'POST',
        url: '/',
        schema: {
            body: {
                type: 'object',
                required: ['title'],
                additionalProperties: false,
                properties: {
                    title: {
                        type: 'string',
                        minLength: 5,
                        maxLength: 100,
                    },
                    description: {
                        type: 'string',
                        default: '',
                        maxLength: 5000,
                    },
                    public: {
                        type: 'boolean',
                        default: true,
                    },
                    url: {
                        type: 'string',
                        format: 'url',
                        nullable: true,
                        maxLength: 2048,
                        default: '',
                    },
                },
            },
        },
        onRequest: instance.basicAuth,
        handler: postHandlers.createPost_v1,
    });

    instance.route({
        method: 'POST',
        url: '/:id/thumb',
        onRequest: instance.basicAuth,
        handler: postHandlers.uploadPostThumbnail_v1,
    });

    instance.route({
        method: 'DELETE',
        url: '/:id',
        onRequest: instance.basicAuth,
        handler: postHandlers.deletePost_v1,
    });

    done();
}
