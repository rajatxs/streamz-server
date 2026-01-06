import util from 'util';
import { join, extname } from 'path';
import send from 'send';
import { pipeline } from 'stream';
import { createWriteStream, existsSync } from 'fs';
import { Video } from '../../models/Video.js';
import { Tag } from '../../models/Tag.js';
import { rename, rm, readdir } from 'fs/promises';
import logger from '../../utils/logger.js';
import config from '../../config.js';
import videoService from '../../services/video.service.js';

const pump = util.promisify(pipeline);

export default {
    /**
     * Returns a list of videos
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async getVideos_v1(request, reply) {
        /** @type {number} */
        const limit = request.requestContext.get('pageLimit');

        /** @type {number} */
        const offset = request.requestContext.get('pageOffset');

        /** @type {string} */
        const query = request.query.q || '';

        /** @type {number|null} */
        const tag = request.query.tag || null;

        /** @type {Video[]} */
        let list = [];

        try {
            if (typeof query === 'string' && query.length > 0) {
                list = await videoService.getByQuery(query, { limit, offset });
            } else if (tag !== null) {
                list = await videoService.getVideosByTagId(tag, { limit, offset });
            } else {
                list = await videoService.getAll({ limit, offset });
            }
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:video:getVideos_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to get videos',
            });
        }

        return reply.status(200).send(list);
    },

    /**
     * Returns a video by id
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async getVideo_v1(request, reply) {
        /** @type {number} */
        const id = Number(request.params.id);

        /** @type {Video|null} */
        let video;

        try {
            video = await videoService.get(id);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:video:getVideo_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to get video',
            });
        }

        if (!video) {
            return reply.status(404).send({
                message: 'Video not found',
            });
        }

        return reply.status(200).send(video);
    },

    /**
     * Returns a list of uploaded videos
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async getUploadedVideos_v1(request, reply) {
        /** @type {string[]} */
        let videos = [];

        try {
            videos = await readdir(config.uploadDir);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:video:getUploadedVideos_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to get uploaded videos',
            });
        }

        return reply.status(200).send(videos);
    },

    /**
     * Streams a video
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    streamVideo_v1(request, reply) {
        /** @type {number} */
        const id = Number(request.params.id);
        const videoFilePath = join(config.mediaDir, `${id}.${config.mediaFormat}`);

        if (existsSync(videoFilePath)) {
            send(request.raw, videoFilePath)
                .on('headers', function (res) {
                    res.setHeader('Access-Control-Allow-Origin', '*');
                    res.setHeader('Content-Type', 'video/mp4');
                })
                .pipe(reply.raw);
        } else {
            return reply.status(404).json({
                message: 'Video not found',
            });
        }
    },

    /**
     * Creates a new video
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async createVideo_v1(request, reply) {
        /** @type {Video} */
        const video = request.body;

        /** @type {string} */
        const filename = request.body.filename;

        /** @type {string} */
        const sourceFile = join(config.uploadDir, filename);

        /** @type {string} */
        const sourceFileExt = extname(filename);

        /** @type {number} */
        const userId = Number(Reflect.get(request, 'userId'));

        if (!existsSync(sourceFile)) {
            return reply.status(404).send({
                message: 'Video file is not available',
            });
        }

        try {
            const id = await videoService.create({
                title: video.title,
                description: video.description,
                public: video.public,
                url: video.url,
                duration: video.duration,
                userId,
            });

            const videoDetail = await videoService.get(id);

            /** @type {string} */
            const destFile = join(config.mediaDir, id.toString().concat(sourceFileExt));

            await rename(sourceFile, destFile);
            return reply.status(201).send(videoDetail);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:video:createVideo_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to create video',
            });
        }
    },

    /**
     * Uploads a video thumbnail
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async uploadVideoThumbnail_v1(request, reply) {
        /** @type {number} */
        const videoId = Number(request.params.id);

        /** @type {number} */
        const userId = Number(Reflect.get(request, 'userId'));

        const data = await request.file();

        // Allow only jpeg file format
        if (data.mimetype !== 'image/jpeg') {
            return reply.status(400).send({
                message: 'Invalid file format',
            });
        }

        // Check video registry
        if ((await videoService.checkOwnership(videoId, userId)) === false) {
            return reply.status(404).send({
                message: 'Video not found',
            });
        }

        const filePath = join(config.thumbDir, `${videoId.toString()}.jpeg`);
        await pump(data.file, createWriteStream(filePath));

        return reply.status(200).send({
            message: 'Video thumbnail uploaded',
        });
    },

    /**
     * Updates a video
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async updateVideo_v1(request, reply) {
        /** @type {number} */
        const videoId = Number(request.params.id);

        /** @type {number} */
        const userId = Number(Reflect.get(request, 'userId'));

        const data = request.body;

        if ((await videoService.checkOwnership(videoId, userId)) === false) {
            return reply.status(404).send({
                message: 'Video not found',
            });
        }

        try {
            const updatedId = await videoService.update(videoId, {
                title: data.title,
                description: data.description,
                url: data.url,
            });

            const videoDetail = await videoService.get(updatedId);
            return reply.status(200).send(videoDetail);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:video:updateVideo_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to update video',
            });
        }
    },

    /**
     * Deletes a video
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async deleteVideo_v1(request, reply) {
        /** @type {number} */
        const videoId = Number(request.params.id);

        /** @type {number} */
        const userId = Number(Reflect.get(request, 'userId'));

        if ((await videoService.checkOwnership(videoId, userId)) === false) {
            return reply.status(404).send({
                message: 'Video not found',
            });
        }

        try {
            await videoService.delete(videoId);

            if (existsSync(join(config.mediaDir, `${videoId}.${config.mediaFormat}`))) {
                await rm(join(config.mediaDir, `${videoId}.${config.mediaFormat}`));
            }

            if (existsSync(join(config.thumbDir, `${videoId}.${config.thumbFormat}`))) {
                await rm(join(config.thumbDir, `${videoId}.${config.thumbFormat}`));
            }
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:video:deleteVideo_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to delete video',
            });
        }

        return reply.status(200).send({
            message: 'Video deleted',
        });
    },

    /**
     * Returns a list of tags by video id
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async getVideoTags_v1(request, reply) {
        /** @type {number} */
        const id = Number(request.params.id);

        /** @type {Tag[]} */
        let tags = [];

        try {
            tags = await videoService.getTagsById(id);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:video:getVideoTags_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to get video tags',
            });
        }

        return reply.status(200).send(tags);
    },

    /**
     * Adds a tag to a video
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async addVideoTag_v1(request, reply) {
        /** @type {number} */
        const videoId = Number(request.params.id);

        /** @type {number} */
        const tagId = Number(request.params.tagId);

        try {
            await videoService.addTag(videoId, tagId);
            const tags = await videoService.getTagsById(videoId);
            return reply.status(200).send(tags);
        } catch (error) {
            if (error.code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
                return reply.status(409).send({
                    message: 'Tag already exists',
                });
            } else if (error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
                return reply.status(409).send({
                    message: 'Tag not found',
                });
            } else {
                logger.log({
                    level: 'error',
                    label: 'handler:video:addVideoTag_v1',
                    message: error.message,
                });

                return reply.status(500).send({
                    message: 'Failed to add video tag',
                });
            }
        }
    },

    /**
     * Removes a tag from a video
     * @type {import('fastify').RouteHandler}
     * @version 1
     */
    async removeVideoTag_v1(request, reply) {
        /** @type {number} */
        const videoId = Number(request.params.id);

        /** @type {number} */
        const tagId = Number(request.params.tagId);

        try {
            await videoService.removeTag(videoId, tagId);
            const tags = await videoService.getTagsById(videoId);
            return reply.status(200).send(tags);
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'handler:video:removeVideoTag_v1',
                message: error.message,
            });

            return reply.status(500).send({
                message: 'Failed to remove video tag',
            });
        }
    },
};
