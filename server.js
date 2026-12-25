import { parseArgs } from 'node:util';
import Fastify from 'fastify';
import chatServer from '@hexlet/chat-server';
import { createInstance } from 'i18next';
import i18nOptions from './src/locales/index.js';
import apiRoutes from './src/apiRoutes.js';
import { channelNameLength, isChannelNameTaken } from './src/channelNames.js';
import { cleanText } from './src/profanity.js';

const { values } = parseArgs({
  options: {
    address: { type: 'string', short: 'a', default: '0.0.0.0' },
    port: { type: 'string', short: 'p', default: process.env.PORT || '5001' },
    static: { type: 'string', short: 's', default: './dist' },
  },
});

const t = await createInstance().init(i18nOptions);
const app = Fastify();
const channelsUrl = apiRoutes.channels();
let channelWrites = Promise.resolve();

async function changeChannel(request, reply, handler) {
  const response = await app.inject({
    method: 'GET',
    url: channelsUrl,
    headers: { authorization: request.headers.authorization },
  });
  if (response.statusCode !== 200) return reply.code(response.statusCode).send(response.json());

  const channels = response.json();
  const { channelId } = request.params;
  if (channelId) {
    const target = channels.find(({ id }) => id === channelId);
    if (!target) return reply.code(404).send({ error: t('channels.notFound') });
    if (!target.removable) return reply.code(403).send({ error: t('channels.protected') });
  }

  if (request.method !== 'DELETE') {
    const name = typeof request.body?.name === 'string' ? cleanText(request.body.name.trim()) : '';
    if (name.length < channelNameLength.min || name.length > channelNameLength.max) {
      return reply.code(400).send({ error: t('validation.length', channelNameLength) });
    }
    if (isChannelNameTaken(channels, name, channelId)) {
      return reply.code(409).send({ error: t('channels.duplicate') });
    }
    request.body = { name };
  }

  return handler.call(app, request, reply);
}

app.addHook('preHandler', async (request) => {
  if (!['POST', 'PATCH'].includes(request.method)) return;
  if (!request.routeOptions.url.startsWith(apiRoutes.messages())) return;
  if (typeof request.body?.body === 'string') request.body.body = cleanText(request.body.body);
});

app.addHook('onRoute', (route) => {
  if (![channelsUrl, `${channelsUrl}/:channelId`].includes(route.url)) return;
  if (!['POST', 'PATCH', 'DELETE'].includes(route.method)) return;

  const { handler } = route;
  route.handler = (request, reply) => {
    const result = channelWrites.then(() => changeChannel(request, reply, handler));
    channelWrites = result.catch(() => {});
    return result;
  };
});

await chatServer(app, { staticPath: values.static });
const address = await app.listen({ host: values.address, port: Number(values.port) });
console.log(t('server.started', { address }));
