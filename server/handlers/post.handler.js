import util from 'util';
import { join } from 'path';
import { Post } from '../../models/Post.js';
import { createWriteStream, existsSync } from 'fs';
import { rename, rm } from 'fs/promises';
import { pipeline } from 'stream';
import logger from '../../utils/logger.js';
import config from '../../config.js';
import postService from '../../services/post.service.js';

const pump = util.promisify(pipeline);

export default {
    /**
     * Returns a list of posts
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async getPosts_v1(request, reply) {
        /** @type {number} */
        const limit = request.requestContext.get('pageLimit');

        /** @type {number} */
        const offset = request.requestContext.get('pageOffset');

        /** @type {string} */
        const query = request.query.q || '';

        /** @type {Post[]} */
        let list = [];

        try {
            if (typeof query === 'string' && query.length > 0) {
                list = await postService.getByQuery(query, { limit, offset });
            } else {
                list = await postService.getAll({ limit, offset });
            }
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:post:getPosts_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to get posts',
            });
        }

        return reply.status(200).send(list);
    },

    /**
     * Returns a post by id
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async getPost_v1(request, reply) {
        /** @type {number} */
        const id = Number(request.params.id);

        /** @type {Post|null} */
        let post;

        try {
            post = await postService.get(id);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:post:getPost_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to get post',
            });
        }

        return reply.status(200).send(post);
    },

    /**
     * Creates a new post
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async createPost_v1(request, reply) {
        /** @type {Post} */
        const post = request.body;

        /** @type {number} */
        const userId = Number(Reflect.get(request, 'userId'));

        try {
            const id = await postService.create({
                title: post.title,
                description: post.description,
                public: post.public,
                url: post.url,
                userId,
            });

            console.log(id);

            const postDetail = await postService.get(id);
            return reply.status(201).send(postDetail);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:post:createPost_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to create post',
            });
        }
    },

    /**
     * Uploads a post thumbnail
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async uploadPostThumbnail_v1(request, reply) {
        /** @type {number} */
        const postId = Number(request.params.id);

        /** @type {number} */
        const userId = Number(Reflect.get(request, 'userId'));

        const data = await request.file();

        // Allow only jpeg file format
        if (data.mimetype !== 'image/jpeg') {
            return reply.status(400).send({
                message: 'Invalid file format',
            });
        }

        // Check post registry
        if ((await postService.checkOwnership(postId, userId)) === false) {
            return reply.status(404).send({
                message: 'Post not found',
            });
        }

        const filePath = join(config.thumbDir, `${postId.toString()}.jpeg`);
        await pump(data.file, createWriteStream(filePath));

        return reply.status(200).send({
            message: 'Post thumbnail uploaded',
        });
    },

    async deletePost_v1(request, reply) {
        /** @type {number} */
        const postId = Number(request.params.id);

        /** @type {number} */
        const userId = Number(Reflect.get(request, 'userId'));

        if ((await postService.checkOwnership(postId, userId)) === false) {
            return reply.status(404).send({
                message: 'Post not found',
            });
        }

        try {
            await postService.delete(postId);

            if (existsSync(join(config.mediaDir, `${postId}.mp4`))) {
                await rm(join(config.mediaDir, `${postId}.mp4`));
            }

            if (existsSync(join(config.thumbDir, `${postId}.jpeg`))) {
                await rm(join(config.thumbDir, `${postId}.jpeg`));
            }
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:post:deletePost_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to delete post',
            });
        }

        return reply.status(200).send({
            message: 'Post deleted',
        });
    },
};
