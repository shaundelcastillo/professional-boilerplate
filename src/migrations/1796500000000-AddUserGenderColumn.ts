import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserGenderColumn1796500000000 implements MigrationInterface {
    name = 'AddUserGenderColumn1796500000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`users\` ADD \`gender\` varchar(30) NULL`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`users\` DROP COLUMN \`gender\``
        );
    }
}
