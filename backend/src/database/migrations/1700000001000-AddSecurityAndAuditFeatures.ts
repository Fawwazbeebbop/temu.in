import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSecurityAndAuditFeatures1700000001000 implements MigrationInterface {
  name = 'AddSecurityAndAuditFeatures1700000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`users\`
      ADD COLUMN \`is_active\` tinyint(1) NOT NULL DEFAULT 1 AFTER \`role\`,
      ADD COLUMN \`token_version\` int NOT NULL DEFAULT 0 AFTER \`is_active\`
    `);

    await queryRunner.query(`
      ALTER TABLE \`claims\`
      ADD COLUMN \`rejection_reason\` text NULL AFTER \`status\`
    `);

    await queryRunner.query(`
      CREATE TABLE \`admin_audit_logs\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`admin_id\` int NULL,
        \`admin_email\` varchar(180) NOT NULL,
        \`action\` varchar(80) NOT NULL,
        \`target_type\` varchar(40) NOT NULL,
        \`target_id\` int NULL,
        \`details\` text NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        INDEX \`IDX_audit_logs_created_at\` (\`created_at\`),
        INDEX \`IDX_audit_logs_action\` (\`action\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS `admin_audit_logs`');
    await queryRunner.query(
      'ALTER TABLE `claims` DROP COLUMN `rejection_reason`',
    );
    await queryRunner.query(
      'ALTER TABLE `users` DROP COLUMN `token_version`, DROP COLUMN `is_active`',
    );
  }
}
