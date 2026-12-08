export type Channel = {
  id: string;
  name: string;
  url: string;
  logo?: string;
  group: string;
};

const DEFAULT_GROUP = "General";

function attr(line: string, key: string): string | undefined {
  const m = line.match(new RegExp(`${key}="([^"]*)"`, "i"));
  const v = m ? m[1].trim() : "";
  return v || undefined;
}

// Small stable string hash (djb2) used to build channel ids.
function hash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h << 5) + h + input.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36);
}

const STREAM_URL = /^(https?|rtmp|rtsp|udp|rtp):\/\//i;

/** Parses an M3U / M3U8 playlist text into a list of channels. */
export function parseM3U(text: string): Channel[] {
  const out: Channel[] = [];
  const seen = new Set<string>();
  let pending: { name: string; logo?: string; group: string } | null = null;
  let extGroup: string | undefined;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;

    if (line.startsWith("#EXTINF")) {
      // The display name follows the first comma after the last attribute.
      const lastQuote = line.lastIndexOf('"');
      const comma = line.indexOf(",", Math.max(lastQuote, 0));
      const title = comma >= 0 ? line.slice(comma + 1).trim() : "";
      pending = {
        name: title || attr(line, "tvg-name") || "",
        logo: attr(line, "tvg-logo"),
        group: attr(line, "group-title") || extGroup || DEFAULT_GROUP,
      };
      continue;
    }

    if (line.startsWith("#EXTGRP:")) {
      extGroup = line.slice(8).trim() || undefined;
      continue;
    }

    if (line.startsWith("#")) continue;

    if (STREAM_URL.test(line)) {
      const name = pending?.name || line;
      let id = hash(`${name}|${line}`);
      while (seen.has(id)) id += "x"; // keep ids unique for duplicate entries
      seen.add(id);
      out.push({
        id,
        name,
        url: line,
        logo: pending?.logo,
        group: pending?.group ?? extGroup ?? DEFAULT_GROUP,
      });
      pending = null;
    }
  }
  return out;
}
