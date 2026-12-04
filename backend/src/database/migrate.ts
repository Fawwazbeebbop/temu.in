import { AppDataSource } from './data-source';

async function runMigrations(): Promise<void> {
  await AppDataSource.initialize();
  try {
    const executed = await AppDataSource.runMigrations();
    console.log(
      executed.length > 0
        ? `Executed ${executed.length} migration(s): ${executed.map((m) => m.name).join(', ')}`
        : 'Database schema is already up to date.',
    );
  } finally {
    await AppDataSource.destroy();
  }
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
