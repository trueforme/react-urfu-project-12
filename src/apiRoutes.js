const apiRoot = '/api/v1';
const channels = () => `${apiRoot}/channels`;

export default {
  login: () => `${apiRoot}/login`,
  signup: () => `${apiRoot}/signup`,
  messages: () => `${apiRoot}/messages`,
  channels,
  channel: (id) => `${channels()}/${encodeURIComponent(id)}`,
};
