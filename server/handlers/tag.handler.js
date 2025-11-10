import tagService from '../../services/tag.service.js';
import logger from '../../utils/logger.js';

export default {
    /**
     * Returns a list of tags
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async getTags_v1(request, reply) {
        try {
            const tags = await tagService.getAll();
            return reply.status(200).send(tags);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:tag:getTags_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to get tags',
            });
        }
    },

    /**
     * Returns a tag by id
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async getTag_v1(request, reply) {
        try {
            const tag = await tagService.get(request.params.id);

            if (!tag) {
                return reply.status(404).send({
                    message: 'Tag not found',
                });
            }

            return reply.status(200).send(tag);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:tag:getTag_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to get tag',
            });
        }
    },

    /**
     * Creates a new tag
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async createTag_v1(request, reply) {
        try {
            const id = await tagService.create(request.body.name);
            const tagDetail = await tagService.get(id);
            return reply.status(201).send(tagDetail);
        } catch (error) {
            if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
                return reply.status(409).send({
                    message: 'Tag already exists',
                });
            } else {
                logger.log({
                    level: 'error',
                    label: 'handler:tag:createTag_v1',
                    message: error.message,
                });
                return reply.status(500).send({
                    message: 'Failed to create tag',
                });
            }
        }
    },

    /**
     * Deletes a tag
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async deleteTag_v1(request, reply) {
        try {
            const id = request.params.id;
            await tagService.delete(id);
            return reply.status(200).send({ id });
        } catch (error) {
            if (error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
                return reply.status(409).send({
                    message: 'Tag is used by a stream',
                });
            } else {
                logger.log({
                    level: 'error',
                    label: 'handler:tag:deleteTag_v1',
                    message: error.message,
                });

                return reply.status(500).send({
                    message: 'Failed to delete tag',
                });
            }
        }
    },
};
