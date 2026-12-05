window.BaliPlex = window.BaliPlex || {};

BaliPlex.favourites = (function () {
  const STORAGE_KEY =
    (window.BaliPlex.config && BaliPlex.config.FAVOURITES_STORAGE_KEY) ||
    "baliplex.favourites.v1";

  function channelKey(channel) {
    return channel.url || channel.id || channel.name;
  }

  function read() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.warn("Could not read favourites:", error);
      return [];
    }
  }

  function write(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (error) {
      console.warn("Could not save favourites:", error);
    }
  }

  function toStored(channel) {
    return {
      id: channel.id || "",
      name: channel.name || "Unknown Channel",
      logo: channel.logo || "",
      group: channel.group || "Other",
      country: channel.country || "",
      countryName: channel.countryInfo?.name || channel.countryName || "",
      url: channel.url || ""
    };
  }

  function hydrate(stored) {
    return {
      id: stored.id || "",
      name: stored.name || "Unknown Channel",
      logo: stored.logo || "",
      group: stored.group || "Other",
      country: stored.country || "",
      countryName: stored.countryName || "",
      url: stored.url || "",
      countryInfo: stored.countryName
        ? { name: stored.countryName, code: stored.country }
        : stored.country
          ? { name: stored.country, code: stored.country }
          : null
    };
  }

  function list() {
    return read().map(hydrate);
  }

  function isFavourite(channel) {
    if (!channel) return false;
    const key = channelKey(channel);
    return read().some(function (item) {
      return channelKey(item) === key;
    });
  }

  function toggle(channel) {
    if (!channel || !channel.url) return false;

    const key = channelKey(channel);
    const current = read();
    const index = current.findIndex(function (item) {
      return channelKey(item) === key;
    });

    if (index >= 0) {
      current.splice(index, 1);
      write(current);
      return false;
    }

    current.unshift(toStored(channel));
    write(current);
    return true;
  }

  function addAll(channels) {
    if (!Array.isArray(channels) || !channels.length) return 0;

    const current = read();
    const existing = new Set(
      current.map(function (item) {
        return channelKey(item);
      })
    );
    let added = 0;

    // Keep shared order at the front: last unshifted ends up first,
    // so walk reversed to preserve the shared list order.
    for (let i = channels.length - 1; i >= 0; i -= 1) {
      const channel = channels[i];
      if (!channel || !channel.url) continue;
      const key = channelKey(channel);
      if (existing.has(key)) continue;
      current.unshift(toStored(channel));
      existing.add(key);
      added += 1;
    }

    if (added > 0) write(current);
    return added;
  }

  function count() {
    return read().length;
  }

  function reorder(orderedKeys) {
    if (!Array.isArray(orderedKeys) || !orderedKeys.length) return false;

    const current = read();
    if (!current.length) return false;

    const byKey = new Map();
    current.forEach(function (item) {
      byKey.set(channelKey(item), item);
    });

    const next = [];
    const seen = new Set();

    orderedKeys.forEach(function (key) {
      if (!key || seen.has(key) || !byKey.has(key)) return;
      next.push(byKey.get(key));
      seen.add(key);
    });

    current.forEach(function (item) {
      const key = channelKey(item);
      if (seen.has(key)) return;
      next.push(item);
    });

    write(next);
    return true;
  }

  return {
    list,
    isFavourite,
    toggle,
    addAll,
    count,
    reorder,
    channelKey
  };
})();
