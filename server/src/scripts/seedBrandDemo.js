import { db } from '../db/client.js';
import { initDb } from '../db/init.js';

const PUBLISHED_AT = '2026-03-20 10:00:00';
const hasLegacyMarkdown = db
  .prepare("SELECT COUNT(*) AS count FROM pragma_table_info('posts') WHERE name = 'content_markdown'")
  .get().count > 0;

const products = [
  {
    title: '辽参礼遇·典藏干参',
    slug: 'liaoshen-dry-gift',
    subtitle: '高净泡发率，适配节庆礼赠与商务答谢',
    summary: '精选辽东湾刺参，低温脱盐与分级筛选，适合礼盒场景。',
    content_html:
      '<p>典藏干参采用分级筛选标准，主打泡发稳定、口感厚实。适配企业礼赠、节庆采购与家庭滋补储备场景。</p>',
    origin: '辽东湾',
    process: '低温脱盐 + 冷风干燥',
    quality_spec: '批次检测 + 溯源码',
    cooking_tips: '建议纯净水冷泡 36-48 小时后食用或烹饪。',
    faq_html: '<p><strong>Q:</strong> 礼盒可定制吗？<br><strong>A:</strong> 支持企业 logo 与贺卡定制。</p>',
    cover_url: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80',
    tags: '干参,礼盒,企业团购',
    featured: 1,
    sort_order: 1,
    variants: [
      { name: '50g*10头 礼盒装', weight_desc: '50g*10头', unit_count: 1, price_label: '¥1280/盒', stock_label: '充足', sort_order: 1, status: 'active' },
      { name: '100g*8头 商务装', weight_desc: '100g*8头', unit_count: 1, price_label: '¥2380/盒', stock_label: '充足', sort_order: 2, status: 'active' }
    ]
  },
  {
    title: '即食海参·轻奢家庭装',
    slug: 'instant-sea-cucumber-family',
    subtitle: '开袋即食，日常滋补更高频',
    summary: '为家庭与私域复购场景打造的即食海参组合。',
    content_html:
      '<p>即食系列强调便捷与稳定口感，适合早餐、晚餐或运动后营养补充，支持多规格组合供货。</p>',
    origin: '大连沿海',
    process: '低温熟化 + 急冻锁鲜',
    quality_spec: '菌落与重金属双检',
    cooking_tips: '冰箱冷藏解冻后可直接食用或凉拌。',
    faq_html: '<p><strong>Q:</strong> 保存期多久？<br><strong>A:</strong> 冷冻保存建议 12 个月内食用。</p>',
    cover_url: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=1200&q=80',
    tags: '即食,家庭装,复购',
    featured: 1,
    sort_order: 2,
    variants: [
      { name: '60g*6 袋', weight_desc: '60g/只', unit_count: 6, price_label: '¥699/组', stock_label: '充足', sort_order: 1, status: 'active' },
      { name: '80g*8 袋', weight_desc: '80g/只', unit_count: 8, price_label: '¥1099/组', stock_label: '少量', sort_order: 2, status: 'active' }
    ]
  }
];

const posts = [
  {
    title: '企业节礼为什么越来越偏向海参礼盒',
    slug: 'why-b2b-prefers-sea-cucumber-gifts',
    summary: '从预算结构、品牌感知和复购逻辑看海参礼赠趋势。',
    excerpt: '节礼升级背景下，海参礼盒成为“实用 + 体面”双优解。',
    content_html: '<p>海参礼盒具备高感知价值、低履约风险与长期复购潜力，适合企业客户预算管理。</p>',
    tags: '礼赠,企业采购,趋势'
  },
  {
    title: '海参头数与克重，采购时如何快速判断',
    slug: 'how-to-evaluate-sea-cucumber-size',
    summary: '给采购与渠道运营的规格识别清单。',
    excerpt: '头数与克重并非单一指标，需要结合泡发率和批次稳定性。',
    content_html: '<p>建议从头数、克重、泡发率、检测报告与供应稳定性五个维度综合评估。</p>',
    tags: '规格,选品,采购方法'
  }
];

const videos = [
  {
    title: '参曜海参加工与质检流程',
    slug: 'shenyao-process-and-qc',
    description: '从原料分级到成品入库，展示标准化流程。',
    content_html: '<p>视频展示筛选、脱盐、风干、复检与包装环节，帮助采购团队理解交付标准。</p>',
    video_url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    cover_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1200&q=80',
    tags: '工艺,质检,品牌'
  },
  {
    title: '企业团购案例：中秋礼盒交付复盘',
    slug: 'b2b-midautumn-case',
    description: '500 份礼盒从需求到交付的节点复盘。',
    content_html: '<p>案例涵盖包装打样、批次检测、发货排程与售后追踪流程。</p>',
    video_url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    cover_url: 'https://images.unsplash.com/photo-1584306670957-acf935f5033c?auto=format&fit=crop&w=1200&q=80',
    tags: '案例,团购,交付'
  }
];

