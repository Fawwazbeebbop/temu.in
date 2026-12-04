import { AppDataSource } from './data-source';

async function revertMigration(): Promise<void> {
  await AppDataSource.initialize();
  try {
    await AppDataSource.undoLastMigration();
    console.log('Reverted last migration.');
  } finally {
    await AppDataSource.destroy();
  }
}

revertMigration().catch((err) => {
  console.error('Revert failed:', err);
  process.exit(1);
});
