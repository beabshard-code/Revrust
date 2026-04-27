import { prisma } from "@/lib/prisma";
import ShopClient from "./ShopClient";
import { getRecentDrops, getUserCaseStatus } from "./case-actions";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [items, recentDrops, caseStatus] = await Promise.all([
    prisma.item.findMany({
      where: {
        category: {
          not: "Drops"
        }
      }
    }),
    getRecentDrops(),
    getUserCaseStatus()
  ]);
  
  const defaultItems = [
    { id: "1", name: "Привилегия GHOST", price: 499, description: "Доступ к китам, скинам и приоритетному входу. Выделенный цвет в чате.", category: "VIP", image: "https://files.facepunch.com/rust/item/hoodie.glowing.skull_512.png" },
    { id: "2", name: "Набор Строителя", price: 150, description: "10000 дерева, 10000 камня, 2000 металла.", category: "Ресурсы", image: "https://files.facepunch.com/rust/item/box.wooden.large_512.png" },
    { id: "3", name: "Штурмовой Набор", price: 250, description: "Штурмовая винтовка AK-47, МВК сет брони и 128 патронов 5.56.", category: "Оружие", image: "https://files.facepunch.com/rust/item/rifle.ak_512.png" },
    { id: "4", name: "Снайпер L96", price: 350, description: "Снайперская винтовка L96, Прицел 8x, 64 скоростных патрона.", category: "Оружие", image: "https://files.facepunch.com/rust/item/rifle.l96_512.png" },
    { id: "5", name: "Взрывчатка", price: 400, description: "10 C4 для рейдов соседей.", category: "Рейд", image: "https://files.facepunch.com/rust/item/explosive.timed_512.png" },
  ];

  const displayItems = items.length > 0 ? items : defaultItems;

  return (
    <div className="container mx-auto px-4 py-12">
      <ShopClient 
        initialItems={displayItems} 
        recentDrops={recentDrops as any} 
        caseStatus={caseStatus}
      />
    </div>
  );
}
