import dns from 'node:dns/promises';
import net from 'node:net';
import { AppError } from '../../utils/errors.js';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata.google.internal',
  'metadata',
  '169.254.169.254',
  '100.100.100.200',
]);

const BLOCKED_HOSTNAME_SUFFIXES = ['.localhost', '.local', '.internal', '.arpa', '.home.arpa'];

function ipv4ToInt(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
    return null;
  }
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function inCidr4(ipInt, baseIp, prefixLen) {
  const baseInt = ipv4ToInt(baseIp);
  if (baseInt === null || ipInt === null) return false;
  const mask = prefixLen === 0 ? 0 : (~0 << (32 - prefixLen)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

const PRIVATE_IPV4_CIDRS = [
  ['0.0.0.0', 8],       // "This" network
  ['10.0.0.0', 8],      // RFC 1918 private
  ['100.64.0.0', 10],   // Carrier-grade NAT (RFC 6598)
  ['127.0.0.0', 8],     // Loopback
  ['169.254.0.0', 16],  // Link-local & cloud metadata
  ['172.16.0.0', 12],   // RFC 1918 private
  ['192.0.0.0', 24],    // IETF protocol assignments
  ['192.0.2.0', 24],    // TEST-NET-1
  ['192.168.0.0', 16],  // RFC 1918 private
  ['198.18.0.0', 15],   // Benchmarking
  ['198.51.100.0', 24], // TEST-NET-2
  ['203.0.113.0', 24],  // TEST-NET-3
  ['224.0.0.0', 4],     // Multicast
  ['240.0.0.0', 4],     // Reserved / broadcast
];

export function isPrivateOrReservedIp(ip) {
  if (!ip) return true;
  const normalized = ip.trim().toLowerCase();
  const ipVersion = net.isIP(normalized);

  if (ipVersion === 4) {
    const ipInt = ipv4ToInt(normalized);
    return PRIVATE_IPV4_CIDRS.some(([base, prefix]) => inCidr4(ipInt, base, prefix));
  }

  if (ipVersion === 6) {
    // Handle IPv4-mapped IPv6 addresses in either dotted (::ffff:127.0.0.1) or hex (::ffff:7f00:1) form
    if (normalized.startsWith('::ffff:')) {
      const mapped = normalized.slice(7);
      if (net.isIPv4(mapped)) {
        return isPrivateOrReservedIp(mapped);
      }
      const hexParts = mapped.split(':');
      if (hexParts.length === 2) {
        const hi = Number.parseInt(hexParts[0], 16);
        const lo = Number.parseInt(hexParts[1], 16);
        if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
          const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
          return isPrivateOrReservedIp(ipv4);
        }
      }
    }

    // Handle NAT64 well-known prefix 64:ff9b::/96
    if (normalized.startsWith('64:ff9b:')) {
      return true;
    }

    if (normalized === '::' || normalized === '::1' || normalized === '0:0:0:0:0:0:0:1') return true;
    // Unique local (fc00::/7 -> fc.. or fd..)
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    // Link-local (fe80::/10 -> fe80..febf)
    if (/^fe[89ab][0-9a-f]:/i.test(normalized) || normalized.startsWith('fe80:')) return true;
    // Multicast (ff00::/8)
    if (normalized.startsWith('ff')) return true;
    return false;
  }

  return true;
}

export function normalizeAndValidateUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    throw new AppError(400, 'Website URL is required.', 'INVALID_URL');
  }
  if (/\s/.test(trimmed)) {
    throw new AppError(400, 'Website URL cannot contain spaces.', 'INVALID_URL');
  }

  // Reject explicit non-http(s) protocols before prepending https://
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    throw new AppError(400, 'Only HTTP and HTTPS protocols are supported.', 'UNSUPPORTED_PROTOCOL');
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new AppError(400, 'Enter a valid website URL (for example, https://example.com).', 'INVALID_URL');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new AppError(400, 'Only HTTP and HTTPS protocols are supported.', 'UNSUPPORTED_PROTOCOL');
  }

  if (parsed.username || parsed.password) {
    throw new AppError(400, 'URLs containing embedded credentials are not allowed.', 'INVALID_URL');
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (!hostname) {
    throw new AppError(400, 'URL must include a valid hostname.', 'INVALID_URL');
  }

  // Strip IPv6 brackets for checks
  const bareHost = hostname.startsWith('[') && hostname.endsWith(']')
    ? hostname.slice(1, -1)
    : hostname;

  if (
    BLOCKED_HOSTNAMES.has(bareHost) ||
    BLOCKED_HOSTNAME_SUFFIXES.some((suffix) => bareHost.endsWith(suffix))
  ) {
    throw new AppError(400, 'Scanning localhost or internal network addresses is not permitted.', 'SSRF_BLOCKED');
  }

  if (net.isIP(bareHost)) {
    if (isPrivateOrReservedIp(bareHost)) {
      throw new AppError(400, 'Scanning private or reserved IP addresses is not permitted.', 'SSRF_BLOCKED');
    }
  } else if (!bareHost.includes('.')) {
    throw new AppError(400, 'Enter a valid public domain name (for example, https://example.com).', 'INVALID_URL');
  }

  // Remove hash fragment for canonical storage
  parsed.hash = '';

  return {
    normalizedUrl: parsed.toString(),
    hostname: bareHost,
    origin: parsed.origin,
  };
}

