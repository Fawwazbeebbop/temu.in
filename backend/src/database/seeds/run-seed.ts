import * as bcrypt from 'bcryptjs';
import { AppDataSource } from '../data-source';
import { Category } from '../../categories/entities/category.entity';
import { User } from '../../users/entities/user.entity';
import { Item } from '../../items/entities/item.entity';
import { UserRole } from '../../common/enums/role.enum';
import { ItemType } from '../../common/enums/item-type.enum';
import { ItemStatus } from '../../common/enums/item-status.enum';

async function runSeed(): Promise<void> {
  await AppDataSource.initialize();
  try {
    const categoryRepo = AppDataSource.getRepository(Category);
    const userRepo = AppDataSource.getRepository(User);
    const itemRepo = AppDataSource.getRepository(Item);

    // 1. Seed categories matching Figma mockup
    const categoryNames = [
      'Aksesori',
      'Elektronik',
      'Tas',
      'Dokumen',
      'Lainnya',
    ];
    const categoriesByName = new Map<string, Category>();

    for (const name of categoryNames) {
      let category = await categoryRepo.findOne({ where: { name } });
      if (!category) {
        category = await categoryRepo.save(categoryRepo.create({ name }));
      }
      categoriesByName.set(name, category);
    }

    // 2. Seed demo users
    const demoPasswordHash = await bcrypt.hash('password123', 10);
    const adminPasswordHash = await bcrypt.hash('admin123', 10);

    let demoUser = await userRepo.findOne({
      where: { email: 'demo@example.com' },
    });
    if (!demoUser) {
      demoUser = await userRepo.save(
        userRepo.create({
          name: 'Pengguna Demo',
          email: 'demo@example.com',
          passwordHash: demoPasswordHash,
          role: UserRole.USER,
        }),
      );
    }

    let secondUser = await userRepo.findOne({
      where: { email: 'budi@student.telkomuniversity.ac.id' },
    });
    if (!secondUser) {
      secondUser = await userRepo.save(
        userRepo.create({
          name: 'Budi Santoso',
          email: 'budi@student.telkomuniversity.ac.id',
          passwordHash: demoPasswordHash,
          role: UserRole.USER,
        }),
      );
    }

    const existingAdmin = await userRepo.findOne({
      where: { email: 'admin@temuin.ac.id' },
    });
    if (!existingAdmin) {
      await userRepo.save(
        userRepo.create({
          name: 'Admin Temu.in',
          email: 'admin@temuin.ac.id',
          passwordHash: adminPasswordHash,
          role: UserRole.ADMIN,
        }),
      );
    }

    // 3. Seed sample items matching Figma Dashboard & Cari Barang mockups
    const existingItemsCount = await itemRepo.count();
    if (existingItemsCount === 0) {
      const sampleItems = [
        {
          reporterId: secondUser.id,
          categoryId: categoriesByName.get('Aksesori')!.id,
          type: ItemType.FOUND,
          name: 'Dompet Cokelat',
          location: 'Perpustakaan Kampus',
          eventDate: '2026-12-02',
          description: 'Dompet berwarna cokelat ditemukan di area meja baca.',
          status: ItemStatus.OPEN,
        },
        {
          reporterId: demoUser.id,
          categoryId: categoriesByName.get('Elektronik')!.id,
          type: ItemType.LOST,
          name: 'Ponsel Hitam',
          location: 'Gedung Kuliah',
          eventDate: '2026-12-02',
          description: 'Ponsel hitam dengan casing gelap hilang setelah kelas.',
          status: ItemStatus.OPEN,
        },
        {
          reporterId: secondUser.id,
          categoryId: categoriesByName.get('Aksesori')!.id,
          type: ItemType.FOUND,
          name: 'Kunci Motor',
          location: 'Area Parkir',
          eventDate: '2026-12-01',
          description:
            'Satu set kunci motor ditemukan di dekat pos parkir timur.',
          status: ItemStatus.OPEN,
        },
        {
          reporterId: demoUser.id,
          categoryId: categoriesByName.get('Tas')!.id,
          type: ItemType.LOST,
          name: 'Tas Ransel',
          location: 'Kantin Kampus',
          eventDate: '2026-11-30',
          description:
            'Tas ransel hitam berisi buku catatan tertinggal di meja kantin.',
          status: ItemStatus.OPEN,
        },
        {
          reporterId: secondUser.id,
          categoryId: categoriesByName.get('Dokumen')!.id,
          type: ItemType.FOUND,
          name: 'Kartu Mahasiswa',
          location: 'Gedung Kuliah',
          eventDate: '2026-11-30',
          description: 'Kartu tanda mahasiswa ditemukan di koridor lantai 2.',
          status: ItemStatus.OPEN,
        },
      ];

      await itemRepo.save(sampleItems.map((data) => itemRepo.create(data)));
    }

    console.log('Seed completed successfully.');
  } finally {
    await AppDataSource.destroy();
  }
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
