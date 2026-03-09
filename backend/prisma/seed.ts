import { PrismaClient, Role, BannerPosition } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('Starting seed...');

  // 1. Create admin account
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@bakery.com' },
    update: {},
    create: {
      email: 'admin@bakery.com',
      password: hashedPassword,
      fullName: 'Administrator',
      role: Role.admin,
      isActive: true,
    },
  });
  console.log('Created admin user:', admin.email);

  // 2. Create default site settings
  const siteSettings = [
    // General
    { key: 'site_name', value: 'Tiệm Bánh Nhà Làm', label: 'Tên trang web', group: 'general' },
    { key: 'site_logo_url', value: '', label: 'URL logo', group: 'general' },
    { key: 'site_favicon_url', value: '', label: 'URL favicon', group: 'general' },
    { key: 'site_description', value: 'Tiệm bánh nhà làm - Chất lượng tạo nên thương hiệu', label: 'Mô tả trang web', group: 'general' },
    // Contact
    { key: 'contact_email', value: 'contact@bakery.com', label: 'Email liên hệ', group: 'contact' },
    { key: 'contact_phone', value: '0123456789', label: 'Số điện thoại', group: 'contact' },
    { key: 'contact_address', value: '123 Đường ABC, Quận XYZ, TP.HCM', label: 'Địa chỉ', group: 'contact' },
    { key: 'google_maps_embed', value: '', label: 'Embed Google Maps URL', group: 'contact' },
    // Social
    { key: 'facebook_url', value: '', label: 'Facebook', group: 'social' },
    { key: 'instagram_url', value: '', label: 'Instagram', group: 'social' },
    { key: 'tiktok_url', value: '', label: 'TikTok', group: 'social' },
    { key: 'youtube_url', value: '', label: 'YouTube', group: 'social' },
    // SEO
    { key: 'meta_title', value: 'Tiệm Bánh Nhà Làm - Bánh tươi mỗi ngày', label: 'SEO title mặc định', group: 'seo' },
    { key: 'meta_description', value: 'Tiệm bánh nhà làm với các loại bánh tươi ngon được làm mỗi ngày', label: 'SEO description', group: 'seo' },
    { key: 'meta_keywords', value: 'bánh, tiệm bánh, bánh nhà làm, bakery', label: 'SEO keywords', group: 'seo' },
  ];

  for (const setting of siteSettings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }
  console.log('Created site settings');

  // 3. Create sample categories
  const categories = [
    { name: 'Bánh kem', slug: 'banh-kem', description: 'Các loại bánh kem sinh nhật, bánh kem tươi', sortOrder: 1 },
    { name: 'Bánh mì', slug: 'banh-mi', description: 'Các loại bánh mì tươi, bánh mì ngọt', sortOrder: 2 },
    { name: 'Bánh quy', slug: 'banh-quy', description: 'Các loại bánh quy giòn, cookies', sortOrder: 3 },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: {
        ...category,
        isActive: true,
      },
    });
  }
  console.log('Created categories');

  // 4. Create sample banners
  const banners = [
    {
      title: 'Chào mừng đến với Tiệm Bánh Nhà Làm',
      subtitle: 'Bánh tươi mỗi ngày - Chất lượng tạo nên thương hiệu',
      imageUrl: '/images/banner-1.jpg',
      linkUrl: '/products',
      position: BannerPosition.hero,
      sortOrder: 1,
      isActive: true,
    },
    {
      title: 'Ưu đãi đặc biệt',
      subtitle: 'Giảm 20% cho đơn hàng đầu tiên',
      imageUrl: '/images/banner-2.jpg',
      linkUrl: '/products',
      position: BannerPosition.hero,
      sortOrder: 2,
      isActive: true,
    },
  ];

  for (const banner of banners) {
    await prisma.banner.create({
      data: banner,
    });
  }
  console.log('Created banners');

  // 5. Create sample pages
  const pages = [
    {
      title: 'Về chúng tôi',
      slug: 'about',
      content: `<h1>Về Tiệm Bánh Nhà Làm</h1>
<p>Tiệm Bánh Nhà Làm được thành lập với mong muốn mang đến cho khách hàng những chiếc bánh ngon, tươi và chất lượng nhất.</p>
<p>Chúng tôi cam kết sử dụng nguyên liệu tươi ngon, không chất bảo quản, đảm bảo an toàn vệ sinh thực phẩm.</p>`,
      metaTitle: 'Về chúng tôi - Tiệm Bánh Nhà Làm',
      metaDesc: 'Tìm hiểu về Tiệm Bánh Nhà Làm - nơi mang đến những chiếc bánh tươi ngon mỗi ngày',
      isPublished: true,
    },
    {
      title: 'Chính sách',
      slug: 'policy',
      content: `<h1>Chính sách của Tiệm Bánh</h1>
<h2>Chính sách đổi trả</h2>
<p>Quý khách có thể đổi trả sản phẩm trong vòng 24 giờ nếu sản phẩm không đạt chất lượng.</p>
<h2>Chính sách giao hàng</h2>
<p>Miễn phí giao hàng cho đơn hàng từ 200.000đ trong nội thành.</p>`,
      metaTitle: 'Chính sách - Tiệm Bánh Nhà Làm',
      metaDesc: 'Chính sách đổi trả, giao hàng của Tiệm Bánh Nhà Làm',
      isPublished: true,
    },
  ];

  for (const page of pages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }
  console.log('Created pages');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
