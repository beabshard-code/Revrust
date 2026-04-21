const { PrismaClient } = require('./src/generated/client2');
const prisma = new PrismaClient();

async function main() {
  console.log("Starting consolidation...");

  // 1. Delete old items that are parts of variants
  const namesToDelete = [
    "Building Skin (7 дней)", "Building Skin (14 дней)", "Building Skin (30 дней)", "Building Skin (Навсегда)",
    "Skin (7 дней)", "Skin (14 дней)", "Skin (30 дней)"
  ];
  
  await prisma.item.deleteMany({
    where: { name: { in: namesToDelete } }
  });
  console.log("Deleted old variant items.");

  // 2. Create/Update consolidated Building Skin
  const buildingSkinVariants = [
    { label: "7 дней", price: 200, command: "grantperm {{steamid}} buildingskins.use 7d" },
    { label: "14 дней", price: 300, command: "grantperm {{steamid}} buildingskins.use 14d" },
    { label: "30 дней", price: 450, command: "grantperm {{steamid}} buildingskins.use 30d" },
    { label: "Навсегда", price: 800, command: "grantperm {{steamid}} buildingskins.use" }
  ];

  await prisma.item.upsert({
    where: { id: "building_skin_unified" },
    update: {
      name: "Building Skin",
      description: "Нету денег на DLC? А скины на постройки хочется? Ты знаешь что делать.\n\nИспользуй команду - /bskin",
      price: 200,
      image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "diamond",
      metadata: { variants: buildingSkinVariants }
    },
    create: {
      id: "building_skin_unified",
      name: "Building Skin",
      description: "Нету денег на DLC? А скины на постройки хочется? Ты знаешь что делать.\n\nИспользуй команду - /bskin",
      price: 200,
      image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "diamond",
      metadata: { variants: buildingSkinVariants }
    }
  });

  // 3. Create/Update consolidated Skin
  const skinVariants = [
    { label: "7 дней", price: 150, command: "grantperm {{steamid}} xskinmenu.use 7d" },
    { label: "14 дней", price: 250, command: "grantperm {{steamid}} xskinmenu.use 14d" },
    { label: "30 дней", price: 350, command: "grantperm {{steamid}} xskinmenu.use 30d" }
  ];

  await prisma.item.upsert({
    where: { id: "skin_unified" },
    update: {
      name: "Skin",
      description: "Кастомные и принятые скины на предметы на вкус и цвет!\n\nИспользуй команду - /skin",
      price: 150,
      image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "gold",
      metadata: { variants: skinVariants }
    },
    create: {
      id: "skin_unified",
      name: "Skin",
      description: "Кастомные и принятые скины на предметы на вкус и цвет!\n\nИспользуй команду - /skin",
      price: 150,
      image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "gold",
      metadata: { variants: skinVariants }
    }
  });

  console.log("Consolidation finished.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
