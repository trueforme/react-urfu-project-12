export const channelNameLength = { min: 3, max: 20 };

export function isChannelNameTaken(channels, name, exceptId) {
  const normalized = name.trim().toLowerCase();
  return channels.some((item) => item.id !== exceptId && item.name.toLowerCase() === normalized);
}