export async function resolveAndVerifyPublicUrl(rawUrl) {
  const { normalizedUrl, hostname, origin } = normalizeAndValidateUrl(rawUrl);

  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new AppError(400, 'Target IP address is private or reserved.', 'SSRF_BLOCKED');
    }
    return { normalizedUrl, hostname, origin, addresses: [hostname] };
  }

  let records;
  try {
    records = await dns.lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new AppError(
      400,
      `Could not resolve domain "${hostname}". Please verify the website URL is reachable.`,
      'DNS_RESOLUTION_FAILED',
    );
  }

  if (!records || records.length === 0) {
    throw new AppError(400, `No DNS records found for "${hostname}".`, 'DNS_RESOLUTION_FAILED');
  }

  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new AppError(
        400,
        'Target domain resolves to a private or internal IP address, which is blocked.',
        'SSRF_BLOCKED',
      );
    }
  }

  return {
    normalizedUrl,
    hostname,
    origin,
    addresses: records.map((r) => r.address),
  };
}

export async function checkUrlReachability(rawUrl, timeoutMs = 10000) {
  let currentUrl = (await resolveAndVerifyPublicUrl(rawUrl)).normalizedUrl;
  const maxRedirects = 5;

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response;
    try {
      response = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'AccessCheckAI-Scanner/1.0 (+https://accesscheck.ai)',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        },
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new AppError(504, `Timed out while connecting to ${currentUrl}.`, 'TARGET_TIMEOUT');
      }
      throw new AppError(
        400,
        `Website "${currentUrl}" could not be reached (${err.cause?.code || err.message}).`,
        'TARGET_UNREACHABLE',
      );
    } finally {
      clearTimeout(timer);
    }

    // Handle HTTP redirects safely by re-validating every Location hop
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        throw new AppError(400, 'Target returned an invalid redirect response.', 'UNSAFE_REDIRECT');
      }
      const nextCandidate = new URL(location, currentUrl).toString();
      const verifiedNext = await resolveAndVerifyPublicUrl(nextCandidate);
      currentUrl = verifiedNext.normalizedUrl;
      continue;
    }

    if (response.status >= 400) {
      throw new AppError(
        400,
        `Website returned HTTP status ${response.status} and could not be scanned.`,
        'TARGET_HTTP_ERROR',
      );
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
      throw new AppError(
        400,
        `Target URL returned unsupported content type "${contentType}". Only HTML webpages can be scanned.`,
        'UNSUPPORTED_CONTENT_TYPE',
      );
    }

    // Cancel body download after inspecting headers
    try {
      await response.body?.cancel();
    } catch {
      // Ignore stream cancellation error
    }

    return {
      reachableUrl: currentUrl,
      domain: new URL(currentUrl).hostname.toLowerCase(),
      statusCode: response.status,
    };
  }

  throw new AppError(400, 'Too many HTTP redirects while reaching the target website.', 'TOO_MANY_REDIRECTS');
}
