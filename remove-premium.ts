import prisma from './src/lib/db';

async function main() {
  const email = 'eslavathpremkumar17@gmail.com';
  
  const userBefore = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, fullName: true, isPremium: true }
  });

  console.log('User before update:', userBefore);

  if (!userBefore) {
    console.log(`User with email ${email} not found.`);
    return;
  }

  const updatedUser = await prisma.user.update({
    where: { email },
    data: { isPremium: false },
    select: { id: true, email: true, fullName: true, isPremium: true }
  });

  console.log('User after update:', updatedUser);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
