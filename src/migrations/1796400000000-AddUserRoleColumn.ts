import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserRoleColumn1796400000000 implements MigrationInterface {
    name = 'AddUserRoleColumn1796400000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`users\` ADD \`role\` varchar(20) NOT NULL DEFAULT 'user'`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`users\` DROP COLUMN \`role\``
        );
    }
}