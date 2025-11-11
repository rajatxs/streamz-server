import userHandlers from '../handlers/user.handler.js';

/**
 * Register all user related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function userApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'GET',
        url: '/',
        preHandler: instance.basicAuth,
        handler: userHandlers.getCurrentUserInfo_v1,
    });

    instance.route({
        method: 'GET',
        url: '/verify',
        preHandler: instance.basicAuth,
        handler(req, reply) {
            return reply.status(200).send({
                message: 'Ok',
            });
        },
    });

    done();
}
