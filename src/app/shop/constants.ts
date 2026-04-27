export const RARITIES = {
  LEGENDARY: { label: "Легендарный", color: "#EAB308", weight: 1 }, // 0.5%
  MYTHIC: { label: "Мифический", color: "#EF4444", weight: 3 },    // 1.5%
  EPIC: { label: "Эпический", color: "#A855F7", weight: 7 },       // 3.5%
  RARE: { label: "Редкий", color: "#22C55E", weight: 15 },         // 7.5%
  UNCOMMON: { label: "Необычный", color: "#60A5FA", weight: 30 },   // 15.0%
  COMMON: { label: "Обычный", color: "#94A3B8", weight: 44 },      // 22.0%
  EMPTY: { label: "Пусто", color: "#4B5563", weight: 100 },        // 50.0% (Total 200)
};

export const CASE_ITEMS = [
  // Legendary
  { name: "Building Skin - Навсегда", rarity: "LEGENDARY", image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png", recycleValue: 400, command: "grantperm {{steamid}} buildingskins.use" },
  { name: "MAGMA KIT - 7D", rarity: "LEGENDARY", image: "https://s.fotora.ru/9fc3c4e35590d30d.png", recycleValue: 275, command: "grantperm {{steamid}} kits.MAGMA 7d" },
  { name: "Сера (10.000 штук)", rarity: "LEGENDARY", image: "https://files.facepunch.com/rust/item/sulfur_512.png", recycleValue: 250, command: "giveto {{steamid}} sulfur 10000" },

  // Mythic
  { name: "Building Skin - 30D", rarity: "MYTHIC", image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png", recycleValue: 225, command: "grantperm {{steamid}} buildingskins.use 30d" },
  { name: "Skin - 30D", rarity: "MYTHIC", image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png", recycleValue: 175, command: "grantperm {{steamid}} xskinmenu.use 30d" },
  { name: "Винтовка L96", rarity: "MYTHIC", image: "https://files.facepunch.com/rust/item/rifle.l96_512.png", recycleValue: 125, command: "giveto {{steamid}} rifle.l96 1" },
  { name: "Верстак 3-его уровня", rarity: "MYTHIC", image: "https://rustexplore.com/images/workbench3.webp", recycleValue: 125, command: "giveto {{steamid}} workbench3 1" },

  // Epic
  { name: "Building Skin - 14D", rarity: "EPIC", image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png", recycleValue: 150, command: "grantperm {{steamid}} buildingskins.use 14d" },
  { name: "Skin - 14D", rarity: "EPIC", image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png", recycleValue: 125, command: "grantperm {{steamid}} xskinmenu.use 14d" },
  { name: "Штурмовая винтовка", rarity: "EPIC", image: "https://rustwiki.su/images/9/9e/Tempered_AK47.png", recycleValue: 85, command: "giveto {{steamid}} rifle.ak 1" },
  { name: "Болтовая винтовка", rarity: "EPIC", image: "https://files.facepunch.com/rust/item/rifle.bolt_512.png", recycleValue: 62, command: "giveto {{steamid}} rifle.bolt 1" },
  { name: "Ракетница", rarity: "EPIC", image: "https://rustexplore.com/images/rocket.launcher.webp", recycleValue: 37, command: "giveto {{steamid}} launcher.rocket 1" },

  // Rare
  { name: "Building Skin - 7D", rarity: "RARE", image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png", recycleValue: 100, command: "grantperm {{steamid}} buildingskins.use 7d" },
  { name: "Skin - 7D", rarity: "RARE", image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png", recycleValue: 75, command: "grantperm {{steamid}} xskinmenu.use 7d" },
  { name: "MP5A4", rarity: "RARE", image: "https://files.facepunch.com/rust/item/smg.mp5_512.png", recycleValue: 47, command: "giveto {{steamid}} smg.mp5 1" },
  { name: "Томпсон", rarity: "RARE", image: "https://files.facepunch.com/rust/item/smg.thompson_512.png", recycleValue: 37, command: "giveto {{steamid}} smg.thompson 1" },
  { name: "Прицел 16х", rarity: "RARE", image: "https://rustexplore.com/images/weapon.mod.8x.scope.webp", recycleValue: 62, command: "giveto {{steamid}} weapon.mod.8x.scope 1" },
  { name: "Красная ключ-карта", rarity: "RARE", image: "https://files.facepunch.com/rust/item/keycard_red_512.png", recycleValue: 62, command: "giveto {{steamid}} keycard_red 1" },

  // Uncommon
  { name: "Полуавтоматический пистолет", rarity: "UNCOMMON", image: "https://files.facepunch.com/rust/item/pistol.semiauto_512.png", recycleValue: 30, command: "giveto {{steamid}} pistol.semiauto 1" },
  { name: "Прототип-17", rarity: "UNCOMMON", image: "https://rustexplore.com/images/65/pistol.prototype17.webp", recycleValue: 30, command: "giveto {{steamid}} pistol.prototype17 1" },
  { name: "М92 Беретта", rarity: "UNCOMMON", image: "https://rustexplore.com/images/pistol.m92.webp", recycleValue: 30, command: "giveto {{steamid}} pistol.m92 1" },
  { name: "Револьвер", rarity: "UNCOMMON", image: "https://files.facepunch.com/rust/item/pistol.revolver_512.png", recycleValue: 20, command: "giveto {{steamid}} pistol.revolver 1" },
  { name: "Дробовик-обрез (Pipe)", rarity: "UNCOMMON", image: "https://files.facepunch.com/rust/item/shotgun.waterpipe_512.png", recycleValue: 15, command: "giveto {{steamid}} shotgun.waterpipe 1" },
  { name: "Медицинский шприц (2 шт)", rarity: "UNCOMMON", image: "https://files.facepunch.com/rust/item/syringe.medical_512.png", recycleValue: 10, command: "giveto {{steamid}} syringe.medical 2" },
  { name: "Синяя ключ-карта", rarity: "UNCOMMON", image: "https://files.facepunch.com/rust/item/keycard_blue_512.png", recycleValue: 30, command: "giveto {{steamid}} keycard_blue 1" },

  // Common
  { name: "Уголь (1000 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/charcoal_512.png", recycleValue: 15, command: "giveto {steamid} charcoal 1000", amount: 1000 },
  { name: "Ткань (500 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/cloth_512.png", recycleValue: 25, command: "giveto {steamid} cloth 500", amount: 500 },
  { name: "МВК (20 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/metal.refined_512.png", recycleValue: 15, command: "giveto {steamid} metal.refined 20", amount: 20 },
  { name: "Фрагменты металла (500 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/metal.fragments_512.png", recycleValue: 5, command: "giveto {steamid} metal.fragments 500", amount: 500 },
  { name: "Металлолом (50 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/scrap_512.png", recycleValue: 10, command: "giveto {steamid} scrap 50", amount: 50 },
  { name: "Дерево (500 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/wood_512.png", recycleValue: 5, command: "giveto {steamid} wood 500", amount: 500 },
  { name: "Камень (500 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/stones_512.png", recycleValue: 5, command: "giveto {steamid} stones 500", amount: 500 },
  { name: "Топливо низкого качества (100 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/lowgradefuel_512.png", recycleValue: 15, command: "giveto {steamid} lowgradefuel 100", amount: 100 },
  { name: "Сера (450 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/sulfur_512.png", recycleValue: 20, command: "giveto {steamid} sulfur 450", amount: 450 },
  { name: "Металлический топор", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/hatchet_512.png", recycleValue: 15, command: "giveto {steamid} hatchet 1" },
  { name: "Металлическая кирка", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/pickaxe_512.png", recycleValue: 15, command: "giveto {steamid} pickaxe 1" },
  { name: "Жареное мясо (10 шт)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/bearmeat.cooked_512.png", recycleValue: 5, command: "giveto {steamid} bearmeat.cooked 10", amount: 10 },
  { name: "Зеленая ключ-карта", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/keycard_green_512.png", recycleValue: 15, command: "giveto {{steamid}} keycard_green 1" },

  // Empty / Trash
  { name: "Черная дыра", rarity: "EMPTY", image: "https://files.facepunch.com/rust/item/coal_512.png", recycleValue: 0, command: "" },
];