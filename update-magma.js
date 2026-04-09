const { PrismaClient } = require('./src/generated/client2');

const prisma = new PrismaClient();

async function main() {
  const updated = await prisma.item.updateMany({
    where: { name: 'MAGMA KIT' },
    data: { textStyle: 'magma' }
  });
  console.log(`Updated ${updated.count} items.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });