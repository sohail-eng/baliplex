window.BaliPlex = window.BaliPlex || {};

BaliPlex.config = {
  PLAYLIST_URL: "https://iptv-org.github.io/iptv/index.m3u",
  COUNTRIES_URL: "https://iptv-org.github.io/api/countries.json",
  APP_NAME: "BaliPlex",
  FAVOURITES_STORAGE_KEY: "baliplex.favourites.v1",
  CHANNELS_STORAGE_KEY: "baliplex.channels.v1",
  FILTERS_STORAGE_KEY: "baliplex.filters.v1",
  SHARE_KEY: "baliplex-share-v1",
  // Best-effort only; browser DevTools cannot be fully blocked.
  BLOCK_WHEN_DEVTOOLS_OPEN: true
};
