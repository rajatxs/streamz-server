import videoHandlers from '../handlers/video.handler.js';

/**
 * Register all video related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function videoApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'GET',
        url: '/',
        schema: {
            querystring: {
                type: 'object',
                required: [],
                additionalProperties: false,
                properties: {
                    limit: {
                        type: 'integer',
                        minimum: 1,
                        maximum: 100,
                        default: 100,
                    },
                    offset: {
                        type: 'integer',
                        minimum: 0,
                        default: 0,
                    },
                    q: {
                        type: 'string',
                        default: '',
                    },
                    tag: {
                        type: 'integer',
                        default: null,
                    },
                },
            },
        },
        onRequest: instance.basicAuth,
        handler: videoHandlers.getVideos_v1,
    });

    instance.route({
        method: 'GET',
        url: '/:id',
        onRequest: instance.basicAuth,
        handler: videoHandlers.getVideo_v1,
    });

    instance.route({
        method: 'GET',
        url: '/uploaded',
        onRequest: instance.basicAuth,
        handler: videoHandlers.getUploadedVideos_v1,
    });

    instance.route({
        method: 'GET',
        url: '/:id/tags',
        onRequest: instance.basicAuth,
        handler: videoHandlers.getVideoTags_v1,
    });

    instance.route({
        method: 'GET',
        url: '/:id/stream',
        handler: videoHandlers.streamVideo_v1,
    });

    instance.route({
        method: 'POST',
        url: '/:id/tags/:tagId',
        onRequest: instance.basicAuth,
        handler: videoHandlers.addVideoTag_v1,
    });

    instance.route({
        method: 'DELETE',
        url: '/:id/tags/:tagId',
        onRequest: instance.basicAuth,
        handler: videoHandlers.removeVideoTag_v1,
    });

    instance.route({
        method: 'POST',
        url: '/',
        schema: {
            body: {
                type: 'object',
                required: ['title', 'filename'],
                additionalProperties: false,
                properties: {
                    title: {
                        type: 'string',
                        minLength: 3,
                        maxLength: 100,
                    },
                    filename: {
                        type: 'string',
                        minLength: 3,
                        maxLength: 255,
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
                    duration: {
                        type: 'integer',
                        nullable: true,
                        default: null,
                    },
                },
            },
        },
        onRequest: instance.basicAuth,
        handler: videoHandlers.createVideo_v1,
    });

    instance.route({
        method: 'POST',
        url: '/:id/thumb',
        onRequest: instance.basicAuth,
        handler: videoHandlers.uploadVideoThumbnail_v1,
    });

    instance.route({
        method: 'PUT',
        url: '/:id',
        schema: {
            body: {
                type: 'object',
                required: ['title', 'description', 'url'],
                additionalProperties: false,
                properties: {
                    title: {
                        type: 'string',
                        minLength: 3,
                        maxLength: 100,
                    },
                    description: {
                        type: 'string',
                        default: '',
                        maxLength: 5000,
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
        handler: videoHandlers.updateVideo_v1,
    });

    instance.route({
        method: 'DELETE',
        url: '/:id',
        onRequest: instance.basicAuth,
        handler: videoHandlers.deleteVideo_v1,
    });

    done();
}
