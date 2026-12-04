import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(120) NOT NULL,
        \`email\` varchar(180) NOT NULL,
        \`password_hash\` varchar(255) NOT NULL,
        \`role\` enum('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`UQ_users_email\` (\`email\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`categories\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(80) NOT NULL,
        UNIQUE INDEX \`UQ_categories_name\` (\`name\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`items\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`reporter_id\` int NOT NULL,
        \`category_id\` int NOT NULL,
        \`type\` enum('LOST', 'FOUND') NOT NULL,
        \`name\` varchar(150) NOT NULL,
        \`description\` text NOT NULL,
        \`location\` varchar(180) NOT NULL,
        \`event_date\` date NOT NULL,
        \`image_url\` varchar(255) NULL,
        \`status\` enum('OPEN', 'CLAIMED') NOT NULL DEFAULT 'OPEN',
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_items_type_status\` (\`type\`, \`status\`),
        INDEX \`IDX_items_category_id\` (\`category_id\`),
        INDEX \`IDX_items_created_at\` (\`created_at\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_items_reporter\` FOREIGN KEY (\`reporter_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE,
        CONSTRAINT \`FK_items_category\` FOREIGN KEY (\`category_id\`) REFERENCES \`categories\`(\`id\`) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`claims\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`item_id\` int NOT NULL,
        \`claimant_id\` int NOT NULL,
        \`proof_description\` text NOT NULL,
        \`status\` enum('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_claims_item_status\` (\`item_id\`, \`status\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_claims_item\` FOREIGN KEY (\`item_id\`) REFERENCES \`items\`(\`id\`) ON DELETE CASCADE,
        CONSTRAINT \`FK_claims_claimant\` FOREIGN KEY (\`claimant_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS `claims`');
    await queryRunner.query('DROP TABLE IF EXISTS `items`');
    await queryRunner.query('DROP TABLE IF EXISTS `categories`');
    await queryRunner.query('DROP TABLE IF EXISTS `users`');
  }
}
