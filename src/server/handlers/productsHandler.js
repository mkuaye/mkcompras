import { put, list } from '@vercel/blob';
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { convertByPlatform } from '../services/platformConverters.js';
import { recordEvent, extractTags } from '../services/analyticsService.js';
import { exigirAdminLoja } from '../services/adminLoja.js';

const BLOB_PATHNAME = 'mkcompras-products.json';
const __dir = dirname(fileURLToPath(import.meta.url));

async function readProducts() {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    try {
      const { blobs } = await list({ prefix: BLOB_PATHNAME });
      const blob = blobs.find((b) => b.pathname === BLOB_PATHNAME);
      if (blob) {
        const res = await fetch(blob.url);
        return await res.json();
      }
    } catch (e) {
      console.error('Blob read error, falling back to file:', e.message);
    }
  }

  try {
    const filePath = join(__dir, '../../../data/products.json');
    return JSON.parse(readFileSync(filePath, 'utf-8'));
  } catch {
    return [];
  }
}

async function writeProducts(products) {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    await put(BLOB_PATHNAME, JSON.stringify(products), {
      access: 'public',
      addRandomSuffix: false,
    });
    return;
  }
  // Fallback local de desenvolvimento: grava em data/products.json
  const filePath = join(__dir, '../../../data/products.json');
  writeFileSync(filePath, JSON.stringify(products, null, 2), 'utf-8');
}

function detectPlatform(hostname) {
  if (hostname.includes('shopee')) return 'shopee';
  if (hostname.includes('mercadolivre') || hostname.includes('mercadolibre')) return 'mercadolivre';
  if (hostname.includes('amazon') || hostname.includes('amzn')) return 'amazon';
  return 'outros';
}

// Campos de produto que o admin pode alterar (o resto, como id e createdAt, fica como está)
const CAMPOS_EDITAVEIS = ['name', 'description', 'image', 'price', 'platform', 'originalUrl', 'affiliateUrl', 'category', 'featured'];

/** Links do produto só podem ser http(s): um "javascript:" viraria script no clique do visitante */
const linkSeguro = (v) => {
  if (v == null || v === '') return true;
  try {
    return ['http:', 'https:'].includes(new URL(String(v)).protocol);
  } catch {
    return false;
  }
};
const linksValidos = (p) => ['originalUrl', 'affiliateUrl', 'image'].every((k) => linkSeguro(p[k]));

export default async function productsHandler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    const products = await readProducts();
    const { category, platform, search, featured } = req.query || {};

    let filtered = [...products];
    if (category) filtered = filtered.filter((p) =>
      (p.category || '').split(',').map((c) => c.trim().toLowerCase()).includes(category.toLowerCase())
    );
    if (platform) filtered = filtered.filter((p) => p.platform === platform);
    if (featured === 'true') filtered = filtered.filter((p) => p.featured);
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
      );
    }

    const categories = [...new Set(
      products.flatMap((p) => (p.category || '').split(',').map((c) => c.trim()).filter(Boolean))
    )].sort();
    return res.status(200).json({ products: filtered, categories });
  }

  if (!(await exigirAdminLoja(req, res))) return;

  if (req.method === 'POST') {
    const { originalUrl, name, description, image, price, category, featured, affiliateUrl: given } = req.body || {};

    if (!originalUrl || !name) {
      return res.status(400).json({ error: 'URL original e nome são obrigatórios.' });
    }
    if (!linksValidos({ originalUrl, affiliateUrl: given, image })) {
      return res.status(400).json({ error: 'Os links do produto precisam começar com http:// ou https://.' });
    }

    let affiliateUrl = given || '';
    let platform = req.body.platform || '';

    try {
      const parsedUrl = new URL(originalUrl);
      platform = platform || detectPlatform(parsedUrl.hostname.toLowerCase());
      if (!affiliateUrl) {
        const result = await convertByPlatform(originalUrl, parsedUrl);
        if (result.affiliateUrl) affiliateUrl = result.affiliateUrl;
      }
    } catch (e) {
      console.error('Conversão automática falhou:', e.message);
    }

    const products = await readProducts();
    const product = {
      id: randomUUID(),
      name,
      description: description || '',
      image: image || '',
      price: price || '',
      platform: platform || 'outros',
      originalUrl,
      affiliateUrl: affiliateUrl || originalUrl,
      category: category || 'geral',
      featured: Boolean(featured),
      createdAt: new Date().toISOString(),
    };

    products.push(product);
    try {
      await writeProducts(products);
    } catch (e) {
      console.error('writeProducts failed:', e.message);
      return res.status(500).json({ error: e.message });
    }

    // Fire-and-forget: registra métricas do produto adicionado
    recordEvent({
      type: 'product_added',
      platform: product.platform,
      category: product.category,
      tags: extractTags(product.name, product.description),
      productName: product.name,
    }).catch(() => {});

    return res.status(201).json(product);
  }

  if (req.method === 'PUT') {
    const { id, ...corpo } = req.body || {};
    if (!id) return res.status(400).json({ error: 'ID obrigatório.' });
    const updates = Object.fromEntries(CAMPOS_EDITAVEIS.filter((k) => Object.hasOwn(corpo, k)).map((k) => [k, corpo[k]]));
    if (!linksValidos(updates)) return res.status(400).json({ error: 'Os links do produto precisam começar com http:// ou https://.' });

    const products = await readProducts();
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Produto não encontrado.' });

    products[idx] = { ...products[idx], ...updates, id };
    try {
      await writeProducts(products);
    } catch (e) {
      console.error('writeProducts failed:', e.message);
      return res.status(500).json({ error: e.message });
    }
    return res.status(200).json(products[idx]);
  }

  if (req.method === 'DELETE') {
    const { id } = req.query || {};
    if (!id) return res.status(400).json({ error: 'ID obrigatório.' });

    const products = await readProducts();
    const filtered = products.filter((p) => p.id !== id);
    try {
      await writeProducts(filtered);
    } catch (e) {
      console.error('writeProducts failed:', e.message);
      return res.status(500).json({ error: e.message });
    }
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Método não permitido.' });
}
