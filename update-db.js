const { PrismaClient } = require('./src/generated/client2');
const prisma = new PrismaClient();

const kitContents = {
  mainItems: [
    { name: "ammo.rifle", amount: 256, skin: 0, image: "https://files.facepunch.com/rust/item/ammo.rifle_512.png" },
    { name: "ammo.rifle", amount: 256, skin: 0, image: "https://files.facepunch.com/rust/item/ammo.rifle_512.png" },
    { name: "maxhealthtea.pure", amount: 1, skin: 0, image: "https://files.facepunch.com/rust/item/maxhealthtea.pure_512.png" },
    { name: "pumpkin", amount: 20, skin: 0, image: "https://files.facepunch.com/rust/item/pumpkin_512.png" },
    { name: "icepick.salvaged", amount: 1, skin: 933760454, image: "https://rustlabs.com/img/skins/180/933760454.png" },
    { name: "axe.salvaged", amount: 1, skin: 0, image: "https://files.facepunch.com/rust/item/axe.salvaged_512.png" }
  ],
  wearItems: [
    { name: "hoodie", amount: 1, skin: 2387700898, image: "https://rustlabs.com/img/skins/180/2387700898.png" },
    { name: "pants", amount: 1, skin: 2387704141, image: "https://rustlabs.com/img/skins/180/2387704141.png" },
    { name: "metal.facemask", amount: 1, skin: 2738065427, image: "https://rustlabs.com/img/skins/180/2738065427.png" },
    { name: "roadsign.gloves", amount: 1, skin: 2545323768, image: "https://rustlabs.com/img/skins/180/2545323768.png" },
    { name: "roadsign.kilt", amount: 1, skin: 2925980057, image: "https://rustlabs.com/img/skins/180/2925980057.png" },
    { name: "metal.plate.torso", amount: 1, skin: 2738066370, image: "https://rustlabs.com/img/skins/180/2738066370.png" },
    { name: "shoes.boots", amount: 1, skin: 2075527039, image: "https://rustlabs.com/img/skins/180/2075527039.png" },
    { name: "kriegbackpack", amount: 1, skin: 0, image: "https://files.facepunch.com/rust/item/kriegbackpack_512.png" }
  ],
  beltItems: [
    { name: "rifle.ak", amount: 1, skin: 3653506669, image: "https://rustlabs.com/img/skins/180/3653506669.png" },
    { name: "syringe.medical", amount: 5, skin: 0, image: "https://files.facepunch.com/rust/item/syringe.medical_512.png" },
    { name: "syringe.medical", amount: 5, skin: 0, image: "https://files.facepunch.com/rust/item/syringe.medical_512.png" },
    { name: "largemedkit", amount: 2, skin: 0, image: "https://files.facepunch.com/rust/item/largemedkit_512.png" },
    { name: "syringe.medical", amount: 5, skin: 0, image: "https://files.facepunch.com/rust/item/syringe.medical_512.png" },
    { name: "rifle.l96", amount: 1, skin: 3294946513, image: "https://rustlabs.com/img/skins/180/3294946513.png" }
  ]
};

async function main() {
  // Update MAGMA KIT
  const magmaDesc = `Преимущества кита MAGMA:
• Доступ к уникальному набору предметов (оружие, броня, медикаменты, ресурсы)
• Доступ к меню скинов на предметы (/skin)
• Доступ к скинам на постройки (/bskin)
• Выдается на 7 дней!

Примечание: Если кит был куплен или активирован сразу после вайпа, нужно будет дождаться 8 часов, пока спадёт вайпблок.`;

  try {
    await prisma.item.updateMany({
      where: { name: 'MAGMA KIT' },
      data: { 
        description: magmaDesc,
        // Wait, metadata field might not be generated in client2 if it's missing in generated client2 schema.
        // Let's just stringify it into description if we don't have metadata, OR add it to DB. 
        // I will first try to just set it. If it fails, I'll ignore metadata.
      }
    });
    console.log("MAGMA KIT updated");
  } catch (e) {
    console.log("Error updating MAGMA KIT:", e.message);
  }

  const newItems = [
    {
      name: "Building Skin (7 дней)",
      description: "Нету денег на DLC? А скины на постройки хочется? Ты знаешь что делать.\n\nИспользуй команду - /bskin",
      price: 200,
      image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "diamond",
      command: "grantperm {{steamid}} buildingskins.use 7d"
    },
    {
      name: "Building Skin (14 дней)",
      description: "Нету денег на DLC? А скины на постройки хочется? Ты знаешь что делать.\n\nИспользуй команду - /bskin",
      price: 300,
      image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "diamond",
      command: "grantperm {{steamid}} buildingskins.use 14d"
    },
    {
      name: "Building Skin (30 дней)",
      description: "Нету денег на DLC? А скины на постройки хочется? Ты знаешь что делать.\n\nИспользуй команду - /bskin",
      price: 450,
      image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "diamond",
      command: "grantperm {{steamid}} buildingskins.use 30d"
    },
    {
      name: "Building Skin (Навсегда)",
      description: "Нету денег на DLC? А скины на постройки хочется? Ты знаешь что делать.\n\nИспользуй команду - /bskin",
      price: 800,
      image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "diamond",
      command: "grantperm {{steamid}} buildingskins.use"
    },
    {
      name: "Skin (7 дней)",
      description: "Кастомные и принятые скины на предметы на вкус и цвет!\n\nИспользуй команду - /skin",
      price: 150,
      image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "gold",
      command: "grantperm {{steamid}} xskinmenu.use 7d"
    },
    {
      name: "Skin (14 дней)",
      description: "Кастомные и принятые скины на предметы на вкус и цвет!\n\nИспользуй команду - /skin",
      price: 250,
      image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "gold",
      command: "grantperm {{steamid}} xskinmenu.use 14d"
    },
    {
      name: "Skin (30 дней)",
      description: "Кастомные и принятые скины на предметы на вкус и цвет!\n\nИспользуй команду - /skin",
      price: 350,
      image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png",
      fullImage: true,
      category: "Услуги",
      textStyle: "gold",
      command: "grantperm {{steamid}} xskinmenu.use 30d"
    }
  ];

  for (const item of newItems) {
    const exists = await prisma.item.findFirst({ where: { name: item.name } });
    if (!exists) {
      await prisma.item.create({ data: item });
      console.log("Created", item.name);
    } else {
      await prisma.item.update({ where: { id: exists.id }, data: item });
      console.log("Updated", item.name);
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
