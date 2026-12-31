import { readFile } from 'node:fs/promises';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';

/*
 * next/image only optimizes images from hosts listed here. Rather than
 * hard-coding a CDN, read the site config (R2 first, then the git-ignored
 * local override) and allow the host of `assetsUrl` plus any host an image URL
 * in the config points at. A fork works as soon as its config does. Extra
 * hosts can be added with IMAGE_HOSTS=cdn.example.com,images.example.org.
 */
async function loadSiteConfig() {
    const env = process.env;
    if (env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET_NAME && (env.R2_ENDPOINT || env.R2_ACCOUNT_ID)) {
        try {
            const s3 = new S3Client({
                region: 'auto',
                endpoint: env.R2_ENDPOINT || `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
                credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY },
                forcePathStyle: true,
            });
            const res = await s3.send(
                new GetObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: env.R2_CONFIG_KEY || 'config/site.config.json' })
            );
            return JSON.parse(await res.Body.transformToString());
        } catch {}
    }
    try {
        return JSON.parse(await readFile(new URL('./src/site.config.local.json', import.meta.url), 'utf8'));
    } catch {
        return null;
    }
}

const IMAGE_URL = /^https:\/\/[^\s]+\.(?:png|jpe?g|webp|gif|avif|svg|ico)(?:[?#].*)?$/i;

function imageHosts(config) {
    const hosts = new Set(
        (process.env.IMAGE_HOSTS || '')
            .split(',')
            .map((h) => h.trim())
            .filter(Boolean)
    );
    const add = (url) => {
        try {
            hosts.add(new URL(url).hostname);
        } catch {}
    };
    if (config?.assetsUrl && /^https:\/\//.test(config.assetsUrl)) add(config.assetsUrl);
    const walk = (value) => {
        if (typeof value === 'string') {
            if (IMAGE_URL.test(value)) add(value);
        } else if (Array.isArray(value)) {
            value.forEach(walk);
        } else if (value && typeof value === 'object') {
            Object.values(value).forEach(walk);
        }
    };
    walk(config);
    return [...hosts];
}

/*
 * Posts published elsewhere (`writing.external`) have a slug but no page here,
 * so /blogs/<slug> sends a permanent 301 to the article itself.
 */
function externalPostRedirects(config) {
    return (config?.writing?.external ?? [])
        .filter((a) => /^[a-z0-9][a-z0-9-]*$/i.test(a?.slug ?? '') && /^https?:\/\//.test(a?.url ?? ''))
        .map((a) => ({ source: `/blogs/${a.slug}`, destination: a.url, statusCode: 301 }));
}

const siteConfig = await loadSiteConfig();
const hosts = imageHosts(siteConfig);

/** @type {import('next').NextConfig} */
const nextConfig = {
    allowedDevOrigins: ['192.168.*.*'],
    experimental: {
        inlineCss: true,
        optimizePackageImports: ['react-icons', '@hugeicons/core-free-icons', 'date-fns', 'motion'],
    },
    images: {
        minimumCacheTTL: 2592000,
        remotePatterns: hosts.map((hostname) => ({ protocol: 'https', hostname })),
    },
    async redirects() {
        return externalPostRedirects(siteConfig);
    },
    async headers() {
        return [
            {
                source: '/:all*(svg|jpg|jpeg|png|webp|ico|woff2|manifest.json)',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=31536000, immutable',
                    },
                ],
            },
        ];
    },
};

export default nextConfig;
