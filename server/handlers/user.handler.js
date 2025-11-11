import { UserPublicInfo } from '../../models/User.js';
import userService from '../../services/user.service.js';

export default {
    /**
     * Get current user info
     * @param {import('fastify').FastifyRequest} request
     * @param {import('fastify').FastifyReply} reply
     * @version 1
     */
    async getCurrentUserInfo_v1(request, reply) {
        /** @type {number} */
        const userId = request.requestContext.get('userId');

        /** @type {UserPublicInfo|null} */
        let userInfo;

        try {
            userInfo = await userService.getInfo(userId);
        } catch (error) {
            return reply.status(500).send({
                message: 'Unable to get user information',
            });
        }

        if (userInfo) {
            reply.status(200).send(userInfo);
        } else {
            return reply.status(404).send({
                message: 'No user found',
            });
        }
    },
};