function upsertProduct(item) {
  db.prepare(
    `
      INSERT INTO products (
        title, slug, subtitle, summary, content_html, origin, process, quality_spec, cooking_tips, faq_html,
        cover_url, tags, featured, sort_order, status, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, datetime('now'), datetime('now'))
      ON CONFLICT(slug) DO UPDATE SET
        title = excluded.title,
        subtitle = excluded.subtitle,
        summary = excluded.summary,
        content_html = excluded.content_html,
        origin = excluded.origin,
        process = excluded.process,
        quality_spec = excluded.quality_spec,
        cooking_tips = excluded.cooking_tips,
        faq_html = excluded.faq_html,
        cover_url = excluded.cover_url,
        tags = excluded.tags,
        featured = excluded.featured,
        sort_order = excluded.sort_order,
        status = excluded.status,
        published_at = excluded.published_at,
        updated_at = datetime('now')
    `
  ).run(
    item.title,
    item.slug,
    item.subtitle,
    item.summary,
    item.content_html,
    item.origin,
    item.process,
    item.quality_spec,
    item.cooking_tips,
    item.faq_html,
    item.cover_url,
    item.tags,
    item.featured,
    item.sort_order,
    PUBLISHED_AT
  );

  const product = db.prepare('SELECT id FROM products WHERE slug = ?').get(item.slug);
  db.prepare('DELETE FROM product_variants WHERE product_id = ?').run(product.id);
  const variantStmt = db.prepare(
    `
      INSERT INTO product_variants (
        product_id, name, weight_desc, unit_count, price_label, stock_label, sort_order, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `
  );
  item.variants.forEach((variant) => {
    variantStmt.run(
      product.id,
      variant.name,
      variant.weight_desc,
      variant.unit_count,
      variant.price_label,
      variant.stock_label,
      variant.sort_order,
      variant.status
    );
  });
}

function upsertPost(item) {
  if (hasLegacyMarkdown) {
    db.prepare(
      `
        INSERT INTO posts (
          title, slug, summary, excerpt, content_html, content_markdown, tags, status, published_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, datetime('now'), datetime('now'))
        ON CONFLICT(slug) DO UPDATE SET
          title = excluded.title,
          summary = excluded.summary,
          excerpt = excluded.excerpt,
          content_html = excluded.content_html,
          content_markdown = excluded.content_markdown,
          tags = excluded.tags,
          status = excluded.status,
          published_at = excluded.published_at,
          updated_at = datetime('now')
      `
    ).run(item.title, item.slug, item.summary, item.excerpt, item.content_html, item.content_html, item.tags, PUBLISHED_AT);
    return;
  }

  db.prepare(
    `
      INSERT INTO posts (title, slug, summary, excerpt, content_html, tags, status, published_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 'published', ?, datetime('now'), datetime('now'))
      ON CONFLICT(slug) DO UPDATE SET
        title = excluded.title,
        summary = excluded.summary,
        excerpt = excluded.excerpt,
        content_html = excluded.content_html,
        tags = excluded.tags,
        status = excluded.status,
        published_at = excluded.published_at,
        updated_at = datetime('now')
    `
  ).run(item.title, item.slug, item.summary, item.excerpt, item.content_html, item.tags, PUBLISHED_AT);
}

function upsertVideo(item) {
  db.prepare(
    `
      INSERT INTO videos (
        title, slug, description, content_html, video_url, cover_url, tags, status, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, datetime('now'), datetime('now'))
      ON CONFLICT(slug) DO UPDATE SET
        title = excluded.title,
        description = excluded.description,
        content_html = excluded.content_html,
        video_url = excluded.video_url,
        cover_url = excluded.cover_url,
        tags = excluded.tags,
        status = excluded.status,
        published_at = excluded.published_at,
        updated_at = datetime('now')
    `
  ).run(item.title, item.slug, item.description, item.content_html, item.video_url, item.cover_url, item.tags, PUBLISHED_AT);
}

function seedInquiries() {
  const count = db.prepare("SELECT COUNT(*) AS count FROM inquiries WHERE company = 'DEMO-CORP'").get().count;
  if (count > 0) {
    return;
  }

  const firstProduct = db.prepare('SELECT id FROM products ORDER BY id ASC LIMIT 1').get();
  const firstVariant = firstProduct
    ? db.prepare('SELECT id FROM product_variants WHERE product_id = ? ORDER BY id ASC LIMIT 1').get(firstProduct.id)
    : null;
  if (!firstProduct) return;

  db.prepare(
    `
      INSERT INTO inquiries (
        product_id, variant_id, customer_name, phone, wechat, company, quantity_note, message, contact_by, status, admin_note, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `
  ).run(
    firstProduct.id,
    firstVariant?.id || null,
    '王经理',
    '13800138000',
    'wang-b2b',
    'DEMO-CORP',
    '中秋礼盒 300 份',
    '需要 9 月上旬交付，先要电子版报价单。',
    'wechat',
    'new',
    null
  );
}

function main() {
  initDb();

  products.forEach(upsertProduct);
  posts.forEach(upsertPost);
  videos.forEach(upsertVideo);
  seedInquiries();

  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  const postCount = db.prepare('SELECT COUNT(*) AS count FROM posts').get().count;
  const videoCount = db.prepare('SELECT COUNT(*) AS count FROM videos').get().count;
  const inquiryCount = db.prepare('SELECT COUNT(*) AS count FROM inquiries').get().count;

  console.log('Brand demo data seeded');
  console.log(`products=${productCount}, posts=${postCount}, videos=${videoCount}, inquiries=${inquiryCount}`);
}

try {
  main();
} catch (err) {
  console.error(err);
  process.exit(1);
}
